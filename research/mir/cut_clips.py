# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "soundfile"]
# ///
"""Cut the clips listed in clips.csv from audio/ into clips/ (WAV, 24-bit).

    uv run research/mir/cut_clips.py

Sample rate and channels stay as in the source. Some MP3s decode above full
scale; those clips are turned down to fit, never clipped, and the gain is printed.
Also writes sources.sha256, which pins down the exact files used.
"""
import csv
import hashlib
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).parent
(HERE / "clips").mkdir(exist_ok=True)


def seconds(text: str) -> float:
    total = 0.0
    for part in text.split(":"):
        total = total * 60 + float(part)
    return total


rows = list(csv.DictReader((HERE / "clips.csv").open(encoding="utf-8")))
for row in rows:
    with sf.SoundFile(HERE / "audio" / row["source"]) as source:
        rate = source.samplerate
        first, count = round(seconds(row["start"]) * rate), round(float(row["seconds"]) * rate)
        # Decode from the start: seeking inside an MP3 is not sample-accurate.
        samples = source.read(first + count, always_2d=True)[first:]
    if len(samples) < count:
        raise SystemExit(f"{row['clip']}: the source ends before the clip does")
    peak = float(np.abs(samples).max())
    gain = min(1.0, 0.99 / peak) if peak else 1.0
    sf.write(HERE / "clips" / f"{row['clip']}.wav", samples * gain, rate, subtype="PCM_24")
    print(f"{row['clip']}  {row['start']}  {count / rate:.2f} s  {rate} Hz  gain {20 * np.log10(gain):.1f} dB")

names = sorted({row["source"] for row in rows})
lines = [f"{hashlib.sha256((HERE / 'audio' / n).read_bytes()).hexdigest()}  {n}\n" for n in names]
(HERE / "sources.sha256").write_text("".join(lines), encoding="utf-8", newline="\n")
