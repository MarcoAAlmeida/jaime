---
title: From sound to numbers
description: What is in a recording? Only air pressure, measured thousands of times a second. How that becomes something a program can study.
published: true
publishedAt: "2026-12-19"
chapter: 0
coverImage: spectrogram.png
tags: [audio-analysis]
---

# From sound to numbers

**Music information retrieval** (MIR) is the work of getting musical facts
out of a recording: where the beat is, which notes are played, what repeats.
A recording contains none of that directly. It contains air pressure,
measured tens of thousands of times per second. This introduction covers
the first step from one to the other, which the rest of the series builds on.

Everything here was computed with two general-purpose Python libraries:
[`soundfile`](https://github.com/bastibe/python-soundfile) to decode the audio and [NumPy](https://github.com/numpy/numpy) for the arithmetic. Neither knows
anything about music.

## Where this is going

We want a pipeline: a recording goes in, and a [Strudel](https://codeberg.org/uzu/strudel) pattern for each instrument comes out. Voices are
left out: Strudel can't sing, as [chapter 6](/notes/mir/7-from-sound-to-notes) shows. In this series we build and test its
pieces one by one. This is the whole picture, as we see it today:

```mermaid
flowchart TD
    clip([Audio clip]) --> split[Separate the stems]
    split --> part[Take one instrument: drums, bass or another]
    part --> write[Write a Strudel pattern]
    write --> play[Play it in Strudel and record it]
    play --> compare[Compare the recording with the original part]
    compare --> stop{Time to stop?}
    stop -->|no| adapt[Adapt the pattern]
    adapt --> play
    stop -->|yes| ears[Keep the best attempt and listen to it]
    ears --> out([A pattern for that part])
    classDef todo stroke-dasharray:6 4
    class stop,adapt todo
```

We have done every step with a solid outline, though partly by hand and only on short clips. The dashed ones are still
to be built: today, we are the ones who decide what to change and when to stop.

| Step | Where we work on it |
| --- | --- |
| Separate the stems | [Chapter 5](/notes/mir/6-separation) |
| Write a pattern | [Chapter 1](/notes/mir/1-hits) finds the hits, [chapter 2](/notes/mir/2-tempo) the beat, and [chapter 3](/notes/mir/4-notes) the notes |
| Record Strudel and compare | [Chapter 4](/notes/mir/5-sounding-alike) and [chapter 6](/notes/mir/7-from-sound-to-notes) |
| Adapt, and stop | Not built yet |

### When it stops

The loop cannot go on forever. It stops at whichever comes first, and always keeps the best attempt so far:

1. **Good enough.** The score reaches a target, set separately for each part.
2. **Stuck.** Several attempts in a row bring no real improvement.
3. **Out of budget.** A fixed number of attempts. Recording 30 seconds of Strudel takes us about 45 seconds, so 20 attempts are about
   15 minutes for each part.

### Who compares, and who adapts

**Measurements compare.** They give the same answer every time, and they say what is wrong, such as "64 milliseconds late". What we
measure depends on the part:

- **Bass:** the pitch, and when it changes.
- **Drums:** which drum, and when.
- **Everything else:** several notes at once. We have no good measurement for this yet.

**Two things could adapt the pattern.** A simple search can adjust numbers, such as timing, loudness and filters. When that stops
helping, a language model could rewrite the pattern itself.

### What can go wrong

- **The score can be wrong.** In [chapter 4](/notes/mir/5-sounding-alike) and [chapter 6](/notes/mir/7-from-sound-to-notes), our measurement and our ears
  disagreed. A loop would chase that mistake, so a person listens at the end.
- **It can cheat.** Hundreds of tiny notes might score well, and nobody could read or play with that pattern. Longer code
  has to cost points.

Voices get a chapter of their own, on [how they work](/notes/mir/9-voices), and a place to play with them: in [Voxscope](/voxscope) you can hear a song
with the singer and the music apart, and 14 languages as they sound to someone who doesn't speak them.

The first step is the one this introduction covers: turning sound into numbers.

## The recording

Every figure below, and every measurement, comes from these 15 seconds:

<audio controls src="clip.mp3"></audio>

*Synth-generated, no copyright. Excerpt, 0:55 to 1:10.*

Listen to the bass: it fades out and comes back. We come to that below.
The music is synth-generated, so it is free of copyright.

## A recording is a list of numbers

A microphone turns air pressure into a voltage, and a converter measures that
voltage at regular intervals. Each measurement is a **sample**: a number between
-1 and 1, where 0 is the air at rest. A synthesizer, like the one in this clip, can
produce the numbers directly. Either way, the clip has 48,000 of them per second.

The graph below, a **waveform**, plots those numbers in order. Time runs left to right,
and height is the sample's value. The top graph is the whole clip. The bottom one
enlarges 10 milliseconds of it, at the red line, until each sample shows as a dot:

![Waveform of the whole clip, and 10 milliseconds of it enlarged to show single samples](waveform.png)

From far away we see only how loud the clip is: the taller the shape, the louder
the sound. It shrinks when the bass fades out, and jumps at 6.8 and 11.5 seconds
when the bass returns. Up close we see the wave itself, and nothing else is stored.
Neither view says which instruments are playing, or which notes.

Loudness is easy to compute: square the samples, average them, take the
square root (the *root mean square*, or RMS). For anything else we need to
know which **frequencies** are present.

## The Fourier transform

The Fourier transform expresses a signal as a sum of periodic components
[1]. Give it a stretch of sound, and it returns how much of each frequency
that stretch contains.

Computed directly, the work grows with the square of the number of samples.
The **fast Fourier transform** (FFT) gets the same result with work
proportional to *n* log *n*. For ten seconds of audio at 48,000 samples per
second, that is roughly 25,000 times less. It was known to Gauss in 1805, and
brought to light in its current form by Cooley and Tukey [1].

In NumPy it takes one line. This is the share of a sound's energy that is bass:

```python
power = np.abs(np.fft.rfft(samples)) ** 2
freqs = np.fft.rfftfreq(len(samples), 1 / rate)
bass = power[freqs < 150].sum() / power.sum()
```

## A first attempt, and what it missed

We cut the 15-second clip into three windows of 5 seconds, and ran those lines
on each:

| Part of the clip | Energy below 150 Hz |
| --- | --- |
| 0 to 5 seconds | 54% |
| 5 to 10 seconds | 17% |
| 10 to 15 seconds | 49% |

The reading seems clear: the bass drops out in the middle, then returns. Listen
again, and count how many times it comes back:

<audio controls src="clip.mp3"></audio>

Here is the bass again, measured about 94 times per second instead of three
times in all:

![Energy below 150 Hz over the clip: it fades, returns at 6.8 seconds, fades again and returns at 11.5](bass.png)

The bass fades out **twice**. It returns abruptly at 6.8 seconds, fades
again, and returns for good at 11.5. The middle window contains the end of one
fade, a return and the start of a second fade, squeezed into a single 17%. The
numbers were correct, and our reading of them was wrong.

This is the limit of a single Fourier transform: it says which frequencies
are present, averaged over the whole stretch, and hides *when* they occur [2].

## Slicing time

The solution, introduced by Dennis Gabor in 1946, is to transform many short
sections instead of one long one [2]. This is the **short-time Fourier
transform** (STFT), and it is how we drew the graph above. That graph kept only
the bass. Keeping every frequency gives a picture called a **spectrogram**, the
STFT's squared magnitude:

![Spectrogram of the clip, with three places marked A, B and C](spectrogram.png)

Time runs left to right, frequency runs bottom to top, and brighter means more
energy. Each column covers 43 milliseconds and starts 11 milliseconds after the
one before. Three things to find in it, and then to listen for:

- **A, a melody.** The bright dashes inside the box step down, then climb back up.
  Each dash is probably one note.
- **B, the bass fading.** The bottom of the picture goes dark just before 6.8 seconds.
- **C, everything returning at once.** At 11.5 seconds a vertical edge runs through
  the low and middle frequencies.

<audio controls src="clip.mp3"></audio>

## The trade-off

Why not use even shorter slices? Because the length of a slice also sets how
finely it separates frequencies. A slice of *N* samples gives frequencies
spaced *rate / N* apart:

![The same 1.5 seconds with three slice lengths](tradeoff.png)

- **11 ms:** changes are sharp in time, but the notes are smeared together.
- **43 ms:** the individual steps of the melody can be followed.
- **341 ms:** frequencies are precise, but the steps blur into each other.

No setting wins everywhere. The lowest E and F on a bass guitar, at 41.2 and
43.7 Hz, are 2.5 Hz apart. Spacing that fine takes a slice of about 0.4
seconds, in which several drum hits can occur. Finding hits calls for short
slices and finding bass notes for long ones, which is why later chapters use
different settings for each.

## From change to events

With short slices we can ask a musical question: when does something start?
One approach is to compare each slice with the one before, keep only the
frequencies that got louder, and add up the increases. This is known as
**spectral flux** [3].

![Increase in energy from one slice to the next](change.png)

From 9 to 11.5 seconds the peaks come at even intervals, about 0.15 seconds
apart: most likely the notes of that melody. The tall peak at 11.5 is the
bass returning.

But a curve with peaks is not yet a list of hits. Which peaks count? How high
must one be, and compared to what? When two are close together, is that one
event or two? This is where music-specific libraries begin, and it is the
subject of [chapter 1](/notes/mir/1-hits), where [librosa](https://github.com/librosa/librosa) and [Essentia](https://github.com/MTG/essentia) each answer on the same clips.

## Limitations

- The figures come from one clip.
- "Melody" and "bass" are our reading of the pictures. The analysis finds
  energy at frequencies; it does not know what produced it.

## Reproduce

`uv run research/mir/introduction/figures.py` draws every figure, given the
recording, cut with `research/mir/cut_clips.py`. The clip's times in the figures count from its start, at 0:55 in the song.

## References

1. NumPy, [Discrete Fourier Transform](https://numpy.org/doc/stable/reference/routines.fft.html), background information.
2. M. Müller, FMP Notebooks, [Discrete Short-Time Fourier Transform](https://www.audiolabs-erlangen.de/resources/MIR/FMP/C2/C2_STFT-Basic.html), following *Fundamentals of Music Processing*, Springer, 2015.
3. M. Müller, FMP Notebooks, [Spectral-Based Novelty](https://www.audiolabs-erlangen.de/resources/MIR/FMP/C6/C6S1_NoveltySpectral.html).

### Audio libraries

- **[NumPy](https://github.com/numpy/numpy)**, [numpy.org](https://numpy.org/). The arithmetic, including the Fourier transform.
- **[SoundFile](https://github.com/bastibe/python-soundfile)**, [python-soundfile.readthedocs.io](https://python-soundfile.readthedocs.io/). Reads and writes audio files in Python.
- **[librosa](https://github.com/librosa/librosa)** 1.1.0, B. McFee and others, [doi.org/10.5281/zenodo.25199889](https://doi.org/10.5281/zenodo.25199889). Music analysis in Python. ISC licence.
- **[Essentia](https://github.com/MTG/essentia)** 2.1-beta6, Music Technology Group, Universitat Pompeu Fabra, [essentia.upf.edu](https://essentia.upf.edu/). Audio and music analysis. AGPL licence.

Used from chapter 1 on: librosa and Essentia.
