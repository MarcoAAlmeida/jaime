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

# 1. The whole clip, and 10 milliseconds of it enlarged until the samples show
zoom, length, red = 9, 0.01, "#c8321f"
part = x[round(zoom * rate):round((zoom + length) * rate)]
fig, (a, b) = plt.subplots(2, 1, figsize=(7.5, 5.4))
a.plot(np.arange(len(x)) / rate, x, lw=0.5, color="#1f5fbf")
a.axvline(zoom, color=red, lw=1.5, label="the 10 milliseconds enlarged below")
a.set_title(f"The whole clip: {len(x):,} samples", loc="left", fontsize=10, fontweight="bold")
a.set_xlabel("Time in the clip (seconds)"); a.set_xlim(0, 15); a.set_ylim(-0.6, 0.75)
b.plot(np.arange(len(part)) / rate * 1000, part, lw=0.8, color=red, alpha=0.5, label="line joining them, to guide the eye")
b.plot(np.arange(len(part)) / rate * 1000, part, ".", ms=4, color=red, label="one sample")
b.axhline(0, color="gray", lw=0.6)
b.set_title(f"10 milliseconds of it: {len(part)} samples", loc="left", fontsize=10, fontweight="bold")
b.set_xlabel(f"Time after second {zoom} (milliseconds)"); b.set_xlim(0, 10); b.set_ylim(-0.2, 0.32)
for ax in (a, b):
    ax.set_ylabel("Sample value\n(0 = at rest)"); ax.legend(loc="upper right", fontsize=8, frameon=False, ncols=2)
fig.tight_layout(); fig.savefig(HERE / "waveform.png"); plt.close(fig)

# The table of three windows
for s in (0, 5, 10):
    print(f"{s} to {s + 5} s: {summary(x[s * rate:(s + 5) * rate], rate)[1]:.0f}% below 150 Hz")

# 2. How much bass there is, moment by moment, against the three windows
size, hop, blue = 2048, 512, "#1f5fbf"
t, f, db = spectrogram(x, rate, size, hop)
low = 10 * np.log10((10 ** (db / 10))[:, f < 150].sum(axis=1) + 1e-9)
fig, ax = plt.subplots(figsize=(7.5, 3.2))
ax.plot(t, low - low.max(), lw=0.9, color=blue)
for edge in (5, 10):
    ax.axvline(edge, color="gray", lw=0.8, ls="--")
for s, share in ((0, 54), (5, 17), (10, 49)):
    ax.text(s + 2.5, 6, f"whole window: {share}%", ha="center", fontsize=8.5, color="gray")
for at, text in ((6.8, "returns"), (11.5, "returns for good")):
    ax.annotate(text, (at, -14), (at - 0.25, -8), ha="right", fontsize=9, color="#c8321f", bbox={"fc": "white", "ec": "none", "pad": 1}, arrowprops={"arrowstyle": "->", "color": "#c8321f"})
ax.set_xlim(0, 15); ax.set_ylim(-50, 12); ax.set_yticks([-40, -20, 0])
ax.set_xlabel("Time in the clip (seconds)"); ax.set_ylabel("Energy below 150 Hz\n(dB, 0 = the loudest moment)")
fig.tight_layout(); fig.savefig(HERE / "bass.png"); plt.close(fig)

# 2b. The spectrogram, with the things the text points at
fig, ax = plt.subplots(figsize=(7.5, 4.4))
mesh = ax.pcolormesh(t, f, db.T, vmin=-80, vmax=0, cmap="magma", shading="nearest", rasterized=True)
ax.set_yscale("symlog", linthresh=150); ax.set_ylim(30, 16000); ax.set_xlim(0, 15)
ax.set_yticks([50, 150, 500, 1500, 5000, 15000], ["50", "150", "500", "1,500", "5,000", "15,000"])
ax.set_xlabel("Time in the clip (seconds)"); ax.set_ylabel("Frequency (Hz)")
ax.add_patch(plt.Rectangle((2.15, 220), 4.5, 780, fill=False, ec="white", lw=1.5))
label = {"color": "white", "fontsize": 11, "fontweight": "bold", "ha": "center", "va": "center", "bbox": {"boxstyle": "circle,pad=0.25", "fc": "#c8321f", "ec": "white"}}
ax.text(2.15, 1000, "A", **label); ax.text(11.5, 9000, "C", **label)
ax.axvline(11.5, color="white", lw=1, ls="--")
ax.text(5.9, 70, "B", **label)
fig.colorbar(mesh, ax=ax, pad=0.02).set_label("Energy (dB, 0 = the strongest)")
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

# 4. Change in energy from one slice to the next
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
