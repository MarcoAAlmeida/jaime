# /// script
# requires-python = ">=3.11"
# dependencies = ["librosa==1.1.0", "soundfile", "mido"]
# ///
"""Score the results for audio1-a against a MIDI transcription of the same song.

    uv run research/mir/midi_check.py

The file is audio/audio1a.mid (not in git). It is somebody's loose
transcription, not the original session: a rough reference, not an answer key.
"""
import json

import librosa
import mido
import numpy as np

from common import CLIPS, HERE, RATE, f_measure, load

NAMES = "C C# D D# E F F# G G# A A# B".split()
name = lambda n: NAMES[n % 12] + str(n // 12 - 1)
midi = mido.MidiFile(HERE / "audio" / "audio1a.mid")
BEAT = 60 / 118


def track(title):
    """[(start beat, length in beats, note)]"""
    for t in midi.tracks:
        if t.name == title:
            now, held, out = 0, {}, []
            for m in t:
                now += m.time
                if m.type == "note_on" and m.velocity:
                    held[m.note] = now
                elif m.type in ("note_on", "note_off") and m.note in held:
                    begin = held.pop(m.note)
                    out.append((begin / midi.ticks_per_beat, (now - begin) / midi.ticks_per_beat, m.note))
            return sorted(out)


read = lambda path: json.loads((HERE / path).read_text(encoding="utf-8"))["clips"]
bass = track("Lead 8 (bass + lead)")
print("Which clip does the bass line fit? (share of its notes found by pYIN, best start time)")
for clip in CLIPS:
    found = [(a, p) for a, _, p in read("4-notes/notes.json")[clip]["librosa_pyin"]["notes"]]
    score = lambda s: np.mean([any(abs(a - s - b * BEAT) < 0.07 and p == n for a, p in found) for b, _, n in bass[:20]])
    best = max(np.arange(0, 8, 0.01), key=score)
    print(f"  {clip} {score(best):.2f} at {best:.2f} s")

START = 2.708  # first note in audio1-a, from chapter 1
END = (15 - START) / BEAT
key = [(START + b * BEAT, START + (b + d) * BEAT, n) for b, d, n in bass if b < END - 0.3]
switch = START + 16 * BEAT
print(f"\nbass: {len(key)} notes in the clip; the drums enter at {switch:.2f} s")
for label, tracker in (("librosa pYIN", "librosa_pyin"), ("Essentia YinFFT", "essentia_yinfft"), ("Essentia Melodia", "essentia_melodia")):
    found = read("4-notes/notes.json")["audio1-a"][tracker]["notes"]
    for part, a, b in (("before", 0, switch - 0.1), ("after", switch - 0.1, 15)):
        real, mine = [k for k in key if a <= k[0] < b], [f for f in found if a <= f[0] < b]
        good = sum(any(abs(f[0] - k[0]) < 0.07 and f[2] == k[2] for f in mine) for k in real)
        print(f"  {label:17} {part:6} {good} of {len(real)} notes right, {len(mine) - sum(any(abs(f[0] - k[0]) < 0.07 and f[2] == k[2] for k in real) for f in mine)} wrong")

every = sorted({round(START + b * BEAT, 3) for t in midi.tracks for b, _, _ in (track(t.name) or []) if b < END})
for lib in ("librosa_default", "essentia_default"):
    print(f"hits, {lib}: precision %.2f, recall %.2f" % f_measure(read("1-hits/hits.json")["audio1-a"][lib], every, 0.06)[:2])

print("\ntracks sounding in the clip")
for t in midi.tracks:
    part = [(b, n) for b, _, n in (track(t.name) or []) if b < END]
    if part:
        print(f"  {t.name:22} from {START + part[0][0] * BEAT:5.2f} s  " + " ".join(f"{b:g}:{name(n)}" for b, n in part[:40]))

print("\nsecond lead: level of the overtones relative to the first, without it and with it")
x = load("audio1-a")
for at, later, n in ((0, 8, 36), (1.75, 9.75, 32), (4, 12, 34), (5.75, 13.75, 36)):
    rows = []
    for b in (at, later):
        y = x[int((START + b * BEAT + 0.03) * RATE):int((START + b * BEAT + 0.2) * RATE)]
        s, f0 = np.abs(np.fft.rfft(y * np.hanning(len(y)), 1 << 16)), librosa.midi_to_hz(n)
        peaks = np.array([s[int((k * f0 - 6) * (1 << 16) / RATE):int((k * f0 + 6) * (1 << 16) / RATE)].max() for k in range(1, 22)])
        rows.append(20 * np.log10(peaks / peaks[0]))
    print(f"  {name(n):4}" + " ".join(f"{k}:{d:+.0f}" for k, d in enumerate(rows[1] - rows[0], 1)))
