---
title: Can we unmix a song?
description: Stem separation, or how a neural network works backwards from a finished song to its drums, bass and voice.
published: true
publishedAt: "2026-12-20"
chapter: 6
coverImage: cover.png
tags: [stem-separation]
---

# Can we unmix a song?

A finished song goes in, and four parts come out. Play it, then switch parts off, or hear one alone:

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

Musicians call these parts **stems**, and pulling them out of a finished song is **stem separation**. Researchers call it **music source
separation**.

The excerpts on this page are here for study and commentary, and the rights stay with their owners: see
[music samples and copyright](/copyright).

## How a song is put together

A studio records each instrument or microphone on its own **track**, and a song can have dozens. The tracks are grouped into a few stems,
such as all the drums or all the voices. The stems are then mixed into the song we hear.

```mermaid
flowchart LR
    tracks([Many tracks]) --> stems[A few stems]
    stems --> song([The song])
    song -.->|stem separation| guess[Estimated stems]
```

Mixing is close to adding: at each moment, the numbers of every stem are summed into one. That direction is easy. We have only the finished
song, and want to go back.

## Reverse engineering the mix

Going back is hard because the sum doesn't say what was added. If all you know is that two numbers add up to 10, they could be 6 and 4, or
7 and 3. In the same way, many different sets of stems could add up to the same song.

What helps is knowing what a drum, a bass or a voice usually sounds like. **[Demucs](https://github.com/adefossez/demucs)**, a neural network from researchers at Meta, learned that from
examples. We used its fourth version, `htdemucs` [1]. This is how it was trained:

1. Take a song whose real stems are available.
2. Show the network only the mix, and let it guess the stems.
3. Compare the guess with the real stems, and correct the network.
4. Repeat, over and over.

It learned from about 900 songs: the 87 training songs of MUSDB, a collection made for this research, and 800 more from Meta's own
collection [1].

So this is reverse engineering, with a limit. Demucs doesn't recover the stems the studio had. It makes **a plausible version of them**, and it
doesn't tell us how the song was mixed, such as the volumes or the effects.

### What it looks at

Two things at once: the waveform, and the spectrogram from the [introduction](/notes/mir/introduction). One half of the network reads each, and they
exchange what they find. It sees up to 7.8 seconds at a time [2], so it can use what came before and after a sound to decide what it is.

### What comes out

Always the same four stems: drums, bass, vocals and other, which we call "everything else". A guitar, a piano or a violin has no stem of its own.

Its authors tested it on songs it had never seen, against the real stems. Higher numbers mean a cleaner stem, in decibels [1]:

| Drums | Bass | Vocals | Everything else |
| --- | --- | --- | --- |
| 10.1 | 9.8 | 8.9 | 6.4 |

## When the guess is wrong

We tried other clips, and some were disappointing: one came out muffled, and a piece of synth music was split in odd places. The clearest failure is an
orchestra:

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

Demucs has a place for drums, bass and vocals, and an orchestra is none of them. So 98% of the sound's energy goes to "everything else". **A stem
separator can only find the stems it was taught.**

Other models know other stems, and work in other ways. [Chapter 8](/notes/mir/8-comparing-models) will compare them.

## Try it

You need [uv](https://github.com/astral-sh/uv), which downloads everything else, and a song of your own:

```bash
uvx --python 3.12 --with numpy demucs@4.1.0 -n htdemucs -d cpu -o separated song.mp3
```

The four stems are written to `separated/htdemucs/song/`. It needs no special hardware: our laptop separated seven clips of about 15 seconds in under two
minutes, without using the graphics card.

The code is free to use (MIT). The trained network is less clear: its author writes that some of the training songs were only for
research, and that he cannot grant a licence [2]. We use it here for research.

## A song without its singer

Sometimes two stems are enough: the voice, and everything that isn't the voice. This is “Ya Sahir Al Aynayn” (يا ساحر العينين), sung by Fairuz.
Play it with both on, then switch the voice off:

::stem-player
---
title: Ya Sahir Al Aynayn
credit: Fairuz. Excerpt, 0:40 to 1:10. The singing starts at 0:46.
parts:
  - { name: "Music, no voice", file: fairuz-music.mp3 }
  - { name: Voice, file: fairuz-voice.mp3 }
---
::

Demucs still separates four stems, then adds up the three that are not vocals. The whole song lasts 5:57, and took 3 minutes 13 seconds on our
laptop. For two stems, add `--two-stems vocals` to the command above.

We have no recording without her to compare with, so judging it takes ears. Three things to listen for:

1. **Ghosts:** can you still hear her faintly, mostly at the ends of long notes?
2. **Holes:** does the music get dull or wobble while she sings?
3. **Lost instruments:** is there anything in the voice part that is not a voice?

The whole song is in [Voxscope](/voxscope), with slower speeds, and the melody she sings drawn over her voice.

Now do the opposite: switch the music off. What is left is one person singing, with nothing to hide behind. You can hear her breathe, slide
between notes and change the colour of a vowel. Next, we ask [whether Strudel can play a melody like that](/notes/mir/7-from-sound-to-notes). Then, in
[chapter 9](/notes/mir/9-voices), we ask what makes a voice a voice.

## References

1. S. Rouard, F. Massa, A. Défossez, [Hybrid Transformers for Music Source Separation](https://arxiv.org/abs/2211.08553), 2022.
2. Demucs 4.1.0, [documentation and licence](https://github.com/adefossez/demucs).

### Audio libraries

- **[wavesurfer.js](https://github.com/katspaugh/wavesurfer.js)**, [wavesurfer.xyz](https://wavesurfer.xyz/). Draws the waveforms in the players. BSD licence.
- **[audioMotion-analyzer](https://github.com/hvianna/audioMotion-analyzer)**, [audiomotion.dev](https://audiomotion.dev/). Draws the moving frequency bars. AGPL licence.
