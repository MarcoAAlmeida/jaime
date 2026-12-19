"""Shared by the chapters: loading clips, clicks for listening, comparing event lists."""
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
CLIPS = sorted(p.stem for p in (HERE / "clips").glob("*.wav"))
RATE = 44100  # Essentia's detectors are tuned for this rate; both libraries get the same samples


def load(name):
    """One clip as mono float32 at 44.1 kHz."""
    samples, rate = sf.read(HERE / "clips" / f"{name}.wav", always_2d=True, dtype="float32")
    mono = samples.mean(axis=1)
    if rate != RATE:
        mono = librosa.resample(mono, orig_sr=rate, target_sr=RATE)
    return np.ascontiguousarray(mono, dtype=np.float32)


def matches(a, b, window=0.05):
    """How many events of a and b pair up one to one within `window` seconds."""
    a, b = sorted(a), sorted(b)
    i = j = n = 0
    while i < len(a) and j < len(b):
        if abs(a[i] - b[j]) <= window:
            n, i, j = n + 1, i + 1, j + 1
        elif a[i] < b[j]:
            i += 1
        else:
            j += 1
    return n


def f_measure(found, truth, window=0.05):
    """Precision, recall and their harmonic mean."""
    n = matches(found, truth, window)
    p, r = n / max(1, len(found)), n / max(1, len(truth))
    return p, r, 2 * p * r / max(1e-9, p + r)


def listen(path, x, events, pitch=2000, accents=()):
    """Write the clip with a short click on each event (accents click higher)."""
    y = 0.6 * x / max(1e-9, np.abs(x).max())
    t = np.arange(int(0.03 * RATE)) / RATE
    for time in events:
        hz = pitch * (1.5 if any(abs(time - a) < 1e-6 for a in accents) else 1)
        start = int(time * RATE)
        part = y[start:start + len(t)]
        part += (0.4 * np.sin(2 * np.pi * hz * t) * np.exp(-t * 150))[:len(part)]
    path = HERE / "listen" / path
    path.parent.mkdir(parents=True, exist_ok=True)
    sf.write(path, np.clip(y, -1, 1), RATE, subtype="PCM_16")


def fit_grid(beats, bpm, hits):
    """The 16th-note grid that the hits sit on best: (time of beat 0, seconds per beat, fit).

    Beat times alone wobble enough to drift by whole steps over a clip, so search within 3% of
    the tempo for the spacing where the hits line up. Fit is 1 when every hit is exactly on a
    step and near 0 when they fall anywhere.
    """
    hits = np.asarray(hits, dtype=float)
    tempos = np.arange(bpm * 0.97, bpm * 1.03, 0.02)
    turns = np.exp(2j * np.pi * hits[None, :] * (tempos[:, None] / 15)).mean(axis=1)
    best = int(np.argmax(np.abs(turns)))
    beat = 60 / tempos[best]
    step = beat / 4
    offset = np.angle(turns[best]) / (2 * np.pi) * step
    # the beat tracker says which of the four steps is the beat
    votes = np.round((np.asarray(beats) - offset) / step).astype(int) % 4
    first = offset + np.bincount(votes, minlength=4).argmax() * step
    return float(first), float(beat), float(np.abs(turns[best]))
