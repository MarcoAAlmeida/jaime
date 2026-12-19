"""A drum and bass loop made from sine waves and noise, so every event time is known.

It checks that our code works and how far each detector's times are off.
It is not evidence of how the libraries do on real music.
"""
import numpy as np

RATE = 44100
BPM = 110.0


def hit(kind, rng):
    if kind == "kick":
        t = np.arange(int(0.25 * RATE)) / RATE
        return 0.9 * np.sin(2 * np.pi * (50 * t + 4 * (1 - np.exp(-t * 35)))) * np.exp(-t * 14)
    if kind == "snare":
        t = np.arange(int(0.18 * RATE)) / RATE
        return (0.45 * rng.standard_normal(len(t)) + 0.4 * np.sin(2 * np.pi * 190 * t)) * np.exp(-t * 24)
    t = np.arange(int(0.05 * RATE)) / RATE
    noise = np.diff(rng.standard_normal(len(t) + 2), n=2)  # differencing removes the low end
    return 0.08 * noise * np.exp(-t * 90)


def note(midi, seconds):
    t = np.arange(int(seconds * RATE)) / RATE
    f = 440 * 2 ** ((midi - 69) / 12)
    wave = sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 6))
    return 0.25 * wave * np.minimum(1, t / 0.005) * np.minimum(1, (seconds - t) / 0.02)


def loop(bars=7, drums=True, bass=True, start=0.25):
    """Samples, {kick, snare, hat: times}, [(start, end, midi)], beat times."""
    rng, eighth = np.random.default_rng(1), 60 / BPM / 2
    x = np.zeros(int((start + bars * 8 * eighth + 0.5) * RATE), dtype=np.float64)
    times, notes = {"kick": [], "snare": [], "hat": []}, []

    def add(at, sound):
        first = round(at * RATE)
        x[first:first + len(sound)] += sound[:len(x) - first]

    for bar in range(bars):
        at = lambda step: start + (bar * 8 + step) * eighth
        for kind, steps in (("kick", (0, 3, 4)), ("snare", (2, 6)), ("hat", range(8))):
            for step in steps if drums else ():
                add(at(step), hit(kind, rng)); times[kind].append(at(step))
        for step, length, midi in ((0, 3, 33), (3, 1, 36), (4, 2, 40), (6, 2, 31)) if bass else ():
            add(at(step), note(midi, length * eighth * 0.95)); notes.append((at(step), at(step) + length * eighth * 0.95, midi))
    beats = [start + i * 2 * eighth for i in range(bars * 4)]
    return (0.7 * x / np.abs(x).max()).astype(np.float32), times, notes, beats
