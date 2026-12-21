# /// script
# requires-python = ">=3.11"
# dependencies = ["librosa==1.1.0", "numpy", "scipy", "soundfile", "praat-parselmouth==0.4.7"]
# ///
"""Chapter 9, lesson 2: where are the formants? Three ways to measure them, tested on made-up vowels.

    uv run research/mir/9-voices/formants.py test

A made-up vowel is a buzz (a sawtooth) through three resonances whose frequencies we choose: its formants.
Each method has to find the first two again, on a low note and a high one, steady and trembling.
"""
import sys

import librosa
import numpy as np
import parselmouth
from scipy.signal import find_peaks, lfilter

RATE = 22050
VOWELS = {"a": (750, 1200, 2600), "i": (300, 2300, 3000), "u": (320, 800, 2400)}  # (F1, F2, F3) in Hz, our choice
HIGHER = (3500, 4500)  # F4 and F5: a real vocal tract has a resonance about every 1,000 Hz
BANDWIDTH = 90  # Hz, each resonance


def made_up(vowel, hz, seconds=1.5, vibrato=0.0):
    """A sawtooth at `hz` through the vowel's resonances, with optional vibrato (semitones, at 5.5 Hz)."""
    t = np.arange(int(seconds * RATE)) / RATE
    f = hz * 2 ** (vibrato * np.sin(2 * np.pi * 5.5 * t) / 12)
    x = 2 * (np.cumsum(f / RATE) % 1) - 1
    for formant in VOWELS[vowel] + HIGHER:  # Klatt's resonator: a peak at the formant, and no change at 0 Hz
        r = np.exp(-np.pi * BANDWIDTH / RATE)
        B, C = 2 * r * np.cos(2 * np.pi * formant / RATE), -r * r
        x = lfilter([1 - B - C], [1, -B, -C], x)
    return (x / np.abs(x).max() * 0.5).astype(np.float32)


def by_harmonics(x, rate, hz):
    """Join the tops of the harmonics into a curve, and take its two lowest peaks."""
    spec = np.abs(np.fft.rfft(x * np.hanning(len(x)), n=1 << 16))
    freqs = np.fft.rfftfreq(1 << 16, 1 / rate)
    ks = np.arange(1, int(5000 / hz) + 1)
    tops = [20 * np.log10(spec[np.abs(freqs - k * hz) < 0.3 * hz].max() + 1e-9) for k in ks]
    grid = np.arange(hz, 5000, 10.0)
    curve = np.interp(grid, ks * hz, tops)
    peaks, _ = find_peaks(curve, prominence=3)
    return [float(grid[p]) for p in peaks[:2]], (grid, curve)


def by_prediction(x, rate, order=None):
    """Linear prediction: fit a smooth filter to the sound, and read its resonances."""
    y = librosa.resample(x, orig_sr=rate, target_sr=10000)
    y = np.append(y[0], y[1:] - 0.97 * y[:-1])  # boost the highs, as the voice's own slope hides them
    a = librosa.lpc(y * np.hamming(len(y)), order=order or 12)
    roots = [r for r in np.roots(a) if np.imag(r) > 0]
    found = sorted((np.angle(r) * 10000 / (2 * np.pi), -np.log(abs(r)) * 10000 / np.pi) for r in roots)
    return [float(f) for f, width in found if f > 90 and width < 400][:2]  # a formant is a narrow peak


def by_praat(x, rate, ceiling=5500):
    """Praat's formant tracker, median over the sound. Its manual: a ceiling of 5,500 Hz for an average woman, 5,000 Hz
    for an average man, 5 formants."""
    sound = parselmouth.Sound(x.astype(np.float64), sampling_frequency=rate)
    track = sound.to_formant_burg(max_number_of_formants=5, maximum_formant=ceiling)
    times = np.linspace(0.1, sound.duration - 0.1, 30)
    return [float(np.nanmedian([track.get_value_at_time(n, t) for t in times])) for n in (1, 2)]


def test():
    print("vowel  note  vibrato | true F1, F2  | harmonics      | prediction     | Praat")
    errors = {"harmonics": [], "prediction": [], "Praat": []}
    for vowel, (f1, f2, _) in VOWELS.items():
        for hz in (131, 262, 523):
            for vibrato in (0.0, 0.6):
                x = made_up(vowel, hz, vibrato=vibrato)
                found = {"harmonics": by_harmonics(x, RATE, hz)[0], "prediction": by_prediction(x, RATE), "Praat": by_praat(x, RATE)}
                for name, f in found.items():
                    f = (f + [np.nan, np.nan])[:2]
                    errors[name].append(max(abs(f[0] - f1) / f1, abs(f[1] - f2) / f2))
                print(f"  {vowel}    {librosa.hz_to_note(hz, unicode=False):4}  {vibrato:.1f}   | {f1:4} {f2:4}    | "
                      + " | ".join(f"{(found[n] + [np.nan, np.nan])[0]:5.0f} {(found[n] + [np.nan, np.nan])[1]:5.0f}  " for n in found))
    for name, e in errors.items():
        e = np.array(e)
        print(f"{name:11}: both formants within 10% in {np.mean(e <= 0.10):.0%} of the cases")


if __name__ == "__main__":
    if sys.argv[1:] == ["test"]:
        test()
