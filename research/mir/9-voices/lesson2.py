# /// script
# requires-python = ">=3.11"
# dependencies = ["librosa==1.1.0", "numpy", "scipy", "soundfile", "matplotlib", "praat-parselmouth==0.4.7"]
# ///
"""Chapter 9, lesson 2: the filter. One singer, one note, five vowels.

    uv run research/mir/9-voices/lesson2.py      (with VocalSet in audio/datasets; formants.py test checks the methods)

VocalSet's male5 holds C3 on a, e, i, o, u. For each vowel: the first two formants by Praat (ceiling 5,000 Hz, as its
manual advises for a man) and by linear prediction. A value is kept only when the two agree within AGREE.
Writes vowel-*.mp3, vowels.png, vowel-chart.png and lesson2.json.
"""
import json
from pathlib import Path

import librosa
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import soundfile as sf

import formants
import held

HERE = Path(__file__).resolve().parent
VOCALSET = HERE.parent / "audio/datasets/vocalset/FULL"
SINGER, NOTE, CEILING, AGREE = "male5", "C3", 5000, 0.10
VOWELS = "aeiou"

out, rows = {}, []
for v in VOWELS:
    path = next(VOCALSET.glob(f"{SINGER}/long_tones/straight/*_{v}.wav"))
    x, rate = sf.read(path, always_2d=True, dtype="float32")
    x = x.mean(axis=1)
    a, b, note, _ = next(h for h in held.held(held.pitch(x, rate)) if librosa.midi_to_note(h[2], unicode=False) == NOTE)
    part = x[int((a + 0.2) * rate):int((b - 0.2) * rate)]  # leave out how the note starts and ends
    hz = float(librosa.midi_to_hz(note))
    praat, predicted = formants.by_praat(part, rate, CEILING), formants.by_prediction(part, rate)
    agree = [abs(p - q) / p <= AGREE for p, q in zip(praat, predicted)]
    out[v] = {"file": path.name, "hz": round(hz, 1), "praat": [round(f) for f in praat], "prediction": [round(f) for f in predicted],
              "agree": agree}
    rows.append((v, part, rate, hz, praat, agree))
    print(f"{v}: {hz:.0f} Hz  Praat {out[v]['praat']}  prediction {out[v]['prediction']}  agree {agree}")
    clip = part[:int(1.5 * rate)] / np.abs(part).max() * 0.7
    fade = np.linspace(0, 1, int(0.05 * rate))
    clip[:len(fade)] *= fade
    clip[-len(fade):] *= fade[::-1]
    sf.write(HERE / f"vowel-{v}.mp3", clip, rate, format="MP3", subtype="MPEG_LAYER_III")
(HERE / "lesson2.json").write_text(json.dumps(out, indent=1), encoding="utf-8")

# Figure 1: each vowel's harmonics, the curve over their tops, and the formants
plt.rcParams.update({"font.size": 10, "axes.spines.top": False, "axes.spines.right": False})
fig, axes = plt.subplots(len(rows), 1, figsize=(8, 8.5), sharex=True)
for ax, (v, part, rate, hz, praat, agree) in zip(axes, rows):
    spec = np.abs(np.fft.rfft(part * np.hanning(len(part)), n=1 << 17))
    freqs = np.fft.rfftfreq(1 << 17, 1 / rate)
    db = 20 * np.log10(spec / spec.max() + 1e-9)
    keep = freqs <= 4000
    ax.plot(freqs[keep], db[keep], color="#9aa3ad", lw=0.6)
    _, (grid, curve) = formants.by_harmonics(part, rate, hz)
    curve -= 20 * np.log10(spec.max())
    ax.plot(grid[grid <= 4000], curve[grid <= 4000], color="#c8321f", lw=1.8)
    for n, (f, ok) in enumerate(zip(praat, agree), 1):
        ax.axvline(f, color="#2b6587" if ok else "#d9730d", lw=1.2, ls="-" if ok else "--")
        ax.text(f + (0 if ok else (-30 if n == 1 else 30)), 4, f"F{n}", color="#2b6587" if ok else "#d9730d", ha="center" if ok else ("right" if n == 1 else "left"), fontsize=9)
    ax.set_ylim(-80, 12); ax.set_ylabel(f"“{v}”", rotation=0, ha="right", va="center", fontsize=12)
    ax.set_yticks([])
axes[-1].set_xlabel("Frequency (Hz)")
axes[0].set_title("Same note, five vowels: the harmonics (grey) stay, the curve over them (red) changes", loc="left")
fig.tight_layout(); fig.savefig(HERE / "vowels.png", dpi=130, facecolor="white"); plt.close(fig)

# Figure 2: the five vowels placed by their first two formants
fig, ax = plt.subplots(figsize=(5.5, 4.5))
for v, part, rate, hz, praat, agree in rows:
    if all(agree):
        ax.scatter(praat[1], praat[0], s=60, color="#2b6587")
    else:  # the two methods disagree: show both, joined
        other = out[v]["prediction"]
        ax.plot([praat[1], other[1]], [praat[0], other[0]], color="#d9730d", lw=2, ls="--", marker="o")
        ax.annotate("Praat and linear prediction disagree", (other[1], other[0]), xytext=(8, -14), textcoords="offset points", fontsize=8, color="#d9730d")
    ax.annotate(f"“{v}”", (praat[1], praat[0]), xytext=(7, 4), textcoords="offset points", fontsize=12)
ax.set_xlabel("F2 (Hz)"); ax.set_ylabel("F1 (Hz)")
ax.set_title("Five vowels, placed by their first two formants", loc="left")
fig.tight_layout(); fig.savefig(HERE / "vowel-chart.png", dpi=130, facecolor="white"); plt.close(fig)
