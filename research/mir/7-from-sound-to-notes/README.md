---
title: Can Strudel sing it?
description: Following a singer's melody, turning it into notes, and giving it to Strudel.
published: true
publishedAt: "2026-12-19"
chapter: 7
coverImage: melody.png
---

# Can Strudel sing it?

In [chapter 6](/notes/mir/6-separation) we took the singer out of a song. A voice alone is one note at a time,
which is what the pitch trackers of [chapter 4](/notes/mir/4-notes) need. So we asked one, pYIN [1], to follow the melody.

Play the song, then switch the voice off and one of the other two on:

::stem-player
---
title: Azul, voice against melody
credit: Gal Costa, from Minha Voz (1982). Written by Djavan.
link: https://www.youtube.com/watch?v=kbPV3sR9FMI&t=15s
linkLabel: Excerpt, 0:15 to 0:45
parts:
  - { name: Original voice, file: voice.mp3 }
  - { name: Pitch followed, file: whistle.mp3, on: false }
  - { name: Notes found, file: notes.mp3, on: false }
  - { name: The band, file: band.mp3 }
---
- **Pitch followed** is a plain tone that slides where the tracker heard the voice slide.
- **Notes found** is the same melody as separate notes, the way Strudel needs it.
::

![The pitch of the voice, and the notes we made from it](melody.png)

## First attempt

The notes, rounded to 16ths on the beat from [chapter 2](/notes/mir/2-tempo). Press play, and change what you like:

::strudel-pattern
---
code: |
  setcpm(120 / 4)

  note(`<
    [~@4 g#4 a#4@3 a4@3 ~ g4@4]
    [g4 ~ d#4@2 ~ a4@2 ~ d4@2 f4@4 e4 e4]
    [~@6 a#4 ~ a4@2 ~ g4 e4@2 a4@2]
    [g4 ~ a4@3 g4 g#4@3 ~@7]
    [~@4 a4 a#4@3 a4@3 g4@4 f#4]
    [f#4 d#4@3 ~ a4 ~ d4@3 ~ f4@3 ~ e4]
    [e4 ~@6 a4@2 a#4@3 c5@2 a#4 b4]
    [f4@2 ~ g4 a4@2 a#4 ~ f#4 g#4 a4@2 ~ e4 e4 e4]
    [d#4 ~@6 a#4 ~ g#4@2 g4@4 f#4]
    [~ e4@2 ~ a4 g#4@2 d4@2 ~ f4@4 e4@2]
    [e4 ~@5 a#4@2 a4@2 ~ g4 e4@2 ~ g#4]
    [g4@2 a4@7 g#4 a4 ~@5]
    [~@4 a#4@3 a4@3 g4@4 f#4 ~]
    [e4@3 a4@2 ~@2 c4 c#4 d4 ~ f4@3 ~ e4]
    [e4 e4 ~@14]
  >`)
    .s("triangle").attack(.03).release(.08)
    .vib(5).vibmod(.15)
    .lpf(2500).room(.3).gain(.8)
---
::

We barely recognized the song in this one.

## Second attempt

We looked for where the tune gets lost, and changed four things:

1. **The beat.** Our 16ths were about 50 milliseconds away from the drum hits. A 16th here lasts 125, so many notes were
   pushed to the wrong step. Now the beat comes from the separated drums, and the hits are about 10 milliseconds off.
2. **Finer steps.** 32nds instead of 16ths, so the singer's timing is bent less.
3. **Slides.** Short notes that the voice only passes through became slides. In the pattern, `g4:-2` is a G that
   starts two semitones higher and slides down.
4. **The bass.** It comes from the separated bass, found the same way as the melody.

Here are both attempts, recorded from Strudel playing the patterns on this page. Switch between them, with the band or without:

::stem-player
---
title: Azul, two attempts
credit: Gal Costa, from Minha Voz (1982). Written by Djavan.
link: https://www.youtube.com/watch?v=kbPV3sR9FMI&t=15s
linkLabel: Excerpt, 0:15 to 0:45
parts:
  - { name: Original voice, file: voice.mp3, on: false }
  - { name: First attempt, file: first-strudel.mp3, on: false }
  - { name: Second attempt, file: second-strudel.mp3 }
  - { name: Our bass, file: bass-strudel.mp3, on: false }
  - { name: The band, file: band.mp3 }
---
::

And the second attempt in Strudel, voice and bass:

::strudel-pattern
---
code: |
  setcpm(119.88 / 4)

  // the singer: note:slide, in semitones
  $: `<
    [~@32]
    [~@23 g#4@3 a#4:2@5 a4:-1]
    [a4@7 g4:-2@12 d#4:-4@4 ~@3 a4@5 d4:-7]
    [d4@3 f4:3@7 e4:-1@6 ~@11 a#4@4 a4:-1]
    [a4@4 g4:-2@4 e4:-3@4 a4:5@3 g4:-2@3 a4:2@8 g4:-2@2 g#4:1@4]
    [g#4 ~@22 a4@2 a#4:1@6 a4:-1]
    [a4@5 g4:-2@7 f#4:-1@6 d#4:-3@7 a4:6@2 ~@3 d4@2]
    [d4@4 f4:3@9 e4:-1@3 ~@12 a4@4]
    [a#4:1@7 c5:2@5 a#4:-2 b4:1@3 f4:-6@4 g4:2@4 a4:2@4 a#4:1@3 f#4:-4]
    [f#4 ~@2 a4@5 e4:-5@6 d#4:-1@4 ~@10 a#4@4]
    [g#4:-2@5 g4:-1@9 ~@2 e4@6 a4:5@3 g#4:-1@4 d4:-6@3]
    [d4@3 f4:3@9 e4:-1@4 ~@11 a#4@5]
    [a4:-1@4 g4:-2@3 e4:-3@5 g#4:4@3 g4:-1@4 a4:2@13]
    [g#4:-1@2 a4:1@3 ~@19 a#4@5 a4:-1@3]
    [a4@3 g4:-2@8 ~@3 e4@7 a4:5@3 ~@4 c4@4]
    [c4 d4:2@3 f4:3@8 e4:-1@7 ~@13]
  >`.as("note:penv")
    .pattack(.07).psustain(1).panchor(1)
    .s("triangle").attack(.02).release(.06)
    .vib(5).vibmod(.12).lpf(2500).room(.3).gain(.8)

  // the bass
  $: note(`<
    [~@12 a#1@2 a1@2]
    [a#1 a1@3 ~@3 g#1@5 ~@4]
    [g1@4 ~@4 c#2@4 ~@4]
    [d2@4 ~@3 f1@5 ~@4]
    [a#1@5 ~@3 a1@4 ~@4]
    [d2@5 ~@2 g#1@6 ~@3]
    [g1@4 ~@4 c#2@4 ~@4]
    [d2@4 ~@4 f1@4 ~@4]
    [a#1@5 ~@3 a#1@4 ~@4]
    [e2@4 d2 ~@3 g#1@4 ~@4]
    [g1@4 ~@4 c#2@5 ~@3]
    [d2@4 ~@4 f1@5 ~@3]
    [a#1@5 ~@3 a1@4 ~@4]
    [d2@4 ~@4 g#1@4 ~@4]
    [g1@4 ~@4 c#2@4 ~@4]
    [d2@4 ~@3 f1@5 ~@4]
  >`).s("sawtooth").lpf(500).attack(.01).release(.05).gain(.5)
---
::

## Which attempt is better?

Our ears and our measurement disagree:

| | By ear | On the singer's note | If moved to its best place |
| --- | --- | --- | --- |
| First attempt | barely recognizable | **75%** of the time | 77%, 41 ms earlier |
| Second attempt | **recognizable** | 68% of the time | 76%, 64 ms earlier |

**By ear, the second is better.** There is still a big gap between what Strudel plays and the song itself. **By the numbers, the first is
closer** to the notes the singer sings.

### How we measured it

1. We recorded Strudel playing each pattern. Our first comparison used a tone that imitated Strudel, and it
   hid the problem described below.
2. We ran the same pitch tracker on the recording and on the separated voice.
3. Wherever the singer sings, we asked whether Strudel is within 0.6 of a semitone of the same pitch at the same moment.
4. We moved each recording up to a fifth of a second earlier or later, to see whether it was the notes or their timing that was off.
5. To know what a bad score looks like, we compared the singer with the wrong moments of the recording. That gives about 12%, and
   37% at its luckiest. Both attempts are well above that.

Our bass passed the same test, against the separated bass, with 91%.

### What went wrong

![The singer's pitch, and what Strudel plays in each attempt](evaluation.png)

In the second attempt the red line follows the shape of the voice better, but it arrives late. We think the slides cause it. The singer has
already arrived when a note is written down, and our slide only starts there. Moved 64 milliseconds earlier, the second attempt
does about as well as the first. So the score fell mostly because of timing, not because of wrong notes.

The measurement has limits. It counts only pitch and timing, so it knows nothing about the words, the loudness or the colour of the voice.
It also trusts the tracker, which can be wrong about the singer too.

## A voice is not a triangle

Both attempts have the singer's notes, and neither sounds like a singer. Part of the reason is the sound we chose, a plain
triangle wave. To see what is missing, we need to know how a voice works.

### How a voice works

A common simplification splits it in two [2]:

1. **The source.** The vocal folds, often called vocal cords, vibrate and buzz. How fast they vibrate sets the note. This is the pitch we tracked.
2. **The filter.** The throat, tongue and lips make some frequencies of that buzz louder and others quieter. Sing "aah" and then "eee"
   on one note: the note stays, the sound changes. The louder regions are called **formants**, and they are how we tell vowels apart.

Consonants such as "f" and "s" are noise made in the mouth, with no note in them. And a singer never stands still: they slide, waver,
swell, fade and breathe.

### How instruments deal with it

| Approach | What it keeps | Example |
| --- | --- | --- |
| Play only the tune | the notes | a piano playing a song |
| Imitate the movement | slides, vibrato, swells | violin, saxophone, slide guitar |
| Imitate the mouth | vowels | a wah pedal, a vowel filter |
| Borrow a real mouth | words | a vocoder or a talk box |
| Use recordings of singers | the colour of a voice | the choir sounds on a keyboard |
| Generate the singing | nearly everything | Vocaloid, AI singing voices |

Our first attempt played only the tune. The second began to imitate the movement.

### The sounds Strudel gives us

Strudel can make four basic waves by itself. Here is the singer's first phrase on each. Use **Solo** to compare them:

::stem-player
---
title: Four waves, one phrase
credit: Recorded from Strudel.
parts:
  - { name: Sine, file: wave-sine.mp3 }
  - { name: Triangle, file: wave-triangle.mp3, on: false }
  - { name: Square, file: wave-square.mp3, on: false }
  - { name: Sawtooth, file: wave-sawtooth.mp3, on: false }
---
::

They play the same notes, so what differs? Each note is a stack of frequencies: the note itself, and multiples of it, called **harmonics**. This is the
same A on each sound, at 220 Hz:

![The shape of each wave, and the harmonics it is made of](waves.png)

- **Sine:** the note and nothing else. The purest and dullest.
- **Triangle:** adds a little of the odd harmonics. Soft, a bit like a flute.
- **Square:** the same odd harmonics, much stronger. Hollow, like an old video game.
- **Sawtooth:** every harmonic. Bright and buzzy.

The sawtooth is the closest to the buzz of the vocal folds, because a filter can only shape what is there. Give it a mouth with Strudel's vowel filter, `.vowel("a")`, and you get
the last row. That mouth is very narrow: on this note it keeps almost only the third harmonic, at 660 Hz. A real mouth lets
much more through. That is why the melody below comes out uneven with this filter: notes whose harmonics miss the opening almost disappear.

Strudel also plays recorded instruments, including voices singing "ooh". Here is the whole melody of the second attempt on five sounds, next to the
singer:

::stem-player
---
title: One melody, five sounds
credit: Voice by Gal Costa, from Minha Voz (1982). Written by Djavan. The rest is recorded from Strudel.
link: https://www.youtube.com/watch?v=kbPV3sR9FMI&t=15s
linkLabel: Excerpt, 0:15 to 0:45
parts:
  - { name: Original voice, file: voice.mp3 }
  - { name: Triangle, file: tune-triangle.mp3, on: false }
  - { name: Sawtooth, file: tune-sawtooth.mp3, on: false }
  - { name: Sawtooth + vowel, file: tune-vowel.mp3, on: false }
  - { name: Recorded oohs, file: tune-oohs.mp3, on: false }
  - { name: Tenor saxophone, file: tune-sax.mp3, on: false }
---
::

To try one in the patterns above, replace `.s("triangle")` with `.s("sawtooth")`, `.s("sawtooth").vowel("a")`, `.s("gm_voice_oohs")` or
`.s("gm_tenor_sax")`.

None of them sings words: Strudel has no way to do that from notes. So our goal is not a copy of the singer. It is an instrument that
plays the melody with expression, as a saxophone player would.

## Do it yourself

After separating the whole song as in [chapter 6](/notes/mir/6-separation), run these from the root of
[our repository](https://github.com/MarcoAAlmeida/jaime):

```bash
uv run research/mir/7-from-sound-to-notes/melody.py         # first attempt
uv run research/mir/7-from-sound-to-notes/melody2.py        # second attempt
uv run research/mir/7-from-sound-to-notes/record_melody.py  # record Strudel, with this site running on your computer
uv run research/mir/7-from-sound-to-notes/evaluate.py       # the table and the figure
uv run research/mir/7-from-sound-to-notes/sounds.py         # the waves and the five sounds
```

## References

1. M. Mauch, S. Dixon, [pYIN: A Fundamental Frequency Estimator Using Probabilistic Threshold Distributions](https://www.eecs.qmul.ac.uk/~simond/pub/2014/MauchDixon-PYIN-ICASSP2014.pdf), ICASSP 2014.
2. University of New South Wales, [Voice Acoustics: an introduction](https://newt.phys.unsw.edu.au/jw/voice.html).

### Audio libraries

- **Demucs** 4.1.0, [github.com/adefossez/demucs](https://github.com/adefossez/demucs). Separated the voice and the bass.
- **librosa** 1.1.0, B. McFee and others, [doi.org/10.5281/zenodo.25199889](https://doi.org/10.5281/zenodo.25199889). Music analysis in Python. ISC licence.
- **SoundFile**, [python-soundfile.readthedocs.io](https://python-soundfile.readthedocs.io/). Reads and writes audio files in Python.
- **Strudel**, [strudel.cc](https://strudel.cc/) and [source code](https://codeberg.org/uzu/strudel). Plays the patterns. AGPL licence.
- **wavesurfer.js**, [wavesurfer.xyz](https://wavesurfer.xyz/). Draws the waveforms in the players. BSD licence.
- **audioMotion-analyzer**, [audiomotion.dev](https://audiomotion.dev/). Draws the moving frequency bars. AGPL licence.
