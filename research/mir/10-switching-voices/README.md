---
title: Can we switch one voice for another?
description: "The plan: compare Fairuz and Gal Costa, then use AI to sing one's song with the other's voice."
published: true
publishedAt: "2026-12-20"
chapter: 10
coverImage: voices.png
---

# Can we switch one voice for another?

**This chapter is a plan.** We have not run any of it yet.

You know a singer's voice within a second or two. What are you recognizing? We will try to find out by changing it: take a song sung by Fairuz, and make it sound as if
Gal Costa were singing.

![Spectrograms of eight seconds of Fairuz and eight seconds of Gal Costa](voices.png)

## First, compare the two

A **voice profile** is the same set of measurements for each singer, side by side:

| What you hear | What it's called | How we will show it |
| --- | --- | --- |
| High or low | **Range**, and **tessitura**, where the voice mostly sits | A chart of the notes sung |
| Bright or dark | **Spectral balance** | The average loudness at each frequency |
| Trembling on long notes | **Vibrato** | How fast, and how wide |
| Breathy or clear | **Harmonics-to-noise ratio** | Decibels |
| Sliding or stepping between notes | **Portamento** and **ornaments** | The pitch, drawn over time |

We will start with the three that are easiest to hear: the notes, the vibrato and the brightness. The colour that remains when two people sing the same
note is called **timbre**.

A neural network can compare voices too. It turns a recording into a list of numbers, a **voice embedding**, and similar voices get similar lists.
One tool for this is [Resemblyzer](https://github.com/resemble-ai/Resemblyzer). It was made for speech, and works best in English, so we will test it first: two passages by the same singer
have to score closer than the two singers do.

The profile says *how* two voices differ. The embedding says *how much*.

## Then, switch them

A singer is more than a timbre:

| Layer | Can we switch it? |
| --- | --- |
| Timbre | Yes. This is what **voice conversion** does |
| Range | Yes, by moving the song to another key |
| Vibrato and slides | Partly: we can edit the pitch before converting |
| Ornaments and phrasing | Hard: it means deciding what the other singer would sing |
| Pronunciation | Hard: we have no recording of Gal Costa singing in Arabic |

So we will go one step at a time, on the same ten seconds:

```mermaid
flowchart LR
    song([Song]) --> split[Separate the voice]
    split --> dry[Reduce the echo]
    dry --> convert[Switch the voice]
    convert --> mix([Put the music back])
```

1. **Reduce the echo.** Otherwise it may be copied along with the voice. We will try a method that predicts the echo and subtracts it
   ([WPE](https://github.com/fgnt/nara_wpe)), and a trained model.
2. **Match the brightness,** with an equalizer. We expect the same singer, through a different filter.
3. **Change the filter.** [WORLD](https://github.com/mmorise/World) splits a voice into its pitch, its spectral envelope (roughly, the
   mouth) and its breathiness. We can change one and keep the others.
4. **Let a network do it.** It keeps the words and the melody, and makes the sound again in the other voice.
5. **Change the performance too:** fewer ornaments, and the other singer's vibrato, before converting.

After each step, we ask the same question: **who is singing now?** We answer by ear first, then with the voice embedding.

Two candidates for step 4:

| Tool | What it needs | Worth knowing |
| --- | --- | --- |
| [Seed-VC](https://github.com/Plachtaa/seed-vc) | 1 to 30 seconds of the other voice | Made for singing too. Its author stopped maintaining it in November 2025 |
| [RVC](https://github.com/RVC-Project/Retrieval-based-Voice-Conversion-WebUI) | Training, on at least 10 minutes of clean voice | More than one song gives us |

We will start with Seed-VC, because we have one song by each singer. First Gal Costa's voice on Fairuz's melody, then the other way around.

## What could mislead us

- **One song each.** We would be comparing two performances, in two languages and two studios, and not only two voices. A second song by each would help.
- **Separation leaves marks.** Traces of the music in a voice could be measured, or copied, as if they were part of it.
- **We know what to expect.** It is easy to hear Gal Costa when you are waiting for her. Somebody who doesn't know what we did should listen too.

## What we hope to learn

If switching only the timbre convinces us, then timbre is most of what we recognize. If it doesn't, what is missing is the way she sings.
