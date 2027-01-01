---
title: One fighter into another
description: How every drawing of an old fighter is painted again as a new character, in eight steps, with Ryo and Estela as examples. Then the results of the next experiment.
published: false
chapter: 12
coverImage: swap.webp
tags: [animation, pulp-fight, ikemen, image-editing, lora]
---

# One fighter into another

**Work in progress, started on 2027-01-01.** Part 1 explains the method that made
Ryo and Estela. Part 2 will hold the results of the next session.

We don't edit the old sprites. **Every drawing is painted again**, and the old
fighter only gives the pose.

![Nine drawings of the original's kicks, and the same nine as Ryo](swap.webp)

*Left, what the model was shown. Right, what it painted in one go.*

# Part 1: the method

## 1. Count the drawings

A script reads the original fighter's files and lists every drawing of the body
that the game can show. Sparks and fireballs keep the original art. Ryo needed
556 drawings, and Estela 404.

![All 556 drawings of the original fighter on one grey page](count.webp)

*All 556. The count comes first, because lists made by hand always missed some:
[King's missed 235](../4-a-fighter-in-one-night/README.md).*

## 2. Approve the character

First the face, then the clothes, then one **character sheet**: a large face, and
the whole figure from the front, the side and the back. No pose is drawn before
the sheet is accepted.

![Ryo's sheet: his face, and his figure from three sides](sheet.webp)

*Ryo's fighting sheet. Every drawing of him starts from this picture.*

## 3. Lay out the guides

A script puts the original's drawings on plain grey, usually nine of the same move
in one picture.

- They are enlarged about four times and slightly blurred, so that the model
  doesn't copy the pixels.
- Strong colours that could leak are painted over. The original's red gloves and
  headband became white.
- The script writes down where each drawing is, and where its feet touch the
  ground. Step 6 needs that.

![Nine drawings of kicks, enlarged, in three rows](guide.webp)

*One guide. The red is gone, and so are the hard pixel edges.*

## 4. Swap the fighter

The model is MiniMax H3 Image with
[Character Swap](https://huggingface.co/akatz-ai/MiniMax-H3-Image-Character-Swap-LoRA),
a small add-on (a LoRA) trained to put one person in another's place. It gets two
pictures and some words:

| What it gets | What it takes from it |
| --- | --- |
| Picture 1: the guide | Pose, place and size |
| Picture 2: the character sheet | Who it is |
| The words | What each figure is doing, the clothes and the build |

Ryo's words began like this:

> Replace the man in all nine figures of Picture 1 with the man from the character
> sheet in Picture 2. Keep exactly nine separate figures, in three rows of three,
> each in its own place and at the same size. It is an animation: each figure keeps
> its own exact pose and direction.

Then came one line for each figure, his clothes piece by piece, and one sentence
that mattered a lot: his build is that of the man in Picture 2, not of the fighter
in Picture 1.

### Why nine at once?

Estela's stance was first drawn one picture at a time. Her feet, her skirt and the
light changed a little in each, so she shook. Inside one picture, the model keeps
them the same.

![Estela's stance, drawn one at a time and nine in one picture](nine.webp)

*The same nine drawings, played in a loop. Watch her feet and her hem.*

## 5. Draw several tries

Each guide was drawn three times for Ryo and four times for Estela, on a rented
graphics card. The same words with another starting number (the seed) give another
try.

![The same two kicks in three tries](tries.webp)

*Three tries of the high kick. The pose holds. Small things change, such as the
fist behind his back.*

## 6. Cut them out

A script cuts the nine figures apart, removes the grey, and puts the feet where the
original's were. Without this, the fighter would slide or jump between drawings.

![The original and Ryo, kicking side by side at half speed](kick.webp)

*The original and Ryo, with the game's own timing, at half speed.*

## 7. Look at every drawing

Each move plays beside the original on a private page, and each drawing is accepted
or sent back. 24 of Ryo's 556 were drawn again.

![Three poses: the original, a try we did not use, and the accepted one](faults.webp)

*Three common faults: the old jacket comes back, the pose drifts, and a fist becomes
a pointing finger.*

## 8. Build the fighter

A script joins the accepted drawings with the original's moves, timing and sounds.
It stops if one of the original's body drawings is left.

![Ryo fights Bootleg Dalva in the rain](game.webp)

*Ryo in the game. The uppercut is the original's. The man isn't.*

## Where it is weak

- **Bulk and loose clothes leak.** The model copies the original's big arms and
  flying jacket unless the words forbid it.
- **Hands and feet** go wrong most often.
- **Poses that look alike** need their own words, or all the legs come out the same.
- **Size comes from Picture 1.** When Óscar took King's place on this pier, he came
  out as tall as King. Another pass, without the add-on, made him shorter because
  the words said so.

![King, Óscar at King's size, and Óscar made shorter](size.webp)

*The old picture, the swap, and the correction. Only Óscar was asked to change.*

# Part 2: the next session

Nothing has been run yet.

## The question

To be decided.

## What we change, and what stays the same

To be decided.

| Setting | Ryo and Estela | Next session |
| --- | --- | --- |
| Model | MiniMax H3 Image | |
| Add-on | Character Swap, strength 1.0 | |
| Steps | 6 | |
| Drawings in one picture | up to 9 | |
| Picture size | up to 1536 × 1536 | |
| Tries | 3 or 4 | |
| Where | rented A40 | |

## Results

Empty until the session.

## Sources

The figures come from our own runs, drawn by
[`swap_figures.py`](../swap_figures.py). Session logs 2026-12-27 #5 to #7,
2026-12-28 #5 and 2026-12-29 #1 in boterie have the details.
