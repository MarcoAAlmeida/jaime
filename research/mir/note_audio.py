# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "soundfile"]
# ///
"""Copy the short excerpts the notes discuss into their folders, as MP3.

    uv run research/mir/note_audio.py      (after the chapters' scripts and record.py)

These files are public once committed. Keep to the rules in research/README.md: only what the
note discusses, 15 seconds at most (30 where the note needs it), credited next to the player.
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
    ("2-tempo", "clip.mp3", "clips/audio5-a.wav", 0, 9, None),
    ("2-tempo", "librosa.mp3", "listen/2-tempo/audio5-a librosa.wav", 0, 9, None),
    ("2-tempo", "essentia.mp3", "listen/2-tempo/audio5-a essentia.wav", 0, 9, None),
    ("2-tempo", "half.mp3", "listen/2-tempo/audio4-a librosa.wav", 0, 8, None),
    ("2-tempo", "full.mp3", "listen/2-tempo/audio4-a essentia.wav", 0, 8, None),
    ("2-tempo", "steady.mp3", "listen/2-tempo/audio5-a steady grid.wav", 0, 15, None),
    ("2-tempo", "drifting.mp3", "listen/2-tempo/audio5-a steady line.wav", 0, 15, None),
    ("3-drums", "clip.mp3", "clips/audio2-a.wav", 0, 10, None),
    ("3-drums", "strudel.mp3", "listen/strudel/audio2-a.wav", 0, 10, None),
    ("3-drums", "loop.mp3", "listen/3-drums/loop drums only.wav", 0, 4.6, None),
    ("3-drums", "loop-labels.mp3", "listen/3-drums/loop drums only labels.wav", 0, 4.6, None),
    ("3-drums", "loop-bass.mp3", "listen/3-drums/loop drums and bass.wav", 0, 4.6, None),
    ("3-drums", "loop-bass-labels.mp3", "listen/3-drums/loop drums and bass labels.wav", 0, 4.6, None),
    ("3-drums", "bass.mp3", "clips/audio1-a.wav", 2.6, 4.1, None),
    ("3-drums", "bass-labels.mp3", "listen/3-drums/audio1-a essentia labels.wav", 2.6, 4.1, None),
    ("4-notes", "clip.mp3", "clips/audio4-a.wav", 0, 8, None),
    ("4-notes", "notes.mp3", "listen/4-notes/audio4-a librosa_pyin.wav", 0, 8, 1),
    ("4-notes", "twice.mp3", "clips/audio1-a.wav", 2.6, 4.1, None),
    ("4-notes", "twice-pyin.mp3", "listen/4-notes/audio1-a librosa_pyin.wav", 2.6, 4.1, 1),
    ("4-notes", "twice-yinfft.mp3", "listen/4-notes/audio1-a essentia_yinfft.wav", 2.6, 4.1, 1),
    ("4-notes", "drums.mp3", "clips/audio1-a.wav", 10.7, 4.3, None),
    ("4-notes", "drums-played.mp3", "listen/4-notes/audio1-a played.wav", 10.7, 4.3, None),
    ("4-notes", "drums-yinfft.mp3", "listen/4-notes/audio1-a essentia_yinfft.wav", 10.7, 4.3, 1),
    ("5-sounding-alike", "clip.mp3", "clips/audio1-a.wav", 2.5, 12.5, None),
    ("5-sounding-alike", "first.mp3", "listen/strudel/audio1-a.wav", 2.5, 12.5, None),
    ("5-sounding-alike", "second.mp3", "listen/strudel/audio1-a-v2.wav", 2.5, 12.5, None),
    ("5-sounding-alike", "third.mp3", "listen/strudel/audio1-a-v3.wav", 2.5, 12.5, None),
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

# The parts Demucs separated (chapter 6), at one volume scale so that they add up to the song.
STEMS = [("praieira", "audio2-a", 0, 15), ("fashion", "audio1-a", 0, 15), ("azul", "audio4-a", 0, 15), ("synth", "audio5-a", 0, 15),
         ("rhapsody", "audio3-a", 0, 15), ("azul-voice", "../full/htdemucs/audio4", 15, 30)]
for prefix, folder, start, seconds in STEMS:
    assert seconds <= 30
    parts = {}
    for part in ("vocals", "drums", "bass", "other"):
        x, rate = sf.read(HERE / "listen/6-separation/htdemucs" / folder / f"{part}.wav", always_2d=True)
        parts[part] = x[start * rate:(start + seconds) * rate]
    gain = 0.7 / np.abs(sum(parts.values())).max()
    for part, x in parts.items():
        path = HERE / "6-separation" / f"{prefix}-{part}.mp3"
        sf.write(path, np.clip(x * gain, -1, 1), rate, format="MP3", subtype="MPEG_LAYER_III")
        print(f"6-separation/{path.name}  {len(x) / rate:.1f} s  {path.stat().st_size // 1024} KB")
