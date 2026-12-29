---
title: How does a voice work?
description: "The plan: what a voice is made of, taught with recordings of trained singers, then measured on Fairuz, Gal Costa and Gilberto Gil."
published: true
publishedAt: "2026-12-20"
chapter: 9
coverImage: voice.png
tags: [voices, audio-analysis]
---

# How does a voice work?

**This chapter is being written.** Lessons 1 to 6 are done. The rest is the plan, and will change as the lessons are built.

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

Both can be wrong, in different ways. So we measure every formant with both, and keep a number only when the two agree within 10%. (Lesson 3 shows
where this check stops working.)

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

### When the nose joins in

Everything above assumes the air leaves through the mouth. Brazilian Portuguese has vowels where part of it leaves through the nose: the nasal
vowels, such as the “ã” of *maçã* or *irmã*, which foreigners find so hard to say. Phoneticians write it with a different symbol, [ɐ̃], as in
*limão*, [liˈmɐ̃w̃] [5].

Here is one, sung by Gilberto Gil in his song Oslodum, next to an ordinary “a” from the same song. (Gil's voice was separated from the music and
from a chorus behind him; lesson 5 shows how.)

::stem-player
---
title: Gil's “a” and “ã”
credit: Gilberto Gil, “Oslodum”, from The WIRED CD (2004), via the Free Music Archive. Sampling Plus 1.0 licence. Changed - his voice separated from the music and the chorus.
parts:
  - { name: "“a”", file: nasal-a.mp3 }
  - { name: "“ã”", file: nasal-an.mp3, on: false }
---
::

For a nasal vowel the soft palate, at the back of the roof of the mouth, drops and opens the way into the nose. The filter now has two branches:
the mouth, and the nose. The nose has resonances of its own, and the space inside it also **absorbs** some frequencies instead of passing them on.
A page from the University of Washington's phonetics lab gives typical values: nose resonances *"around 400, 1200, 2000 Hz"*, and
*"anti-resonances around 680 and 2040 Hz"*. It adds that the extra absorption leaves *"formants (particularly F1) with wider bandwidths and less
energy"* [6].

![Gil's harmonics in the “a” and the “ã”](nasal.png)

The bars are the harmonics of each note, measured as in lesson 1: how far each one is below the loudest. In the “a”, the loudest harmonics are
at 736 and 982 Hz: that is the mouth's first formant (the grey band). In the “ã”, the harmonics in the same band are 19 to 26 dB weaker, and the
loudest one is the note itself, at 221 Hz.

Both tools give the “a” a first formant of 835 Hz, as expected. For the “ã” they agree too, on **310 Hz**, the number we would expect from a
“u”. Both tools assume the filter only has resonances; neither can represent a frequency being absorbed. So they read the pile-up of sound at
the bottom as the first formant.

What we can't tell from one note: how much of the change is the nose, and how much is the tongue sitting differently for [ɐ̃]. A softer,
less forceful note also loses its upper harmonics, and we can't rule that out either. What we can say: on a nasal vowel, a formant number
from these tools is not to be trusted, even when two of them agree.

### How we checked the tools

- **On made-up vowels first.** We made a buzz and passed it through five resonances that we set ourselves, so we knew the right answer. On C3 and C4,
  steady and trembling, both tools found the first two formants within 10%. On C5, 523 Hz, both failed: they took the note itself for the first formant.
  The harmonics are too far apart there to show the filter. Lesson 3 shows what that means for high voices.
- **The red line,** joining the tops of the harmonics, missed formants close to the note itself in that test. So we use it only for drawing.
- **Where the note is measured:** the middle of the held note, leaving out 0.2 seconds at each end, where the singer is still settling.

## Lesson 3: same vowel, different singers

Lesson 2 measured a man singing low. Most of the singers we care about, Fairuz and Gal Costa included, are women singing much higher. This lesson asks
whether the same measurement still works up there. The short answer is no, and the reason is worth understanding.

Listen to the same vowel, “a”, first from a man on a low note, then from one woman on three notes going up:

::stem-player
---
title: The same “a”, from low to high
credit: VocalSet, singers m5 and f2 (CC BY 4.0).
parts:
  - { name: "A man, C3", file: l3-1.mp3 }
  - { name: "A woman, C4", file: l3-2.mp3, on: false }
  - { name: "The same woman, C5", file: l3-3.mp3, on: false }
  - { name: "The same woman, F5", file: l3-4.mp3, on: false }
---
::

### Looking through a fence

From lesson 1: a sung note is a stack of harmonics, at the note, twice the note, three times, and so on. From lesson 2: the throat and mouth make some
of them louder, and the shape of that filter, its formants, is what makes the vowel.

But we never see the filter itself. We only see how loud each harmonic is, so each harmonic is one point on the filter's curve. It is like looking at
a landscape through a fence: you see it only through the gaps. A low note has its harmonics close together, many gaps, and you see most of the
landscape. A high note has them far apart, and you see a few slices of it.

![The same vowel at four notes: the harmonics, and the red line joining their tops](fence.png)

Read it like lesson 2's picture: frequency left to right, loudness up, the grey peaks are harmonics and the red line joins their tops. On the man's
C3 there are 23 harmonics below 3,000 Hz, and the red line has a clear shape. On the woman's F5 there are 4, and the red line is almost straight: its
points are too far apart to show a bump. The vowel's formants are still there, in her throat and mouth, but the sound no longer shows them.

### What the tools do with a high note

Praat and linear prediction, the two tools from lesson 2, still give an answer on every note. To see whether to believe it, we went back to the
made-up vowels, where we know the answer, and sang them from C3 up to F♯5:

![The first formant found by both tools, on made-up vowels sung from low to high](sweep.png)

Left to right is the note sung. The blue line is the first formant we built into the vowel. The dashed line is the note itself.

- **Made-up “a”**, first formant 750 Hz: both tools find it, within 10%, on almost every note up to G♯4. From A4 they drift, and from D5 they
  stop looking for the formant at all: they report the note. On F5 and F♯5 they are right again, but only by luck: those notes are close to 750 Hz.
- **Made-up “u”**, first formant 320 Hz: the tools are mostly right while the note stays below the formant. From F4 up, they report the note.

The reason is the fence. Nothing in the sound is lower than the note: the first harmonic is the lowest thing there is. So once the note is near or
above the first formant, the loudest low peak is the note itself, and the tools take it for the formant.

### Two tools agreeing is not enough

On the made-up vowels, from D5 up, Praat and linear prediction agree with each other, and both are wrong. They are reading the same few harmonics,
so they make the same mistake. The check from lesson 2, keeping a number only when both agree, can't catch this.

VocalSet's nine women each sing “a” on three long notes: around C4, around C5, and F5 or F♯5. On their highest note, the two tools agree for all
nine women, and for all nine, the first two “formants” they report are the note and twice the note, within 5%: the first two harmonics.

| Woman's note | Notes | The tools agree | ...and report the first two harmonics |
| --- | --- | --- | --- |
| C4 | 9 | 5 | 0 |
| C5 or C♯5 | 9 | 4 | 1 |
| F5 or F♯5 | 9 | 9 | 9 |

So we add a second rule: when the first formant comes out at the note itself, we report it as unknown, not as a measurement.

### Or is it real?

There is a catch. Sopranos do move their first formant up to the note they sing. The University of New South Wales group measured it, and found
that sopranos *"tune the lowest resonance of the vocal tract rather precisely to equal the pitch they are singing"*, in the top half of their
range [4].

So on a high note, a first formant at the note may be the singer's doing, or the tools' mistake. From the sound alone we can't tell them apart. To
measure it, that group plays a known sound into the singer's mouth while she sings [4]. We only have the recording.

### What it means for Fairuz and Gal Costa

The notes we measured in lesson 1 are A4 and E4 for Fairuz, A♯4 and E4 for Gal Costa. On the made-up “a”, A4 is where the tools started to drift.
So their formants can be reported in lesson 6 only where the note is low enough, and with this warning.

Gilberto Gil, a man, sings lower: his short one-syllable notes in Oslodum are between A3 and E4. On the six heard as an oral “a”, the two tools
agree, and put the first formant between 800 and 920 Hz, three or more times the note: well clear of the trap above. He is the first real singer
whose vowels we can measure. (His nasal “ã”, in lesson 2, is another matter.)

### How we measured it

- **The same tools and settings as lesson 2,** with Praat's ceiling at 5,500 Hz for the women, the value its manual gives for an average woman [2].
- **The made-up vowels** are lesson 2's, with a slight tremble (0.3 semitones), sung on every note from C3 to F♯5.
- **VocalSet:** every woman's straight “a” in the long-tone recordings, measured in the middle of each held note, as in lesson 2.
- **“The first two harmonics”** means the first formant within 5% of the note, and the second within 5% of twice the note.

## Lesson 4: consonants

Lessons 1 to 3 were all about vowels: the vocal folds make a buzz, a stack of harmonics, and the throat and mouth shape it. A vowel is the mouth held
open while the buzz goes through. A **consonant** is what happens when the mouth narrows or closes. This lesson shows the three main ways it can do
that, and how well a program can tell them apart.

We use the Children's Song Dataset here, because it says which syllable is sung when, and how each one is spelled. Listen to five syllables from its
alphabet song, each starting a quarter of a second before its vowel:

::stem-player
---
title: Five consonants, from the alphabet song
credit: Children's Song Dataset, song 1 (CC BY-NC-SA 4.0).
parts:
  - { name: "“C”", file: c-1.mp3 }
  - { name: "“Z”", file: c-2.mp3, on: false }
  - { name: "“P”", file: c-3.mp3, on: false }
  - { name: "“B”", file: c-4.mp3, on: false }
  - { name: "“my”", file: c-5.mp3, on: false }
---
::

### Three ways to make a consonant

- **A hiss.** Bring the tongue close to the teeth, leave a narrow gap, and push air through: “s”. The air rushes and swirls, and makes noise. Noise
  has no note, so it has no harmonics: it spreads over many frequencies at once, mostly high ones. “f”, “sh” and “th” are made the same way, at other
  places in the mouth.
- **A stop.** Close the mouth completely, with the lips for “p” or the tongue for “t” and “k”. For a moment, little or no sound comes out. Then the
  air bursts out, and the vowel starts.
- **A hum.** Close the mouth, but let the buzz out through the nose: “m”, “n”. The harmonics are still there, but the nose lets out only the low ones,
  so the hum sounds muffled.

There is one more choice: whether the vocal folds buzz at the same time. Put a hand on your throat and say “sss”, then “zzz”: the hiss is the same,
but in “z” you feel the buzz. “b” is “p” with the buzz on. Phoneticians call this **voiced** (buzz on) and **voiceless** (buzz off).

### Seeing them

![Spectrograms of five syllables, a quarter of a second before the vowel and after](consonants.png)

These are spectrograms, as in lesson 1: time runs left to right, frequency goes up, brighter is louder. The dashed line is where the dataset says the
vowel starts. After it, every panel looks alike: the stack of harmonics, the buzz of a vowel. Before it, they differ:

- **“C”:** a cloud of noise from about 4 to 10 kHz, and no harmonics. That is the hiss of the “s”.
- **“Z”:** the same high cloud. Here it is short, and the harmonics under it are faint: this child's “z” is not much buzzier than an “s”.
- **“P”** and **“B”:** a dark gap across every frequency. That is the closed mouth.
- **“my”:** the low harmonics carry on, and the part above them goes dark. That is the hum of the “m”, coming out of the nose.

The dataset marks the start of each syllable where its vowel begins, so the consonant sits just before the mark. Across all 50 songs, for syllables
that start with “s”, “f” and the like, 44% of the sound's power is above 4,000 Hz in the 60 ms before the mark, and 8% once the vowel is under way.
For syllables that start with a vowel, it is 6% before the mark.

### Can a program tell them apart?

We turned each thing we saw into a question about the 0.15 seconds before each vowel, and asked it of every syllable in the 50 songs:

| Question | How it is measured | Should find | Finds | Leaves the others alone |
| --- | --- | --- | --- | --- |
| Is there a hiss? | How much of the sound is above 4,000 Hz | s, sh, f, th, ch | 99% | 87% |
| Does the sound stop? | How much quieter it gets than the vowel after it | p, t, k, b, d, g | 92% | 70% |
| Is the voice on during the hiss? | How much of the time pYIN hears a note | z, v, th as in “the”, j | 58% | 95% |
| Is it a hum? | How much quieter it gets than the vowel after it | m, n | 80% | 52% |

- **The hiss is easy.** Few other sounds in these songs have that much power so high up.
- **The stop is good, with false alarms.** 30% of syllables that start with a vowel also get flagged: the singer often takes a breath, or simply
  pauses, before a vowel, and a pause looks just like a closed mouth.
- **The buzz during a hiss is weak.** It finds only 58% of them. In the “Z” above, the buzz under the hiss is faint; if many of these “z” and “v”
  are sung that way, no measure of the buzz could find them. We haven't checked that by ear.
- **The hum is a failure.** An “m” is only a little quieter than an open vowel, and the measure flags half of the vowels too. Telling a hum from a
  vowel needs to look at which harmonics are missing, not just at how loud the sound is.

### What it means for the rest of the chapter

In these songs the consonants come just before each vowel, between the held parts of the notes. That is why lesson 1's held-note finder cuts a
note where the sound suddenly changes: a consonant is such a change. And it is why the measurements in this chapter are made on vowels: a hiss or a
gap has no note and no formants to measure.

### How we measured it

- **Where to look:** the 0.15 seconds before each syllable's labelled start. We used only syllables that come after a vowel, so that what we measure
  is the syllable's own consonant and not the end of the one before.
- **The three measurements:** the share of the sound's power above 4,000 Hz (for the hiss); how many decibels quieter the quietest moment is than the
  middle of the vowel that follows (for the stop and the hum); and how much of the time pYIN, the pitch tracker from lesson 1, hears a note (for
  the buzz).
- **Tuned on half, checked on the other half:** each question's threshold was chosen on songs 1 to 25, and the numbers in the table come from songs
  26 to 50, which the tuning never saw. 3,235 syllables in all; on the check half, 255 start with a hiss and 506 with a stop.
- **Which sound a syllable starts with** comes from the dataset's spelling of each syllable, such as `s_ii` for “C”.

## Lesson 5: one voice out of many

So far every recording had one singer. Many songs have more: a lead singer, and a chorus or backing singers behind. Gilberto Gil's Oslodum is
one of them. This lesson is about pulling the lead singer away from the others, which the profiles in lesson 6 need.

### One “voice” part, many voices

Demucs, from chapter 6, splits a song into voice, drums, bass and the rest. It was trained to tell voices from instruments, not one voice from
another, so every singer goes into the same voice part. In Oslodum, that part holds Gil and the chorus together. That matters for everything we
measure: a pitch tracker following two voices at once follows neither, and a formant measured on two singers belongs to nobody.

Listen to eight seconds of that voice part, starting at 3:04, where the chorus comes in under Gil:

::stem-player
---
title: Oslodum at 3:04, the voice part and two ways of splitting it
credit: Gilberto Gil, “Oslodum”, from The WIRED CD (2004), via the Free Music Archive. Sampling Plus 1.0 licence. Changed - voices separated from the music by Demucs, then the lead from the chorus by two karaoke models.
parts:
  - { name: "All the voices", file: l5-r6-all.mp3 }
  - { name: "A: Gil", file: l5-r6-a-lead.mp3, on: false }
  - { name: "A: the chorus", file: l5-r6-a-chorus.mp3, on: false }
  - { name: "B: Gil", file: l5-r6-b-lead.mp3, on: false }
  - { name: "B: the chorus", file: l5-r6-b-chorus.mp3, on: false }
---
::

### Karaoke models

A karaoke machine needs exactly this: take out the lead singer, keep the music and the backing singers. So the models made for it, called
**karaoke models**, split a voice part into the lead, and everything else. We run them on Demucs's voice part, so “everything else” is the chorus.

Most karaoke models come from the community around [Ultimate Vocal Remover](https://github.com/Anjok07/ultimatevocalremovergui), a free program,
and are named after the people who trained them. What they were trained on is mostly not described. We ran two, through
[python-audio-separator](https://github.com/nomadkaraoke/python-audio-separator), which packages them:

- **A: Mel-RoFormer Karaoke**, trained by aufr33 and viperx. Mel-RoFormer is a transformer, the same family as the language models: it cuts the
  frequencies into overlapping bands and lets each band, at each moment, look at all the others [7]. It took 28 minutes on our computer's
  processor for the 4-minute song.
- **B: MDX-Net Karaoke 2**, from Ultimate Vocal Remover. MDX-Net is an older, smaller kind of network, from the 2021 Music Demixing Challenge, a
  public contest for separation models [8]. It took 2 minutes.

### What tells them apart

A lead singer and a chorus are both voices: both have harmonics, formants, vibrato. So what can a model go by? The spectrograms of the moment you
just heard show some of it:

![Spectrograms of the voice part at 3:04, and model A's two parts](l5-spectrograms.png)

Gil's harmonics (middle) bend and wave: he moves from note to note, with vibrato. The chorus (right) holds flat lines: a chord, held steady,
under him. We also measured two things over the whole song, on what the models gave us:

| | Share of the voice part's power | How wide in stereo |
| --- | --- | --- |
| A: Gil | 92% | 0.02 |
| A: the chorus | 7% | 0.34 |
| B: Gil | 94% | 0.02 |
| B: the chorus | 2% | 0.34 |

- **Gil is much louder:** about 11 dB louder than the chorus in model A's split.
- **Gil is in the middle, the chorus is spread out.** The stereo width compares what differs between the left and right speakers with what they
  share. Gil's 0.02 means he is almost the same on both sides, straight in the middle; the chorus is 17 times wider.

These are measured on the models' outputs, so they describe the split, and not necessarily what the models looked at. But they are the kind of
difference a model can learn: in this song, the lead is loud, centred and moving, the chorus quiet, wide and steady.

### How well did they do?

We listened to seven moments of the song, with each model's two parts side by side:

- **0:30 to 2:21 (five moments):** no chorus at all. The voice part is Gil alone.
- **3:04, the moment above:** the chorus and Gil overlap. Both models give a chorus you can recognise. Model A's Gil is much clearer than model B's.
- **3:35:** both models get lost, and each part has some of both.

::stem-player
---
title: Oslodum at 3:35, where both models fail
credit: Gilberto Gil, “Oslodum”, from The WIRED CD (2004), via the Free Music Archive. Sampling Plus 1.0 licence. Changed - voices separated from the music by Demucs, then the lead from the chorus by two karaoke models.
parts:
  - { name: "All the voices", file: l5-r7-all.mp3 }
  - { name: "A: Gil", file: l5-r7-a-lead.mp3, on: false }
  - { name: "A: the chorus", file: l5-r7-a-chorus.mp3, on: false }
---
::

So from here on, “Gil's voice” means model A's lead part, and we leave out 3:00 to 3:45, where the chorus is mixed in. In
[Voxscope](/voxscope/a-cappella?song=oslodum) you can hear the whole song with Gil and the chorus apart.

### What it changed, and what it didn't

- **The sung passages:** measured on Demucs's voice part, Oslodum had a one-second “sung” moment at 0:09, and singing until 3:58. On Gil alone,
  the 0:09 moment is gone, and his singing ends at 3:35. Both were the chorus.
- **The held notes did not get better.** Lesson 1's finder found Gil's held notes at 0:57 and 2:21 again, and by ear both still run across more
  than one syllable. There is no chorus at those moments, so the chorus was not the problem there. Our guess, not yet checked: Gil glides from
  syllable to syllable on consonants like “l”, “d” and “m”, and lesson 4 showed those are the hardest to catch.
- **Shorter notes worked.** Allowing notes of 0.3 seconds instead of 0.8, we picked Gil's 14 longest and listened to each: 11 were one syllable.
  Those are the notes lessons 2 and 3 use.

### How we did it

- **The models:** python-audio-separator 0.49.1, with `mel_band_roformer_karaoke_aufr33_viperx_sdr_10.1956.ckpt` (A) and
  `UVR_MDXNET_KARA_2.onnx` (B), run on the processor, on Demucs's voice part.
- **Power share:** each part's total power, divided by the power of Demucs's voice part. The two parts of a model add up to about 99%.
- **Stereo width:** the power of the difference between the two channels, divided by the power of their average, over the moments when that part
  is sounding (within 30 dB of its loud moments).
- **The listening:** seven 8-second moments, each with five clips on the same volume scale, judged by ear.

## Lesson 6: three voice profiles

A **voice profile** is a short list of numbers that describe one singer. Ours are built only from what lessons 1 to 5 tested, on recordings whose
answer we knew. Anything we could not test is left out, not guessed. And each number is placed among VocalSet's 20 singers where we can, so it means
something: *faster than most of them*, rather than a value on its own.

The three singers, each on a note we measured:

::stem-player
---
title: Fairuz, Gal Costa and Gilberto Gil
credit: Fairuz, “Ya Sahir Al Aynayn”. Gal Costa, “Azul”, from Minha Voz (1982). Gilberto Gil, “Oslodum”, from The WIRED CD (2004), via the Free Music Archive, Sampling Plus 1.0 licence. All three voices separated from their music by us; Gil's also from a chorus.
parts:
  - { name: "Fairuz, E4", file: note-fairuz-trembles.mp3 }
  - { name: "Gal Costa, E4", file: note-gal-trembles.mp3, on: false }
  - { name: "Gilberto Gil, “a”", file: nasal-a.mp3, on: false }
---
::

### Range

![How much time each singer spends at each pitch](range.png)

Each row shows how much of the song the singer spends at each pitch, from the pitch tracker of lesson 1. The line under it holds 90% of that time,
and the circle is the middle.

| | Low | Middle | High |
| --- | --- | --- | --- |
| Fairuz | B3 | F♯4 | A♯4 |
| Gal Costa | C♯4 | F♯4 | C5 |
| Gilberto Gil | D3 | A3 | E4 |

- **Fairuz and Gal Costa sit in the same place:** both have their middle on F♯4. Gal Costa goes higher, Fairuz a little lower.
- **Gil sings about 8 semitones lower,** with his middle on A3. That is why lesson 3 could measure his vowels and not theirs.
- **No octave mistakes:** a tracker that slips an octave jumps by about 12 semitones from one moment to the next. There are no such jumps in the
  three tracks.

This is the range of one song each, not of the singer: a song uses only part of what a voice can do.

### Vibrato

Lesson 1 measured vibrato on held notes: how fast the pitch trembles, and how far it moves from the middle. Here we keep only the held notes that we
heard as a single syllable (lesson 1), and place them among VocalSet's singers, each shown by the middle of their own vibrato notes:

![Vibrato on the notes heard as one syllable, among VocalSet's singers](vibrato.png)

| | Note | How fast | How wide | Among VocalSet's 20 singers |
| --- | --- | --- | --- | --- |
| Fairuz | E4 | 6.1 a second | 0.60 semitones | faster than 18, wider than 5 |
| Gal Costa | F4 | 5.8 a second | 0.47 semitones | faster than 16, wider than 2 |
| Gal Costa | E4 | 6.0 a second | 0.63 semitones | faster than 18, wider than 7 |
| Gilberto Gil | | | | no held note of one syllable to measure |

- **Both women's vibrato is faster and narrower than most of VocalSet's.** VocalSet's singers are trained, and were asked to sing vibrato as an
  exercise; a popular singer's vibrato in a song may simply be a different thing.
- **It rests on one note for Fairuz and two for Gal Costa.** Each sang one more held note, steady: Fairuz's A4 moves only 0.07 semitones, Gal Costa's
  A♯4 0.25. That is all the long, one-syllable notes the two songs gave us.
- **Gil has none.** His held notes all ran across syllables (lesson 5), and his shorter notes are too short to measure how fast a vibrato goes.

### Formants

Only Gil's can be measured: the two women sing too high (lesson 3). We keep his six notes heard as an oral “a”, and leave out the nasal “ã”
(lesson 2). For a scale, VocalSet's men singing “a” on C4: 10 of the 11 men hold a C4, and both tools agree on 7 of them:

![Gil's “a” among VocalSet's men](gil-formants.png)

| | F1 (Hz) | F2 (Hz) |
| --- | --- | --- |
| Gilberto Gil, 6 notes | 796 to 921 | 1,289 to 1,399 |
| VocalSet's men, 7 singers | 543 to 797 | 1,017 to 1,050 |

Gil's “a” is apart from all of them: a higher F1, and an F2 about 250 Hz higher. We can't say why from these numbers. His “a” is a Portuguese “a” in
a song, theirs a vowel sung as an exercise; his notes are A3 to E4, theirs C4; and his voice went through two separations. Any of these could move a
formant.

### The profiles

| | Fairuz | Gal Costa | Gilberto Gil |
| --- | --- | --- | --- |
| Range in the song | B3 to A♯4, middle F♯4 | C♯4 to C5, middle F♯4 | D3 to E4, middle A3 |
| Vibrato | faster and narrower than most trained singers (1 note) | the same (2 notes) | not measurable |
| Formants | not measurable: too high | not measurable: too high | “a” more open and further forward than VocalSet's men |

**What is not in them.** The plan also had slides between notes, ornaments, phrases and breathing, brightness and breathiness. None of them has a
method we tested on a known answer, so none of them is here. The profiles are short because the rule is strict: a number goes in only if we know
when it can be trusted.

### How we measured it

- **Range:** pYIN on each separated voice, all through the song: 227 seconds with a pitch for Fairuz, 152 for Gal Costa, 99 for Gil, leaving out
  3:00 to 3:45 of Oslodum, where the chorus is mixed in (lesson 5). Low and high are the 5th and 95th percentiles.
- **Vibrato:** lesson 1's held-note finder and vibrato measure, on the notes listed as one syllable in our listening notes. VocalSet's singers: the
  median of each singer's notes labelled vibrato, from the same test as lesson 1.
- **Formants:** Praat with a ceiling of 5,000 Hz, as for every man in this chapter, kept only where linear prediction agrees within 10%.

## Still to come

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

[Chapter 10](/notes/mir/10-switching-voices) takes these profiles, and tries to switch one voice for another.

## Do it yourself

From the root of [our repository](https://github.com/MarcoAAlmeida/jaime), after separating the songs as in [chapter 6](/notes/mir/6-separation),
and with [VocalSet](https://zenodo.org/records/1442513) and the [Children's Song Dataset](https://zenodo.org/records/4916302) unpacked in
`research/mir/audio/datasets/`:

```bash
uv run research/mir/9-voices/held.py test          # the held-note finder, on a made-up voice
uv run research/mir/9-voices/vibrato_test.py       # steady or trembling, against VocalSet's labels
uv run research/mir/9-voices/csd_test.py           # held notes and syllables, against the children's songs
uv run research/mir/9-voices/lesson1.py            # lesson 1: the clips, the figures and the numbers
uv run research/mir/9-voices/formants.py test      # lesson 2: three ways to find formants, on made-up vowels
uv run research/mir/9-voices/lesson2.py            # lesson 2: the clips, the figures and the numbers
uv run research/mir/9-voices/lesson3.py            # lesson 3: made-up vowels from low to high, and VocalSet's women
uv run research/mir/9-voices/nasal.py              # lesson 2: Gil's “a” and “ã” (needs his voice separated, as in lesson 5)
uv run research/mir/9-voices/consonants.py         # lesson 4: the sound before every syllable of the 50 songs
uv run research/mir/9-voices/lesson4.py            # lesson 4: the clips, the figure, and the four questions tested
# lesson 5: the two karaoke models on Oslodum's voice part (they need ffmpeg on the PATH), then the measurements
for m in mel_band_roformer_karaoke_aufr33_viperx_sdr_10.1956.ckpt UVR_MDXNET_KARA_2.onnx; do
  uvx --python 3.12 --from "audio-separator[cpu]==0.49.1" --with audioread audio-separator \
    research/mir/listen/6-separation/full/htdemucs/audio-7/vocals.wav -m $m \
    --model_file_dir research/mir/listen/9-voices/lead/models --output_dir research/mir/listen/9-voices/lead/${m%%.*} --output_format WAV
done
uv run research/mir/9-voices/lesson5.py
uv run research/mir/9-voices/lesson6.py            # lesson 6: the three profiles
```

## References

1. University of New South Wales, [Voice Acoustics: an introduction](https://newt.phys.unsw.edu.au/jw/voice.html).
2. P. Boersma, D. Weenink, Praat manual, [Sound: To Formant (burg)...](https://www.fon.hum.uva.nl/praat/manual/Sound__To_Formant__burg____.html).
3. Y. Jadoul, B. Thompson, B. de Boer, [Introducing Parselmouth: A Python interface to Praat](https://doi.org/10.1016/j.wocn.2018.07.001), Journal of Phonetics 71, 2018.
4. J. Wolfe, University of New South Wales, [Vocal resonance, resonance tuning and vowel changes (especially for sopranos)](https://newt.phys.unsw.edu.au/jw/soprane.html). Describes the study by E. Joliveau, J. Smith and J. Wolfe, Nature 427, 116 (2004).
5. Wikipedia, [Portuguese phonology](https://en.wikipedia.org/wiki/Portuguese_phonology).
6. UW Phonetics/Sociolinguistics Lab Wiki, [Nasals & Laterals](https://depts.washington.edu/phonlab/resources/nasals-laterals.pdf), University of Washington, 2015.
7. J.-C. Wang, W.-T. Lu, M. Won, [Mel-Band RoFormer for Music Source Separation](https://arxiv.org/abs/2310.01809), 2023.
8. Y. Mitsufuji and others, [Music Demixing Challenge 2021](https://arxiv.org/abs/2108.13559), 2021.

### Data and libraries

- **Oslodum**, Gilberto Gil, from The WIRED CD: Rip. Sample. Mash. Share. (2004), [freemusicarchive.org](https://freemusicarchive.org/music/Gilberto_Gil/The_WIRED_CD_Rip_Sample_Mash_Share/Oslodum/). [Sampling Plus 1.0](https://creativecommons.org/licenses/sampling+/1.0/). We separated his voice from the music and from the chorus.
- **VocalSet**, J. Wilkins, P. Seetharaman, A. Wahl, B. Pardo, [zenodo.org/records/1442513](https://zenodo.org/records/1442513). CC BY 4.0.
- **Children's Song Dataset**, S. Choi, W. Kim, S. Park, S. Yong, J. Nam, [zenodo.org/records/4916302](https://zenodo.org/records/4916302). CC BY-NC-SA 4.0.
- **[librosa](https://github.com/librosa/librosa)** 1.1.0, B. McFee and others, [doi.org/10.5281/zenodo.25199889](https://doi.org/10.5281/zenodo.25199889). Pitch, with pYIN. ISC licence.
- **[Parselmouth](https://github.com/YannickJadoul/Parselmouth)** 0.4.7. Praat in Python. GPL licence.
- **[python-audio-separator](https://github.com/nomadkaraoke/python-audio-separator)** 0.49.1. Runs the karaoke models of lesson 5, made by the [Ultimate Vocal Remover](https://github.com/Anjok07/ultimatevocalremovergui) community.
- **[Demucs](https://github.com/adefossez/demucs)** 4.1.0. Separated the voices.
