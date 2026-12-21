# /// script
# requires-python = ">=3.11"
# dependencies = ["librosa==1.1.0", "numpy", "scipy", "soundfile"]
# ///
"""Chapter 9, lesson 4: measures the sound just before each syllable of the Children's Song Dataset.

    uv run research/mir/9-voices/consonants.py      (with the CSD in audio/datasets; caches in listen/9-voices/csd-l4)

For every syllable of the 50 English songs (the "a" key of each): the labelled start is where the vowel begins, so the
consonant, if any, sits just before it. In BEFORE seconds before the start we measure:
  hiss   the largest share of the sound's power above HISS_HZ (a hiss is high and has no harmonics)
  quiet  how much quieter the quietest moment is than the vowel that follows, in dB (a p, t or k closes the mouth)
  buzz   the share of that time pYIN hears a pitch (the vocal folds are on)
Writes consonants.json: one row per syllable, with its first sound from the dataset's spelling.
"""
import csv
import json
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
CSD = HERE.parent / "audio/datasets/csd/CSD/english"
CACHE = HERE.parent / "listen/9-voices/csd-l4"
RATE, HOP, N_FFT = 22050, 128, 1024
STEP = HOP / RATE
BEFORE, HISS_HZ = 0.15, 4000


def tracks(song):
    """Per frame: share of power above HISS_HZ, loudness in dB, and whether a pitch is heard. Cached."""
    path = CACHE / f"{song}.npz"
    if path.exists():
        d = np.load(path)
        return d["hiss"], d["db"], d["voiced"]
    x, rate = sf.read(CSD / "wav" / f"{song}.wav", always_2d=True, dtype="float32")
    x = librosa.resample(x.mean(axis=1), orig_sr=rate, target_sr=RATE)
    power = np.abs(librosa.stft(x, n_fft=N_FFT, hop_length=HOP)) ** 2
    freqs = librosa.fft_frequencies(sr=RATE, n_fft=N_FFT)
    hiss = power[freqs > HISS_HZ].sum(0) / (power.sum(0) + 1e-12)
    db = 10 * np.log10(power.sum(0) + 1e-12)
    _, voiced, _ = librosa.pyin(x, fmin=150, fmax=800, sr=RATE, frame_length=N_FFT, hop_length=HOP)
    n = min(len(hiss), len(voiced))
    CACHE.mkdir(parents=True, exist_ok=True)
    np.savez(path, hiss=hiss[:n], db=db[:n], voiced=voiced[:n])
    return hiss[:n], db[:n], voiced[:n]


def main():
    rows = []
    for table in sorted(CSD.glob("csv/*a.csv")):
        song = table.stem
        hiss, db, voiced = tracks(song)
        smooth = np.convolve(hiss, np.ones(3) / 3, mode="same")
        for k, row in enumerate(csv.DictReader(open(table, encoding="utf-8"))):
            start, end = float(row["start"]), float(row["end"])
            i, j = int((start - BEFORE) / STEP), int(start / STEP)
            m = int((start + end) / 2 / STEP)
            if i < 0 or j <= i:
                continue
            vowel_db = np.median(db[m - 4:m + 5])
            rows.append({"song": song, "number": int(song[2:5]), "syllable": row["syllable"], "first": row["syllable"].split("_")[0],
                         "start": start, "hiss": round(float(smooth[i:j].max()), 4),
                         "quiet": round(float(vowel_db - db[i:j].min()), 1), "buzz": round(float(voiced[i:j].mean()), 3)})
        print(song, len(rows))
    (HERE / "consonants.json").write_text(json.dumps(rows), encoding="utf-8")


if __name__ == "__main__":
    main()
