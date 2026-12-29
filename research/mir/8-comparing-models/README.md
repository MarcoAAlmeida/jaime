---
title: Which model unmixes best?
description: "The plan: the same instrumental songs through several stem separators, judged by which instruments come out whole."
published: true
publishedAt: "2026-12-20"
chapter: 8
coverImage: cover.png
tags: [stem-separation]
---

# Which model unmixes best?

**This chapter is a plan.** We have not run the comparison yet, so there are no results here.

In [chapter 6](/notes/mir/6-separation) we used one model, Demucs, on whatever songs we had. Some came out well, and some did not. This is one that did not, a
piece of synth music:

![A synth clip and the four stems Demucs made from it, with sound in the vocals stem](cover.png)

Nobody sings in it, and yet Demucs put sound in the vocals stem. Would another model do better? And would Demucs itself do better on music with the
instruments it knows?

## Why instrumental songs

We want to turn stems into [Strudel](https://codeberg.org/uzu/strudel) patterns, and [chapter 7](/notes/mir/7-from-sound-to-notes) showed that a singer is not something Strudel can
play. Instruments are another matter. So we will choose songs without a voice, whose instruments match the stems the models know.

They will come from [incompetech.com](https://incompetech.com/music/royalty-free/music.html), by Kevin MacLeod. Their licence
(CC BY 4.0) lets us publish whole songs and their stems, with credit.

| Song | What it tests |
| --- | --- |
| Clear drums and bass | The easy case: both have a stem in nearly every model |
| Led by a guitar | Few models have a guitar stem |
| Led by a piano | The same, and the piano is known to be hard |
| Fits no stem, such as strings | What does a model do with a sound it has no place for? |

## What we will compare

| Approach | Candidate | Stems |
| --- | --- | --- |
| Rules, nothing learned | [librosa](https://github.com/librosa/librosa)'s split into sustained and percussive sound | 2 |
| Neural network, reads the spectrogram | [Open-Unmix](https://github.com/sigsep/open-unmix-pytorch) | 4 |
| Neural network, reads the spectrogram | [Spleeter](https://github.com/deezer/spleeter), from Deezer | 2, 4, or 5 with piano |
| Reads the waveform and the spectrogram | [Demucs](https://github.com/adefossez/demucs), `htdemucs` | 4 |
| The same, tuned further | `htdemucs_ft`: takes four times longer, and "might be a bit better" | 4 |
| The same, with more stems | `htdemucs_6s`: adds guitar and piano | 6 |
| Newer, reads the spectrogram in bands | [BS-RoFormer](https://arxiv.org/abs/2309.02612), first place in a 2023 separation contest | depends on the version |

Demucs's author already warns that the piano in `htdemucs_6s` "is not working great at the moment".

We will drop a candidate that doesn't run on our laptop, and say so.

## How we will judge

First we listen to each song and list its instruments, before running any model. Then, for each model:

1. **Right place:** did each instrument land in the stem it belongs to?
2. **Leaks:** what else can we hear in that stem?
3. **Sound:** is it clean, or muffled and watery?
4. **Time:** how long did it take?

We can't give a score in decibels, as in the papers, because we don't have the real stems of these songs. There is one way around it: play a few
Strudel patterns, record each one alone, and mix them ourselves. Then we know the right answer. It would be simple music, so it would support
our ears, not replace them.

## What comes next

The best stems go on to the next chapters, one instrument at a time: first the drums, then the bass, then a guitar or a piano. For each, we will look for
a Strudel pattern that plays it.
