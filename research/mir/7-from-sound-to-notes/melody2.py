# /// script
# requires-python = ">=3.11"
# dependencies = ["librosa==1.1.0", "soundfile"]
# ///
"""The second attempt at the singer's melody. Run melody.py first: this compares itself with it.

    uv run research/mir/7-from-sound-to-notes/melody2.py

What changed: the beat comes from the separated drums, the steps are 32nds, passing notes became slides, and the
bass plays along. Writes melody2.json and second.strudel; record_melody.py then records Strudel playing it.
"""
import json
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf
from scipy.ndimage import median_filter

HERE = Path(__file__).resolve().parent
MIR = HERE.parent
RATE, HOP, START, SECONDS = 44100, 256, 15, 30


def part(name):
    x, rate = sf.read(MIR / f"listen/6-separation/full/htdemucs/audio4/{name}.wav", always_2d=True, dtype="float32")
    assert rate == RATE
    return x[START * RATE:(START + SECONDS) * RATE].mean(axis=1)


def track(y, low, high, frame):
    hz, voiced, _ = librosa.pyin(y, sr=RATE, fmin=low, fmax=high, frame_length=frame, hop_length=HOP)
    loud = librosa.feature.rms(y=y, frame_length=frame, hop_length=HOP)[0]
    loud = 20 * np.log10(loud / np.percentile(loud, 95) + 1e-6)
    return librosa.hz_to_midi(np.where(voiced & (loud > -30), hz, np.nan))


def find_notes(pitch, shortest):
    half = int(0.1 * RATE / HOP)
    steady = np.full(len(pitch), -1.0)
    for i in np.flatnonzero(~np.isnan(pitch)):
        steady[i] = np.round(np.nanmedian(pitch[max(0, i - half):i + half + 1]))
    steady = median_filter(steady, size=int(0.07 * RATE / HOP) | 1)
    edges = np.flatnonzero(np.diff(steady)) + 1
    spans = zip(np.r_[0, edges], np.r_[edges, len(steady)])
    found = [[a * HOP / RATE, b * HOP / RATE, int(steady[a])] for a, b in spans if steady[a] > 0 and (b - a) * HOP / RATE >= shortest]
    middle = np.median([n[2] for n in found])
    return [n for n in found if abs(n[2] - middle) <= 9]


def tidy(notes):
    """Passing notes go to the slide; a note held through a tiny gap is one note."""
    kept = []
    for i, (a, b, p) in enumerate(notes):
        before = notes[i - 1] if i and a - notes[i - 1][1] < 0.06 else None
        after = notes[i + 1] if i + 1 < len(notes) and notes[i + 1][0] - b < 0.06 else None
        passing = before and after and b - a < 0.14 and min(before[2], after[2]) < p < max(before[2], after[2])
        if not passing:
            kept.append([a, b, p])
    joined = []
    for a, b, p in kept:
        if joined and joined[-1][2] == p and a - joined[-1][1] < 0.06:
            joined[-1][1] = b
        else:
            if joined and a - joined[-1][1] < 0.15:
                joined[-1][1] = a  # sing on until the next note
            joined.append([a, b, p])
    return joined


# The beat, from the separated drums: the tempo and the start that put most hits on a 16th
hits = librosa.onset.onset_detect(y=part("drums"), sr=RATE, hop_length=HOP, units="time")
tempos = np.arange(118, 122, 0.02)
fits = [np.exp(2j * np.pi * hits / (15 / bpm)).mean() for bpm in tempos]
best = int(np.argmax(np.abs(fits)))
bpm, beat = round(float(tempos[best]), 2), 60 / float(tempos[best])
first16 = np.angle(fits[best]) / (2 * np.pi) * beat / 4
bass_pitch = track(part("bass"), 35, 260, 4096)
bass_notes = tidy(find_notes(bass_pitch, 0.1))
starts = np.round((np.array([n[0] for n in bass_notes]) - first16) / (beat / 4)).astype(int)
zero = first16 + np.bincount(starts % 8, minlength=8).argmax() * beat / 4  # where most bass notes start, every two beats
zero -= np.ceil(zero / (4 * beat)) * 4 * beat  # a whole bar earlier, so nothing comes before it
off = np.angle(np.exp(2j * np.pi * (hits - zero) / (beat / 4))) / (2 * np.pi) * beat / 4


def place(notes, per_beat):
    step, cells = beat / per_beat, []
    for a, b, p in notes:
        s = round((a - zero) / step)
        e = max(s + 1, round((b - zero) / step))
        if cells and cells[-1][1] > s:
            cells[-1][1] = s
        cells.append([s, e, p])
    return [c for c in cells if c[1] > c[0]]


pitch = track(part("vocals"), 130, 1050, 2048)
times = librosa.times_like(pitch, sr=RATE, hop_length=HOP)
tune = place(tidy(find_notes(pitch, 0.08)), 8)
bass = place(bass_notes, 4)
slides = [0] + [c[2] - b[2] if c[0] == b[1] else 0 for b, c in zip(tune, tune[1:])]


def mini(cells, per_bar, bars, word):
    owner = {k: i for i, (s, e, _) in enumerate(cells) for k in range(s, e)}
    rows = []
    for bar in range(bars):
        row, k = [], bar * per_bar
        while k < (bar + 1) * per_bar:
            n = 1
            while k + n < (bar + 1) * per_bar and owner.get(k + n) == owner.get(k):
                n += 1
            row.append((word(owner[k], k) if k in owner else "~") + (f"@{n}" if n > 1 else "")); k += n
        rows.append("  [" + " ".join(row) + "]")
    return "\n".join(rows)


name = lambda m: librosa.midi_to_note(m, unicode=False).lower()
bars = int(np.ceil(tune[-1][1] / 32))
# "g4:-2" is a G that starts two semitones higher and slides down to it
word = lambda i, k: name(tune[i][2]) + (f":{slides[i]}" if slides[i] and k == tune[i][0] else "")
code = f"""setcpm({bpm:g} / 4)

// the singer: note:slide, in semitones
$: "<
{mini(tune, 32, bars, word)}
>".as("note:penv")
  .pattack(.07).psustain(1).panchor(1)
  .s("triangle").attack(.02).release(.06)
  .vib(5).vibmod(.12).lpf(2500).room(.3).gain(.8)

// the bass
$: note(`<
{mini(bass, 16, bars, lambda i, k: name(bass[i][2]))}
>`).s("sawtooth").lpf(500).attack(.01).release(.05).gain(.5)
""".replace('"<\n', '`<\n').replace('>".as', '>`.as')
(HERE / "second.strudel").write_text(code, encoding="utf-8", newline="\n")

# Both attempts as Strudel should time them, for a score before recording
t = np.arange(SECONDS * RATE) / RATE


def render(notes, slide=None):
    y, curve = np.zeros_like(t), np.full(len(t), np.nan)
    for i, (a, b, p) in enumerate(notes):
        x, z = max(0, int(a * RATE)), min(len(t), int(b * RATE))
        if z <= x:
            continue
        u = np.arange(z - x) / RATE
        m = p - (slide[i] if slide else 0) * np.clip(1 - u / 0.07, 0, 1)
        curve[x:z] = m
        phase = 2 * np.pi * np.cumsum(librosa.midi_to_hz(m)) / RATE
        y[x:z] = 0.25 * np.clip(np.minimum(u, u[-1] - u) / 0.01, 0, 1) * sum(np.sin(phase * k) / k ** 2 for k in (1, 2, 3))
    return y, curve[np.minimum((times * RATE).astype(int), len(t) - 1)]


old = json.loads((HERE / "melody.json").read_text(encoding="utf-8"))
old_step, shift = old["beat"] / 4, START - old["begin"]
snap = lambda s: round((s + shift) / old_step)
old_timed = [(snap(a) * old_step - shift, max(snap(b), snap(a) + 1) * old_step - shift, p) for a, b, p in old["notes"]]
real = lambda cells, per_beat: [(zero + s * beat / per_beat, zero + e * beat / per_beat, p) for s, e, p in cells]
scores = {}
for label, (y, curve) in {"first": render(old_timed), "second": render(real(tune, 8), slides), "bass": render(real(bass, 4))}.items():
    truth = bass_pitch if label == "bass" else pitch
    miss = np.abs(curve - truth)[~np.isnan(truth)]
    scores[label] = round(100 * float(np.mean(np.nan_to_num(miss, nan=99) < 0.6)))
(HERE / "melody2.json").write_text(json.dumps({"bpm": bpm, "fit": float(abs(fits[best])), "scores": scores, "notes": tune, "bass": bass,
    "starts": {"first": old_timed[0][0], "second": zero + tune[0][0] * beat / 8, "bass": zero + bass[0][0] * beat / 4}}), encoding="utf-8")
old_off = np.angle(np.exp(2j * np.pi * (hits + shift) / old_step)) / (2 * np.pi) * old_step
print(f"tempo {bpm}, fit {abs(fits[best]):.2f}; hits off the 16ths, median: first {1000 * np.median(abs(old_off)):.0f} ms, second {1000 * np.median(abs(off)):.0f} ms")
print(f"notes: first {len(old['notes'])}, second {len(tune)}, bass {len(bass)}; pitch right: {scores}"); print(code)
