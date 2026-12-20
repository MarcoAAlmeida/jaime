# /// script
# requires-python = ">=3.11"
# dependencies = ["librosa==1.1.0", "numpy", "scipy", "soundfile"]
# ///
"""Chapter 9: does a held note ever run from one syllable into the next? Tested on the Children's Song Dataset.

    uv run research/mir/9-voices/csd_test.py      (after downloading CSD into audio/datasets/csd)

Every English song is marked syllable by syllable. A held note crosses a syllable when a boundary between two
syllables falls inside it, more than 50 ms from its ends. Splitting a note at a consonant should stop that, without
losing the held notes that are one long syllable. Two ways to find a consonant: where the voice gets quieter, and
where its sound changes. Settings are chosen on songs 1 to 25 and checked on 26 to 50.
Writes csd_test.json.
"""
import csv
import json
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
import soundfile as sf

import held

HERE = Path(__file__).resolve().parent
CSD = HERE.parent / "audio/datasets/csd/CSD/english"
WAYS = [("none", None)] + [("quieter, dB", d) for d in (2, 3, 4, 6, 8, 10)] + [("sound changes", h) for h in (5, 8, 12, 20)]


def measure(path):
    x, rate = sf.read(path, always_2d=True, dtype="float32")
    x = x.mean(axis=1)
    return path.stem, held.pitch(x, rate), held.loudness(x, rate), held.changes(x, rate)


def score(songs, way, value):
    crossed = total = long_found = long_total = 0
    for name, midi, loud, change in songs:
        if way.startswith("quieter"):
            midi = held.split_at_dips(midi, loud, value)
        elif way == "sound changes":
            midi = held.split_at_changes(midi, change, value)
        rows = list(csv.DictReader(open(CSD / "csv" / f"{name}.csv")))
        starts = np.array([float(r["start"]) for r in rows])
        ends = np.array([float(r["end"]) for r in rows])
        bounds = [e for e, s in zip(ends[:-1], starts[1:]) if s - e < 0.1]  # syllables sung without a pause
        notes = held.held(midi)
        total += len(notes)
        crossed += sum(any(a + 0.05 < b < z - 0.05 for b in bounds) for a, z, *_ in notes)
        for s, e in zip(starts, ends):  # syllables long enough to be held notes: are they still found?
            if e - s >= held.MIN_SECONDS + 0.2:
                long_total += 1
                long_found += any(a < s + 0.3 and z > e - 0.3 for a, z, *_ in notes)
    return {"split": way, "value": value, "notes": total, "crossing": crossed, "long_syllables": long_total, "long_found": long_found}


if __name__ == "__main__":
    files = sorted((CSD / "wav").glob("*.wav"))
    with ProcessPoolExecutor() as pool:
        songs = list(pool.map(measure, files))
    tune = [s for s in songs if int(s[0][2:5]) <= 25]
    check = [s for s in songs if int(s[0][2:5]) > 25]
    out = {part: [score(group, *w) for w in WAYS] for part, group in (("tune", tune), ("check", check))}
    for part, rows in out.items():
        print(f"songs {'1 to 25' if part == 'tune' else '26 to 50'}:")
        for r in rows:
            print(f"   {r['split']:>13} {str(r['value']):>4}: {r['notes']:3} held notes, {r['crossing'] / max(1, r['notes']):4.0%} cross a syllable;"
                  f" long syllables still found {r['long_found']}/{r['long_syllables']}")
    (HERE / "csd_test.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
