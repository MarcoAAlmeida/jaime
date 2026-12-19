---
title: From sound to numbers
description: What a recording contains, and how the Fourier transform turns it into something a program can study. The introduction to a series on music information retrieval.
published: true
publishedAt: "2026-12-19"
coverImage: spectrogram.png
---

# From sound to numbers

*Introduction to the MIR series.*

**Music information retrieval** (MIR) is the work of getting musical facts
out of a recording: where the beat is, which notes are played, what repeats.
A recording contains none of that directly. It contains air pressure,
measured tens of thousands of times per second. This introduction covers
the first step from one to the other, which the rest of the series builds on.

Everything here was computed with two general-purpose Python libraries:
`soundfile` to decode the audio and NumPy for the arithmetic. Neither knows
anything about music.

## The recording

Every figure and number below comes from one recording, and mostly from these 15 seconds of it:

<audio controls src="clip.mp3"></audio>

*Synth-generated, no copyright. Excerpt, 0:55 to 1:10.*

Listen to the bass: it fades out and comes back. We come to that below.
The music is synth-generated, so it is free of copyright.

## A recording is a list of numbers

![The same sound at three zoom levels](waveform.png)

This is the clip at three zoom levels. At the bottom are the
samples themselves: 48,000 per second, so 480 of them in those 10
milliseconds. The top view shows roughly how loud the clip is over time.
None of the three shows which instruments are playing, or which notes.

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

We ran those lines over the whole song in 10-second windows, to choose which
parts to study:

| Window | Energy below 150 Hz |
| --- | --- |
| 0:50 | 62% |
| 1:00 | 38% |
| 1:10 | 61% |

The reading seemed clear: the bass drops out around 1:00, then returns. We
cut a clip from 0:55 to 1:10 to catch it. This is what the clip contains:

![Spectrogram of the clip, and its energy below 150 Hz](spectrogram.png)

The bass fades out **twice**. It returns abruptly at 6.8 seconds, fades
again, and returns for good at 11.5. The 10-second windows had averaged two
events into one. The number was correct, and our reading of it was wrong.

This is the limit of a single Fourier transform: it says which frequencies
are present, averaged over the whole stretch, and hides *when* they occur [2].

## Slicing time

The solution, introduced by Dennis Gabor in 1946, is to transform many short
sections instead of one long one [2]. This is the **short-time Fourier
transform** (STFT), and its squared magnitude is the **spectrogram** above:
time runs left to right, frequency bottom to top, and brighter means more
energy. Each column covers 43 milliseconds and starts 11 milliseconds after
the one before.

Much more is now visible: the stepped line between 200 and 900 Hz looks like
a melody moving from note to note, and the vertical edge at 11.5 seconds is
everything returning at once.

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
subject of [chapter 1](/notes/mir/1-hits), where librosa and Essentia each answer on the same clips.

## Limitations

- The figures come from one clip, chosen because it shows the problem well.
- Only the 15-second clip is shared here. The table of 10-second windows needs the full recording.
- "Melody" and "bass" are our reading of the pictures. The analysis finds
  energy at frequencies; it does not know what produced it.

## Reproduce

`uv run research/mir/introduction/figures.py` draws every figure, given the
recording, cut with `research/mir/cut_clips.py`. The clip's times in the figures count from its start, at 0:55 in the song.

## References

1. NumPy, [Discrete Fourier Transform](https://numpy.org/doc/stable/reference/routines.fft.html), background information.
2. M. Müller, FMP Notebooks, [Discrete Short-Time Fourier Transform](https://www.audiolabs-erlangen.de/resources/MIR/FMP/C2/C2_STFT-Basic.html), following *Fundamentals of Music Processing*, Springer, 2015.
3. M. Müller, FMP Notebooks, [Spectral-Based Novelty](https://www.audiolabs-erlangen.de/resources/MIR/FMP/C6/C6S1_NoveltySpectral.html).
