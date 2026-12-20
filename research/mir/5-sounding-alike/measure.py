# /// script
# requires-python = ">=3.11"
# dependencies = ["librosa==1.1.0", "soundfile"]
# ///
"""The measurements behind the second and third versions of audio1-a (RIFF_V2 and RIFF_V3 in preview.py).

    uv run research/mir/5-sounding-alike/measure.py

1. The strength of the bass's overtones. 2. Whether the riff goes on under the drums.
3. What gets louder at each 16th note once they enter. 4. What joins when the riff starts again.
"""
import sys
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from common import RATE, load

x = load("audio1-a")
CLIPS_DIR = Path(__file__).resolve().parents[1] / "clips"
START, STEP = 2.708, 60 / 118 / 4  # first note, and a 16th note, from chapters 1 and 2
RIFF = [(0, "C2"), (4, "C2"), (7, "G#1"), (10, "G#1"), (12, "G#1"), (16, "A#1"), (20, "A#1"), (23, "C2"), (26, "C2"), (28, "C2")]
OTHERS = ["F1", "G1", "G#1", "A1", "A#1", "B1", "C2", "D2", "D#2"]
SIZE = 1 << 16


def spectrum(start, seconds):
    y = x[int(start * RATE):int((start + seconds) * RATE)]
    return np.abs(np.fft.rfft(y * np.hanning(len(y)), SIZE))


def level(s, hz, width):
    return 20 * np.log10(s[int((hz - width) * SIZE / RATE):int((hz + width) * SIZE / RATE) + 1].max() + 1e-9)


print("1. overtones of the bass, dB below the first (median of the 10 notes of the first time round)")
rows = []
for step, note in RIFF:
    s, hz = spectrum(START + step * STEP + 0.02, 0.2), librosa.note_to_hz(note)
    rows.append([level(s, k * hz, 6) for k in range(1, 25)])
rows = np.array(rows) - np.array(rows)[:, :1]
print("  ", np.round(np.median(rows, axis=0)).astype(int).tolist())

for title, offset in (("2. the second time round", 32), ("   under the drums", 64)):
    best = 0
    for step, note in RIFF:
        s = spectrum(START + (offset + step) * STEP + 0.02, 0.22)
        # how far overtones 2 to 6 stand above the gaps between them
        score = {n: np.mean([level(s, h * f, 3) - (level(s, (h - 0.5) * f, 3) + level(s, (h + 0.5) * f, 3)) / 2 for h in range(2, 7)])
                 for n in OTHERS for f in [librosa.note_to_hz(n)]}
        best += max(score, key=score.get) == note
    print(f"{title}: the expected note is the best match of {len(OTHERS)} for {best} of {len(RIFF)}")

print("3. rise in dB at each 16th after the drums enter")
power, freqs = np.abs(librosa.stft(x, n_fft=1024, hop_length=128)), librosa.fft_frequencies(sr=RATE, n_fft=1024)
bands = ((30, 120), (120, 300), (300, 2000), (2000, 6000), (6000, 16000))
print("   step   " + "  ".join(f"{a}-{b}" for a, b in bands))
for k in range(32):
    i, row = int((START + (64 + k) * STEP) * RATE / 128), []
    for a, b in bands:
        e = power[(freqs >= a) & (freqs < b)].sum(axis=0)
        row.append(20 * np.log10(e[i:i + 14].max() / (e[i - 14:i - 3].min() + 1e-3)))
    print(f"   bar {k // 16 + 1} {k % 16:2}  " + "  ".join(f"{r:5.0f}" for r in row))

# The first time round the recording is almost mono. What differs between left and right after that is new.
stereo, rate = sf.read(CLIPS_DIR / "audio1-a.wav", always_2d=True, dtype="float32")
left, right = librosa.resample(stereo.T, orig_sr=rate, target_sr=RATE)
side, middle = (left - right) / 2, (left + right) / 2
print("4. the instrument that joins, from the difference between left and right")
for title, offset in (("first", 0), ("second", 32)):
    part = slice(int((START + offset * STEP) * RATE), int((START + (offset + 32) * STEP) * RATE))
    print(f"   {title} time round: difference {10 * np.log10(np.mean(side[part] ** 2) / np.mean(middle[part] ** 2)):.0f} dB against the middle")
x, rows, matches = side, [], 0
pitch, _, _ = librosa.pyin(side, sr=RATE, fmin=50, fmax=1200, frame_length=4096)
times = librosa.times_like(pitch, sr=RATE, hop_length=1024)
for step, note in RIFF:
    start = START + (32 + step) * STEP
    found = np.nanmedian(pitch[(times > start + 0.03) & (times < start + 0.2)])
    matches += round(librosa.hz_to_midi(found)) == librosa.note_to_midi(note) + 19
    s, hz = spectrum(start + 0.02, 0.2), 3 * librosa.note_to_hz(note)
    rows.append([level(s, k * hz, 6) for k in range(1, 9)])
rows = np.array(rows) - np.array(rows)[:, :1]
print(f"   a twelfth above the bass on {matches} of {len(RIFF)} notes; overtones {np.round(np.median(rows, axis=0)).astype(int).tolist()}")
