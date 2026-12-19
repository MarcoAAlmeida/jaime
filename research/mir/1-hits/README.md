---
title: When does something strike?
description: Finding the hits in a recording, with librosa and Essentia on the same five songs. Chapter 1 of the series on music information retrieval.
published: true
publishedAt: "2026-12-19"
coverImage: hits.png
---

# When does something strike?

*Chapter 1 of the MIR series. Read the [introduction](/notes/mir/introduction) first.*

A [Strudel](https://strudel.cc) pattern is a list of
events in time, so before asking what is playing we need to know when things
start. MIR calls these moments **onsets**.

## How it works

The introduction ended with a curve that rises whenever the sound changes. Two
steps turn it into a list of times:

1. **Compute the curve.** Compare each slice of the spectrogram with an earlier
   one, and add up what got louder.
2. **Pick the peaks.** Real curves are noisy, so a peak usually has to exceed the
   local average, and stand some minimum distance from the last one. No strategy
   is best for everything, and the choice has a large effect on the result [1].

The second step is where detectors differ most.

## Both libraries

Each library's default takes one line:

```python
librosa.onset.onset_detect(y=x, sr=44100, units="time")
es.OnsetRate()(x)[0]          # essentia.standard
```

Essentia's default combines two curves, one favouring high frequencies and one
that also follows phase [2]. Both libraries also offer **SuperFlux**, a method designed to
ignore vibrato [3], so we ran that too.

First, a check with a known answer: a drum and bass loop made from sine waves
and noise, with 56 hits at known times.

| Detector | Found | Wrong | Typical timing error |
| --- | --- | --- | --- |
| librosa default | 56 of 56 | 0 | 10 ms late |
| librosa SuperFlux | 56 of 56 | 0 | 4 ms late |
| Essentia default | 56 of 56 | 0 | 13 ms early |
| Essentia SuperFlux | 19 of 56 | 1 | 8 ms early |

The timing errors are constant, so they can be subtracted. They also matter: taken
raw, the two defaults place the same hit 23 ms apart.

## Results on real music

Six clips of 15 seconds, from five recordings:

| Name here | Recording | Part used |
| --- | --- | --- |
| audio1-a | Lady Gaga, “Fashion” | 0:00 to 0:15 |
| audio2-a | Chico Science & Nação Zumbi, “Praieira” | 1:20 to 1:35 |
| audio3-a, audio3-b | George Gershwin, *Rhapsody in Blue* | 3:00 to 3:15, 7:40 to 7:55 |
| audio4-a | Gal Costa, “Azul” | 0:00 to 0:15 |
| audio5-a | Synth-generated, no copyright | 0:55 to 1:10 |

The excerpts you can play come from `audio5-a`, which is synth-generated and free of copyright.

| Clip | librosa default | Essentia default | librosa SuperFlux | Essentia SuperFlux |
| --- | --- | --- | --- | --- |
| audio1-a | 40 | 40 | 39 | 52 |
| audio2-a | 103 | 90 | 95 | 42 |
| audio3-a | 70 | 49 | 58 | 1 |
| audio3-b | 35 | 41 | 28 | 1 |
| audio4-a | 66 | 56 | 58 | 9 |
| audio5-a | 101 | 68 | 97 | 8 |

On `audio1-a` the two defaults find the same 40 hits. The largest gap is on
`audio5-a`:

![Hits found by each detector in five seconds of audio5-a](hits.png)

Those five seconds, as recorded:

<audio controls src="clip.mp3"></audio>

*Synth-generated, no copyright. Excerpt, 1:04 to 1:09.*

The same, with a click on every hit librosa found:

<audio controls src="librosa.mp3"></audio>

And on every hit Essentia found:

<audio controls src="essentia.mp3"></audio>

Between 10.4 and 11 seconds librosa marks a run of hits twice as fast as the
rest, and each one lines up with a spike in the waveform above. Essentia
reports about half of them.

### Who is right when they disagree?

There is no answer key for these clips, but music gives us a test: real hits tend
to fall on the beat grid, and false ones have no reason to. Using the grid from
[chapter 2](/notes/mir/2-tempo), fitted only to hits both libraries found, we
checked the hits that only librosa reports. By luck, 40% would land on a step.

| Clip | Found only by librosa | On a step |
| --- | --- | --- |
| audio5-a | 27 | 81% |
| audio2-a | 10 | 90% |
| audio4-a | 12 | 50% |
| audio3-a | 12 | 17% |

On `audio5-a` and `audio2-a` most of librosa's extra hits look real. On the other
two they may not be. Only Essentia's extras on `audio3-b` (8, with 62% on a
step) are numerous enough to mention in the other direction.

## What failed

**Essentia's SuperFlux is unusable at its defaults**, finding a single hit in two of
the clips. We tried 20 combinations of its two thresholds, at two volumes. Every one
either missed hits or invented them: the best found 71% of the synthetic hits,
with a quarter of its reports wrong. librosa's version of the method works, so
the fault is not in the idea.

**`audio3` is hard for everyone.** The detectors agree least there, and the
hits do not sit clearly on any grid.

## Verdict

**librosa**, for catching more of the fast hits. Essentia's default is close behind, and a
reasonable choice where missing a hit is better than inventing one.

## Limitations

- The grid test rewards hits that fit a steady beat. A real but loosely played hit counts against a detector.
- Nobody has marked the real hits by hand, so there is no true score for these clips.

## Reproduce

`uv run research/mir/1-hits/hits.py` on Linux or WSL, then `uv run research/mir/figures.py`.
The first also writes `listen/1-hits/`: every clip, with a click on each hit.

## References

1. M. Müller, FMP Notebooks, [Peak Picking](https://www.audiolabs-erlangen.de/resources/MIR/FMP/C6/C6S1_PeakPicking.html).
2. Essentia 2.1-beta6 reference, [OnsetRate](https://essentia.upf.edu/reference/std_OnsetRate.html) and [OnsetDetection](https://essentia.upf.edu/reference/std_OnsetDetection.html).
3. S. Böck, G. Widmer, [Maximum Filter Vibrato Suppression for Onset Detection](https://dafx.de/paper-archive/details/0oee-99Z88WL7pSo749gcA), DAFx 2013. We read the abstract, not the full paper.
