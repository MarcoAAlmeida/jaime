---
title: Why doesn't it sound alike?
description: A similarity score said our Strudel matched the recording. Listening said otherwise. What the score missed, and what it took to get closer.
published: true
publishedAt: "2026-12-19"
chapter: 5
coverImage: versions.png
tags: [audio-analysis, strudel]
---

# Why doesn't it sound alike?

The last four chapters gave us hits, a tempo, drum labels and notes. That is enough to write a [Strudel](https://codeberg.org/uzu/strudel) pattern,
play it, and ask the question that matters: does it sound like the recording? It took us three versions to get closer.

**The recording**

<audio controls src="clip.mp3"></audio>

*Lady Gaga, “Fashion”, from the* Confessions of a Shopaholic *soundtrack. Excerpt, [0:02.5 to 0:15](https://www.youtube.com/watch?v=9fU60gxNScI&t=2s).*

**First version:** the notes from [chapter 4](/notes/mir/4-notes), with nothing corrected by hand.

<audio controls src="first.mp3"></audio>

**Second version:** the riff corrected, the bass's own sound, and the drums.

<audio controls src="second.mp3"></audio>

**Third version:** one more instrument, which joins about 4 seconds in.

<audio controls src="third.mp3"></audio>

The rest of this chapter is how we got from one to the next. Times below count from the start of the song, and the
players start 2.5 seconds into it. The excerpt is here for study and commentary, and the rights stay with
their owners: see [music samples and copyright](/copyright).

## The first version: the score said yes

We had no idea of the bass's sound, so the first version used a sawtooth through a low-pass filter. We made
patterns for two other songs the same way, and compared recordings of all three with their clips, and with the five wrong clips as a baseline. Each number is a
correlation, where 1 is identical:

| Clip | Rhythm | Wrong clips | Notes | Wrong clips | Sound | Wrong clips |
| --- | --- | --- | --- | --- | --- | --- |
| audio1-a | 0.69 | 0.08 | 0.72 | -0.01 | 0.86 | 0.80 |
| audio2-a | 0.61 | 0.05 | 0.39 | 0.07 | 0.90 | 0.79 |
| audio4-a | 0.63 | 0.05 | 0.36 | 0.08 | 0.90 | 0.85 |

Rhythm and notes beat the baseline easily. (`audio2-a` is [“A Praieira”](https://www.youtube.com/watch?v=jE6p22nz7CU&t=80s) by Chico Science & Nação Zumbi, and `audio4-a` is [“Azul”](https://www.youtube.com/watch?v=kbPV3sR9FMI&t=0s) by Gal Costa.)

## Listening said no

**They did not sound alike at all.** On the best of the three, the one at the top, three faults stood out by ear:

1. The melody sounds rushed at the end.
2. New instruments come in, and the pattern never changes.
3. A filtered sawtooth is not what that bass sounds like.

A correlation asks whether two curves rise and fall together. It says little about an instrument that is missing, and a comparison of average
sound could not even tell the right song from a wrong one.

## What was actually wrong

![Spectrograms of the recording, the first version and the second](versions.png)

The dashed line, at 10.8 seconds, is where the drums come in.

**The ending.** One of the drums falls in pitch, from about 130 Hz to 50. The pitch tracker followed it, and other fragments, instead of the
bass. Those fragments are the "rushed" melody.

**But the bass never stops.** We took the riff from before the drums and, at each moment it should play a note, compared nine
possible pitches by how well their overtones stand out. The expected note came first for 8 of 10, under all the drums.

**The riff itself was wrong.** Every bar ends with the same note struck twice. We had written it once, as [chapter 4](/notes/mir/4-notes)
explains.

**The sound can be measured.** These are the first eight overtones of the bass, in decibels below the first:

| 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | -16 | -12 | -24 | -18 | -29 | -21 | -32 |

Odd overtones are stronger than even ones, and the balance is the same on every note. Strudel can build a tone from such a list, with `partials`.

**The drums can be read off the spectrogram**, because we now know where each 16th note falls. Measuring which
frequencies jump at each step gave a kick on every beat, a clap on the fourth, hi-hats in between, the falling drum, and a
wash of noise that swells before the change.

## The second version: fixing what we measured

The corrected riff, with the measured tone:

```js
const bass = note("<[c2@2 ~ ~ c2@2 ~ g#1@2 ~ g#1@2 g#1@2 ~ ~] [a#1@2 ~ ~ a#1@2 ~ c2@2 ~ c2@2 c2@2 ~ ~]>")
  .s("user").partials(tone).attack(.004).release(.02).clip(.95).gain(.6)
```

The drums and the noise are added to it; the full pattern is in `preview.py`.

By ear, it is much better. One thing is still missing: something joins at about 7 seconds, when the riff
starts its second time round.

## The third version: the missing instrument

The missing instrument was hard to find, because it plays along with the bass. Stereo shows it clearly. Until it joins,
the left and right channels are almost the same. Subtract one from the other and the bass
nearly disappears, leaving mostly the newcomer.

It plays the bass's own riff, a twelfth higher (an octave and a fifth), on all 10 notes, and in nearly the same
tone. So one more line of Strudel is enough, with the notes moved up:

```js
const lead = note("<[g3@2 ~ ~ g3@2 ~ d#3@2 ~ d#3@2 d#3@2 ~ ~] [f3@2 ~ ~ f3@2 ~ g3@2 ~ g3@2 g3@2 ~ ~]>")
  .s("user").partials(tone).attack(.004).release(.02).clip(.95).gain(.2)
```

Everything else is the same as in the second version. The new line plays from 6.8 seconds until the drums enter.

We set its volume by hand, and it sits in the middle, while in the recording it is spread between left and right.

## A better score

The second score is simpler. It measures the difference in decibels between the two recordings, over 64 frequency bands,
every 12 milliseconds, and reports it bar by bar. Zero is identical, and anything missing counts against it.

| | Average | Bar 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| First version | 4.8 | 2.6 | 2.2 | 2.3 | 3.4 | **10.1** | 7.7 |
| Second version | 2.5 | 1.1 | 1.1 | 1.4 | 2.4 | 5.1 | 3.7 |
| Third version | 2.4 | 1.1 | 1.1 | 1.2 | 2.2 | 5.1 | 3.7 |
| Wrong clips | 5.7 to 11.2 | | | | | | |

The instrument added in the third version hardly moves the score, only bars 3 and 4, where it plays.

The score puts the worst of the first version where the drums enter, which is where the ear did. It also
rates the pattern for `audio2-a` at 8.1, further from its own song than one of the wrong clips is.

## Limitations

- **The second and third versions were put together by hand.** Each part comes from a measurement, but no program made the decisions. Automating that is the next step.
- One listener, one song. And the second score was designed after hearing what the first one missed.
- A low difference is not the same as sounding right. The score helps find faults; listening decides.

## Reproduce

From the repository root, after the earlier chapters: `uv run research/mir/preview.py` serves a page with each clip next to its pattern. With it running,
`record.py` records the patterns and `compare.py` gives the bar-by-bar score. In this note's folder, `measure.py` has the measurements and
`first_score.py` the score that misled us.

## References

### Audio libraries

- **[librosa](https://github.com/librosa/librosa)** 1.1.0, B. McFee and others, [doi.org/10.5281/zenodo.25199889](https://doi.org/10.5281/zenodo.25199889). Music analysis in Python. ISC licence.
- **[SoundFile](https://github.com/bastibe/python-soundfile)**, [python-soundfile.readthedocs.io](https://python-soundfile.readthedocs.io/). Reads and writes audio files in Python.
- **[Strudel](https://codeberg.org/uzu/strudel)**, [strudel.cc](https://strudel.cc/) and [source code](https://codeberg.org/uzu/strudel). Plays the patterns. AGPL licence.
