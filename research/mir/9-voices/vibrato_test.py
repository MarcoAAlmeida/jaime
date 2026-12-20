# /// script
# requires-python = ">=3.11"
# dependencies = ["librosa==1.1.0", "numpy", "scipy", "soundfile"]
# ///
"""Chapter 9: does held.py tell vibrato from straight singing, on recordings labelled by the singers?

    uv run research/mir/9-voices/vibrato_test.py      (after downloading VocalSet into audio/datasets/vocalset)

For every singer, the arpeggios and the song excerpts sung straight and with vibrato, on all vowels.
1. Held notes of each label, and how many held.py says have vibrato.
2. How short a note can be: long vibrato notes are cut to shorter lengths and measured again.
Writes vibrato_test.json.
"""
import json
import re
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
import soundfile as sf

import held

HERE = Path(__file__).resolve().parent
FULL = HERE.parent / "audio/datasets/vocalset/FULL"
LABEL = {"straight": "straight", "vibrato": "vibrato", "vibrado": "vibrato"}  # one folder is misspelled


def measure(path):
    x, rate = sf.read(path, always_2d=True, dtype="float32")
    midi = held.pitch(x.mean(axis=1), rate)
    held.MIN_SECONDS = 0.6
    return str(path), midi.tolist(), held.held(midi)


if __name__ == "__main__":
    files = [p for p in FULL.glob("*/*/*/*.wav") if p.parent.parent.name in ("arpeggios", "excerpts") and p.parent.name in LABEL]
    with ProcessPoolExecutor() as pool:
        results = list(pool.map(measure, files, chunksize=4))

    notes = []
    for path, midi, found in results:
        p = Path(path)
        singer = re.match(r"(female|male)\d+", p.parts[-4]).group(0)
        for a, b, note, (rate, depth) in found:
            notes.append({"singer": singer, "context": p.parts[-3], "label": LABEL[p.parent.name], "file": p.name,
                          "start": a, "seconds": b - a, "note": note, "rate": rate, "depth": depth})

    print(f"1. {len(files)} files, {len(notes)} held notes of 0.6 s or more")
    for label in ("straight", "vibrato"):
        for longer in (0.6, 0.8, 1.0):
            group = [n for n in notes if n["label"] == label and n["seconds"] >= longer]
            said = [n for n in group if n["rate"] is not None]
            depth = np.median([n["depth"] for n in group]) if group else float("nan")
            print(f"   labelled {label:8}, {longer} s or more: {len(group):4} notes, {len(said) / max(1, len(group)):5.0%} measured as vibrato,"
                  f" median depth {depth:.2f} st" + (f", median rate {np.median([n['rate'] for n in said]):.2f} Hz" if said else ""))

    # 2. The same vibrato notes, cut shorter: does the rate stay?
    print("2. vibrato notes of 1.5 s or more, cut to the first N seconds")
    long = [n for n in notes if n["label"] == "vibrato" and n["seconds"] >= 1.5 and n["rate"] is not None]
    midi_of = {path: np.array(midi, dtype=float) for path, midi, _ in results}
    cut = {}
    for n in long:
        path = next(p for p in midi_of if p.endswith(n["file"]))
        start = round(n["start"] / held.STEP)
        run = midi_of[path][start:start + round(n["seconds"] / held.STEP)]
        from scipy.signal import butter, sosfiltfilt
        for seconds in (0.4, 0.6, 0.8, 1.0):
            part = run[:round(seconds / held.STEP)]
            smooth = sosfiltfilt(butter(2, held.SMOOTH_HZ, fs=1 / held.STEP, output="sos"), part)
            rate, depth = held.vibrato(part - smooth)
            cut.setdefault(seconds, []).append((n["rate"], rate, n["depth"], depth))
    for seconds, rows in cut.items():
        rows = np.array([[r or np.nan for r in row] for row in rows], dtype=float)
        rate_err = np.abs(rows[:, 1] - rows[:, 0])
        print(f"   {seconds} s: {len(rows)} notes, rate within 0.5 Hz of the full note in {np.nanmean(rate_err <= 0.5):.0%},"
              f" depth {np.nanmedian(rows[:, 3] / rows[:, 2]):.0%} of the full note's")

    (HERE / "vibrato_test.json").write_text(json.dumps({"notes": notes}, indent=1), encoding="utf-8")
