# /// script
# requires-python = ">=3.11"
# dependencies = ["librosa==1.1.0", "numpy", "scipy", "soundfile", "matplotlib", "praat-parselmouth==0.4.7"]
# ///
"""Chapter 9, lesson 3: same vowel, different singers. Why a high voice is harder to read.

    uv run research/mir/9-voices/lesson3.py      (with VocalSet in audio/datasets)

1. Made-up "a" and "u", with formants we chose, sung from C3 up to F#5: what the two tools find at each note.
2. VocalSet: every woman's "a" on her three long tones, and male5's "a" on C3, measured the same way.
Writes l3-*.mp3, fence.png, sweep.png and lesson3.json.
"""
import json
from pathlib import Path

import librosa
import matplotlib
import matplotlib.ticker

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import soundfile as sf

import formants
import held

HERE = Path(__file__).resolve().parent
VOCALSET = HERE.parent / "audio/datasets/vocalset/FULL"
AGREE, ON_NOTE = 0.10, 0.05  # tools agree within 10%; a formant "is" a harmonic within 5%
CEILING = {"male": 5000, "female": 5500}  # Praat's manual
SHOWN = [("male5", 0, "A man, C3"), ("female2", 0, "A woman, C4"), ("female2", 1, "The same woman, C5"), ("female2", 2, "The same woman, F5")]


def notes(singer):
    """The held notes of a singer's straight "a", lowest first, as (note name, Hz, sound, rate)."""
    x, rate = sf.read(next(VOCALSET.glob(f"{singer}/long_tones/straight/*_a.wav")), always_2d=True, dtype="float32")
    x = x.mean(axis=1)
    found = []
    for a, b, n, _ in held.held(held.pitch(x, rate)):
        part = x[int((a + 0.2) * rate):int((b - 0.2) * rate)]
        found.append((librosa.midi_to_note(n, unicode=False), float(librosa.midi_to_hz(n)), part, rate))
    return found


def measure(part, rate, hz, ceiling):
    praat, predicted = formants.by_praat(part, rate, ceiling), formants.by_prediction(part, rate)
    agree = all(abs(p - q) / p <= AGREE for p, q in zip(praat, predicted))
    on_note = abs(praat[0] / hz - 1) <= ON_NOTE and abs(praat[1] / (2 * hz) - 1) <= ON_NOTE
    return {"hz": round(hz), "praat": [round(f) for f in praat], "prediction": [round(f) for f in predicted], "agree": agree,
            "first_two_harmonics": on_note}


out = {"made_up": {}, "vocalset": {}}

# 1. Made-up vowels, where we know the answer
for vowel in "au":
    rows = []
    for m in range(48, 79):
        hz = float(librosa.midi_to_hz(m))
        x = formants.made_up(vowel, hz, vibrato=0.3)
        r = measure(x, formants.RATE, hz, 5500)
        r["note"] = librosa.midi_to_note(m, unicode=False)
        rows.append(r)
    out["made_up"][vowel] = {"true": list(formants.VOWELS[vowel][:2]), "notes": rows}

# 2. VocalSet
for singer in sorted(p.name for p in VOCALSET.iterdir()):
    kind = "female" if singer.startswith("female") else "male"
    if kind == "male" and singer != "male5":
        continue
    out["vocalset"][singer] = [dict(note=name, **measure(part, rate, hz, CEILING[kind])) for name, hz, part, rate in notes(singer)]
women = [n for s, ns in out["vocalset"].items() if s.startswith("female") for n in ns]
by_position = {}
for s, ns in out["vocalset"].items():
    if s.startswith("female"):
        for i, n in enumerate(ns):
            by_position.setdefault(i, []).append(n)
out["women"] = {["lowest", "middle", "highest"][i]: {"notes": len(ns), "agree": sum(n["agree"] for n in ns),
                "agree_on_first_two_harmonics": sum(n["agree"] and n["first_two_harmonics"] for n in ns),
                "names": sorted({n["note"] for n in ns})} for i, ns in by_position.items()}
(HERE / "lesson3.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
print(json.dumps(out["women"], indent=1))
for s in ("male5", "female2"):
    print(s, out["vocalset"][s])

# Clips and the fence figure
plt.rcParams.update({"font.size": 10, "axes.spines.top": False, "axes.spines.right": False})
fig, axes = plt.subplots(len(SHOWN), 1, figsize=(8, 7.5), sharex=True)
for k, (ax, (singer, i, label)) in enumerate(zip(axes, SHOWN)):
    name, hz, part, rate = notes(singer)[i]
    clip = part[:int(1.5 * rate)] / np.abs(part).max() * 0.7
    fade = np.linspace(0, 1, int(0.05 * rate))
    clip[:len(fade)] *= fade
    clip[-len(fade):] *= fade[::-1]
    sf.write(HERE / f"l3-{k + 1}.mp3", clip, rate, format="MP3", subtype="MPEG_LAYER_III")
    spec = np.abs(np.fft.rfft(part * np.hanning(len(part)), n=1 << 17))
    freqs = np.fft.rfftfreq(1 << 17, 1 / rate)
    top = 20 * np.log10(spec.max())
    keep = freqs <= 3000
    ax.plot(freqs[keep], 20 * np.log10(spec[keep] + 1e-9) - top, color="#9aa3ad", lw=0.6)
    _, (grid, curve) = formants.by_harmonics(part, rate, hz)
    ax.plot(grid[grid <= 3000], curve[grid <= 3000] - top, color="#c8321f", lw=1.8, marker="o", ms=3)
    seen = int(3000 // hz)
    ax.set_ylim(-80, 8); ax.set_yticks([])
    ax.set_title(f"{label} ({hz:.0f} Hz): {seen} harmonics below 3,000 Hz", loc="left", fontsize=10)
axes[-1].set_xlabel("Frequency (Hz)")
fig.suptitle("The same vowel, “a”: the higher the note, the fewer points the red line has", x=0.01, ha="left")
fig.tight_layout(); fig.savefig(HERE / "fence.png", dpi=130, facecolor="white"); plt.close(fig)

# The sweep figure: made-up vowels
fig, axes = plt.subplots(1, 2, figsize=(10, 4.2), sharey=True)
for ax, vowel in zip(axes, "au"):
    d = out["made_up"][vowel]
    hz = [n["hz"] for n in d["notes"]]
    ax.axhline(d["true"][0], color="#2b6587", lw=2, label="the F1 we built in")
    ax.plot(hz, hz, color="#9aa3ad", lw=1.2, ls="--", label="the note itself")
    ax.plot(hz, [n["praat"][0] for n in d["notes"]], "o", color="#c8321f", ms=4, label="F1 found by Praat")
    ax.plot(hz, [n["prediction"][0] for n in d["notes"]], "x", color="#d9730d", ms=5, label="F1 found by linear prediction")
    ax.set_xscale("log"); ax.set_xticks([131, 262, 523]); ax.set_xticklabels(["C3", "C4", "C5"])
    ax.xaxis.set_minor_formatter(matplotlib.ticker.NullFormatter())
    ax.set_title(f"Made-up “{vowel}”", loc="left"); ax.set_xlabel("The note sung")
axes[0].set_ylabel("Hz")
fig.legend(*axes[0].get_legend_handles_labels(), loc="lower center", ncol=4, fontsize=9, frameon=False)
fig.tight_layout(rect=(0, 0.07, 1, 1)); fig.savefig(HERE / "sweep.png", dpi=130, facecolor="white"); plt.close(fig)
