---
title: How does a voice work?
description: "The plan: what a voice is made of, taught with recordings of trained singers, then measured on Fairuz and Gal Costa."
published: true
publishedAt: "2026-12-20"
chapter: 9
coverImage: voice.png
---

# How does a voice work?

**This chapter is being written.** Lessons 1 and 2 are done. The rest is the plan, and will change as the lessons are built.

At the end of [chapter 6](/notes/mir/6-separation) we switched the music off and were left with Fairuz, alone. You can hear her whole song that way in
[Voxscope's a cappella](/voxscope/a-cappella). In [chapter 7](/notes/mir/7-from-sound-to-notes) we gave a singer's notes to [Strudel](https://codeberg.org/uzu/strudel), and it didn't sound
like a singer. So what is in a voice, besides the notes?

![Spectrogram of eight seconds of Fairuz's voice](voice.png)

This is the start of her singing in “Ya Sahir Al Aynayn”. Each line is one frequency, and the lines rise and fall together. That is the first clue: a sung note is
not one frequency, but a stack of them.

## The basics

A common simplification splits a voice in two [1]:

1. **The source.** The vocal folds, often called vocal cords, vibrate and buzz. How fast they vibrate sets the note. The buzz also contains multiples of that
   frequency, called **harmonics**: the stacked lines in the picture.
2. **The filter.** The throat, tongue and lips make some frequencies of that buzz louder and others quieter. Sing "aah" and then "eee"
   on one note: the note stays, the sound changes. The louder regions are called **formants**, and they are how we tell vowels apart.

Consonants such as "f" and "s" are noise made in the mouth, with no note in them. And a singer never stands still: they slide, waver,
swell, fade and breathe. We will call that the **performance**.

## Why not teach with Fairuz?

Her song is the reason for this chapter, but it is a hard place to learn. We don't know which vowel she sings at each moment, and the
tools that line up lyrics with audio are unreliable on singing, more so in Arabic. Her voice is also high, separated from a mix, and has echo on it.

So the lessons use two collections of English and vowel recordings, where every answer is written down:

| Collection | What it has | Licence |
| --- | --- | --- |
| [VocalSet](https://zenodo.org/records/1442513) | 20 trained singers, 11 men and 9 women, singing the five vowels in 17 techniques, such as vibrato, straight and breathy. Every file says who sings, which vowel and which technique | CC BY 4.0 |
| [Children's Song Dataset](https://zenodo.org/records/4916302) | 50 English children's songs by one singer, each in two keys, with the written notes and the timing of every syllable | CC BY-NC-SA 4.0 |

## Lesson 1: the source

Five held notes. The first is a trained singer from VocalSet, singing "a" without vibrato. Then a steady note and a trembling one from each of our
singers. Play them one at a time with **Solo**:

::stem-player
---
title: Five held notes
credit: VocalSet, singer f3 (CC BY 4.0). Fairuz, “Ya Sahir Al Aynayn”. Gal Costa, “Azul”, from Minha Voz (1982).
parts:
  - { name: "VocalSet, straight", file: note-vocalset.mp3 }
  - { name: "Fairuz, steady", file: note-fairuz-steady.mp3, on: false }
  - { name: "Fairuz, trembles", file: note-fairuz-trembles.mp3, on: false }
  - { name: "Gal Costa, steady", file: note-gal-steady.mp3, on: false }
  - { name: "Gal Costa, trembles", file: note-gal-trembles.mp3, on: false }
---
::

### A note is a stack

![The VocalSet note as a wave, and as the harmonics it is made of](source.png)

The vocal folds open and close 265 times a second, so the wave repeats every 3.8 milliseconds. That sets the note: C4. But any shape that repeats is made of the note's
frequency plus its multiples: 529 Hz, 794 Hz, and so on. The less it looks like a smooth wave, the more of them it has. These are the **harmonics**,
numbered in the picture. Up to 8,000 Hz there is room for 30 of them, and 25 stand out.

### Steady and trembling

![The four notes from the songs, as spectrograms](notes.png)

These are spectrograms: time runs left to right, frequency goes up, and brighter means louder. Each line is one harmonic. On the trembling notes they wave together, because each harmonic follows the note.

| Note | Pitch | Harmonics that stand out, up to 8,000 Hz | By ear |
| --- | --- | --- | --- |
| Fairuz, steady | A4, 442 Hz | 18 of 18 | steady |
| Fairuz, trembles | E4, 335 Hz | 5 of 23 | trembles |
| Gal Costa, steady | A♯4, 463 Hz | 17 of 17 | steady |
| Gal Costa, trembles | E4, 330 Hz | 9 of 24 | trembles |

Two things to notice:

1. **The higher a harmonic, the more it moves.** The 4th harmonic is four times the note, so when the note moves, it should move four times as far. On the
   trembling notes it moves 47 Hz, against 14 Hz for Fairuz's 1st harmonic and 19 Hz for Gal Costa's: 3.4 and 2.5 times as far. That is why the top of
   Gal Costa's steady note waves in the picture, although we hear it as steady: a small wobble, multiplied.
2. **The steady notes keep every harmonic, the trembling ones far fewer.** We checked that this is not our measurement: on a made-up voice with vibrato, it
   finds all 25 harmonics. With two notes of each, we can't say yet whether it is about vibrato, or about these two moments of these two songs.

### How we measured it

- **Held notes** are found by `held.py`: at least 0.8 seconds on one note, once the vibrato is smoothed away, and split where the sound changes as it
  does at a consonant. We then listened to each one, and kept only notes heard as one syllable. Of the eight we checked, three crossed from one syllable into
  the next.
- **Steady or trembling** was measured too: a note counts as trembling when it moves at least 0.45 semitones from its middle (a semitone is the step
  between two neighbouring keys on a piano). That threshold comes from
  VocalSet, where the singers say which notes have vibrato: tried on five singers it had not seen, it got 91% of the steady notes and 84% of the trembling
  ones right. On our four notes, it agrees with our ears.
- **A harmonic stands out** when it is at least 10 decibels (dB, the usual unit of loudness) louder than the level halfway to its neighbours. We measure it in windows six cycles of the note
  long: longer windows blur a moving harmonic, and on the made-up voice a 93 ms window found only 15 of its 25 harmonics.
- **How far a harmonic moves** is how far, on average, its frequency strays from its middle over the note (its standard deviation).

## Lesson 2: the filter

Lesson 1 showed what the vocal folds make: a note, and a stack of harmonics above it. This lesson is about what happens to that stack on its way out,
through the throat and the mouth. It is what makes an "a" sound different from an "i".

Listen first. One man from VocalSet sings the same note, C3, on five vowels:

::stem-player
---
title: One note, five vowels
credit: VocalSet, singer m5 (CC BY 4.0).
parts:
  - { name: "“a”", file: vowel-a.mp3 }
  - { name: "“e”", file: vowel-e.mp3, on: false }
  - { name: "“i”", file: vowel-i.mp3, on: false }
  - { name: "“o”", file: vowel-o.mp3, on: false }
  - { name: "“u”", file: vowel-u.mp3, on: false }
---
::

### Resonance, and formants

Blow across the top of a bottle and it sounds one note: the air inside vibrates easily at that frequency and hardly at all at others. That is a
**resonance**. Pour in some water, the space gets smaller, and the note goes up.

Your throat and mouth are a space like that, only with a more complicated shape, so they have several resonances at once. They don't make a sound by
themselves: they take the stack of harmonics from the vocal folds and make the harmonics near a resonance louder, and the others quieter. That is
why we call them a **filter**.

Move your tongue, or round your lips, and you change the shape of the space, so the resonances move. Each vowel is a different shape, and so a different
set of resonances. These resonances of the voice are called **formants**. They are numbered from the lowest: **F1**, **F2**, and so on. The first two are
usually enough to tell vowels apart [1].

### Seeing the filter

![The harmonics of each vowel, the curve over their tops, and the first two formants](vowels.png)

How to read the picture: left to right is frequency, from low to high. Up is loudness. Each vowel has its own row.

- **The grey peaks are the harmonics.** The note is the same, so they are in the same places in every row: about every 129 Hz.
- **Their heights are not the same.** That is the filter at work.
- **The red line joins their tops.** It is the shape of the filter, as far as we can see it. Its bumps are the formants, marked F1 and F2.

Compare "a" and "i": in "a" the harmonics around 600 Hz are loud, in "i" the loud ones are around 300 Hz and again near 2,000 Hz.

### Measuring formants

The red line is only a sketch: we see the filter only where there is a harmonic, and between two harmonics we are guessing. To get numbers we use two
tools, which estimate the filter from the whole sound:

- **[Praat](https://github.com/praat/praat.github.io)** [2]. A free program for studying voices and speech, written by Paul Boersma and David Weenink at the University of Amsterdam, and the
  standard tool for this work. We run it from Python, through a library called Parselmouth [3].
- **Linear prediction.** An older technique, from speech research. It asks: what smooth filter, fed with a buzz, would
  produce this sound? The peaks of that filter are the formants.

Both can be wrong, in different ways. So we measure every formant with both, and keep a number only when the two agree within 10%.

| Vowel | F1 (Hz) | F2 (Hz) |
| --- | --- | --- |
| “a” | 640 | 1125 |
| “e” | 550 | 1511 |
| “i” | 307 | 1985 |
| “o” | uncertain | uncertain |
| “u” | 343 | 1008 |

Two numbers per vowel can be drawn as a map:

![The five vowels, placed by their first two formants](vowel-chart.png)

“i” and “u” both have a low F1, and are told apart by F2. “a” has the highest F1.

### Why “o” is uncertain

On “o”, the two tools disagree: Praat finds 630 and 713 Hz, linear prediction 545 and 817 Hz. In “o” the first two formants are close together,
and two close peaks are easy to read as one.

Praat has to be told how high to look: a ceiling. A longer vocal tract has lower resonances, so a man needs a lower ceiling than a woman. Praat's manual
gives 5,000 Hz for an average man, and warns: *"If you choose a too high ceiling, you may end up with too few formants in the low frequency region"* [2].
With a lower ceiling, the two tools do agree on “o”. We kept the manual's value, rather than choose the setting that gives the answer we expect.

### How we checked the tools

- **On made-up vowels first.** We made a buzz and passed it through five resonances that we set ourselves, so we knew the right answer. On C3 and C4,
  steady and trembling, both tools found the first two formants within 10%. On C5, 523 Hz, both failed: they took the note itself for the first formant.
  The harmonics are too far apart there to show the filter. Lesson 3 shows what that means for high voices.
- **The red line,** joining the tops of the harmonics, missed formants close to the note itself in that test. So we use it only for drawing.
- **Where the note is measured:** the middle of the held note, leaving out 0.2 seconds at each end, where the singer is still settling.

## The lessons still to come

| # | Lesson | Taught with | What you will see and hear |
| --- | --- | --- | --- |
| 1 | **The source** | VocalSet, one held note | Done, above |
| 2 | **The filter** | VocalSet, one singer on five vowels, same note | Done, above |
| 3 | **Same vowel, different singers** | VocalSet, a woman and a man on "a" | Why a high voice is harder to read: its harmonics are far apart, and a formant can fall between them |
| 4 | **Consonants** | A children's song, one phrase | The noise inside each syllable, where there are no harmonics |
| 5 | **The performance** | A children's song, and VocalSet | The written note against the sung pitch: slides, vibrato, timing. Then the same note sung straight, with vibrato and breathy |
| 6 | **How instruments imitate it** | | Which parts of a voice a piano, a saxophone or a vocoder keeps |
| 7 | **Two real singers** | Fairuz and Gal Costa | Each lesson's measurement, run on both |

### Lesson 7: two voice profiles

Every measurement from lessons 1 to 5 is first tested where we know the answer. VocalSet tells us which notes have vibrato, so a vibrato measurement has
to tell those apart from the straight ones. Only then is it run on Fairuz and Gal Costa, with a moment from each song where you can hear it.

VocalSet's 20 singers also give each number a scale: *faster vibrato than most of them*, for example, instead of a typical value quoted from memory.

| Feature | What it says | Can we trust it on these recordings? |
| --- | --- | --- |
| Range | How high or low they sing, and where they mostly stay | Yes, after checking for octave mistakes |
| Vibrato | How fast and how wide long notes tremble | Yes, if they hold enough long notes |
| Slides | How they get from note to note | Mostly: it depends on how we define a slide |
| Ornaments | How many turns they add | Mostly |
| Phrases and breaths | How long they sing before breathing | Mostly: echo blurs where a phrase ends |
| Brightness | Bright or dark | Weakly: the studio and the separation change it too |
| Breathiness | Clear or airy | Weakly: echo and leftover music sound like air |
| Formants | The shape of the vowels | No, on voices this high. We will show why |

Gal Costa's voice sounds much clearer than Fairuz's, which has more echo. Comparing them tells us something about the singers, and something about what a
recording hides.

### The end: building a voice

One phrase from a children's song, rebuilt in five steps you can switch between: a plain buzz on the written notes, then a mouth, then the singer's own
pitch, then her loudness, then breath. Then the real singer. When does it start to sound like a person?

## How we will work

Every claim in the chapter comes from one of three places, and the text says which:

- **Measured:** by a script we keep, after testing the method on recordings whose answer we know.
- **Read:** from a source we have read, and cite.
- **Heard:** by ear, and said so.

What fails is reported as a failure.

## What comes next

[Chapter 10](/notes/mir/10-switching-voices) takes the two profiles, and tries to switch one voice for the other.

## Do it yourself

From the root of [our repository](https://github.com/MarcoAAlmeida/jaime), after separating both songs as in [chapter 6](/notes/mir/6-separation),
and with [VocalSet](https://zenodo.org/records/1442513) and the [Children's Song Dataset](https://zenodo.org/records/4916302) unpacked in
`research/mir/audio/datasets/`:

```bash
uv run research/mir/9-voices/held.py test          # the held-note finder, on a made-up voice
uv run research/mir/9-voices/vibrato_test.py       # steady or trembling, against VocalSet's labels
uv run research/mir/9-voices/csd_test.py           # held notes and syllables, against the children's songs
uv run research/mir/9-voices/lesson1.py            # lesson 1: the clips, the figures and the numbers
uv run research/mir/9-voices/formants.py test      # lesson 2: three ways to find formants, on made-up vowels
uv run research/mir/9-voices/lesson2.py            # lesson 2: the clips, the figures and the numbers
```

## References

1. University of New South Wales, [Voice Acoustics: an introduction](https://newt.phys.unsw.edu.au/jw/voice.html).
2. P. Boersma, D. Weenink, Praat manual, [Sound: To Formant (burg)...](https://www.fon.hum.uva.nl/praat/manual/Sound__To_Formant__burg____.html).
3. Y. Jadoul, B. Thompson, B. de Boer, [Introducing Parselmouth: A Python interface to Praat](https://doi.org/10.1016/j.wocn.2018.07.001), Journal of Phonetics 71, 2018.

### Data and libraries

- **VocalSet**, J. Wilkins, P. Seetharaman, A. Wahl, B. Pardo, [zenodo.org/records/1442513](https://zenodo.org/records/1442513). CC BY 4.0.
- **Children's Song Dataset**, S. Choi, W. Kim, S. Park, S. Yong, J. Nam, [zenodo.org/records/4916302](https://zenodo.org/records/4916302). CC BY-NC-SA 4.0.
- **[librosa](https://github.com/librosa/librosa)** 1.1.0, B. McFee and others, [doi.org/10.5281/zenodo.25199889](https://doi.org/10.5281/zenodo.25199889). Pitch, with pYIN. ISC licence.
- **[Parselmouth](https://github.com/YannickJadoul/Parselmouth)** 0.4.7. Praat in Python. GPL licence.
- **[Demucs](https://github.com/adefossez/demucs)** 4.1.0. Separated the voices.
