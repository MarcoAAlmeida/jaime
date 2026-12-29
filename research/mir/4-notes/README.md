---
title: What is the bass playing?
description: Turning a bass line into notes with four pitch trackers, and why repeated notes disappear.
published: true
publishedAt: "2026-12-19"
chapter: 4
coverImage: notes.png
tags: [bass, audio-analysis]
---

# What is the bass playing?

This is what we want. From a recording:

<audio controls src="clip.mp3"></audio>

*Gal Costa, “Azul”, from* Minha Voz *(1982). Excerpt, [0:00 to 0:08](https://www.youtube.com/watch?v=kbPV3sR9FMI&t=0s).*

To its bass notes, found by a program and played here as a plain tone:

<audio controls src="notes.mp3"></audio>

The main ones are G♯, G, C♯ and D. In [Strudel](https://codeberg.org/uzu/strudel) that is a line such as `note("g#1 g1 c#2 d2")`, so for every note we
need its pitch, its start and its length.

Here it goes well. Two things often go wrong, and you can hear both in another song.

## Problem 1: a note struck twice

In this riff, each bar ends with the same note struck twice, quickly:

<audio controls src="twice.mp3"></audio>

*Lady Gaga, “Fashion”, from the* Confessions of a Shopaholic *soundtrack. Excerpt, [0:02.6 to 0:06.7](https://www.youtube.com/watch?v=9fU60gxNScI&t=2s).*

One tracker, [librosa](https://github.com/librosa/librosa)'s pYIN, hears one long note instead of two:

<audio controls src="twice-pyin.mp3"></audio>

Another, [Essentia](https://github.com/MTG/essentia)'s YinFFT, keeps them apart:

<audio controls src="twice-yinfft.mp3"></audio>

pYIN has the right pitches, apart from one short low note that nobody played. What it loses is the rhythm.

## Problem 2: drums over the bass

A few seconds later in the same song the drums come in, and the bass carries on underneath:

<audio controls src="drums.mp3"></audio>

*Lady Gaga, “Fashion”, from the* Confessions of a Shopaholic *soundtrack. Excerpt, [0:10.7 to 0:15](https://www.youtube.com/watch?v=9fU60gxNScI&t=10s).*

This is what the bass plays there, according to our measurements in [chapter 5](/notes/mir/5-sounding-alike):

<audio controls src="drums-played.mp3"></audio>

And this is what YinFFT finds, the tracker that did well a moment ago:

<audio controls src="drums-yinfft.mp3"></audio>

Most of the riff is gone, and some of the notes it reports were never played.

![The notes the bass plays, in grey, and the notes the trackers found, for both problems](problems.png)

The rest of the chapter looks at how these trackers work, and how often each one gets it right. The excerpts are
here for study and commentary, and the rights stay with their owners: see [music samples and copyright](/copyright).

## How it works

A note is a wave that repeats, and its pitch is how often. **YIN** shifts the sound against itself
and looks for the shift where the difference almost vanishes: that shift is the period. The trouble is that two
periods match as well as one, so a tracker can land an octave off. **pYIN** keeps several candidates for
each moment, with probabilities, then picks the smoothest path through them [1].

Both assume **one note at a time**. A song is not that, so we first filtered out what lies above 300 Hz,
leaving mostly bass and kick.

**Melodia** is built for full mixes. It scores pitches by how well their overtones are
supported, joins them into contours, and chooses the ones that behave like a melody [2].

| Tracker | Library | Input |
| --- | --- | --- |
| pYIN | librosa, `pyin` | below 300 Hz |
| pYIN | Essentia, `PitchYinProbabilistic` | below 300 Hz |
| YinFFT | Essentia, `PitchYinFFT` | below 300 Hz |
| Melodia | Essentia, `PredominantPitchMelodia` | whole clip |

Bass notes are slow waves: the low E repeats every 24 ms. We used slices of 93 ms, to hold almost four periods.

## A test with a known answer

The synthetic loop has 28 bass notes between G1 and E2. "Covered" is the share of their duration where the tracker
named any pitch, and "right" the share of those that were the correct semitone.

| Tracker | Bass alone: covered, right | With drums: covered, right |
| --- | --- | --- |
| librosa pYIN | 99%, 100% | 87%, 95% |
| Essentia YinFFT | 97%, 100% | 90%, 92% |
| Essentia Melodia | 63%, 100% | 73%, 85% |
| Essentia pYIN | 71%, **19%** | 54%, **15%** |

## Six clips of real music

| Clip | Recording | Part used |
| --- | --- | --- |
| audio1-a | Lady Gaga, “Fashion”, from the *Confessions of a Shopaholic* soundtrack | [0:00 to 0:15](https://www.youtube.com/watch?v=9fU60gxNScI&t=0s) |
| audio2-a | Chico Science & Nação Zumbi, “A Praieira”, from *Da Lama ao Caos* (1994) | [1:20 to 1:35](https://www.youtube.com/watch?v=jE6p22nz7CU&t=80s) |
| audio3-a | George Gershwin, *Rhapsody in Blue*, Slovak National Philharmonic Orchestra, conducted by Libor Pešek | [3:00 to 3:15](https://www.youtube.com/watch?v=ynEOo28lsbc&t=180s) |
| audio3-b | The same recording | [7:40 to 7:55](https://www.youtube.com/watch?v=ynEOo28lsbc&t=460s) |
| audio4-a | Gal Costa, “Azul”, from *Minha Voz* (1982) | [0:00 to 0:15](https://www.youtube.com/watch?v=kbPV3sR9FMI&t=0s) |
| audio5-a | Synth-generated, no copyright | 0:55 to 1:10, [in the introduction](/notes/mir/introduction) |

How often two trackers name the same semitone, when both name something:

| Clip | librosa pYIN and YinFFT | Same note, any octave |
| --- | --- | --- |
| audio4-a | 86% | 95% |
| audio1-a | 75% | 78% |
| audio3-b | 65% | 76% |
| audio3-a | 59% | 66% |
| audio5-a | 41% | 55% |
| audio2-a | 22% | 68% |

`audio4-a` is the clear success. Darker means more energy, and the lines are the detected notes:

![Detected bass notes over the spectrogram of audio4-a](notes.png)

All three trackers read the main notes as **G♯, G, C♯, D**, each struck twice or so. The
four-note figure takes two bars, plays three times, then changes.
They differ in the octave: Melodia puts the first two an octave higher, on the second line of the
stack, though the picture shows energy on the lowest one. They also differ in the quieter moments between, where YinFFT
jumps up to other instruments.

### Against a transcription

For `audio1-a` we also have a MIDI file of the song. It is somebody's loose transcription, not the original, but its
bass line fits the clip note for note. Before the drums enter, at 10.8 seconds, it has 20 bass notes:

| Tracker | Right | Wrong |
| --- | --- | --- |
| Essentia YinFFT | 20 of 20 | 0 |
| librosa pYIN | 16 of 20 | 1 |
| Essentia Melodia | 14 of 20 | 0 |

librosa's four missing notes are all problem 1: two strikes written as one long note. The second strike is in the hits of [chapter 1](/notes/mir/1-hits), so
the two results need to be combined.

After the drums enter, which is problem 2, no tracker gets more than 3 of the 10 notes right.

## What failed

- **Essentia's pYIN does not work for bass.** Its tracking stage ignores everything below 61.7 Hz by default, close
  to B1, and the one-line version offers no way to change that. Assembling it from its parts and lowering the limit to
  30 Hz raised coverage to 96%, but only 24% of the pitches were right. We could not make it work, and do not know why.
- **`audio2-a`**, the clip with the clearest drums, has the least agreement on notes. A kick on every
  beat leaves energy in the same range, and the trackers follow it.
- **Note lengths are unreliable.** With drums, 28 notes became 35: a kick landing on a held note cuts it in two.

## Verdict

**Open, between librosa's pYIN and Essentia's YinFFT.** pYIN did slightly better on the synthetic loop with drums and
stayed on the lowest line in the figure. YinFFT was perfect on the one real bass line we could check, where pYIN merged
repeated notes. Both lose the bass when drums play over it.

## Limitations

- Agreement is not correctness: two trackers fooled by the same kick agree.
- Cutting at 300 Hz assumes the bass is the only low instrument with a pitch.

## Reproduce

`uv run research/mir/4-notes/notes.py` on Linux or WSL. `listen/4-notes/` has the clip in the left ear and the detected
notes as a plain tone in the right. `midi_check.py` makes the comparison with the MIDI file, which is not in the repository.

## References

1. M. Mauch, S. Dixon, [pYIN: A Fundamental Frequency Estimator Using Probabilistic Threshold Distributions](https://www.eecs.qmul.ac.uk/~simond/pub/2014/MauchDixon-PYIN-ICASSP2014.pdf), ICASSP 2014.
2. J. Salamon, E. Gómez, [Melody Extraction from Polyphonic Music Signals using Pitch Contour Characteristics](https://www.justinsalamon.com/uploads/4/3/9/4/4394963/salamongomezmelodytaslp2012.pdf), IEEE TASLP, 2012.

### Audio libraries

- **[librosa](https://github.com/librosa/librosa)** 1.1.0, B. McFee and others, [doi.org/10.5281/zenodo.25199889](https://doi.org/10.5281/zenodo.25199889). Music analysis in Python. ISC licence.
- **[Essentia](https://github.com/MTG/essentia)** 2.1-beta6, Music Technology Group, Universitat Pompeu Fabra, [essentia.upf.edu](https://essentia.upf.edu/). Audio and music analysis. AGPL licence.
- **[SoundFile](https://github.com/bastibe/python-soundfile)**, [python-soundfile.readthedocs.io](https://python-soundfile.readthedocs.io/). Reads and writes audio files in Python.
