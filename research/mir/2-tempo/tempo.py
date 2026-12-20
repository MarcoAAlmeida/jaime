# /// script
# requires-python = "==3.14.*"
# dependencies = ["librosa==1.1.0", "essentia==2.1b6.dev1438", "soundfile"]
# ///
"""Chapter 2: tempo, beats and a guess at the bar line, from both libraries.

    uv run research/mir/2-tempo/tempo.py      (Linux or WSL)

Writes tempo.json, and listen/2-tempo/*.wav with a click on every beat
(higher on the guessed first beat of the bar). Needs 1-hits/hits.json.
"""
import json
import sys
from pathlib import Path

import essentia
import essentia.standard as es
import librosa
import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import synthetic
from common import CLIPS, HERE, RATE, f_measure, fit_grid, listen, load, matches

essentia.log.warningActive = False
essentia.log.infoActive = False


def librosa_beats(x):
    tempo, beats = librosa.beat.beat_track(y=x, sr=RATE, units="time")
    return float(np.atleast_1d(tempo)[0]), beats


def essentia_beats(x):
    bpm, beats, confidence, _, _ = es.RhythmExtractor2013(method="multifeature")(x)
    return float(bpm), beats, float(confidence)


def even(beats):
    """Spread of the beat intervals, as a share of their mean: 0 is a metronome."""
    gaps = np.diff(beats)
    return float(np.std(gaps) / np.mean(gaps)) if len(gaps) else 0.0


def bar_start(x, beats):
    """Which beat in four has the most new bass energy, and by how much it leads the next best."""
    hop = 256
    power = np.abs(librosa.stft(x, n_fft=2048, hop_length=hop)) ** 2
    low = np.log1p(power[librosa.fft_frequencies(sr=RATE, n_fft=2048) < 150].sum(axis=0))
    rise = np.maximum(0, np.diff(low, prepend=low[0]))
    at = [rise[max(0, int((b - 0.05) * RATE / hop)):int((b + 0.07) * RATE / hop) + 1].sum() for b in beats]
    means = [float(np.mean(at[k::4])) if at[k::4] else 0.0 for k in range(4)]
    order = np.argsort(means)[::-1]
    return int(order[0]), means[order[0]] / max(1e-9, means[order[1]])


def song(path):
    samples, rate = sf.read(path, always_2d=True, dtype="float32")
    mono = samples.mean(axis=1)
    mono = librosa.resample(mono, orig_sr=rate, target_sr=RATE) if rate != RATE else mono
    return np.ascontiguousarray(mono[:RATE * 240], dtype=np.float32)


out = {"clips": {}, "songs": {}}
x, _, _, truth = synthetic.loop()
for name, found in (("librosa", librosa_beats(x)), ("essentia", essentia_beats(x))):
    p, r, f = f_measure(found[1], truth, 0.07)
    phase, lead = bar_start(x, found[1])
    print(f"synthetic ({synthetic.BPM:.0f})  {name:9} {found[0]:6.1f} BPM  beats F {f:.2f}  first bar line at {found[1][phase]:.2f}, truth {truth[0]:.2f} + bars of {240 / synthetic.BPM:.2f}")
    out.setdefault("synthetic", {})[name] = {"bpm": found[0], "f": f}

for name in CLIPS:
    x = load(name)
    (lt, lb), (et, eb, conf) = librosa_beats(x), essentia_beats(x)
    row = {"librosa": {"bpm": lt, "beats": [float(b) for b in lb], "spread": even(lb)},
           "essentia": {"bpm": et, "beats": [float(b) for b in eb], "spread": even(eb), "confidence": conf},
           "percival": float(es.PercivalBpmEstimator()(x)),
           "agreement": 2 * matches(lb, eb, 0.07) / (len(lb) + len(eb))}
    for lib in ("librosa", "essentia"):
        beats = row[lib]["beats"]
        phase, lead = bar_start(x, beats)
        row[lib] |= {"bar": phase, "bar_lead": lead}
        listen(f"2-tempo/{name} {lib}.wav", x, beats, accents=beats[phase::4])
    out["clips"][name] = row
    print(f"{name}  librosa {lt:6.1f} (spread {even(lb):.3f}, bar lead {row['librosa']['bar_lead']:.2f})   essentia {et:6.1f} (spread {even(eb):.3f}, confidence {conf:.1f}, bar lead {row['essentia']['bar_lead']:.2f})   percival {row['percival']:6.1f}   beats agree {row['agreement']:.2f}")

print("do the hits of chapter 1 sit on a 16th-note grid?  (chance: as many hits at random times)")
hits, rng = json.loads((HERE / "1-hits" / "hits.json").read_text())["clips"], np.random.default_rng(0)
for name in CLIPS:
    row, a, b = out["clips"][name], np.array(hits[name]["librosa_default"]), np.array(hits[name]["essentia_default"])
    a, b = a - 0.010, b + 0.013  # each library's offset, measured in chapter 1
    shared = [t for t in a if np.abs(b - t).min() <= 0.05]  # so that neither library's own finds shape the grid
    grid = fit_grid(row["essentia"]["beats"], row["essentia"]["bpm"], shared)
    chance = float(np.mean([fit_grid(row["essentia"]["beats"], row["essentia"]["bpm"], rng.uniform(0, 15, len(shared)))[2] for _ in range(40)]))
    alone = {"librosa only": [t for t in a if np.abs(b - t).min() > 0.05], "essentia only": [t for t in b if np.abs(a - t).min() > 0.05]}
    on = lambda times: float(np.mean([abs((t - grid[0]) / (grid[1] / 4) - round((t - grid[0]) / (grid[1] / 4))) < 0.2 for t in times])) if len(times) else None
    row["grid"] = {"first": grid[0], "beat": grid[1], "fit": grid[2], "chance": chance, "alone": {k: [len(v), on(v)] for k, v in alone.items()}}
    print(f"{name}  {60 / grid[1]:6.1f} BPM  fit {grid[2]:.2f} (chance {chance:.2f})  " + "  ".join(f"{k}: {len(v)}, on a step {on(v) if v else float('nan'):.2f}" for k, v in alone.items()) + "  (by luck 0.40)")

# A steady click at the grid's tempo, and at the one a straight line through Essentia's beats gives
x, row = load("audio5-a"), out["clips"]["audio5-a"]
first, beat, beats = row["grid"]["first"], row["grid"]["beat"], row["essentia"]["beats"]
start = first - np.floor(first / beat) * beat
row["steady"] = {"grid": [float(t) for t in np.arange(start, 14.95, beat)],
                 "line": [float(t) for t in np.arange(start, 14.95, np.polyfit(np.arange(len(beats)), beats, 1)[0])]}
for name, times in row["steady"].items():
    listen(f"2-tempo/audio5-a steady {name}.wav", x, times)
    print(f"audio5-a steady {name}: {60 / (times[1] - times[0]):.1f} BPM, last click {times[-1]:.2f}")

print("first four minutes of each song")
for path in sorted((HERE / "audio").glob("*.mp3")):
    x = song(path)
    (lt, _), (et, _, conf) = librosa_beats(x), essentia_beats(x)
    out["songs"][path.stem] = {"librosa": lt, "essentia": et, "confidence": conf, "percival": float(es.PercivalBpmEstimator()(x))}
    print(path.stem, {k: round(v, 1) for k, v in out["songs"][path.stem].items()})
Path(__file__).with_name("tempo.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
