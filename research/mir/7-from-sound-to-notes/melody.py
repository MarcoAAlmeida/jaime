# /// script
# requires-python = ">=3.11"
# dependencies = ["librosa==1.1.0", "soundfile", "matplotlib"]
# ///
"""The melody of a separated voice: its pitch, its notes, and a Strudel pattern.

    uv run research/mir/7-from-sound-to-notes/melody.py      (after Demucs on the whole song, chapter 6)

Writes melody.json, melody.png, and listen/7-notes/*.wav: the pitch as a whistle, the notes as a tone.
"""
import json
import sys
from pathlib import Path

import librosa
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import soundfile as sf
from scipy.ndimage import median_filter

HERE = Path(__file__).resolve().parent
MIR = HERE.parent
RATE, HOP, START, SECONDS = 44100, 256, 15, 30
OUT = MIR / "listen" / "7-notes"
OUT.mkdir(parents=True, exist_ok=True)

voice, rate = sf.read(MIR / "listen/6-separation/full/htdemucs/audio4/vocals.wav", always_2d=True, dtype="float32")
assert rate == RATE
voice = voice[START * RATE:(START + SECONDS) * RATE].mean(axis=1)

hz, voiced, _ = librosa.pyin(voice, sr=RATE, fmin=130, fmax=1050, frame_length=2048, hop_length=HOP)
loud = librosa.feature.rms(y=voice, frame_length=2048, hop_length=HOP)[0]
loud = 20 * np.log10(loud / np.percentile(loud, 95) + 1e-6)
hz = np.where(voiced & (loud > -30), hz, np.nan)
times = librosa.times_like(hz, sr=RATE, hop_length=HOP)
pitch = librosa.hz_to_midi(hz)
tuning = float(np.nanmedian((pitch - np.round(pitch))))

# The notes: the nearest semitone to the median over a fifth of a second, which flattens the vibrato
half = int(0.1 * RATE / HOP)
steady = np.full(len(pitch), -1.0)
for i in np.flatnonzero(~np.isnan(pitch)):
    steady[i] = np.round(np.nanmedian(pitch[max(0, i - half):i + half + 1]))
steady = median_filter(steady, size=int(0.07 * RATE / HOP) | 1)
notes, first = [], 0
for i in range(1, len(steady) + 1):
    if i == len(steady) or steady[i] != steady[first]:
        if steady[first] > 0 and (i - first) * HOP / RATE >= 0.08:
            notes.append((first * HOP / RATE, i * HOP / RATE, int(steady[first])))
        first = i

# A sound more than 9 semitones from the rest is a breath or a consonant, not a note
middle = np.median([p for _, _, p in notes])
notes = [n for n in notes if abs(n[2] - middle) <= 9]

# On the grid of chapter 2: 16th notes, bars of four beats
grid = json.loads((MIR / "2-tempo/tempo.json").read_text(encoding="utf-8"))["clips"]["audio4-a"]["grid"]
step = grid["beat"] / 4
offset = (START - grid["first"]) / step  # steps from the grid's first beat to the clip's start
bar0 = int(np.floor(offset / 16)) * 16
cells = {}
for a, b, p in notes:
    s, e = round(a / step + offset) - bar0, round(b / step + offset) - bar0
    for k in range(s, max(e, s + 1)):
        cells[k] = (s, p)
bars = int(np.ceil((max(cells) + 1) / 16))
name = lambda m: librosa.midi_to_note(m, unicode=False).lower()
lines = []
for bar in range(bars):
    row, k = [], bar * 16
    while k < bar * 16 + 16:
        n = 1
        while k + n < bar * 16 + 16 and cells.get(k + n) == cells.get(k):
            n += 1
        word = name(cells[k][1]) if k in cells else "~"
        row.append(word if n == 1 else f"{word}@{n}"); k += n
    lines.append("[" + " ".join(row) + "]")
begin = bar0 * step + grid["first"]  # seconds into the song where the pattern's first bar starts

t = np.arange(SECONDS * RATE) / RATE
on = np.interp(t, times, (~np.isnan(hz)).astype(float))
filled = np.interp(times, times[~np.isnan(hz)], hz[~np.isnan(hz)])
phase = 2 * np.pi * np.cumsum(np.interp(t, times, filled)) / RATE
level = np.interp(t, times, 10 ** (np.clip(loud, -40, 3) / 20))
whistle = 0.3 * np.convolve(on * level, np.ones(441) / 441, "same") * (np.sin(phase) + 0.3 * np.sin(2 * phase) + 0.1 * np.sin(3 * phase))
tone = np.zeros_like(t)
for a, b, p in notes:
    i, j = int(a * RATE), int(b * RATE); u = t[:j - i]; f = librosa.midi_to_hz(p)
    tone[i:j] = 0.25 * np.minimum(1, np.minimum(u, u[-1] - u) / 0.01) * sum(np.sin(2 * np.pi * f * k * u) / k ** 2 for k in (1, 2, 3))
for title, y in (("whistle", whistle), ("notes", tone)):
    sf.write(OUT / f"azul {title}.wav", y, RATE, subtype="PCM_16")
    sf.write(HERE / f"{title}.mp3", y, RATE, format="MP3", subtype="MPEG_LAYER_III")

# The singer and the band, on one volume scale
parts = {p: sf.read(MIR / f"listen/6-separation/full/htdemucs/audio4/{p}.wav", always_2d=True)[0][START * RATE:(START + SECONDS) * RATE] for p in ("vocals", "drums", "bass", "other")}
gain = 0.7 / np.abs(sum(parts.values())).max()
for title, y in (("voice", parts["vocals"]), ("band", parts["drums"] + parts["bass"] + parts["other"])):
    sf.write(HERE / f"{title}.mp3", np.clip(y * gain, -1, 1), RATE, format="MP3", subtype="MPEG_LAYER_III")

fig, ax = plt.subplots(figsize=(7.5, 3.6))
for i, (a, b, p) in enumerate(notes):
    ax.barh(p, b - a, left=a, height=1, color="#f2c14e", alpha=0.75, label="notes" if i == 0 else None)
ax.plot(times, pitch, color="#c8321f", lw=1.1, label="pitch of the voice")
low, high = min(n[2] for n in notes) - 2, max(n[2] for n in notes) + 3
ax.set_ylim(low, high); ax.set_xlim(0, SECONDS); ax.set_yticks(range(low + 1, high, 2), [librosa.midi_to_note(m) for m in range(low + 1, high, 2)])
ax.set_xlabel("Time in the excerpt (seconds)"); ax.set_ylabel("Note"); ax.spines[["top", "right"]].set_visible(False); ax.legend(loc="upper center", bbox_to_anchor=(0.5, 1.15), ncols=2, frameon=False)
fig.tight_layout(); fig.savefig(HERE / "melody.png", dpi=130)

(HERE / "melody.json").write_text(json.dumps({"notes": notes, "bars": lines, "beat": grid["beat"], "begin": begin}), encoding="utf-8")
print(f"{len(notes)} notes; voice heard {100 * np.mean(~np.isnan(hz)):.0f}% of the time; tuning {100 * tuning:+.0f} cents; pattern starts at {begin:.2f} s of the song")
print(" ".join(name(p) for _, _, p in notes)); print("\n".join(lines))
