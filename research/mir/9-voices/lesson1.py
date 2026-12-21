# /// script
# requires-python = ">=3.11"
# dependencies = ["librosa==1.1.0", "numpy", "scipy", "soundfile", "matplotlib"]
# ///
"""Chapter 9, lesson 1: a sung note is a stack of harmonics.

    uv run research/mir/9-voices/lesson1.py      (after Demucs on both songs, and VocalSet in audio/datasets)

One straight note from VocalSet, and four held notes heard by ear (heard.json): a steady and a trembling one from
Fairuz and from Gal Costa. For each: its pitch, how many harmonics stand out, and how far each harmonic moves.
Writes note-*.mp3, source.png, notes.png and lesson1.json.
"""
import json
from pathlib import Path

import librosa
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import soundfile as sf

import held

HERE = Path(__file__).resolve().parent
MIR = HERE.parent
N_FFT = 4096            # 93 ms at 44.1 kHz: harmonics 110 Hz apart stay apart
STANDS_OUT = 10         # dB above the level between harmonics
LIMIT = 8000            # Hz: harmonics are counted up to here
PERIODS, PADDED = 6, 16384  # window of 6 cycles of the note, padded for finer frequency steps
NOTES = [  # name, title, file, a time inside the note (seconds)
    ("vocalset", "VocalSet singer, straight “a”", "audio/datasets/vocalset/FULL/female3/long_tones/straight/f3_long_straight_a.wav", 3.0),
    ("fairuz-steady", "Fairuz, steady", "listen/6-separation/two/htdemucs/audio-6/vocals.wav", 267.4),
    ("fairuz-trembles", "Fairuz, trembles", "listen/6-separation/two/htdemucs/audio-6/vocals.wav", 223.7),
    ("gal-steady", "Gal Costa, steady", "listen/6-separation/full/htdemucs/audio4/vocals.wav", 48.6),
    ("gal-trembles", "Gal Costa, trembles", "listen/6-separation/full/htdemucs/audio4/vocals.wav", 128.5),
]


def find(path, at):
    """The held note around `at`: (samples of the note, rate, start in the song, pitch per step in Hz)."""
    x, rate = sf.read(MIR / path, always_2d=True, dtype="float32")
    x = x.mean(axis=1)
    a = max(0, int((at - 3) * rate))
    part = x[a:int((at + 3) * rate)]
    midi = held.pitch(part, rate)
    note = min(held.held(midi), key=lambda n: 0 if n[0] <= at - a / rate <= n[1] else abs(n[0] - (at - a / rate)))
    s, e = note[0], note[1]
    f0 = librosa.midi_to_hz(midi[round(s / held.STEP):round(e / held.STEP)])
    return part[int(s * rate):int(e * rate)], rate, a / rate + s, f0


def harmonics(x, rate, f0):
    """For every harmonic k: how far it stands out (dB, median over frames), and its frequency in each frame.
    The window is PERIODS cycles of the note: longer ones smear a trembling harmonic, and on a made-up voice with
    0.8 semitones of vibrato a 93 ms window found only 15 of its 25 harmonics."""
    hop = round(held.STEP * rate * 2)
    width = round(PERIODS * rate / np.nanmedian(f0))
    frames = librosa.util.frame(np.pad(x, width // 2), frame_length=width, hop_length=hop).T
    hz = np.fft.rfftfreq(PADDED, 1 / rate)
    level, where = {}, {}
    for i, frame in enumerate(frames):
        f = f0[min(len(f0) - 1, round(i * hop / rate / held.STEP))]
        if np.isnan(f):
            continue
        spec = 20 * np.log10(np.abs(np.fft.rfft(frame * np.hanning(width), n=PADDED)) + 1e-9)
        for k in range(1, int(LIMIT / f) + 1):
            near = np.flatnonzero(np.abs(hz - k * f) < 0.15 * f)
            between = np.flatnonzero((np.abs(hz - (k + 0.5) * f) < 0.15 * f) | (np.abs(hz - (k - 0.5) * f) < 0.15 * f))
            if not len(near) or not len(between):
                continue
            j = near[spec[near].argmax()]
            level.setdefault(k, []).append(spec[j] - np.median(spec[between]))
            where.setdefault(k, []).append(hz[j])
    return {k: float(np.median(v)) for k, v in level.items()}, where


def check():
    """On a made-up voice every harmonic is there: the count must find them, with and without vibrato."""
    x, _ = held.made_up()
    for name, (a, b) in {"straight": (0.1, 1.4), "vibrato 0.8 st": (5.6, 7.8)}.items():
        part = x[int(a * held.RATE):int(b * held.RATE)]
        stand, _ = harmonics(part, held.RATE, librosa.midi_to_hz(held.pitch(part, held.RATE)))
        print(f"made-up voice, {name}: {sum(v >= STANDS_OUT for v in stand.values())} of {len(stand)} harmonics stand out")


check()
out, rows = {}, []
for name, title, path, at in NOTES:
    x, rate, start, f0 = find(path, at)
    stand, where = harmonics(x, rate, f0)
    count = sum(v >= STANDS_OUT for v in stand.values())
    moves = {k: float(np.std(where[k])) for k in (1, 2, 4) if k in where}
    pitch = float(np.nanmedian(f0))
    out[name] = {"start": round(start, 2), "seconds": round(len(x) / rate, 2), "hz": round(pitch, 1),
                 "note": librosa.hz_to_note(pitch, unicode=False), "harmonics_standing_out": count, "possible": int(LIMIT / pitch),
                 "harmonic_moves_hz": {k: round(v, 1) for k, v in moves.items()}}
    rows.append((name, title, x, rate, f0, stand))
    print(f"{title:32} {out[name]['note']:4} {pitch:6.1f} Hz  {len(x) / rate:.2f} s  harmonics standing out: {count:2} of {int(LIMIT / pitch)}"
          f"  moves (Hz, std): " + "  ".join(f"h{k} {v:.1f}" for k, v in moves.items()))
    # the clip for the page: the note with a short fade, padded to one length
    clip = x / np.abs(x).max() * 0.7
    fade = np.linspace(0, 1, int(0.05 * rate))
    clip[:len(fade)] *= fade
    clip[-len(fade):] *= fade[::-1]
    clip = np.pad(clip, (int(0.2 * rate), int(max(0, 1.6 - len(clip) / rate) * rate)))
    sf.write(HERE / f"note-{name}.mp3", clip, rate, format="MP3", subtype="MPEG_LAYER_III")

(HERE / "lesson1.json").write_text(json.dumps(out, indent=1), encoding="utf-8")

# Figure 1: the VocalSet note, as a wave and as a stack of harmonics
plt.rcParams.update({"font.size": 10, "axes.spines.top": False, "axes.spines.right": False})
name, title, x, rate, f0, stand = rows[0]
pitch = np.nanmedian(f0)
fig, (wave, spec) = plt.subplots(2, 1, figsize=(8, 5.2), height_ratios=[1, 1.4])
mid = len(x) // 2
period = rate / pitch
part = x[mid:mid + int(4 * period)]
wave.plot(np.arange(len(part)) / rate * 1000, part, color="#c8321f", lw=1.2)
wave.set_xlabel("Milliseconds"); wave.set_yticks([]); wave.spines["left"].set_visible(False)
wave.set_title(f"The wave repeats every {1000 / pitch:.1f} ms: {pitch:.0f} times a second", loc="left")
frame = x[mid - N_FFT // 2:mid + N_FFT // 2] * np.hanning(N_FFT)
hz = np.fft.rfftfreq(N_FFT, 1 / rate)
db = 20 * np.log10(np.abs(np.fft.rfft(frame)) + 1e-9)
db -= db.max()
keep = hz <= 5000
spec.plot(hz[keep], db[keep], color="#2b6587", lw=0.9)
for k in range(1, int(5000 / pitch) + 1):
    if stand.get(k, 0) >= STANDS_OUT:
        spec.annotate(str(k), (k * pitch, db[np.abs(hz - k * pitch).argmin()]), xytext=(0, 5), textcoords="offset points", ha="center", fontsize=8)
spec.set_ylim(-90, 8); spec.set_xlabel("Frequency (Hz)"); spec.set_ylabel("Level (dB)")
spec.set_title(f"It is made of the note, {pitch:.0f} Hz, and its multiples: the harmonics, numbered", loc="left")
fig.tight_layout(); fig.savefig(HERE / "source.png", dpi=130, facecolor="white"); plt.close(fig)

# Figure 2: the four notes from the songs, as spectrograms
fig, axes = plt.subplots(2, 2, figsize=(8, 5.6), sharey=True)
for ax, (name, title, x, rate, f0, stand) in zip(axes.flat, rows[1:]):
    S = librosa.amplitude_to_db(np.abs(librosa.stft(x, n_fft=N_FFT, hop_length=256)), ref=np.max)
    hz = librosa.fft_frequencies(sr=rate, n_fft=N_FFT)
    keep = hz <= 4000
    ax.imshow(S[keep], origin="lower", aspect="auto", extent=[0, len(x) / rate, 0, 4000], cmap="magma", vmin=-70, vmax=0)
    ax.set_title(f"{title}, {out[name]['note']}", loc="left", fontsize=10)
    ax.set_xlabel("Seconds")
for ax in axes[:, 0]:
    ax.set_ylabel("Frequency (Hz)")
fig.tight_layout(); fig.savefig(HERE / "notes.png", dpi=130, facecolor="white"); plt.close(fig)
