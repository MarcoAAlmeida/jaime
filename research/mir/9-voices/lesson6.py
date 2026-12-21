# /// script
# requires-python = ">=3.11"
# dependencies = ["librosa==1.1.0", "numpy", "scipy", "soundfile", "matplotlib", "praat-parselmouth==0.4.7"]
# ///
"""Chapter 9, lesson 6: three voice profiles. Fairuz, Gal Costa and Gilberto Gil, measured only with what lessons 1 to 5 tested.

    uv run research/mir/9-voices/lesson6.py      (after the separations of chapter 6 and lesson 5, and with VocalSet)

Range: the pitch of each separated voice, all through the song (Gil's from his lead part, leaving out 3:00 to 3:45).
Vibrato: only the held notes heard as one syllable (heard.json), placed among VocalSet's singers.
Formants: only Gil's oral "a" (lesson 3), placed among VocalSet's men singing "a" on C4.
Writes range.png, vibrato.png, gil-formants.png and lesson6.json.
"""
import json
from collections import defaultdict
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
MIR = HERE.parent
VOCALSET = MIR / "audio/datasets/vocalset/FULL"
GIL = MIR / "listen/9-voices/lead/mel_band_roformer_karaoke_aufr33_viperx_sdr_10/vocals_(Vocals)_mel_band_roformer_karaoke_aufr33_viperx_sdr_10.wav"
SINGERS = {
    "Fairuz": {"voice": MIR / "listen/6-separation/two/htdemucs/audio-6/vocals.wav", "colour": "#c8321f"},
    "Gal Costa": {"voice": MIR / "listen/6-separation/full/htdemucs/audio4/vocals.wav", "colour": "#d9730d"},
    "Gilberto Gil": {"voice": GIL, "colour": "#2b6587", "leave_out": (180, 225)},
}
CACHE = MIR / "listen/9-voices"
heard = json.loads((HERE / "heard.json").read_text(encoding="utf-8"))
out = {"range": {}, "vibrato": {}, "vocalset_vibrato": {}, "gil_formants": {}}


def seconds(clock):
    m, s = clock.split(":")
    return int(m) * 60 + float(s)


def voice(name):
    x, rate = sf.read(SINGERS[name]["voice"], always_2d=True, dtype="float32")
    return x.mean(axis=1), rate


# Range
tracks = {}
for name, s in SINGERS.items():
    path = CACHE / f"profile-{name.split()[0].lower()}.npy"
    if path.exists():
        midi = np.load(path)
    else:
        x, rate = voice(name)
        midi = held.pitch(x, rate)
        np.save(path, midi)
    if "leave_out" in s:
        a, b = (round(t / held.STEP) for t in s["leave_out"])
        midi = midi.copy()
        midi[a:b] = np.nan
    sung = midi[~np.isnan(midi)]
    jumps = int(np.sum(np.abs(np.diff(midi)) > 10))  # an octave mistake jumps about 12 semitones from one step to the next
    p5, p50, p95 = np.percentile(sung, [5, 50, 95])
    tracks[name] = sung
    out["range"][name] = {"low": librosa.midi_to_note(p5, unicode=False), "middle": librosa.midi_to_note(p50, unicode=False),
                          "high": librosa.midi_to_note(p95, unicode=False), "low_midi": round(float(p5), 2), "middle_midi": round(float(p50), 2),
                          "high_midi": round(float(p95), 2), "seconds_with_pitch": round(len(sung) * held.STEP), "octave_jumps": jumps}

# Vibrato on the notes heard as one syllable
for note in heard["notes"]:
    if note.get("syllables") != 1:
        continue
    name = note["singer"]
    x, rate = voice(name)
    at = seconds(note["at"])
    part = x[int((at - 1) * rate):int((at + 4) * rate)]
    found = held.held(held.pitch(part, rate))
    a, b, n, (r, d) = min(found, key=lambda h: abs(h[0] - 1))
    out["vibrato"].setdefault(name, []).append({"at": note["at"], "note": librosa.midi_to_note(n, unicode=False), "heard": note["heard"],
                                                "rate_hz": r, "depth_semitones": d, "seconds": round(b - a, 2)})

# VocalSet's singers: their vibrato notes, one median per singer
per = defaultdict(list)
for n in json.loads((HERE / "vibrato_test.json").read_text())["notes"]:
    if n["label"] == "vibrato" and n["rate"]:
        per[n["singer"]].append((n["rate"], n["depth"]))
out["vocalset_vibrato"] = {s: {"rate_hz": round(float(np.median([r for r, _ in v])), 2), "depth_semitones": round(float(np.median([d for _, d in v])), 2),
                               "notes": len(v)} for s, v in sorted(per.items())}

# Gil's oral "a" against VocalSet's men on C4
NASAL = {"S12"}  # ticked "a" in the form, then heard again as the nasal "ã" (lesson 2)
gil_a = [n for n in heard["gil_short_notes"] if n["syllables"] == "one" and n["vowel_heard"] == "a" and n["agree"] and n["row"] not in NASAL]
out["gil_formants"]["gil"] = [{"row": n["row"], "note": n["note"], "praat": n["praat"]} for n in gil_a]
men = []
for singer in sorted(p.name for p in VOCALSET.iterdir() if p.name.startswith("male")):
    x, rate = sf.read(next(VOCALSET.glob(f"{singer}/long_tones/straight/*_a.wav")), always_2d=True, dtype="float32")
    x = x.mean(axis=1)
    for a, b, n, _ in held.held(held.pitch(x, rate)):
        if round(n) == 60:  # C4
            part = x[int((a + 0.2) * rate):int((b - 0.2) * rate)]
            p, q = formants.by_praat(part, rate, 5000), formants.by_prediction(part, rate)
            if all(abs(u - v) / u <= 0.1 for u, v in zip(p, q)):
                men.append({"singer": singer, "praat": [round(f) for f in p]})
out["gil_formants"]["vocalset_men_c4"] = men
(HERE / "lesson6.json").write_text(json.dumps(out, indent=1, ensure_ascii=False), encoding="utf-8")
print(json.dumps({k: out[k] for k in ("range", "vibrato")}, indent=1, ensure_ascii=False))
print("VocalSet singers:", len(out["vocalset_vibrato"]), " men on C4 kept:", len(men), " Gil's a:", len(gil_a))

plt.rcParams.update({"font.size": 10, "axes.spines.top": False, "axes.spines.right": False})

# Figure 1: ranges
fig, ax = plt.subplots(figsize=(8, 2.8))
for i, (name, s) in enumerate(SINGERS.items()):
    r = out["range"][name]
    parts = np.percentile(tracks[name], np.arange(1, 100))
    ax.hist(tracks[name], bins=np.arange(40, 80, 0.25), weights=np.full(len(tracks[name]), 1 / len(tracks[name])) * 6, bottom=i, color=s["colour"], alpha=0.85)
    ax.plot([r["low_midi"], r["high_midi"]], [i - 0.12] * 2, color=s["colour"], lw=3)
    ax.plot(r["middle_midi"], i - 0.12, "o", color="white", mec=s["colour"], ms=7)
ax.set_yticks(range(len(SINGERS)), list(SINGERS))
ticks = list(range(43, 79, 5))
ax.set_xticks(ticks, [librosa.midi_to_note(t, unicode=False) for t in ticks])
ax.set_xlim(42, 78); ax.set_ylim(-0.4, len(SINGERS))
ax.set_title("Where each one sings. The line holds 90% of the time", loc="left")
fig.tight_layout(); fig.savefig(HERE / "range.png", dpi=130, facecolor="white"); plt.close(fig)

# Figure 2: vibrato
fig, ax = plt.subplots(figsize=(6.5, 4.2))
v = out["vocalset_vibrato"]
ax.scatter([s["rate_hz"] for s in v.values()], [s["depth_semitones"] for s in v.values()], color="#9aa3ad", s=30, label="VocalSet singers (their usual vibrato)")
for name, notes in out["vibrato"].items():
    for n in notes:
        if n["rate_hz"]:
            ax.scatter(n["rate_hz"], n["depth_semitones"], color=SINGERS[name]["colour"], s=70, marker="D")
            ax.annotate(f"{name}, {n['note']}", (n["rate_hz"], n["depth_semitones"]), xytext=(6, 4), textcoords="offset points", fontsize=9)
ax.set_xlabel("How fast (trembles a second)"); ax.set_ylabel("How wide (semitones from the middle)")
ax.legend(frameon=False, fontsize=8, loc="lower right")
ax.set_title("Vibrato, on the notes heard as one syllable", loc="left")
fig.tight_layout(); fig.savefig(HERE / "vibrato.png", dpi=130, facecolor="white"); plt.close(fig)

# Figure 3: Gil's "a" among VocalSet's men
fig, ax = plt.subplots(figsize=(5.5, 4.2))
ax.scatter([m["praat"][1] for m in men], [m["praat"][0] for m in men], color="#9aa3ad", s=40, label="VocalSet men, “a” on C4")
ax.scatter([n["praat"][1] for n in gil_a], [n["praat"][0] for n in gil_a], color="#2b6587", s=60, marker="D", label="Gilberto Gil, “a”, A3 to E4")
ax.set_xlabel("F2 (Hz)"); ax.set_ylabel("F1 (Hz)")
ax.legend(frameon=False, fontsize=8, loc="lower right")
ax.set_title("The same vowel, “a”", loc="left")
fig.tight_layout(); fig.savefig(HERE / "gil-formants.png", dpi=130, facecolor="white"); plt.close(fig)
