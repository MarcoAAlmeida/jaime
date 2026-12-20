# /// script
# requires-python = "==3.14.*"
# dependencies = ["librosa==1.1.0", "essentia==2.1b6.dev1438", "soundfile", "scipy"]
# ///
"""Chapter 4: the bass line as notes, from both libraries.

    uv run research/mir/4-notes/notes.py      (Linux or WSL)

Each library tracks pitch with pYIN on the same low-passed audio. Essentia also
runs YinFFT on it, and Melodia, made for full mixes, on the whole clip. Writes notes.json, and listen/4-notes/*.wav:
the clip on the left, the detected notes as a plain tone on the right.
"""
import json
import sys
import time
from pathlib import Path

import essentia
import essentia.standard as es
import librosa
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfiltfilt

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import synthetic
from common import CLIPS, HERE, RATE, load

essentia.log.warningActive = False
essentia.log.infoActive = False
SIZE, HOP, LOW, HIGH = 4096, 256, 30.0, 260.0  # 4096 samples hold almost 4 periods of the lowest E


def lowpass(x):
    return sosfiltfilt(butter(4, 300, fs=RATE, output="sos"), x).astype(np.float32)


def librosa_pyin(x):
    hz, voiced, _ = librosa.pyin(lowpass(x), sr=RATE, fmin=LOW, fmax=HIGH, frame_length=SIZE, hop_length=HOP)
    return np.where(voiced, hz, 0.0)


def essentia_pyin(x):
    y = lowpass(x)
    y = (0.9 * y / np.abs(y).max()).astype(np.float32)  # it ignores quiet frames, by absolute level
    hz, _ = es.PitchYinProbabilistic(frameSize=SIZE, hopSize=HOP, outputUnvoiced="zero")(y)
    return np.where((hz >= LOW) & (hz <= HIGH), hz, 0.0)


def essentia_yinfft(x):
    track = es.PitchYinFFT(frameSize=SIZE, minFrequency=LOW, maxFrequency=HIGH)
    window, spectrum = es.Windowing(type="hann"), es.Spectrum(size=SIZE)
    found = [track(spectrum(window(f))) for f in es.FrameGenerator(lowpass(x), frameSize=SIZE, hopSize=HOP)]
    return np.array([hz if sure > 0.5 else 0.0 for hz, sure in found])


def essentia_melodia(x):
    hz, _ = es.PredominantPitchMelodia(frameSize=SIZE, hopSize=HOP, minFrequency=LOW, maxFrequency=HIGH)(x)
    return np.nan_to_num(hz)


TRACKERS = [librosa_pyin, essentia_pyin, essentia_yinfft, essentia_melodia]


def midi(hz):
    return np.where(hz > 0, 69 + 12 * np.log2(np.maximum(hz, 1e-6) / 440), np.nan)


def to_notes(hz, shortest=0.08):
    """Join neighbouring frames on the same semitone; drop anything shorter than `shortest` seconds."""
    pitch = np.round(midi(hz))
    notes, start = [], 0
    for i in range(1, len(pitch) + 1):
        if i == len(pitch) or pitch[i] != pitch[start]:
            if not np.isnan(pitch[start]) and (i - start) * HOP / RATE >= shortest:
                notes.append((start * HOP / RATE, i * HOP / RATE, int(pitch[start])))
            start = i
    return notes


def frames(notes, count):
    out = np.full(count, np.nan)
    for start, end, pitch in notes:
        out[int(start * RATE / HOP):int(end * RATE / HOP)] = pitch
    return out


def compare(a, b):
    """Where both name a pitch: share on the same semitone, and on the same note in any octave."""
    n = min(len(a), len(b)); a, b = np.round(a[:n]), np.round(b[:n])
    both = ~np.isnan(a) & ~np.isnan(b)
    if not both.any():
        return 0.0, 0.0, 0.0
    d = (a - b)[both]
    return float(both.mean()), float((d == 0).mean()), float((d % 12 == 0).mean())


def tone(notes, length):
    y = np.zeros(length, dtype=np.float32)
    for start, end, pitch in notes:
        first, last = int(start * RATE), min(length, int(end * RATE))
        t = np.arange(last - first) / RATE
        f = 440 * 2 ** ((pitch - 69) / 12)
        fade = np.minimum(1, np.minimum(t, t[-1] - t) / 0.01)
        y[first:last] = 0.25 * fade * sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 2, 3, 4))
    return y


def riff():
    """What the bass of audio1-a plays, three times round: measured in chapter 5 (measure.py)."""
    first, step = 2.708, 60 / 118 / 4
    steps = [(0, 36), (4, 36), (7, 32), (10, 32), (12, 32), (16, 34), (20, 34), (23, 36), (26, 36), (28, 36)]
    return [(first + (r * 32 + s) * step, first + (r * 32 + s + 1.9) * step, pitch) for r in range(3) for s, pitch in steps]


if __name__ == "__main__":
    out = {"synthetic": {}, "clips": {}}
    for title, drums in (("bass only", False), ("bass and drums", True)):
        x, _, truth, _ = synthetic.loop(drums=drums)
        for track in TRACKERS:
            hz = track(x); real = frames(truth, len(hz))
            both, same, octave = compare(midi(hz), real)
            heard = both * len(hz) / (~np.isnan(real)).sum()
            extra = float((~np.isnan(midi(hz)) & np.isnan(real)).sum() / max(1, np.isnan(real).sum()))
            out["synthetic"].setdefault(title, {})[track.__name__] = {"covered": heard, "right": same, "right_any_octave": octave}
            print(f"{title:15} {track.__name__:17} covers {heard:.2f} of the notes; right {same:.2f}, any octave {octave:.2f}; notes {len(to_notes(hz))} of {len(truth)}; sounding in gaps {extra:.2f}")
    for clip in CLIPS:
        x, tracks, row = load(clip), {}, {}
        for track in TRACKERS:
            began = time.perf_counter()
            hz = track(x); took = time.perf_counter() - began
            notes = to_notes(hz); tracks[track.__name__] = midi(hz)
            row[track.__name__] = {"notes": notes, "seconds": round(took, 2), "voiced": float((hz > 0).mean())}
            tone_path = HERE / "listen" / "4-notes" / f"{clip} {track.__name__}.wav"
            tone_path.parent.mkdir(parents=True, exist_ok=True)
            sf.write(tone_path, np.stack([0.7 * x / np.abs(x).max(), tone(notes, len(x))], axis=1), RATE, subtype="PCM_16")
        names = list(tracks)
        row["agree"] = {f"{a}/{b}": compare(tracks[a], tracks[b]) for i, a in enumerate(names) for b in names[i + 1:]}
        out["clips"][clip] = row
        print(clip, {n: (round(row[n]["voiced"], 2), len(row[n]["notes"]), row[n]["seconds"]) for n in names})
        for pair, (both, same, octave) in row["agree"].items():
            print(f"    {pair:35} both {both:.2f}  same {same:.2f}  any octave {octave:.2f}")
    played = [n for n in riff() if n[1] < 15]
    out["riff"] = played
    sf.write(HERE / "listen" / "4-notes" / "audio1-a played.wav", tone(played, 15 * RATE), RATE, subtype="PCM_16")
    Path(__file__).with_name("notes.json").write_text(json.dumps(out), encoding="utf-8")
