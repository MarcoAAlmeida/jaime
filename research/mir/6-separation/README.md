---
title: Can we pull the mix apart?
description: Separating the drums, the bass and the voice with Demucs, and whether that helps.
published: true
publishedAt: "2026-12-19"
chapter: 6
coverImage: cover.png
---

# Can we pull the mix apart?

A recording goes in, and four parts come out. Play it, then switch parts off, or hear one alone:

::stem-player
---
title: A Praieira
credit: Chico Science & Nação Zumbi, from Da Lama ao Caos (1994).
link: https://www.youtube.com/watch?v=jE6p22nz7CU&t=80s
linkLabel: Excerpt, 1:20 to 1:35
parts:
  - { name: Vocals, file: praieira-vocals.mp3 }
  - { name: Drums, file: praieira-drums.mp3 }
  - { name: Bass, file: praieira-bass.mp3 }
  - { name: Everything else, file: praieira-other.mp3 }
---
**What we heard**

- **Vocals:** amazing, the best of the lot.
- **Drums:** pretty good.
- **Bass:** perhaps too quiet.
- **Everything else** got the guitar.
::

The excerpts on this page are here for study and commentary, and the rights stay with their owners: see
[music samples and copyright](/copyright).

## The model: Demucs

The libraries in the earlier chapters follow rules that somebody wrote down. **Demucs** is different: it is a neural network, and
it learned from examples. It comes from researchers at Meta, and we used its fourth version, called `htdemucs` [1].

**What it learned from.** Music producers record each instrument on its own track, then mix them. If you have both
the tracks and the mix, you can show a network the mix, let it guess the tracks, and correct it, over and over. Demucs was
trained this way on about 900 songs: the 87 training songs of MUSDB, a collection made for this
research, and 800 more from Meta's own collection [1].

**What it looks at.** Two things at once: the waveform, and the spectrogram from the [introduction](/notes/mir/introduction). One
half of the network reads each, and they exchange what they find. It sees up to 7.8 seconds at a time [2], so it
can use what came before and after a sound to decide what it is.

**What comes out.** Always the same four parts: drums, bass, vocals and other, which we call "everything else". A guitar, a piano or a
violin has no part of its own.

**How good it is.** Its authors tested it on songs it had never seen, against the real tracks. Higher numbers mean a cleaner part,
in decibels [1]:

| Drums | Bass | Vocals | Everything else |
| --- | --- | --- | --- |
| 10.1 | 9.8 | 8.9 | 6.4 |

**Who may use it.** The code is free to use (MIT). The trained network is less clear: its author writes that some of the
training songs were only for research, and that he cannot grant a licence [2]. We use it here for research.

It needs no special hardware. Our laptop separated seven clips of about 15 seconds in under two minutes, without using the graphics card.

## Finding the singer in “Azul”

**The request.** We first gave Demucs the opening 15 seconds of “Azul”, and the vocals came out silent. Nobody sings there. One of
us knew better: *“Azul has nice vocals if we choose a good clip, let me hear on YouTube when the singer starts.”*

**What we did.** Instead of searching by ear, we let the separation answer:

1. We ran Demucs on the whole song.
2. We took only the vocals part, and measured how loud it is in each second.
3. Where it comes within 18 decibels of its loudest moments, we counted it as singing.

![Loudness of the separated voice over the whole song](voice.png)

**The result.** The singer starts at 0:16, one second after our first clip ends. The voice goes on until 1:36, stops for an
instrumental part, and is back from 1:53 to 3:34. So we cut a new clip, with 30 seconds in which you can hear it come in:

::stem-player
---
title: Azul, when the singer starts
credit: Gal Costa, from Minha Voz (1982).
link: https://www.youtube.com/watch?v=kbPV3sR9FMI&t=15s
linkLabel: Excerpt, 0:15 to 0:45
parts:
  - { name: Vocals, file: azul-voice-vocals.mp3 }
  - { name: Drums, file: azul-voice-drums.mp3 }
  - { name: Bass, file: azul-voice-bass.mp3 }
  - { name: Everything else, file: azul-voice-other.mp3 }
---
::

**Do it yourself.** You need [uv](https://docs.astral.sh/uv/), which downloads everything else, and your own copy of the song, saved as
`research/mir/audio/audio4.mp3`. From the root of [our repository](https://github.com/MarcoAAlmeida/jaime):

```bash
# 1. separate the whole song
uvx --python 3.12 --with numpy demucs@4.1.0 -n htdemucs -d cpu -o research/mir/listen/6-separation/full research/mir/audio/audio4.mp3

# 2. find the singing, and draw the figure
uv run research/mir/6-separation/find_voice.py audio4
```

The second command prints the times:

```
0:16 to 0:40
0:41 to 0:56
0:57 to 1:36
1:53 to 2:16
2:17 to 2:32
2:33 to 3:34
```

For another song, change the file name in both commands. The 18 decibels are our choice, and it worked here. A song
with whispered parts may need more.

## The other songs

::stem-player
---
title: Fashion
credit: Lady Gaga, from the Confessions of a Shopaholic soundtrack.
link: https://www.youtube.com/watch?v=9fU60gxNScI&t=0s
linkLabel: Excerpt, 0:00 to 0:15
parts:
  - { name: Vocals, file: fashion-vocals.mp3 }
  - { name: Drums, file: fashion-drums.mp3 }
  - { name: Bass, file: fashion-bass.mp3 }
  - { name: Everything else, file: fashion-other.mp3 }
---
**What we heard**

Not bad overall. The drums and the bass are correctly captured, and there are no vocals.
::

::stem-player
---
title: Azul
credit: Gal Costa, from Minha Voz (1982).
link: https://www.youtube.com/watch?v=kbPV3sR9FMI&t=0s
linkLabel: Excerpt, 0:00 to 0:15
parts:
  - { name: Vocals, file: azul-vocals.mp3 }
  - { name: Drums, file: azul-drums.mp3 }
  - { name: Bass, file: azul-bass.mp3 }
  - { name: Everything else, file: azul-other.mp3 }
---
**What we heard**

The notes are good, but it sounds muffled.
::

::stem-player
---
title: Synth music
credit: Synth-generated, no copyright. Excerpt, 0:55 to 1:10.
parts:
  - { name: Vocals, file: synth-vocals.mp3 }
  - { name: Drums, file: synth-drums.mp3 }
  - { name: Bass, file: synth-bass.mp3 }
  - { name: Everything else, file: synth-other.mp3 }
---
**What we heard**

It splits the sounds in odd places, though some of the drums are detected right.
::

### The disaster

::stem-player
---
title: Rhapsody in Blue
credit: George Gershwin. Slovak National Philharmonic Orchestra, conducted by Libor Pešek.
link: https://www.youtube.com/watch?v=ynEOo28lsbc&t=180s
linkLabel: Excerpt, 3:00 to 3:15
parts:
  - { name: Vocals, file: rhapsody-vocals.mp3 }
  - { name: Drums, file: rhapsody-drums.mp3 }
  - { name: Bass, file: rhapsody-bass.mp3 }
  - { name: Everything else, file: rhapsody-other.mp3 }
---
**What we heard**

A disaster.
::

This one is not a surprise. Demucs has a place for drums, bass and vocals, and an orchestra is none of them, so 98% of the
sound's energy goes to "everything else".

## Addendum: a song without its singer

**The request.** *“I want the singing voice removed from the audio.”* The song is “Ya Sahir Al Aynayn” (يا ساحر العينين), sung by
Fairuz. Play it with both parts on, then switch the voice off:

::stem-player
---
title: Ya Sahir Al Aynayn
credit: Fairuz. Excerpt, 0:40 to 1:10. The singing starts at 0:46.
parts:
  - { name: "Music, no voice", file: fairuz-music.mp3 }
  - { name: Voice, file: fairuz-voice.mp3 }
---
::

The whole song is in [Voxscope](https://jaime.stream/voxscope), with more to play with: slower speeds, and the melody she sings drawn over her voice.

**What we did.** We asked Demucs for two parts instead of four. It still separates drums, bass, vocals and everything else, then
adds up the three that are not vocals. That sum is the song without its singer.

**The result.** Two MP3s from one recording:

- The whole song lasts 5:57, and took 3 minutes 13 seconds on our laptop, without using the graphics card.
- By the same 18 decibel rule we used for “Azul”, she sings from 0:46 to 1:47, 2:05 to 3:16 and 3:39 to 5:48.
- Between those passages, the voice part is practically silent: 52 decibels quieter than when she sings.

These numbers say that Demucs finds *when* she sings. They don't say how clean the music is under her voice, and we have no
recording without her to compare with. That takes ears. Three things to listen for:

1. **Ghosts:** can you still hear her faintly, mostly at the ends of long notes?
2. **Holes:** does the music get dull or wobble while she sings?
3. **Lost instruments:** is there anything in the voice part that is not a voice?

**Do it yourself.** Save your own copy of the song as `research/mir/audio/audio-6.wav`. Then one command writes both files,
`no_vocals.mp3` and `vocals.mp3`:

```bash
uvx --python 3.12 --with numpy demucs@4.1.0 -n htdemucs -d cpu --two-stems vocals --mp3 -o research/mir/listen/6-separation/two research/mir/audio/audio-6.wav
```

## References

1. S. Rouard, F. Massa, A. Défossez, [Hybrid Transformers for Music Source Separation](https://arxiv.org/abs/2211.08553), 2022.
2. Demucs 4.1.0, [documentation and licence](https://github.com/adefossez/demucs).

### Audio libraries

- **librosa** 1.1.0, B. McFee and others, [doi.org/10.5281/zenodo.25199889](https://doi.org/10.5281/zenodo.25199889). Music analysis in Python. ISC licence.
- **Essentia** 2.1-beta6, Music Technology Group, Universitat Pompeu Fabra, [essentia.upf.edu](https://essentia.upf.edu/). Audio and music analysis. AGPL licence.
- **SoundFile**, [python-soundfile.readthedocs.io](https://python-soundfile.readthedocs.io/). Reads and writes audio files in Python.
- **wavesurfer.js**, [wavesurfer.xyz](https://wavesurfer.xyz/). Draws the waveforms in the players. BSD licence.
- **audioMotion-analyzer**, [audiomotion.dev](https://audiomotion.dev/). Draws the moving frequency bars. AGPL licence.
