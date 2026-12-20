# /// script
# requires-python = ">=3.11"
# dependencies = ["librosa==1.1.0", "numpy", "scipy", "soundfile"]
# ///
"""Chapter 9, lesson 1: find the notes a singer holds, and measure their vibrato.

    uv run research/mir/9-voices/held.py test        a made-up voice whose answer we know
    uv run research/mir/9-voices/held.py FILE ...    any recording of one voice

A held note is a stretch of at least MIN_SECONDS where the pitch, once its vibrato is smoothed
away, stays within TOLERANCE semitones of one note, and the sound doesn't change as it does at a consonant.
"""
import sys

import librosa
import numpy as np
import soundfile as sf
from scipy.signal import butter, find_peaks, sosfiltfilt

RATE, HOP = 22050, 128           # 172 pitch values a second: enough to follow a vibrato
STEP = HOP / RATE
MIN_SECONDS, TOLERANCE = 0.8, 0.5    # vibrato_test.py: cut to 0.8 s, 82% of vibrato rates stay within 0.5 Hz
SMOOTH_HZ = 3                    # a vibrato is faster than this; a change of note is slower
FRAME = 1024                     # 46 ms. Longer windows average part of a vibrato away: 2048 measured 75% of its depth
NO_VIBRATO = 0.45                # semitones. From VocalSet (vibrato_test.py): straight singing wobbles too, a median 0.25
SPLIT = 12                       # split where the sound changes this much. Chosen on children's songs and VocalSet (csd_test.py):
DRUM_WINDOW = 0.025               # seconds. While Gal Costa sings, 51% of the changes fall this close to a drum hit; 20% by chance
WIDTH = 9                        # mel bands each band is compared with, so that vibrato doesn't count as a change


def pitch(x, rate, fmin=65, fmax=1050):
    """Semitones (MIDI numbers) for every step, NaN where there is no clear, loud enough pitch."""
    y = librosa.resample(x, orig_sr=rate, target_sr=RATE) if rate != RATE else x
    f0, voiced, _ = librosa.pyin(y, sr=RATE, fmin=fmin, fmax=fmax, frame_length=FRAME, hop_length=HOP)
    loud = 20 * np.log10(librosa.feature.rms(y=y, frame_length=2048, hop_length=HOP)[0] + 1e-9)
    keep = voiced & (loud > np.percentile(loud, 95) - 30)
    return np.where(keep, librosa.hz_to_midi(np.where(keep, f0, 1)), np.nan)


def changes(x, rate):
    """How much the spectrum changes at every step, in median absolute deviations above its median.
    A consonant changes it, even where the loudness barely moves."""
    y = librosa.resample(x, orig_sr=rate, target_sr=RATE) if rate != RATE else x
    mel = librosa.power_to_db(librosa.feature.melspectrogram(y=y, sr=RATE, hop_length=HOP, n_fft=1024))
    flux = librosa.onset.onset_strength(S=mel, lag=2, max_size=WIDTH)
    middle = np.median(flux)
    return (flux - middle) / (np.median(np.abs(flux - middle)) + 1e-9)


def drum_hits(x, rate):
    """Times of the hits in a separated drums part. Some drums stay in a separated voice, and change its sound."""
    return librosa.onset.onset_detect(y=x, sr=rate, units="time", hop_length=256)


def split_at_changes(midi, change, height, drums=()):
    """Cuts the pitch where the sound changes by `height` or more, as at a consonant between syllables,
    unless a drum hits within DRUM_WINDOW seconds."""
    midi = midi.copy()
    n = min(len(midi), len(change))
    peaks, _ = find_peaks(change[:n], height=height, distance=round(0.1 / STEP))
    drums = np.asarray(drums)
    peaks = [p for p in peaks if not len(drums) or np.abs(drums - p * STEP).min() > DRUM_WINDOW]
    midi[peaks] = np.nan
    return midi


def loudness(x, rate):
    """Decibels for every step. Used only by csd_test.py, which found splitting at changes of sound better."""
    y = librosa.resample(x, orig_sr=rate, target_sr=RATE) if rate != RATE else x
    return 20 * np.log10(librosa.feature.rms(y=y, frame_length=FRAME // 2, hop_length=HOP)[0] + 1e-9)


def split_at_dips(midi, loud, dip):
    """Cuts the pitch where the loudness dips by `dip` dB or more."""
    midi = midi.copy()
    n = min(len(midi), len(loud))
    dips, _ = find_peaks(-loud[:n], prominence=dip, wlen=round(0.3 / STEP))
    midi[dips] = np.nan
    return midi


def held(midi, change=None, drums=()):
    """[(start, end, note, vibrato)], times in seconds, for every held note."""
    found = []
    if change is not None and SPLIT is not None:
        midi = split_at_changes(midi, change, SPLIT, drums)
    voiced = np.r_[False, ~np.isnan(midi), False]
    for a, b in np.flatnonzero(np.diff(voiced.astype(int))).reshape(-1, 2):
        run = midi[a:b]
        if len(run) * STEP < MIN_SECONDS:
            continue
        smooth = sosfiltfilt(butter(2, SMOOTH_HZ, fs=1 / STEP, output="sos"), run) if len(run) > 15 else run
        start = 0
        while start < len(run):
            end, note = start + 1, smooth[start]
            while end < len(run) and abs(smooth[end] - np.median(smooth[start:end + 1])) <= TOLERANCE:
                end += 1
            if (end - start) * STEP >= MIN_SECONDS:
                note = float(np.median(smooth[start:end]))
                found.append((float(a + start) * STEP, float(a + end) * STEP, note, vibrato(run[start:end] - smooth[start:end])))
            start = end
    return found


def vibrato(wobble):
    """(cycles per second, semitones from the middle to a peak) of what is left after smoothing."""
    wobble = wobble - wobble.mean()
    spectrum = np.abs(np.fft.rfft(wobble * np.hanning(len(wobble)), n=8192))
    hz = np.fft.rfftfreq(8192, STEP)
    band = (hz >= 3) & (hz <= 10)
    rate = float(hz[band][spectrum[band].argmax()])
    depth = float(np.sqrt(2) * wobble.std())  # a sine of this depth has this spread
    return (round(rate, 2), round(depth, 2)) if depth >= NO_VIBRATO else (None, round(depth, 2))


def made_up():
    """A sawtooth 'voice' with known notes: (seconds, MIDI note, vibrato Hz, vibrato depth), with slides between."""
    plan = [(1.5, 69, 0, 0), (0.3, None, 0, 0), (2.0, 72, 5.5, 0.5), (0.4, 67, 0, 0), (1.2, 67, 6.5, 0.3), (2.5, 64, 5.0, 0.8)]
    curve, truth, t = [], [], 0.0
    for seconds, note, rate, depth in plan:
        n = int(seconds * RATE)
        time = np.arange(n) / RATE
        if note is None:
            curve.append(np.full(n, np.nan))
        else:
            if curve and not np.isnan(curve[-1][-1]):  # slide from the last note over 120 ms
                k = int(0.12 * RATE)
                time_slide = np.linspace(curve[-1][-1], note, k)
                curve.append(time_slide); n -= k; time = time[:n]
            curve.append(note + depth * np.sin(2 * np.pi * rate * time))
            truth.append((round(t, 2), round(t + seconds, 2), note, rate, depth))
        t += seconds
    midi = np.concatenate(curve)
    hz = np.where(np.isnan(midi), 0, librosa.midi_to_hz(np.nan_to_num(midi)))
    phase = np.cumsum(hz / RATE) % 1
    x = np.where(hz > 0, 2 * phase - 1, 0) * 0.3 + 0.002 * np.random.default_rng(0).standard_normal(len(hz))
    return x.astype(np.float32), truth


if __name__ == "__main__":
    if sys.argv[1:] == ["test"]:
        x, truth = made_up()
        print("made up:", *[f"{a:5.2f}-{b:5.2f} s  note {n}  vibrato {r} Hz, {d} st" for a, b, n, r, d in truth], sep="\n  ")
        print("found:", *[f"{a:5.2f}-{b:5.2f} s  note {n:.2f}  vibrato {v[0]} Hz, {v[1]} st" for a, b, n, v in held(pitch(x, RATE), changes(x, RATE))], sep="\n  ")
    for path in sys.argv[1:] if sys.argv[1:] != ["test"] else []:
        x, rate = sf.read(path, always_2d=True, dtype="float32")
        print(path)
        for a, b, n, v in held(pitch(x.mean(axis=1), rate), changes(x.mean(axis=1), rate)):
            print(f"  {int(a // 60)}:{a % 60:05.2f} to {b - a:.2f} s long  {librosa.midi_to_note(n, unicode=False):4} ({n:.2f})  vibrato {v[0]} Hz, {v[1]} st")
