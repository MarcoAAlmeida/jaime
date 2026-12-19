# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "soundfile", "matplotlib"]
# ///
"""Figures and numbers for the introduction. NumPy only, no MIR library.

    uv run research/mir/introduction/figures.py
"""
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import soundfile as sf

HERE = Path(__file__).parent
CLIPS = HERE.parent / "clips"
plt.rcParams.update({"figure.dpi": 130, "font.size": 9, "axes.spines.top": False, "axes.spines.right": False})


def load(name):
    samples, rate = sf.read(CLIPS / f"{name}.wav", always_2d=True)
    return samples.mean(axis=1), rate


def spectrogram(x, rate, size, hop):
    """Power spectrum of overlapping slices: (times of slice centres, frequencies, dB)."""
    starts = np.arange(0, len(x) - size + 1, hop)
    slices = np.stack([x[s:s + size] for s in starts]) * np.hanning(size)
    power = np.abs(np.fft.rfft(slices, axis=1)) ** 2
    return (starts + size / 2) / rate, np.fft.rfftfreq(size, 1 / rate), 10 * np.log10(power / power.max() + 1e-12)


def summary(x, rate):
    power = np.abs(np.fft.rfft(x)) ** 2
    freqs = np.fft.rfftfreq(len(x), 1 / rate)
    level = 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
    return level, 100 * power[freqs < 150].sum() / power.sum(), 100 * power[freqs > 5000].sum() / power.sum()


print("clip       level dB  <150 Hz %  >5 kHz %")
for path in sorted(CLIPS.glob("*.wav")):
    print(f"{path.stem:9} {summary(*load(path.stem))[0]:9.1f} {summary(*load(path.stem))[1]:9.0f} {summary(*load(path.stem))[2]:9.1f}")

x, rate = load("audio5-a")

# 1. The same sound at three zoom levels
fig, axes = plt.subplots(3, 1, figsize=(7.5, 5))
for ax, (start, length, note) in zip(axes, [(0, 15, "15 seconds"), (9, 1, "1 second"), (9, 0.01, "10 milliseconds: the samples themselves")]):
    part = x[round(start * rate):round((start + length) * rate)]
    ax.plot(start + np.arange(len(part)) / rate, part, lw=0.5 if length > 0.1 else 1, marker="." if length < 0.1 else None, ms=3, color="#1f5fbf")
    ax.set_title(note, loc="left", fontsize=9)
    ax.set_xlim(start, start + length)
axes[-1].set_xlabel("seconds")
fig.tight_layout(); fig.savefig(HERE / "waveform.png"); plt.close(fig)

# 2. Spectrogram, with the bass share under it
size, hop = 2048, 512
t, f, db = spectrogram(x, rate, size, hop)
fig, (a, b) = plt.subplots(2, 1, figsize=(7.5, 5), sharex=True, height_ratios=[2.4, 1])
a.pcolormesh(t, f, db.T, vmin=-80, vmax=0, cmap="magma", shading="nearest", rasterized=True)
a.set_yscale("symlog", linthresh=150); a.set_ylim(30, 16000); a.set_yticks([50, 150, 500, 1500, 5000, 15000], ["50", "150", "500", "1.5k", "5k", "15k"]); a.set_ylabel("Hz")
a.axhline(150, color="white", lw=0.7, ls="--")
power = 10 ** (db / 10)
low = 10 * np.log10(power[:, f < 150].sum(axis=1) + 1e-9)
b.plot(t, low - low.max(), lw=0.8, color="#1f5fbf"); b.set_ylabel("energy below\n150 Hz, dB"); b.set_xlabel("seconds"); b.set_ylim(-50, 2); b.set_xlim(0, 15)
fig.tight_layout(); fig.savefig(HERE / "spectrogram.png"); plt.close(fig)

# 3. The trade-off: short and long slices of the same second and a half
fig, axes = plt.subplots(1, 3, figsize=(7.5, 3), sharey=True)
part = x[round(10 * rate):round(11.5 * rate)]
for ax, size in zip(axes, [512, 2048, 16384]):
    t, f, db = spectrogram(part, rate, size, 128)
    ax.pcolormesh(10 + t, f, db.T, vmin=-60, vmax=0, cmap="magma", shading="nearest", rasterized=True)
    ax.set_ylim(0, 1000); ax.set_xlim(10, 11.5); ax.set_xlabel("seconds")
    ax.set_title(f"{size} samples = {1000 * size / rate:.0f} ms\n{rate / size:.1f} Hz apart", fontsize=9)
axes[0].set_ylabel("Hz")
fig.tight_layout(); fig.savefig(HERE / "tradeoff.png"); plt.close(fig)

# 4. Ten-second windows against short slices: change in energy from one slice to the next
size, hop = 2048, 512
t, f, db = spectrogram(x, rate, size, hop)
logmag = np.log1p(1000 * np.sqrt(10 ** (db / 10)))
change = np.concatenate([[0], np.maximum(0, np.diff(logmag, axis=0)).sum(axis=1)])
fig, ax = plt.subplots(figsize=(7.5, 2.4))
ax.plot(t, change / change.max(), lw=0.8, color="#1f5fbf"); ax.set_xlim(9, 14); ax.set_xlabel("seconds"); ax.set_ylabel("increase (scaled)")
fig.tight_layout(); fig.savefig(HERE / "change.png"); plt.close(fig)
print("audio5-a rate", rate, "slice ms", 1000 * size / rate, "bin Hz", rate / size, "hop ms", 1000 * hop / rate)
for s in range(0, 15, 1):
    print(s, "s  below 150 Hz:", round(float(np.median((low - low.max())[(np.arange(len(low)) * hop / rate >= s) & (np.arange(len(low)) * hop / rate < s + 1)])), 1), "dB")
