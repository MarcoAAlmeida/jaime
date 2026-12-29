---
title: Kick, snare or hi-hat?
description: Labelling drum hits with one simple rule, and what a bass line does to it.
published: true
publishedAt: "2026-12-19"
chapter: 3
coverImage: bars.png
tags: [rhythm, audio-analysis]
---

# Kick, snare or hi-hat?

We want to go from a recording:

<audio controls src="clip.mp3"></audio>

*Chico Science & Nação Zumbi, “A Praieira”, from* Da Lama ao Caos *(1994). Excerpt, [1:20 to 1:30](https://www.youtube.com/watch?v=jE6p22nz7CU&t=80s).*

To its drum part in [Strudel](https://codeberg.org/uzu/strudel), where kick, snare and hi-hat are called `bd`, `sd` and `hh`. This is what our program wrote:

<audio controls src="strudel.mp3"></audio>

**They do not sound alike.** The kick on every beat is right, but a snare turns up where we doubt there is one, and most
of the hi-hats are missing. We think the main reason is the bass.

## The problem: the bass looks like drums

To hear why, start with something easier: a drum loop we made ourselves, so we know every hit in it.

<audio controls src="loop.mp3"></audio>

Our program labels each hit. Here are its labels, played back as drums:

<audio controls src="loop-labels.mp3"></audio>

Nearly perfect. Now the same drums, with a bass line added:

<audio controls src="loop-bass.mp3"></audio>

And the labels it finds:

<audio controls src="loop-bass-labels.mp3"></audio>

The drums did not change, but it now hears a snare almost everywhere, and has lost most of the hi-hats.

![Drums played, in grey, and labels found, in orange, without and with a bass line](problems.png)

*Loops made by our own script, no copyright.*

It happens in real music too. This is a bass on its own, with no drums at all:

<audio controls src="bass.mp3"></audio>

*Lady Gaga, “Fashion”, from the* Confessions of a Shopaholic *soundtrack. Excerpt, [0:02.6 to 0:06.7](https://www.youtube.com/watch?v=9fU60gxNScI&t=2s).*

The program finds ten kicks, one for each bass note:

<audio controls src="bass-labels.mp3"></audio>

The rest of the chapter explains how the labels are made, and how often they are right. The song excerpts are here for study and
commentary, and the rights stay with their owners: see [music samples and copyright](/copyright).

## How it works

Neither library gave us a ready-made drum labeller that works without a trained model, so we wrote one
rule and fed it from each library in turn. For every hit from [chapter 1](/notes/mir/1-hits):

- **Kick:** the energy below 120 Hz jumps.
- **Snare:** the energy from 200 to 2,000 Hz is still ringing 30 to 60 ms later, and the top jumped too.
- **Hi-hat:** the energy above 6,000 Hz jumps, and it is not a snare.

"Jumps" means reaching a quarter of that band's strong hits in the same clip.

[librosa](https://github.com/librosa/librosa) has one more tool. **Harmonic-percussive separation** uses the fact that held notes
are horizontal lines in a spectrogram and drum hits are vertical ones. A median filter along each
direction keeps one and suppresses the other [1]. We ran librosa with and without it. We found no
equivalent in [Essentia](https://github.com/MTG/essentia).

## A test with a known answer

On the loop you heard, precision is the share of labels that are right, and recall the
share of real hits that were labelled.

| Loop | Version | Kick P / R | Snare P / R | Hi-hat P / R |
| --- | --- | --- | --- | --- |
| Drums | librosa, separated | 0.60 / 1.00 | 1.00 / 1.00 | 1.00 / 1.00 |
| Drums | librosa | 0.95 / 1.00 | 1.00 / 1.00 | 1.00 / 1.00 |
| Drums | Essentia | 0.91 / 1.00 | 1.00 / 1.00 | 1.00 / 0.98 |
| Drums and bass | librosa, separated | 0.55 / 1.00 | 0.30 / 1.00 | 1.00 / 0.24 |
| Drums and bass | librosa | 0.75 / 1.00 | 0.29 / 1.00 | 1.00 / 0.17 |
| Drums and bass | Essentia | 0.75 / 1.00 | 0.35 / 1.00 | 1.00 / 0.36 |

Drums alone are nearly solved. **Add a bass line and the rule collapses.** A bass note's overtones
ring between 200 and 2,000 Hz just as a snare does, so most "snares" are kicks or hats with a bass
note underneath.

The drums-only scores flatter us: an earlier version of the snare rule failed on this same loop, and
we fixed it there. The drop when bass is added is the more honest number.

## Six clips of real music

| Clip | Recording | Part used |
| --- | --- | --- |
| audio1-a | Lady Gaga, “Fashion”, from the *Confessions of a Shopaholic* soundtrack | [0:00 to 0:15](https://www.youtube.com/watch?v=9fU60gxNScI&t=0s) |
| audio2-a | Chico Science & Nação Zumbi, “A Praieira”, from *Da Lama ao Caos* (1994) | [1:20 to 1:35](https://www.youtube.com/watch?v=jE6p22nz7CU&t=80s) |
| audio3-a | George Gershwin, *Rhapsody in Blue*, Slovak National Philharmonic Orchestra, conducted by Libor Pešek | [3:00 to 3:15](https://www.youtube.com/watch?v=ynEOo28lsbc&t=180s) |
| audio3-b | The same recording | [7:40 to 7:55](https://www.youtube.com/watch?v=ynEOo28lsbc&t=460s) |
| audio4-a | Gal Costa, “Azul”, from *Minha Voz* (1982) | [0:00 to 0:15](https://www.youtube.com/watch?v=kbPV3sR9FMI&t=0s) |
| audio5-a | Synth-generated, no copyright | 0:55 to 1:10, [in the introduction](/notes/mir/introduction) |

With no answer key, we asked whether the labels **repeat**. Drum patterns usually do, so if the
rule finds something real, neighbouring bars should look alike. Here each hit is placed on the grid
from [chapter 2](/notes/mir/2-tempo), and all the bars of a clip are laid on top of each other:

![Share of bars in which each step was labelled kick, snare or hi-hat, from Essentia](bars.png)

How alike neighbouring bars are, from 0 to 1, with the score of the same bars deliberately misaligned in
brackets:

| Clip | Kick, librosa | Kick, Essentia | Snare, librosa | Snare, Essentia |
| --- | --- | --- | --- | --- |
| audio1-a | 0.83 (0.28) | 0.81 (0.29) | 0.70 (0.14) | 0.70 (0.14) |
| audio2-a | 0.78 (0.37) | 0.74 (0.31) | 0.57 (0.39) | 0.56 (0.42) |
| audio4-a | 0.70 (0.15) | 0.64 (0.18) | 0.93 (0.20) | 0.86 (0.15) |
| audio5-a | 0.25 (0.37) | 0.21 (0.28) | 0.38 (0.34) | 0.17 (0.28) |

Three clips repeat well above chance. In `audio2-a` there is a kick on every beat, and a snare
on beats 2 and 4 of every bar. That is the most common drum pattern in popular music, and nothing in
the code looks for it. Keeping the steps labelled in at least 60% of bars gives our first lines of Strudel:

```js
setcpm(102.7 / 4)
stack(
  s("bd ~ ~ ~ bd ~ ~ ~ bd ~ ~ ~ bd ~ bd bd"),
  s("~ ~ ~ ~ sd ~ ~ ~ sd ~ ~ ~ sd ~ ~ sd"),
  s("~ ~ ~ ~ ~ ~ ~ hh ~ ~ ~ ~ ~ ~ hh ~"),
)
```

This is the rule's output from Essentia's data, unedited, and the pattern you heard at the top. The kick and the
backbeat are in the right places, but a few labels that repeat are a long way from a drum part. The snare on beat 3 is suspect.

## What failed

- **Repeating is not the same as correct.** The kicks in `audio1-a` repeat best of all, but for most of that clip
  no drums play. They are the bass notes you heard.
- **`audio5-a` found no pattern**, with a good grid. Its labels do no better than misaligned bars.
- **`audio3`** has no reliable grid, so we left it out of the table.
- **Separation made the kick worse**, from 0.95 to 0.60 precision on drums alone. A likely reason is that a kick's low tone lasts
  long enough to look like a held note.

## Verdict

**A tie, and neither is good enough.** The two libraries give nearly the same labels, because the difficulty
is not in the library. Drums and bass share the same frequencies, and a rule looking at bands cannot pull them apart.
This is the point where separating the instruments first, with a trained model such as [Demucs](https://github.com/adefossez/demucs), should help most. [Chapter 6](/notes/mir/6-separation) does the separating.

## Reproduce

`uv run research/mir/3-drums/drums.py` on Linux or WSL, after chapter 2. `listen/3-drums/` has every clip with
a different sound for each label.

## References

1. D. FitzGerald, [Harmonic/Percussive Separation Using Median Filtering](http://dafx10.iem.at/papers/DerryFitzGerald_DAFx10_P15.pdf), DAFx 2010.

### Audio libraries

- **[librosa](https://github.com/librosa/librosa)** 1.1.0, B. McFee and others, [doi.org/10.5281/zenodo.25199889](https://doi.org/10.5281/zenodo.25199889). Music analysis in Python. ISC licence.
- **[Essentia](https://github.com/MTG/essentia)** 2.1-beta6, Music Technology Group, Universitat Pompeu Fabra, [essentia.upf.edu](https://essentia.upf.edu/). Audio and music analysis. AGPL licence.
- **[SoundFile](https://github.com/bastibe/python-soundfile)**, [python-soundfile.readthedocs.io](https://python-soundfile.readthedocs.io/). Reads and writes audio files in Python.
- **[Strudel](https://codeberg.org/uzu/strudel)**, [strudel.cc](https://strudel.cc/) and [source code](https://codeberg.org/uzu/strudel). Plays the patterns. AGPL licence.
