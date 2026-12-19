# /// script
# requires-python = "==3.14.*"
# dependencies = ["librosa==1.1.0", "essentia==2.1b6.dev1438", "soundfile"]
# ///
"""Chapter 1: find the hits in every clip, with two detectors from each library.

    bash research/mir/run.sh research/mir/1-hits/hits.py

Writes hits.json, and listen/1-hits/*.wav with a click on every hit.
"""
import json
import sys
import time
from pathlib import Path

import essentia
import essentia.standard as es
import librosa
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import synthetic
from common import CLIPS, RATE, f_measure, listen, load, matches

essentia.log.warningActive = False


def librosa_default(x):
    return librosa.onset.onset_detect(y=x, sr=RATE, units="time")


def librosa_superflux(x):
    # SuperFlux in librosa: compare with two frames back, after a maximum filter over 3 bands
    hop = RATE // 200
    mel = librosa.feature.melspectrogram(y=x, sr=RATE, n_fft=2048, hop_length=hop, fmin=27.5, fmax=16000, n_mels=138)
    curve = librosa.onset.onset_strength(S=librosa.power_to_db(mel, ref=np.max), sr=RATE, hop_length=hop, lag=2, max_size=3)
    return librosa.onset.onset_detect(onset_envelope=curve, sr=RATE, hop_length=hop, units="time")


def essentia_default(x):
    return es.OnsetRate()(x)[0]


def essentia_superflux(x):
    return es.SuperFluxExtractor()(x)


DETECTORS = [librosa_default, librosa_superflux, essentia_default, essentia_superflux]

if __name__ == "__main__":
    out = {"clips": {}, "synthetic": {}}
    x, times, _, _ = synthetic.loop()
    truth = sorted({round(t, 6) for part in times.values() for t in part})
    print(f"synthetic: {len(truth)} hits")
    for detect in DETECTORS:
        detect(x)  # first call compiles; do not time it
        found = [float(t) for t in detect(x)]
        off = [min((f - t for f in found), key=abs) for t in truth]
        off = [1000 * o for o in off if abs(o) <= 0.05]
        p, r, f = f_measure(found, truth)
        out["synthetic"][detect.__name__] = {"precision": p, "recall": r, "f": f, "offset_ms": float(np.median(off))}
        print(f"  {detect.__name__:20} found {len(found):3}  precision {p:.2f}  recall {r:.2f}  offset {np.median(off):+.0f} ms")
    for name in CLIPS:
        x, row = load(name), {}
        for detect in DETECTORS:
            start = time.perf_counter()
            row[detect.__name__] = [round(float(t), 4) for t in detect(x)]
            took = time.perf_counter() - start
            listen(f"1-hits/{name} {detect.__name__}.wav", x, row[detect.__name__])
            out.setdefault("seconds", {}).setdefault(detect.__name__, []).append(round(took, 3))
        out["clips"][name] = row
        print(name, {k: len(v) for k, v in row.items()})
        keys = list(row)
        for i, a in enumerate(keys):
            for b in keys[i + 1:]:
                n = matches(row[a], row[b])
                print(f"    {a} / {b}: {2 * n / max(1, len(row[a]) + len(row[b])):.2f}")
    print({k: round(float(np.median(v)), 3) for k, v in out["seconds"].items()})
    Path(__file__).with_name("hits.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
