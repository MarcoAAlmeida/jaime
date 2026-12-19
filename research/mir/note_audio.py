# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "soundfile"]
# ///
"""Copy the short excerpts the notes discuss into their folders, as MP3.

    uv run research/mir/note_audio.py      (after the chapters' scripts and record.py)

These files are public once committed. Keep to the rules in research/README.md: only what the
note discusses, 15 seconds at most, credited next to the player.
"""
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
EXCERPTS = [  # note, file, source, start, seconds, channel (None keeps all)
    ("introduction", "clip.mp3", "clips/audio5-a.wav", 0, 15, None),
    ("1-hits", "clip.mp3", "clips/audio5-a.wav", 9, 5, None),
    ("1-hits", "librosa.mp3", "listen/1-hits/audio5-a librosa_default.wav", 9, 5, None),
    ("1-hits", "essentia.mp3", "listen/1-hits/audio5-a essentia_default.wav", 9, 5, None),
    ("2-tempo", "librosa.mp3", "listen/2-tempo/audio5-a librosa.wav", 0, 9, None),
    ("2-tempo", "essentia.mp3", "listen/2-tempo/audio5-a essentia.wav", 0, 9, None),
    ("3-drums", "clip.mp3", "clips/audio2-a.wav", 0, 10, None),
    ("3-drums", "strudel.mp3", "listen/strudel/audio2-a.wav", 0, 10, None),
    ("4-notes", "clip.mp3", "clips/audio4-a.wav", 0, 8, None),
    ("4-notes", "notes.mp3", "listen/4-notes/audio4-a librosa_pyin.wav", 0, 8, 1),
    ("5-sounding-alike", "clip.mp3", "clips/audio1-a.wav", 2.5, 12.5, None),
    ("5-sounding-alike", "first.mp3", "listen/strudel/audio1-a.wav", 2.5, 12.5, None),
    ("5-sounding-alike", "second.mp3", "listen/strudel/audio1-a-v2.wav", 2.5, 12.5, None),
]
for note, name, source, start, seconds, channel in EXCERPTS:
    assert seconds <= 15
    x, rate = sf.read(HERE / source, always_2d=True)
    x = x[round(start * rate):round((start + seconds) * rate)]
    if channel is not None:
        x = x[:, channel:channel + 1]
    fade = np.linspace(0, 1, round(0.01 * rate))[:, None]
    x[:len(fade)] *= fade
    x[-len(fade):] *= fade[::-1]
    x *= 0.7 / np.abs(x).max()  # leaves headroom for the MP3 encoder
    sf.write(HERE / note / name, x, rate, format="MP3", subtype="MPEG_LAYER_III")
    print(f"{note}/{name}  {len(x) / rate:.1f} s  {(HERE / note / name).stat().st_size // 1024} KB")
