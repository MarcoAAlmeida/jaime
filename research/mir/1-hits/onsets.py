# /// script
# requires-python = "==3.14.*"
# dependencies = ["librosa==1.1.0", "essentia==2.1b6.dev1438", "soundfile", "matplotlib"]
# ///
"""What an onset is: the same four notes with a sharp start and with a slow one.

    uv run research/mir/1-hits/onsets.py      (Linux or WSL)

Writes plucked.mp3, swelling.mp3 and onsets.png, and prints what each library's default finds.
"""
from pathlib import Path

import essentia
import essentia.standard as es
import librosa
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import soundfile as sf

essentia.log.warningActive = False
HERE, RATE = Path(__file__).resolve().parent, 44100
STARTS, NOTES = [0.5, 1.3, 2.1, 2.9], [57, 60, 64, 62]
ATTACK = {"plucked": 0.005, "swelling": 0.4}


def tone(midi, kind, seconds=0.8):
    t = np.arange(int(seconds * RATE)) / RATE
    f = 440 * 2 ** ((midi - 69) / 12)
    wave = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.5 for k in range(1, 9))
    rise = np.minimum(1, t / ATTACK[kind])
    fall = np.exp(-t * 5) if kind == "plucked" else np.minimum(1, (seconds - t) / 0.3)
    return wave * rise * fall * np.minimum(1, (seconds - t) / 0.02)


sounds = {}
for kind in ATTACK:
    x = np.zeros(int(4.2 * RATE))
    for start, midi in zip(STARTS, NOTES):
        y = tone(midi, kind); i = round(start * RATE); x[i:i + len(y)] += y
    sounds[kind] = x = (0.5 * x / np.abs(x).max()).astype(np.float32)
    sf.write(HERE / f"{kind}.mp3", x, RATE, format="MP3", subtype="MPEG_LAYER_III")
    print(kind, "true starts", STARTS)
    print("  librosa ", np.round(librosa.onset.onset_detect(y=x, sr=RATE, units="time"), 2).tolist())
    print("  Essentia", np.round(es.OnsetRate()(x)[0], 2).tolist())

fig, axes = plt.subplots(1, 2, figsize=(7.5, 3), sharey=True)
for ax, (kind, x) in zip(axes, sounds.items()):
    begin = STARTS[0] - 0.1
    part = x[round(begin * RATE):round((begin + 0.95) * RATE)]
    ms = (np.arange(len(part)) / RATE - 0.1) * 1000
    ax.plot(ms, part, lw=0.4, color="#1f5fbf")
    ax.axvspan(0, ATTACK[kind] * 1000, color="#f2c14e", alpha=0.4, lw=0, label="attack: the sound builds up")
    ax.axvline(0, color="#c8321f", lw=1.6, label="onset: the instant it starts")
    ax.set_title(f"{kind.capitalize()}: attack of {ATTACK[kind] * 1000:.0f} ms", loc="left", fontsize=10, fontweight="bold")
    ax.set_xlabel("Time from the start of the note (ms)"); ax.set_xlim(-100, 850); ax.spines[["top", "right"]].set_visible(False)
axes[0].set_ylabel("Sample value")
fig.legend(*axes[1].get_legend_handles_labels(), loc="lower center", ncols=2, frameon=False, fontsize=9)
fig.tight_layout(rect=(0, 0.08, 1, 1)); fig.savefig(HERE / "onsets.png", dpi=130)
