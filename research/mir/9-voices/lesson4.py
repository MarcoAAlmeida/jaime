# /// script
# requires-python = ">=3.11"
# dependencies = ["librosa==1.1.0", "numpy", "soundfile", "matplotlib"]
# ///
"""Chapter 9, lesson 4: consonants. Clips and a figure from the alphabet song, and four detectors tested on 50 songs.

    uv run research/mir/9-voices/consonants.py   (first: measures every syllable, writes consonants.json)
    uv run research/mir/9-voices/lesson4.py

Each detector looks at the 0.15 s before a syllable's labelled start (consonants.py). Its threshold is chosen on songs 1 to
25 and checked on songs 26 to 50. Only syllables after a vowel are used, so the sound before them is their own.
Writes c-*.mp3, consonants.png and lesson4.json.
"""
import csv
import json
from pathlib import Path

import librosa
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
CSD = HERE.parent / "audio/datasets/csd/CSD/english"
VOWELS = set("a ae ai ao au e ei eo er i ii oi oo ou u uu".split())
HISS, BUZZING_HISS, STOPS, HUMS = "s sh f th ch", "z v dh zh j", "p t k b d g", "m n"
OPEN = " ".join(sorted(VOWELS))
TESTS = [  # name, measure, the sounds it should find, the sounds it should leave alone
    ("Is there a hiss?", "hiss", HISS, OPEN + " " + HUMS),
    ("Does the sound stop?", "quiet", STOPS, OPEN + " " + HUMS),
    ("Is the voice on during the hiss?", "buzz", BUZZING_HISS, HISS),
    ("Is it a hum?", "quiet", HUMS, OPEN),
]
SONG = "en001a"  # the alphabet song
SHOWN = [("s_ii", "“C”: s, a hiss"), ("z_ii", "“Z”: z, a hiss with the voice on"), ("p_ii", "“P”: p, a stop"),
         ("b_ii", "“B”: b, a stop with the voice on"), ("m_ai", "“my”: m, a hum")]

rows = json.loads((HERE / "consonants.json").read_text(encoding="utf-8"))
kept = [r for k, r in enumerate(rows) if k and rows[k - 1]["song"] == r["song"] and rows[k - 1]["syllable"].split("_")[-1] in VOWELS]


def group(sounds, tune):
    return [r for r in kept if r["first"] in sounds.split() and (r["number"] <= 25) == tune]


out = {"syllables": len(kept), "tests": []}
for name, measure, yes, no in TESTS:
    def rates(threshold, tune):
        found = np.mean([r[measure] > threshold for r in group(yes, tune)])
        left = np.mean([r[measure] <= threshold for r in group(no, tune)])
        return found, left
    candidates = np.quantile([r[measure] for r in kept], np.linspace(0.01, 0.99, 400))
    best = max(candidates, key=lambda t: sum(rates(t, True)))
    (tf, tl), (cf, cl) = rates(best, True), rates(best, False)
    out["tests"].append({"question": name, "measure": measure, "threshold": round(float(best), 3), "finds": yes, "leaves": no,
                         "tune": {"found": round(tf, 2), "left_alone": round(tl, 2)},
                         "check": {"found": round(cf, 2), "left_alone": round(cl, 2), "n_found": len(group(yes, False)),
                                   "n_left": len(group(no, False))}})
    print(f"{name:34} check: finds {cf:.0%} of {yes}, leaves alone {cl:.0%} of the others")
(HERE / "lesson4.json").write_text(json.dumps(out, indent=1), encoding="utf-8")

# Clips and spectrograms from the alphabet song
x, rate = sf.read(CSD / "wav" / f"{SONG}.wav", always_2d=True, dtype="float32")
x = x.mean(axis=1)
table = list(csv.DictReader(open(CSD / "csv" / f"{SONG}.csv", encoding="utf-8")))
plt.rcParams.update({"font.size": 10, "axes.spines.top": False, "axes.spines.right": False})
fig, axes = plt.subplots(1, len(SHOWN), figsize=(12, 3.8), sharey=True)
for k, (ax, (syllable, label)) in enumerate(zip(axes, SHOWN)):
    row = next(r for r in table if r["syllable"] == syllable)
    a, b = float(row["start"]) - 0.25, min(float(row["end"]), float(row["start"]) + 0.45)
    part = x[int(a * rate):int(b * rate)]
    clip = part / np.abs(part).max() * 0.7
    fade = np.linspace(0, 1, int(0.02 * rate))
    clip[:len(fade)] *= fade
    clip[-len(fade):] *= fade[::-1]
    sf.write(HERE / f"c-{k + 1}.mp3", clip, rate, format="MP3", subtype="MPEG_LAYER_III")
    db = librosa.amplitude_to_db(np.abs(librosa.stft(part, n_fft=1024, hop_length=128)), ref=np.max)
    times = np.arange(db.shape[1]) * 128 / rate - 0.25
    freqs = librosa.fft_frequencies(sr=rate, n_fft=1024)
    keep = freqs <= 10000
    ax.pcolormesh(times, freqs[keep] / 1000, db[keep], vmin=-70, vmax=0, cmap="magma", shading="auto")
    ax.axvline(0, color="white", lw=1, ls="--")
    ax.set_title(label, loc="left", fontsize=9)
    ax.set_xlabel("Seconds from the vowel")
axes[0].set_ylabel("Frequency (kHz)")
fig.suptitle("Just before each vowel (dashed line): a hiss, a gap, or a hum", x=0.01, ha="left")
fig.tight_layout(); fig.savefig(HERE / "consonants.png", dpi=130, facecolor="white"); plt.close(fig)
