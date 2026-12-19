# /// script
# requires-python = ">=3.11"
# dependencies = ["librosa==1.1.0", "soundfile"]
# ///
"""The first attempt at a likeness score, kept because it was wrong. compare.py replaced it.

    uv run research/mir/5-sounding-alike/first_score.py      (after record.py)

Three correlations, 1 = identical, 0 = unrelated: rhythm (onset strength over time), notes (chroma
over time) and sound (average mel spectrum). "Wrong song" is the same Strudel against the other clips.
"""
import sys
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from common import CLIPS, HERE, RATE, load

HOP = 512


def features(x):
    chroma = librosa.feature.chroma_cqt(y=x, sr=RATE, hop_length=HOP, fmin=librosa.note_to_hz("C1"), n_octaves=4)
    mel = librosa.power_to_db(librosa.feature.melspectrogram(y=x, sr=RATE, hop_length=HOP, n_mels=64))
    return {"rhythm": librosa.onset.onset_strength(y=x, sr=RATE, hop_length=HOP)[None], "notes": chroma, "sound": mel.mean(axis=1)[:, None]}


def correlate(a, b):
    a, b = a - a.mean(), b - b.mean()
    return float((a * b).sum() / max(1e-12, np.sqrt((a ** 2).sum() * (b ** 2).sum())))


def alike(a, b, kind, slack=5):
    """Best correlation within about 60 ms either way, so a constant delay is forgiven."""
    if kind == "sound":
        return correlate(a, b)
    n = min(a.shape[1], b.shape[1])
    return max(correlate(a[:, slack:n - slack], b[:, slack + d:n - slack + d]) for d in range(-slack, slack + 1))


originals = {c: load(c) for c in CLIPS}
for clip in ("audio1-a", "audio2-a", "audio4-a"):
    samples, rate = sf.read(HERE / "listen" / "strudel" / f"{clip}.wav", always_2d=True, dtype="float32")
    x = librosa.resample(samples.mean(axis=1), orig_sr=rate, target_sr=RATE)
    start = int(np.flatnonzero(np.abs(x) > 0.002)[0])
    mine, theirs = features(x[start:]), {c: features(y[start:]) for c, y in originals.items()}
    print(clip)
    for kind in ("rhythm", "notes", "sound"):
        wrong = [alike(mine[kind], theirs[c][kind], kind) for c in CLIPS if c != clip]
        print(f"  {kind:7} {alike(mine[kind], theirs[clip][kind], kind):5.2f}   wrong song {np.mean(wrong):5.2f} (best {max(wrong):.2f})")
