# /// script
# requires-python = "==3.14.*"
# dependencies = ["librosa==1.1.0", "essentia==2.1b6.dev1438", "soundfile", "scipy"]
# ///
"""Chapter 6: the tests of chapters 3 and 4 again, on the parts Demucs separated.

    uv run research/mir/6-separation/separation.py      (Linux or WSL, after chapter 4 and Demucs)

The rule and the trackers are the ones from those chapters, unchanged: only the input differs.
Writes separation.json, and listen/6-separation/results/*.wav with the labels and notes found.
"""
import json
import sys
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(HERE), str(HERE / "3-drums"), str(HERE / "4-notes")]
import drums
import notes
import synthetic
from common import CLIPS, RATE, f_measure, load

PARTS, RESULTS = HERE / "listen" / "6-separation" / "htdemucs", HERE / "listen" / "6-separation" / "results"
RESULTS.mkdir(parents=True, exist_ok=True)
TRACKERS = [notes.librosa_pyin, notes.essentia_yinfft, notes.essentia_melodia]
ENTER = 10.75  # the drums of audio1-a


def part(clip, name):
    samples, rate = sf.read(PARTS / clip / f"{name}.wav", always_2d=True, dtype="float32")
    mono = samples.mean(axis=1)
    return np.ascontiguousarray(mono if rate == RATE else librosa.resample(mono, orig_sr=rate, target_sr=RATE), dtype=np.float32)


def score(found, key):
    """(right, of, wrong): same note, starting within 70 ms."""
    same = lambda a, b: abs(a[0] - b[0]) < 0.07 and a[2] == b[2]
    return sum(any(same(f, k) for f in found) for k in key), len(key), sum(not any(same(f, k) for k in key) for f in found)


out = {"bass": {}, "loop": {}, "drums": {}}

print("1. bass of audio1-a: right, of, wrong")
key = [n for n in notes.riff() if n[0] < 14.9]
for source, x in (("mix", load("audio1-a")), ("bass part", part("audio1-a", "bass"))):
    for track in TRACKERS:
        found = notes.to_notes(track(x))
        row = [score([f for f in found if a <= f[0] < b], [k for k in key if a <= k[0] < b]) for a, b in ((0, ENTER), (ENTER, 15))]
        out["bass"].setdefault(source, {})[track.__name__] = {"before": row[0], "after": row[1], "notes": found}
        print(f"   {source:10} {track.__name__:17} before the drums {row[0]}   after {row[1]}")
        sf.write(RESULTS / f"audio1-a {source} {track.__name__}.wav", notes.tone(found, 15 * RATE), RATE, subtype="PCM_16")

print("2. the loop: bass covered, right; drum labels precision, recall")
x, truth, line, _ = synthetic.loop()
for source, b, d in (("mix", x, x), ("separated", part("loop", "bass"), part("loop", "drums"))):
    out["loop"][source] = {}
    for track in TRACKERS:
        hz = track(b); real = notes.frames(line, len(hz)); both, same, _ = notes.compare(notes.midi(hz), real)
        covered = both * len(hz) / (~np.isnan(real)).sum()
        out["loop"][source][track.__name__] = [float(covered), same]
        print(f"   {source:10} {track.__name__:17} covered {covered:.2f} right {same:.2f}")
    real = truth | {"hat": [t for t in truth["hat"] if min(abs(t - s) for s in truth["snare"]) > 0.05]}
    for name, find in drums.SOURCES.items():
        found = drums.label(*find(d)); row = {k: f_measure(found[k], real[k]) for k in drums.KINDS}
        out["loop"][source][name] = row
        print(f"   {source:10} {name:17} " + "  ".join(f"{k} P {row[k][0]:.2f} R {row[k][1]:.2f}" for k in drums.KINDS))
        if name == "essentia":
            drums.play(f"6-separation/results/loop {source} labels.wav", found, len(d) / RATE)

print("3. drum labels on real clips, from Essentia")
tempo = json.loads((HERE / "2-tempo" / "tempo.json").read_text())["clips"]
for clip in ("audio1-a", "audio2-a", "audio4-a", "audio5-a"):
    grid = tempo[clip]["grid"]; grid = (grid["first"], grid["beat"], grid["fit"])
    for source, x in (("mix", load(clip)), ("drums part", part(clip, "drums"))):
        found = drums.label(*drums.SOURCES["essentia"](x)); row = {}
        for kind in drums.KINDS:
            bars = drums.steps(found[kind], grid, tempo[clip]["essentia"]["bar"])
            row[kind] = {"times": found[kind], "repeats": drums.repeats(bars), "chance": float(np.mean([drums.repeats(bars, s) for s in range(1, 16)]))}
        out["drums"].setdefault(clip, {})[source] = row
        print(f"   {clip} {source:10} " + "  ".join(f"{k} {len(row[k]['times']):3} repeats {row[k]['repeats']:.2f} ({row[k]['chance']:.2f})" for k in drums.KINDS)
              + (f"   before the drums enter: {sum(t < ENTER for k in drums.KINDS for t in found[k])}" if clip == "audio1-a" else ""))
        drums.play(f"6-separation/results/{clip} {source} labels.wav", found, 15)
        share = np.bincount([p for b in drums.steps(found["hat"], grid, tempo[clip]["essentia"]["bar"]).values() for p in b], minlength=16)
Path(__file__).with_name("separation.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
