# /// script
# requires-python = ">=3.11"
# dependencies = ["librosa==1.1.0", "soundfile"]
# ///
"""How far is each recorded Strudel pattern from its clip, bar by bar?

    uv run research/mir/compare.py      (after record.py)

The distance is the average difference in decibels over 64 mel bands, every 12 ms: 0 is identical.
Loudness is matched once for the whole file, so a missing instrument, a wrong sound and a wrong note
all count. Anything 50 dB below the clip's peak counts as silence.
"""
import librosa
import numpy as np
import soundfile as sf

from common import CLIPS, HERE, RATE, load
from preview import CARDS, place

HOP = 512
NAMED = (("below 150 Hz", 0, 150), ("150 to 2000", 150, 2000), ("above 2000", 2000, 20000))
CENTRES = librosa.mel_frequencies(n_mels=66, fmin=0, fmax=RATE / 2)[1:-1]


def picture(x):
    x = x / max(1e-9, np.sqrt(np.mean(x ** 2)))
    mel = librosa.power_to_db(librosa.feature.melspectrogram(y=x, sr=RATE, n_fft=4096, win_length=2048, hop_length=HOP, n_mels=64), ref=1.0, amin=1e-10)
    return np.maximum(mel, mel.max() - 50) - mel.max()


originals = {c: picture(load(c)) for c in CLIPS}
for key, clip, *_ in CARDS:
    path = HERE / "listen" / "strudel" / f"{key}.wav"
    if not path.exists():
        continue
    samples, rate = sf.read(path, always_2d=True, dtype="float32")
    mine = picture(librosa.resample(samples.mean(axis=1), orig_sr=rate, target_sr=RATE))
    begin, step = place(clip)
    gap = lambda other: np.abs(mine[:, :n] - other[:, :n])
    n = min(mine.shape[1], originals[clip].shape[1])
    diff = gap(originals[clip])
    first = next(card[5] for card in CARDS if card[0] == key)
    frame = lambda t: int(t * RATE / HOP)
    edges = np.arange(first, 15, 16 * step)
    bars = [diff[:, frame(t):frame(min(15, t + 16 * step))].mean() for t in edges if 15 - t > 8 * step]
    wrong = [gap(originals[c])[:, frame(first):].mean() for c in CLIPS if c != clip]
    print(f"{key:12} {diff[:, frame(first):].mean():5.1f} dB   wrong songs {min(wrong):.1f} to {max(wrong):.1f}   bars " + " ".join(f"{b:5.1f}" for b in bars))
    print(" " * 13 + "   ".join(f"{name} {diff[(CENTRES >= a) & (CENTRES < b)][:, frame(first):].mean():.1f}" for name, a, b in NAMED))
