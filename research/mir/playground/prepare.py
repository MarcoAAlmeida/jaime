# /// script
# dependencies = ["librosa==1.1.0", "soundfile", "numpy", "imageio-ffmpeg"]
# ///
"""Prepare the playground's songs, after Demucs has separated them.

    uv run research/mir/playground/prepare.py            all the songs
    uv run research/mir/playground/prepare.py azul       only one

For each song it writes, to listen/playground/ (never in git):
  <id>.flac   four channels: the music in 1-2, the voice in 3-4. One file,
              so that the two can't drift apart.
  <id>.json   title, credit, sung passages, and the pitch of the voice.

And, for jaime.stream/voxscope, to public/songs/:
  <id>.webm   the same channels as Opus, whole or cut to the song's "live" seconds.
  <id>.json   sung passages and pitch, for that cut, and the parts' names.

A song can have more than two parts: "parts" lists them in order, two channels each,
and the voice whose pitch and passages are measured is the second.
"""
import json
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg
import librosa
import numpy as np
import soundfile as sf

MIR = Path(__file__).parent.parent
SEPARATED = MIR / "listen/6-separation"
OUT = MIR / "listen/playground"
LIVE = MIR.parent.parent / "public/songs"
LEAD = "../9-voices/lead/mel_band_roformer_karaoke_aufr33_viperx_sdr_10"  # under SEPARATED
SONGS = {
    "ya-sahir": {
        "title": "Ya Sahir Al Aynayn (يا ساحر العينين)",
        "credit": "Sung by Fairuz, written by the Rahbani Brothers",
        "live": None,  # the whole song
        "voice": ["two/htdemucs/audio-6/vocals.wav"],
        "music": ["two/htdemucs/audio-6/no_vocals.wav"],
    },
    "azul": {
        "title": "Azul",
        "credit": "Written by Djavan, sung by Gal Costa, from Minha Voz (1982)",
        "live": (10, 40),
        "voice": ["full/htdemucs/audio4/vocals.wav"],
        "music": [f"full/htdemucs/audio4/{part}.wav" for part in ("drums", "bass", "other")],
    },
    # Two short sections of one song, each its own entry.
    "agua-de-beber-1": {
        "title": "Água de Beber, 0:00–0:24",
        "credit": "Sung by Nara Leão, written by Antônio Carlos Jobim and Vinícius de Moraes",
        "live": (0, 24),
        "voice": ["full/htdemucs/audio-8/vocals.wav"],
        "music": [f"full/htdemucs/audio-8/{part}.wav" for part in ("drums", "bass", "other")],
    },
    "agua-de-beber-2": {
        "title": "Água de Beber, 1:32–2:02",
        "credit": "Sung by Nara Leão, written by Antônio Carlos Jobim and Vinícius de Moraes",
        "live": (92, 122),
        "voice": ["full/htdemucs/audio-8/vocals.wav"],
        "music": [f"full/htdemucs/audio-8/{part}.wav" for part in ("drums", "bass", "other")],
    },
    "oslodum": {
        "title": "Oslodum",
        "credit": "Gilberto Gil, from The WIRED CD (2004). Sampling Plus 1.0 licence; voices and music separated by us",
        "live": None,  # open licence: the whole song
        "fmin": 65,  # a man's voice goes lower than the others
        # Demucs's voice part, split again into the lead singer and the chorus (chapter 9).
        "parts": {
            "music": [f"full/htdemucs/audio-7/{part}.wav" for part in ("drums", "bass", "other")],
            "Gil": [f"{LEAD}/vocals_(Vocals)_mel_band_roformer_karaoke_aufr33_viperx_sdr_10.wav"],
            "chorus": [f"{LEAD}/vocals_(Instrumental)_mel_band_roformer_karaoke_aufr33_viperx_sdr_10.wav"],
        },
    },
}
HOP = 512


def load(files):
    parts = [sf.read(SEPARATED / f) for f in files]
    return sum(x for x, _ in parts), parts[0][1]


def passages(voice, sr, below=18, gap=5):
    """Seconds where the voice is within `below` dB of its loud moments; short gaps are joined."""
    seconds = voice[: len(voice) // sr * sr].reshape(-1, sr)
    level = 20 * np.log10(np.sqrt((seconds**2).mean(axis=1)) + 1e-6)
    sung = level > np.percentile(level, 95) - below
    found = []
    for start, end in np.flatnonzero(np.diff(np.r_[0, sung, 0].astype(int))).reshape(-1, 2).tolist():
        if found and start - found[-1][1] < gap:
            found[-1][1] = end
        else:
            found.append([start, end])
    return found


def pitch(voice, sr, fmin=130):
    """Semitones (MIDI numbers) over time, None where there is no clear pitch."""
    y = librosa.resample(voice, orig_sr=sr, target_sr=22050)
    f0, voiced, _ = librosa.pyin(y, sr=22050, fmin=fmin, fmax=1050, frame_length=2048, hop_length=HOP)
    loud = 20 * np.log10(librosa.feature.rms(y=y, frame_length=2048, hop_length=HOP)[0] + 1e-9)
    keep = voiced & (loud > np.percentile(loud, 95) - 30)
    return [round(float(m), 2) if k else None for m, k in zip(librosa.hz_to_midi(f0), keep)]


def publish(name, both, sr, live, sung, midi, step, names):
    """The version for the site: smaller, and only the seconds in `live`."""
    start, end = live or (0, len(both) / sr)
    cut = both[int(start * sr) : int(end * sr)].copy()
    if live:
        fade = np.linspace(0, 1, sr // 2)[:, None]
        cut[: len(fade)] *= fade
        cut[-len(fade) :] *= fade[::-1]
    wav = OUT / "live.wav"
    sf.write(wav, cut, sr, subtype="PCM_16")
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    # channelmap keeps the channels in order. Asking only for a layout remixes them, and the voice leaks into the music.
    channels = both.shape[1]
    layout = {4: "quad", 6: "5.1"}[channels]
    order = "|".join(f"{c}-{c}" for c in range(channels))
    subprocess.run([ffmpeg, "-v", "error", "-y", "-i", wav, "-af", f"channelmap={order}:{layout}",
                    "-c:a", "libopus", "-mapping_family", "1", "-b:a", "256k", LIVE / f"{name}.webm"], check=True)
    wav.unlink()
    raw = subprocess.run([ffmpeg, "-v", "error", "-i", LIVE / f"{name}.webm", "-f", "f32le", "-ar", str(sr), "-"], capture_output=True, check=True).stdout
    web = np.frombuffer(raw, np.float32).reshape(-1, channels)
    n = min(len(web), len(cut))
    mixed = np.linalg.lstsq(cut[:n], web[:n], rcond=None)[0]  # how much of each channel ended up in each
    part = np.arange(channels) // 2
    leak = np.abs(mixed[part[:, None] != part[None, :]]).max()
    assert leak < 0.03, f"{name}: the parts are mixed in the web file\n{mixed.round(2)}"
    print(f"{name}: parts mixed by {leak:.1%} in the web file")
    inside = [[max(a, start) - start, min(b, end) - start] for a, b in sung if a < end and b > start]
    data = {"parts": names, "passages": inside, "step": step, "midi": midi[round(start / step) : round(end / step)]}
    (LIVE / f"{name}.json").write_text(json.dumps(data), encoding="utf-8")


OUT.mkdir(parents=True, exist_ok=True)
LIVE.mkdir(parents=True, exist_ok=True)
for name in sys.argv[1:] or SONGS:
    song = SONGS[name]
    parts = song.get("parts") or {"music": song["music"], "voice": song["voice"]}
    loaded = [load(files) for files in parts.values()]
    sr = loaded[0][1]
    n = min(len(x) for x, _ in loaded)
    voice = loaded[1][0][:n]
    both = np.hstack([x[:n] for x, _ in loaded])
    both /= max(1, np.abs(both).max())  # the parts can add up to more than full volume
    sf.write(OUT / f"{name}.flac", both, sr, subtype="PCM_16")
    mono = voice.mean(axis=1)
    sung, midi = passages(mono, sr), pitch(mono, sr, song.get("fmin", 130))
    data = {"title": song["title"], "credit": song["credit"], "passages": sung, "step": HOP / 22050, "midi": midi}
    (OUT / f"{name}.json").write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    publish(name, both, sr, song["live"], sung, midi, HOP / 22050, list(parts))
    got = np.array([m for m in midi if m is not None])
    low, high = (librosa.midi_to_note(np.percentile(got, p), unicode=False) for p in (1, 99))
    print(f"{name}: {len(both) / sr:.0f} s, sung", ", ".join(f"{a // 60}:{a % 60:02}-{b // 60}:{b % 60:02}" for a, b in sung), f"| pitch in {len(got) / len(midi):.0%}, {low} to {high}")

ready = [{"id": n, "title": s["title"]} for n, s in SONGS.items() if (OUT / f"{n}.json").exists()]
(OUT / "songs.json").write_text(json.dumps(ready, ensure_ascii=False), encoding="utf-8")
