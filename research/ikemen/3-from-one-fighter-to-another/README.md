---
title: Can AI turn one fighter into another?
description: We asked for nine of King's hardest poses as Dalva and kept 15 of 84 drawings. What worked, and a check that fooled us.
published: true
publishedAt: "2026-12-26"
chapter: 2
coverImage: kept.webp
tags: [characters, animation, pulp-fight, image-editing]
---

# Can AI turn one fighter into another?

Dalva, our taxi driver, will fight with [King's moves](../1-inside-a-character/README.md):
255 drawings to make. Before making them all, we tried nine of the hardest.
Can AI take a drawing of King and give back Dalva in the same pose?

Often enough to go on, and not yet for every move. **We kept 15 of 84
drawings**, and one move failed every time.

![Four of King's poses, each next to the drawing of Dalva we kept](kept.webp)

## How it works

The model is Qwen-Image-Edit 2511, which changes a picture by following an
instruction. Dalva's look comes from a **LoRA**, a small add-on trained on 29
pictures of her. We give the model one of King's frames and ask for Dalva
instead, in the same pose.

It ran on a rented A40 graphics card. All 110 drawings, first attempts
included, took half an hour and about USD 0.29.

## One picture is better than two

First we gave the model two pictures: King for the pose, and Dalva for the
look. It ignored King. The kick came out mirrored, or Dalva simply stood
there.

Then we removed Dalva's picture and left her look to the LoRA. The pose held.

![King's kick, then three attempts: mirrored, standing still, and holding the pose](one-picture.webp)

Other things that helped:

- **Half the LoRA.** At half strength the pose is closer, and she still looks
  like herself.
- **Turning upside-down frames upright.** We turn the frame, have it redrawn,
  and turn the result back. This gave the only somersault we kept.
- **Leaving out her face** when it shouldn't be seen. Asking for red lips
  makes the model turn her round to show them.

## What we kept

Every drawing got a keep or a reject by eye.

| Pose | Drawings | Kept | Notes |
| --- | --- | --- | --- |
| Stance | 4 | 1 | Everything right |
| Crouch | 4 | 1 | |
| Heavy kick | 4 | 1 | With faults: she looks at us, and kicks with the wrong leg |
| Silent Flash | 12 | 3 | One has her hand pushing the ground, like King's |
| Handstand | 20 | 4 | We love how the jacket hangs |
| Falling on her back | 8 | 2 | Head right, arms wrong |
| Head-first fall | 12 | 2 | |
| Somersault | 12 | 1 | Tilted the wrong way |
| Tornado Kick | 12 | 0 | |
| **All** | **84** | **15** | |

*Kept doesn't mean finished: several are here as the best so far.*

We expected Silent Flash, upside down with the legs spread, to be the worst.
It was one of the best.

## What we threw away

![Eight rejected drawings, among them a Dalva with three legs and several staring at the viewer while upside down](rejected.webp)

The rejects have a pattern:

- **She faces the camera.** This is the most common fault. The model prefers
  a woman looking at us, even when King has her back turned.
- **She floats.** In many handstands her hands never reach the ground.
- **The Tornado Kick fails both ways.** Either we see her front when it should
  be her back, or she turns her back and forgets to kick.
- **Small things:** a third leg, a cap that turns into sunglasses, jagged
  edges copied from King's pixels.

## The check that fooled us

To compare 84 drawings quickly, we measured how much of each outline matched
King's. The numbers looked good, and we first counted eight of the nine poses
as solved.

![Two drawings with a good outline score and the wrong body: one kicks with the wrong leg, one shows her front instead of her back](outline.webp)

But **an outline can't tell front from back**, or one leg from the other. The
best Tornado Kick outline matches 84%, more than the stance we kept, at 78%,
and it was rejected like the rest. Looking at each drawing next to King's found in
minutes what the number had hidden.

## The next try

The model copies the outline and guesses the inside, so the inside has to be
easier to read. King's waistcoat and trousers are the same red, and her whole
body is about 100 pixels tall.

![King's frames recoloured with a yellow jacket and blue trousers, four frames to a sheet](recoloured.webp)

- **King in Dalva's colours.** A script paints the jacket yellow and the
  trousers blue before the model sees them.
- **Four frames at once.** The frames around a pose show which way the body is
  turning. The idea comes from
  [SpriteForge](https://tantk.github.io/spriteforge-pipeline/blog), whose
  author found that the plain model could swap the fighter in a sheet of 16
  frames with only one or two going wrong.
- **Saying which way she faces**, pose by pose.

After that comes the real question: whether Dalva stays the same from one frame
to the next once she moves. [Chapter 3](../4-a-fighter-in-one-night/README.md) has
the answer.

## Credits

King, by Jmorphman, from SNK's character, with sprite rips by aokmaniac13.
The model is
[Qwen-Image-Edit 2511](https://huggingface.co/Qwen/Qwen-Image-Edit-2511). The
figures come from `redraw_figures.py`, in this topic's
[folder](https://github.com/MarcoAAlmeida/jaime/tree/main/research/ikemen).
