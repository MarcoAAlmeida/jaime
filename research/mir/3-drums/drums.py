# /// script
# requires-python = "==3.14.*"
# dependencies = ["librosa==1.1.0", "essentia==2.1b6.dev1438", "soundfile"]
# ///
"""Chapter 3: label each hit as kick, snare or hi-hat with the same simple rule on both libraries.

    uv run research/mir/3-drums/drums.py      (Linux or WSL; needs 2-tempo/tempo.json)

librosa: percussive part (HPSS), then band energies. Essentia: band energies of
the full mix, as it has no such separator. Writes drums.json and listen/3-drums/*.wav.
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
from common import CLIPS, HERE, RATE, f_measure, load

essentia.log.warningActive = False
essentia.log.infoActive = False
SIZE, HOP = 1024, 256
BANDS = {"low": (30, 120), "mid": (200, 2000), "high": (6000, 16000)}
KINDS = ("kick", "snare", "hat")


def librosa_bands(x, separate=True):
    spectrum = librosa.stft(x, n_fft=SIZE, hop_length=HOP)
    if separate:
        spectrum = librosa.decompose.hpss(spectrum, margin=1.0)[1]
    power, freqs = np.abs(spectrum) ** 2, librosa.fft_frequencies(sr=RATE, n_fft=SIZE)
    return {k: power[(freqs >= a) & (freqs < b)].sum(axis=0) for k, (a, b) in BANDS.items()}


def essentia_bands(x):
    window, spectrum = es.Windowing(type="hann", size=SIZE), es.Spectrum(size=SIZE)
    energy = {k: es.EnergyBand(startCutoffFrequency=a, stopCutoffFrequency=b, sampleRate=RATE) for k, (a, b) in BANDS.items()}
    rows = [[band(s) for band in energy.values()] for s in (spectrum(window(f)) for f in es.FrameGenerator(x, frameSize=SIZE, hopSize=HOP))]
    return dict(zip(energy, np.array(rows).T))


def around(level, t, start, end):
    """The frames from `start` to `end` seconds after time t."""
    first = max(0, int((t + start) * RATE / HOP))
    return level[first:max(first + 1, int((t + end) * RATE / HOP) + 1)]


def label(hits, bands, threshold=0.25):
    """Kick: the low band jumps. Snare: the middle is still ringing 30 to 60 ms later. Hat: the top
    jumps and it is no snare. A kick can coincide with either.

    "Jumps" means reaching `threshold` of that band's strong hits in this clip.
    """
    level = {k: np.sqrt(v) for k, v in bands.items()}
    jump = {k: np.array([around(v, t, -0.01, 0.05).max() - around(v, t, -0.05, -0.02).min() for t in hits]) for k, v in level.items()}
    ring = np.array([around(level["mid"], t, 0.03, 0.06).mean() - around(level["mid"], t, -0.05, -0.02).min() for t in hits])
    big = lambda v: v >= threshold * max(1e-12, np.percentile(v, 90))
    kick, snare, top = big(jump["low"]), big(ring), big(jump["high"])
    pick = lambda mask: [float(t) for t, m in zip(hits, mask) if m]
    return {"kick": pick(kick), "snare": pick(snare & top), "hat": pick(top & ~snare)}


SOURCES = {
    "librosa": lambda x: (librosa.onset.onset_detect(y=x, sr=RATE, units="time"), librosa_bands(x)),
    "librosa no split": lambda x: (librosa.onset.onset_detect(y=x, sr=RATE, units="time"), librosa_bands(x, False)),
    "essentia": lambda x: (es.OnsetRate()(x)[0], essentia_bands(x)),
}


def steps(times, grid, bar):
    """Which 16th-note step of its bar each time falls on, as {bar number: set of steps}."""
    first, beat, _ = grid
    position = np.round((np.array(times) - (first + bar * beat)) / (beat / 4)).astype(int)
    bars = {}
    for p in position:
        bars.setdefault(int(p // 16), set()).add(int(p % 16))
    return bars


def repeats(bars, shift=0):
    """How alike neighbouring bars are (0 to 1). A nonzero shift misaligns them: the chance level."""
    scores = []
    for n in sorted(bars):
        if n + 1 in bars:
            a, b = bars[n], {(s + shift) % 16 for s in bars[n + 1]}
            scores.append(2 * len(a & b) / (len(a) + len(b)))
    return float(np.mean(scores)) if scores else 0.0


def drum_clicks(path, x, labels):
    y, t = 0.35 * x / np.abs(x).max(), np.arange(int(0.05 * RATE)) / RATE
    noise = np.random.default_rng(0).standard_normal(len(t))
    sounds = {"kick": np.sin(2 * np.pi * 110 * t) * np.exp(-t * 50), "snare": 0.35 * noise * np.exp(-t * 70), "hat": 0.5 * np.sin(2 * np.pi * 7000 * t) * np.exp(-t * 160)}
    for kind, times in labels.items():
        for time in times:
            at = int(time * RATE); part = y[at:at + len(t)]; part += 0.6 * sounds[kind][:len(part)]
    path = HERE / "listen" / path
    path.parent.mkdir(parents=True, exist_ok=True)
    sf.write(path, np.clip(y, -1, 1), RATE, subtype="PCM_16")


def play(path, labels, seconds):
    """Only the labels, each as a drum sound."""
    y, rng = np.zeros(int(seconds * RATE)), np.random.default_rng(1)
    for kind, times in labels.items():
        for time in times:
            sound, at = synthetic.hit(kind, rng), int(time * RATE)
            y[at:at + len(sound)] += sound[:max(0, len(y) - at)]
    sf.write(HERE / "listen" / path, 0.7 * y / np.abs(y).max(), RATE, subtype="PCM_16")


if __name__ == "__main__":
    tempo = json.loads((HERE / "2-tempo" / "tempo.json").read_text())["clips"]
    out = {"synthetic": {}, "clips": {}}
    for title, bass in (("drums only", False), ("drums and bass", True)):
        x, truth, _, _ = synthetic.loop(bass=bass)
        for name, source in SOURCES.items():
            found = label(*source(x))
            # a hat under a snare cannot be heard apart from it, so only the others count
            real = truth | {"hat": [t for t in truth["hat"] if min(abs(t - s) for s in truth["snare"]) > 0.05]}
            row = {k: f_measure(found[k], real[k]) for k in KINDS}
            if name == "essentia":
                out.setdefault("loop", {})[title] = {"found": found, "real": truth}
                sf.write(HERE / "listen" / "3-drums" / f"loop {title}.wav", x, RATE, subtype="PCM_16")
                play(f"3-drums/loop {title} labels.wav", found, len(x) / RATE)
            out["synthetic"].setdefault(title, {})[name] = row
            print(f"{title:15} {name:17}", "  ".join(f"{k} P {row[k][0]:.2f} R {row[k][1]:.2f}" for k in KINDS))
    for clip in CLIPS:
        x = load(clip)
        grid, bar = tempo[clip]["grid"], tempo[clip]["essentia"]["bar"]
        grid = (grid["first"], grid["beat"], grid["fit"])
        out["clips"][clip] = {"grid": grid, "bar": bar}
        print(f"{clip}: {60 / grid[1]:.1f} BPM, hits on the grid {grid[2]:.2f}")
        for name, source in SOURCES.items():
            found = label(*source(x))
            row = {}
            for kind in KINDS:
                bars = steps(found[kind], grid, bar)
                chance = float(np.mean([repeats(bars, s) for s in range(1, 16)]))
                row[kind] = {"times": found[kind], "repeats": repeats(bars), "chance": chance}
            out["clips"][clip][name] = row
            print(f"{clip:15} {name:17}", "  ".join(f"{k} {len(row[k]['times']):3} repeats {row[k]['repeats']:.2f} (chance {row[k]['chance']:.2f})" for k in KINDS))
            if name != "librosa no split":
                drum_clicks(f"3-drums/{clip} {name}.wav", x, found)
                play(f"3-drums/{clip} {name} labels.wav", found, 15)
    Path(__file__).with_name("drums.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
