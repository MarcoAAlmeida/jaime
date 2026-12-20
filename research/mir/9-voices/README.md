---
title: How does a voice work?
description: "The plan: what a voice is made of, taught with recordings of trained singers, then measured on Fairuz and Gal Costa."
published: true
publishedAt: "2026-12-20"
chapter: 9
coverImage: voice.png
---

# How does a voice work?

**This chapter is a plan.** It has the basics, and the lessons we will build.

At the end of [chapter 6](/notes/mir/6-separation) we switched the music off and were left with Fairuz, alone. You can hear her whole song that way in
[Voxscope's a cappella](/voxscope/a-cappella). In [chapter 7](/notes/mir/7-from-sound-to-notes) we gave a singer's notes to Strudel, and it didn't sound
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

## The lessons

| # | Lesson | Taught with | What you will see and hear |
| --- | --- | --- | --- |
| 1 | **The source** | VocalSet, one held note | Its harmonics, and why a note is a stack |
| 2 | **The filter** | VocalSet, one singer on five vowels, same note | The note stays, the formants move |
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

## References

1. University of New South Wales, [Voice Acoustics: an introduction](https://newt.phys.unsw.edu.au/jw/voice.html).
