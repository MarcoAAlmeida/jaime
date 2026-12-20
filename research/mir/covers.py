# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "scipy", "soundfile", "matplotlib"]
# ///
"""Covers and voice figures for chapters 6, 8, 9 and 10, from the parts Demucs separated.

    uv run research/mir/covers.py      (after Demucs; the commands are in chapters 6 and 7)
"""
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import soundfile as sf
from scipy.signal import spectrogram

HERE = Path(__file__).parent
PARTS = HERE / "listen/6-separation"
COLOURS = {"vocals": "#c8321f", "drums": "#d9730d", "bass": "#1f8a6a", "other": "#2b6587"}
plt.rcParams.update({"font.size": 11, "axes.spines.top": False, "axes.spines.right": False})


def load(path, start=0, seconds=15):
    x, rate = sf.read(PARTS / path, always_2d=True)
    return x[start * rate:(start + seconds) * rate].mean(axis=1), rate


def stems(clip, path):
    """The mix, and under it the four stems, at one scale."""
    parts = {name: load(f"htdemucs/{clip}/{name}.wav")[0] for name in COLOURS}
    rows = [("the song", sum(parts.values()), "#555b63")] + [("everything else" if n == "other" else n, x, COLOURS[n]) for n, x in parts.items()]
    top = np.abs(rows[0][1]).max()
    fig, axes = plt.subplots(5, 1, figsize=(8, 4.5), sharex=True, height_ratios=[1.5, 1, 1, 1, 1])
    for ax, (name, x, colour) in zip(axes, rows):
        peaks = np.abs(x[:len(x) // 1200 * 1200].reshape(1200, -1)).max(axis=1)
        ax.fill_between(np.linspace(0, 15, 1200), -peaks, peaks, color=colour, lw=0)
        ax.set_ylim(-top, top); ax.set_xlim(0, 15); ax.axis("off")
        ax.text(-0.2, 0, name, ha="right", va="center", color=colour, fontweight="bold")
    fig.subplots_adjust(left=0.2, right=0.98, top=0.97, bottom=0.03, hspace=0.1)
    fig.savefig(HERE / path, dpi=130, facecolor="white"); plt.close(fig)


def voices(rows, path):
    """Spectrograms of separated voices, 0 to 5,000 Hz."""
    fig, axes = plt.subplots(len(rows), 1, figsize=(8, 4.5), squeeze=False, sharex=True)
    for ax, (name, file, start) in zip(axes[:, 0], rows):
        x, rate = load(file, start, 8)
        hz, t, power = spectrogram(x, rate, nperseg=4096, noverlap=3584)
        level = 10 * np.log10(power[hz <= 5000] + 1e-14)
        ax.imshow(level - level.max(), origin="lower", aspect="auto", extent=[0, 8, 0, 5000], cmap="magma", vmin=-65, vmax=0)
        ax.set_ylabel("Frequency (Hz)"); ax.set_title(name, loc="left", fontsize=11)
    ax.set_xlabel("Time (seconds)")
    fig.tight_layout(); fig.savefig(HERE / path, dpi=130, facecolor="white"); plt.close(fig)


FAIRUZ = ("Fairuz, “Ya Sahir Al Aynayn”", "two/htdemucs/audio-6/vocals.wav", 46)
GAL = ("Gal Costa, “Azul”", "full/htdemucs/audio4/vocals.wav", 25)
stems("audio2-a", "6-separation/cover.png")
stems("audio5-a", "8-comparing-models/cover.png")
voices([FAIRUZ], "9-voices/voice.png")
voices([FAIRUZ, GAL], "10-switching-voices/voices.png")
