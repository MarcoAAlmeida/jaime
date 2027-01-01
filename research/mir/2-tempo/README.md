---
title: How fast is it, and where does the bar start?
description: Why does a program count 136 beats where there are 102? Three ways to get the tempo wrong, and all three happened to us.
published: true
publishedAt: "2026-12-19"
chapter: 2
coverImage: tempo.png
tags: [rhythm, audio-analysis]
---

# How fast is it, and where does the bar start?

This is what we want. From a recording:

<audio controls src="clip.mp3"></audio>

*Synth-generated, no copyright. Excerpt, 0:55 to 1:04.*

To a click on every beat, found here by [Essentia](https://github.com/MTG/essentia):

<audio controls src="essentia.mp3"></audio>

The higher click is its best guess at where each bar starts. [Strudel](https://codeberg.org/uzu/strudel) places events in cycles, not in seconds, so without
the beat, the hits from [chapter 1](/notes/mir/1-hits) cannot be written as a pattern.

There are three ways to get this wrong, and all three happened to us.

## Problem 1: counting in threes

The same recording, with the beats [librosa](https://github.com/librosa/librosa) found:

<audio controls src="librosa.mp3"></audio>

The music runs at 102 beats per minute, and librosa says 136. The clip is full of quick, even notes. Four of them make a beat, but
librosa counts a beat every three.

## Problem 2: half the tempo

In this song librosa clicks on every second beat, at 60 per minute:

<audio controls src="half.mp3"></audio>

*Gal Costa, “Azul”, from* Minha Voz *(1982). Excerpt, [0:00 to 0:08](https://www.youtube.com/watch?v=kbPV3sR9FMI&t=0s), with clicks added.*

Essentia clicks on every beat, close to 120. Given the whole song, both libraries say 120:

<audio controls src="full.mp3"></audio>

## Problem 3: almost right

A small error is harder to notice, because it starts well. Here is a steady click at 102:

<audio controls src="steady.mp3"></audio>

*Synth-generated, no copyright. Excerpt, 0:55 to 1:10, with clicks added.*

And at 99.9, only 2% slower:

<audio controls src="drifting.mp3"></audio>

Listen to the end: the clicks now fall between the beats.

![The beat in grey and the clicks in red, for the three problems](problems.png)

The rest of the chapter explains how the libraries look for the beat, how often each one gets it right, and how we fixed
the third problem. The song excerpt is here for study and commentary, and the rights stay with its owners: see
[music samples and copyright](/copyright).

## How it works

librosa follows a method published by Daniel Ellis in 2007 [1]:

1. Compute the same kind of onset curve as in chapter 1.
2. **Find the tempo.** Slide the curve along itself. Where it lines up with its own
   past, there is a repeating period. Multiples of the true period line up too, so
   the method leans towards 120 beats per minute, where people tend to tap.
3. **Place the beats.** Choose the sequence of times that best balances two wishes:
   land on strong onsets, and stay evenly spaced.

The weakness is in step 2. If the tempo is wrong, the beats follow it faithfully.
In Ellis's own test, the tempo matched an expert's exactly in 46% of 465
excerpts, and in 81% when being off by a factor of two or three was forgiven [1].

Essentia's `RhythmExtractor2013` runs a beat tracker on five different onset curves and keeps
the result that agrees most with the others. It also says how confident it is [2].

```python
tempo, beats = librosa.beat.beat_track(y=x, sr=44100, units="time")
bpm, beats, confidence, _, _ = es.RhythmExtractor2013()(x)
```

## Six clips, and their whole songs

We ran both on each 15-second clip, then on the first four minutes of the song it came from:

| Clip | Recording | Part used |
| --- | --- | --- |
| audio1-a | Lady Gaga, “Fashion”, from the *Confessions of a Shopaholic* soundtrack | [0:00 to 0:15](https://www.youtube.com/watch?v=9fU60gxNScI&t=0s) |
| audio2-a | Chico Science & Nação Zumbi, “A Praieira”, from *Da Lama ao Caos* (1994) | [1:20 to 1:35](https://www.youtube.com/watch?v=jE6p22nz7CU&t=80s) |
| audio3-a | George Gershwin, *Rhapsody in Blue*, Slovak National Philharmonic Orchestra, conducted by Libor Pešek | [3:00 to 3:15](https://www.youtube.com/watch?v=ynEOo28lsbc&t=180s) |
| audio3-b | The same recording | [7:40 to 7:55](https://www.youtube.com/watch?v=ynEOo28lsbc&t=460s) |
| audio4-a | Gal Costa, “Azul”, from *Minha Voz* (1982) | [0:00 to 0:15](https://www.youtube.com/watch?v=kbPV3sR9FMI&t=0s) |
| audio5-a | Synth-generated, no copyright | 0:55 to 1:10, [in the introduction](/notes/mir/introduction) |

![Tempo from each clip and from its song](tempo.png)

| Clip | librosa: clip, song | Essentia: clip, song |
| --- | --- | --- |
| audio1-a | 117.5, 117.5 | 117.7, 117.8 |
| audio2-a | 103.4, 103.4 | 102.5, 102.7 |
| audio3-a | **67.1**, 132.5 | 134.7, 129.7 |
| audio3-b | **87.6**, 132.5 | 120.2, 129.7 |
| audio4-a | **60.1**, 120.2 | 118.7, 120.0 |
| audio5-a | **136.0**, 101.3 | 101.9, 102.1 |

Given the whole song, the libraries agree to within 1% on four of the five. Given 15
seconds, librosa changes its mind on four of six clips. Twice it reports half the tempo, which is problem 2, and on
`audio5-a` four thirds of it, which is problem 1.

Essentia gives the song's tempo from 15 seconds alone on four of six clips. The other two are both from `audio3`.

## From beats to a grid

Problem 3 comes from here. Individual beat times wobble, and a straight line through Essentia's beats on `audio5-a`
gave the 99.9 you heard. After 15 seconds, that error moves the grid by two 16th notes.

So we wrote a small step of our own. Within 3% of the detected tempo, it searches for
the spacing at which the hits line up best with 16th notes. The fit is 1 when every hit is
exactly on a step.

| Clip | BPM | Fit | Fit for random hits |
| --- | --- | --- | --- |
| audio1-a | 118.0 | 0.94 | 0.28 |
| audio2-a | 102.7 | 0.90 | 0.18 |
| audio4-a | 120.0 | 0.83 | 0.24 |
| audio5-a | 102.0 | 0.79 | 0.20 |
| audio3-b | 119.3 | 0.45 | 0.30 |
| audio3-a | 134.0 | 0.40 | 0.24 |

This works as a warning light. Four clips are ready to become patterns. The two from
`audio3` are barely better than random, and anything built on their grid would be a guess.

## Where does the bar start?

Neither `beat_track` nor `RhythmExtractor2013` says which beat is beat one. We assumed four beats to
the bar and chose the one with the most new bass energy. On the synthetic loop that is correct. On
real clips the winner led the next candidate by as little as 4% (`audio1-a`), so treat it as a
guess. If it is wrong, the pattern is still right but starts on the wrong beat.

## What failed

- **librosa on short clips**, as above.
- **Essentia's beat positions** on the synthetic loop: it placed 86% of the beats correctly,
  against 98% for librosa, whose tempo there was right.
- **`audio3`**, in both libraries. Over four minutes Essentia's confidence is 0.2 on a scale to
  5.32, where below 1 means very low [2].

## Verdict

**Essentia**, clearly, for the tempo of a short clip. With a whole song to work on, either will do.

## Limitations

- "The song's tempo" is where two programs agree, not a measured fact. Both could be wrong in the same way.
- We assumed four beats to a bar and 16th notes. Triplets, swing and waltzes would fail.

## Reproduce

`uv run research/mir/2-tempo/tempo.py` on Linux or WSL, after chapter 1. It also writes
every clip with its clicks to `listen/2-tempo/`.

## References

1. D. P. W. Ellis, [Beat Tracking by Dynamic Programming](https://www.ee.columbia.edu/~dpwe/pubs/Ellis07-beattrack.pdf), 2007.
2. Essentia 2.1-beta6 reference, [RhythmExtractor2013](https://essentia.upf.edu/reference/std_RhythmExtractor2013.html) and [BeatTrackerMultiFeature](https://essentia.upf.edu/reference/std_BeatTrackerMultiFeature.html).

### Audio libraries

- **[librosa](https://github.com/librosa/librosa)** 1.1.0, B. McFee and others, [doi.org/10.5281/zenodo.25199889](https://doi.org/10.5281/zenodo.25199889). Music analysis in Python. ISC licence.
- **[Essentia](https://github.com/MTG/essentia)** 2.1-beta6, Music Technology Group, Universitat Pompeu Fabra, [essentia.upf.edu](https://essentia.upf.edu/). Audio and music analysis. AGPL licence.
- **[SoundFile](https://github.com/bastibe/python-soundfile)**, [python-soundfile.readthedocs.io](https://python-soundfile.readthedocs.io/). Reads and writes audio files in Python.
