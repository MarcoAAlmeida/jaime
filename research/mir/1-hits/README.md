---
title: When does something strike?
description: Can a program hear each hit in a song? Two of them try on the same music, and you can listen to where they disagree.
published: true
publishedAt: "2026-12-19"
chapter: 1
coverImage: hits.png
tags: [rhythm, audio-analysis]
---

# When does something strike?

Here are five seconds of synth music:

<audio controls src="clip.mp3"></audio>

*Synth-generated, no copyright. Excerpt, 1:04 to 1:09.*

We asked two programs to say when each sound starts, and added a click at every moment they reported.
First **[librosa](https://github.com/librosa/librosa)**:

<audio controls src="librosa.mp3"></audio>

Then **[Essentia](https://github.com/MTG/essentia)**:

<audio controls src="essentia.mp3"></audio>

The same clicks as a picture, each line being one hit:

![The waveform of the excerpt, with the hits found by librosa and by Essentia underneath](hits.png)

Listen to the fast run, between 1.4 and 2 seconds. librosa marks nine hits there, and
each one matches a spike in the waveform. Essentia marks four.

A [Strudel](https://strudel.cc) pattern is a list of events in time, so these moments are the first
thing we need from a recording. MIR calls them **onsets**.

## What an onset is

When you pluck a string, the sound builds up very quickly and then dies away. The build-up
takes time, and is called the **attack**. The **onset** is a single instant: the moment the attack begins [1].

An onset says only *when*. It does not say which note started, on which instrument, or how long it
lasts, and three notes struck together share one onset. The next chapters look for the rest.

With a sharp attack, the instant is easy to point to. With a slow one, like a bowed
violin, it is hard to find and even hard to define [1]. To hear the difference, we
made the same four notes twice. First plucked:

<audio controls src="plucked.mp3"></audio>

Then swelling, each note taking 0.4 seconds to reach full volume:

<audio controls src="swelling.mp3"></audio>

*Both made by our own script, no copyright.*

![The first note of each version, with its onset and its attack marked](onsets.png)

We know exactly when each note starts, so we can check what the two libraries report:

| Note starts at | 0.50 s | 1.30 s | 2.10 s | 2.90 s | Extra hits |
| --- | --- | --- | --- | --- | --- |
| Plucked, librosa | 0.51 | 1.31 | 2.11 | 2.91 | none |
| Plucked, Essentia | 0.49 | 1.29 | 2.09 | 2.89 | none |
| Swelling, librosa | 0.52 | 1.32 | 2.12 | 2.93 | 1 |
| Swelling, Essentia | 0.50 | missed | missed | missed | 7 |

Plucked, both are right to within 10 ms. Swelling, librosa still finds all four, and adds one where the
last note ends. Essentia finds the first, then reports hits in the middle of the notes.

Full songs add another difficulty: when several instruments play at once, a loud one can hide the start of a
quieter one [1].

## How a program finds them

The [introduction](/notes/mir/introduction) ended with a curve that rises whenever the sound changes. What
remains is to pick its peaks. Real curves are noisy, so a peak usually has to exceed the local average,
and stand some minimum distance from the last one. No strategy is best for everything,
and the choice has a large effect on the result [2]. This is where detectors differ most.

## The two libraries

This series compares two free libraries on the same recordings, to find out which one suits us better.

**[librosa](https://librosa.org)** is a Python library for audio and music signal processing. It
provides the basic algorithms and tools for building MIR systems [3].

**[Essentia](https://essentia.upf.edu)** is a C++ library for audio analysis and MIR. It comes
from the Music Technology Group at Universitat Pompeu Fabra, in Barcelona, and is built for
speed, with industrial use in mind as well as research [4].

| | librosa | Essentia |
| --- | --- | --- |
| Written in | Python | C++, with Python bindings |
| Python package runs on | Linux, macOS, Windows | Linux, macOS |
| Licence | ISC | Affero GPL, or commercial |
| Version we used | 1.1.0 | 2.1b6.dev1438 |

The clicks above come from each library's **default**, the detector you get if you
choose nothing. Here `x` is the recording as a list of samples, 44,100 per second,
and each call returns the times of the hits, in seconds:

```python
import librosa
import essentia.standard as es

librosa.onset.onset_detect(y=x, sr=44100, units="time")
es.OnsetRate()(x)[0]
```

Essentia's default combines two curves, one favouring high frequencies and one
that also follows phase [5]. Both libraries also offer **SuperFlux**, a method designed to
ignore vibrato [6], so we tested four detectors in all.

## A test with a known answer

We first ran all four on a drum and bass loop made from sine waves
and noise, with 56 hits at known times.

| Detector | Found | Wrong | Typical timing error |
| --- | --- | --- | --- |
| librosa default | 56 of 56 | 0 | 10 ms late |
| librosa SuperFlux | 56 of 56 | 0 | 4 ms late |
| Essentia default | 56 of 56 | 0 | 13 ms early |
| Essentia SuperFlux | 19 of 56 | 1 | 8 ms early |

The timing errors are constant, so they can be subtracted. They also matter: taken
raw, the two defaults place the same hit 23 ms apart.

## Six clips of real music

Six clips of 15 seconds, from five recordings. The times link to that moment on YouTube.

| Clip | Recording | Part used |
| --- | --- | --- |
| audio1-a | Lady Gaga, “Fashion”, from the *Confessions of a Shopaholic* soundtrack | [0:00 to 0:15](https://www.youtube.com/watch?v=9fU60gxNScI&t=0s) |
| audio2-a | Chico Science & Nação Zumbi, “A Praieira”, from *Da Lama ao Caos* (1994) | [1:20 to 1:35](https://www.youtube.com/watch?v=jE6p22nz7CU&t=80s) |
| audio3-a | George Gershwin, *Rhapsody in Blue*, Slovak National Philharmonic Orchestra, conducted by Libor Pešek | [3:00 to 3:15](https://www.youtube.com/watch?v=ynEOo28lsbc&t=180s) |
| audio3-b | The same recording | [7:40 to 7:55](https://www.youtube.com/watch?v=ynEOo28lsbc&t=460s) |
| audio4-a | Gal Costa, “Azul”, from *Minha Voz* (1982) | [0:00 to 0:15](https://www.youtube.com/watch?v=kbPV3sR9FMI&t=0s) |
| audio5-a | Synth-generated, no copyright | 0:55 to 1:10, [in the introduction](/notes/mir/introduction) |

The number of hits each detector found:

| Clip | librosa default | Essentia default | librosa SuperFlux | Essentia SuperFlux |
| --- | --- | --- | --- | --- |
| audio1-a | 40 | 40 | 39 | 52 |
| audio2-a | 103 | 90 | 95 | 42 |
| audio3-a | 70 | 49 | 58 | 1 |
| audio3-b | 35 | 41 | 28 | 1 |
| audio4-a | 66 | 56 | 58 | 9 |
| audio5-a | 101 | 68 | 97 | 8 |

On `audio1-a` the two defaults find the same 40 hits. The largest gap is on `audio5-a`,
the clip at the top of this page.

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
`uv run research/mir/1-hits/onsets.py`, also on Linux or WSL, makes the plucked and swelling notes.

## References

1. M. Müller, FMP Notebooks, [Onset Detection](https://www.audiolabs-erlangen.de/resources/MIR/FMP/C6/C6S1_OnsetDetection.html), following *Fundamentals of Music Processing*, Springer, 2015.
2. M. Müller, FMP Notebooks, [Peak Picking](https://www.audiolabs-erlangen.de/resources/MIR/FMP/C6/C6S1_PeakPicking.html).
3. librosa 1.1.0 documentation, [home page](https://librosa.org/doc/latest/index.html).
4. Essentia, [home page](https://essentia.upf.edu/), [source code](https://github.com/MTG/essentia) and [licensing](https://essentia.upf.edu/licensing_information.html).
5. Essentia 2.1-beta6 reference, [OnsetRate](https://essentia.upf.edu/reference/std_OnsetRate.html) and [OnsetDetection](https://essentia.upf.edu/reference/std_OnsetDetection.html).
6. S. Böck, G. Widmer, [Maximum Filter Vibrato Suppression for Onset Detection](https://dafx.de/paper-archive/details/0oee-99Z88WL7pSo749gcA), DAFx 2013. We read the abstract, not the full paper.

### Audio libraries

- **[librosa](https://github.com/librosa/librosa)** 1.1.0, B. McFee and others, [doi.org/10.5281/zenodo.25199889](https://doi.org/10.5281/zenodo.25199889). Music analysis in Python. ISC licence.
- **[Essentia](https://github.com/MTG/essentia)** 2.1-beta6, Music Technology Group, Universitat Pompeu Fabra, [essentia.upf.edu](https://essentia.upf.edu/). Audio and music analysis. AGPL licence.
- **[SoundFile](https://github.com/bastibe/python-soundfile)**, [python-soundfile.readthedocs.io](https://python-soundfile.readthedocs.io/). Reads and writes audio files in Python.
