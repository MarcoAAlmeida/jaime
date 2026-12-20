# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "soundfile", "matplotlib"]
# ///
"""When does the singer sing? Read it off the vocals part Demucs separated from a whole song.

    uv run research/mir/6-separation/find_voice.py audio4      (after Demucs; see the note)

Prints the stretches with singing, and draws voice.png.
"""
import sys
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import soundfile as sf

HERE, song = Path(__file__).resolve().parent, sys.argv[1]
voice, rate = sf.read(HERE.parent / "listen/6-separation/full/htdemucs" / song / "vocals.wav", always_2d=True)
voice = voice.mean(axis=1)

# How loud is each second of the voice? Within 18 dB of its loudest moments counts as singing.
seconds = voice[:len(voice) // rate * rate].reshape(-1, rate)
level = 20 * np.log10(np.sqrt((seconds ** 2).mean(axis=1)) + 1e-6)
level -= np.percentile(level, 95)
singing = level > -18

clock = lambda s: f"{int(s) // 60}:{int(s) % 60:02}"
edges = np.flatnonzero(np.diff(np.concatenate(([0], singing, [0]))))
for start, end in edges.reshape(-1, 2):
    print(f"{clock(start)} to {clock(end)}")

fig, ax = plt.subplots(figsize=(7.5, 2.9))
at = np.arange(len(level))
shown = np.maximum(level, -50) + 50
ax.bar(at[singing], shown[singing], width=1, align="edge", color="#c8321f", label="singing")
ax.bar(at[~singing], shown[~singing], width=1, align="edge", color="#b4b9c1", label="no singing")
ax.axhline(32, color="#1d1613", lw=0.8, ls="--")
for a, b, text in ((0, 15, "first\nclip"), (15, 45, "new clip")):
    ax.annotate("", (a, 57), (b, 57), arrowprops={"arrowstyle": "|-|,widthA=0.3,widthB=0.3", "color": "#1d1613", "lw": 1}, annotation_clip=False)
    ax.text((a + b) / 2, 59, text, ha="center", va="bottom", fontsize=8)
ax.set_ylim(0, 57); ax.set_xlim(0, len(level)); ax.set_xticks(range(0, len(level), 30), [clock(s) for s in range(0, len(level), 30)])
ax.set_yticks([0, 32, 50], ["-50", "-18", "0"]); ax.set_ylabel("Loudness of the voice\n(dB below its peak)"); ax.set_xlabel("Time in the song (minutes:seconds)")
ax.spines[["top", "right"]].set_visible(False); ax.legend(loc="upper center", bbox_to_anchor=(0.65, 1.22), ncols=2, frameon=False)
fig.tight_layout(); fig.savefig(HERE / "voice.png", dpi=130)
