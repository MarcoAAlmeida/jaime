# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "soundfile", "matplotlib"]
# ///
"""Figures for chapters 1 to 5, from the JSON each chapter's script writes and the recordings of record.py.

    uv run research/mir/figures.py
"""
import json
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import soundfile as sf

HERE = Path(__file__).parent
BLUE, ORANGE, GREY = "#1f5fbf", "#d9730d", "#8a8f98"
plt.rcParams.update({"figure.dpi": 130, "font.size": 9, "axes.spines.top": False, "axes.spines.right": False})
read = lambda path: json.loads((HERE / path).read_text(encoding="utf-8"))
hits, tempo, drums, notes = read("1-hits/hits.json"), read("2-tempo/tempo.json"), read("3-drums/drums.json"), read("4-notes/notes.json")


def load(name):
    samples, rate = sf.read(HERE / "clips" / f"{name}.wav", always_2d=True)
    return samples.mean(axis=1), rate


def save(fig, path):
    fig.tight_layout(); fig.savefig(HERE / path); plt.close(fig)


# 1. Where each library's default puts its hits, in the five seconds the note plays
x, rate = load("audio5-a")
START = 9
fig, (top, ax) = plt.subplots(2, 1, figsize=(7.5, 3.6), sharex=True, height_ratios=[1.3, 1])
part = x[START * rate:(START + 5) * rate]
top.plot(np.arange(len(part)) / rate, part, lw=0.3, color=GREY)
top.set_yticks([]); top.spines["left"].set_visible(False); top.set_ylabel("The sound\n(waveform)", rotation=0, ha="right", va="center")
rows = [("essentia_default", "Essentia's hits", ORANGE), ("librosa_default", "librosa's hits", BLUE)]
for y, (key, _, colour) in enumerate(rows):
    ax.vlines(np.array(hits["clips"]["audio5-a"][key]) - START, y - 0.35, y + 0.35, color=colour, lw=1.5)
for each in (top, ax):
    each.axvspan(1.33, 2.0, color="#f2c14e", alpha=0.3, lw=0)
top.text(1.665, part.max() * 1.2, "the fast run", ha="center", fontsize=9, color="#8a6100")
ax.set_yticks(range(2), [r[1] for r in rows]); ax.set_xlim(0, 5); ax.set_xlabel("Time in the excerpt (seconds)"); ax.spines["left"].set_visible(False); ax.tick_params(left=False)
save(fig, "1-hits/hits.png")

# 2. Tempo from 15 seconds against tempo from the song
fig, ax = plt.subplots(figsize=(7.5, 3))
clips = list(tempo["clips"])
for y, clip in enumerate(clips[::-1]):
    song = tempo["songs"][clip.split("-")[0]]
    for lib, colour, dy in (("librosa", BLUE, 0.14), ("essentia", ORANGE, -0.14)):
        short = tempo["clips"][clip][lib]["bpm"]
        ax.plot([short, song[lib]], [y + dy, y + dy], color=colour, lw=1, alpha=0.5)
        ax.plot(short, y + dy, "o", color=colour, ms=6, label=f"{lib}, clip" if y == 0 else None)
        ax.plot(song[lib], y + dy, "o", mfc="white", mec=colour, ms=6, label=f"{lib}, whole song" if y == 0 else None)
ax.set_yticks(range(len(clips)), clips[::-1]); ax.set_xlabel("beats per minute"); ax.set_xlim(50, 145); ax.grid(axis="x", alpha=0.3)
ax.legend(loc="lower center", bbox_to_anchor=(0.45, 1), ncol=4, frameon=False, fontsize=8, handletextpad=0.1)
save(fig, "2-tempo/tempo.png")


# 3. Hits folded into one bar
def fold(clip, lib):
    grid, bar = tempo["clips"][clip]["grid"], tempo["clips"][clip]["essentia"]["bar"]
    table = np.zeros((3, 16))
    for row, kind in enumerate(("kick", "snare", "hat")):
        seen = {round((t - grid["first"] - bar * grid["beat"]) / (grid["beat"] / 4)) for t in drums["clips"][clip][lib][kind]["times"]}
        for step in seen:
            table[row, step % 16] += 1
    steps = np.floor((np.arange(0, 15, 0.001) - grid["first"] - bar * grid["beat"]) / (grid["beat"] / 4)).astype(int)
    return table / np.bincount(np.unique(steps) % 16, minlength=16)


fig, axes = plt.subplots(2, 2, figsize=(7.5, 3.3), sharex=True, sharey=True)
for ax, clip in zip(axes.flat, ("audio2-a", "audio4-a", "audio1-a", "audio5-a")):
    table = fold(clip, "essentia")
    image = ax.pcolormesh(np.arange(17), np.arange(4), table, cmap="Blues", vmin=0, vmax=1, edgecolors="white", lw=1)
    ax.set_title(f"{clip}, {60 / tempo['clips'][clip]['grid']['beat']:.0f} BPM", loc="left", fontsize=9)
    ax.set_yticks([0.5, 1.5, 2.5], ["kick", "snare", "hat"]); ax.set_xticks([0.5, 4.5, 8.5, 12.5], ["1", "2", "3", "4"]); ax.invert_yaxis() if ax is axes.flat[0] else None
    for s in ax.spines.values():
        s.set_visible(False)
fig.supxlabel("beat of the bar", fontsize=9)
fig.tight_layout(); fig.colorbar(image, ax=axes, label="share of bars", shrink=0.8); fig.savefig(HERE / "3-drums/bars.png", bbox_inches="tight"); plt.close(fig)
for clip in ("audio2-a", "audio4-a"):
    for lib in ("librosa no split", "essentia"):
        table = fold(clip, lib)
        for kind, sound, row in zip(("kick", "snare", "hat"), ("bd", "sd", "hh"), table):
            print(clip, f"{lib:17}", f'{kind:5} s("' + " ".join(sound if v >= 0.6 else "~" for v in row) + '")')

# 4. Pitch tracks over the spectrogram
x, rate = load("audio4-a")
size, hop = 8192, 512
starts = np.arange(0, len(x) - size, hop)
power = np.abs(np.fft.rfft(np.stack([x[s:s + size] for s in starts]) * np.hanning(size), axis=1)) ** 2
freqs, db = np.fft.rfftfreq(size, 1 / rate), 10 * np.log10(power / power[:, :60].max() + 1e-9)
fig, axes = plt.subplots(3, 1, figsize=(7.5, 5.6), sharex=True)
for ax, (key, title) in zip(axes, (("librosa_pyin", "librosa pYIN"), ("essentia_yinfft", "Essentia YinFFT"), ("essentia_melodia", "Essentia Melodia"))):
    ax.pcolormesh((starts + size / 2) / rate, freqs[:60], db[:, :60].T, cmap="Greys", vmin=-45, vmax=0, shading="nearest", rasterized=True)
    for start, end, pitch in notes["clips"]["audio4-a"][key]["notes"]:
        hz = 440 * 2 ** ((pitch - 69) / 12)
        ax.plot([start, end], [hz, hz], color=BLUE if "librosa" in key else ORANGE, lw=3, solid_capstyle="butt")
    ax.set_ylim(30, 270); ax.set_xlim(0, 8); ax.set_ylabel("Hz"); ax.set_title(title, loc="left", fontsize=9)
axes[-1].set_xlabel("seconds")
save(fig, "4-notes/notes.png")

# 5. The clip, and the two attempts
fig, axes = plt.subplots(3, 1, figsize=(7.5, 6.4), sharex=True)
for ax, (path, title) in zip(axes, (("clips/audio1-a.wav", "The recording"), ("listen/strudel/audio1-a.wav", "First version"), ("listen/strudel/audio1-a-v2.wav", "Second version"))):
    samples, rate = sf.read(HERE / path, always_2d=True)
    x, size, hop = samples.mean(axis=1), 4096, 512
    starts = np.arange(0, len(x) - size, hop)
    power = np.abs(np.fft.rfft(np.stack([x[s:s + size] for s in starts]) * np.hanning(size), axis=1)) ** 2
    ax.pcolormesh((starts + size / 2) / rate, np.fft.rfftfreq(size, 1 / rate), 10 * np.log10(power / power.max() + 1e-12).T, vmin=-75, vmax=0, cmap="magma", shading="nearest", rasterized=True)
    ax.set_yscale("symlog", linthresh=200); ax.set_ylim(30, 16000); ax.set_yticks([50, 200, 1000, 5000], ["50", "200", "1k", "5k"]); ax.set_ylabel("Hz")
    ax.axvline(10.84, color="white", lw=0.8, ls="--"); ax.set_xlim(2.5, 15); ax.set_title(title, loc="left", fontsize=9)
axes[-1].set_xlabel("seconds into the clip")
save(fig, "5-sounding-alike/versions.png")
