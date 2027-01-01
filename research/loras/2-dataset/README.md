---
title: What does the model learn from?
description: Seventy pictures of one lion, each with a caption that names everything except the lion.
published: true
publishedAt: "2026-12-21"
chapter: 2
coverImage: dataset.webp
tags: [characters, jah, lora]
---

# What does the model learn from?

Chapter 1 left us 35 pictures that agree on jah. A LoRA learns what its
pictures have in common, so the dataset has two jobs: show jah in enough
different ways that only jah is common to all of them, and tell the trainer
what in each picture is *not* jah.

## What was missing

The 35 pictures had gaps that a LoRA would have learned as rules:

- **Views.** Almost every picture was a front or three-quarter view. No side,
  no back.
- **Outfits.** The karate gi and the "corporate nerd" outfit, both planned
  for the games and the site, didn't exist yet.
- **Scenes.** Every picture had a plain white background. Trained on that
  alone, jah would only ever stand on white.
- **Gaze.** He looked at the viewer in nearly every picture.

We filled them with the method of chapter 1, the image editor
([Qwen-Image-Edit 2511](https://huggingface.co/Qwen/Qwen-Image-Edit-2511)),
one picture in, one change out. Two rounds on 2026-12-20, then four
expressions the next day: 152 images made, 37 kept
([numbers.json](numbers.json)).

![The 70 pictures of the dataset](dataset.webp)

## Gaze

Round 1 asked for poses and views and said nothing about where he looks.
Eleven of the fifteen pictures kept looked straight at the viewer. A LoRA
trained on that learns that jah stares at the camera, whatever he is doing.

Round 2 said where he looks in every prompt: ahead in the direction he
moves, at what he holds, or away. Side views, walks, roars and fighting
stances followed it:

![Round 1: asked for a three-quarter back view, the editor drew a profile with the face, four times out of four. Round 2: prompts that say where he looks](gaze.webp)

Some misses stayed. Asked for a three-quarter back view, the editor drew a
profile with his face every time, and "looking down at the keys" was ignored:
he smiled at the viewer instead. We kept the pictures we liked and moved on.

## Expressions

The expression sheet from chapter 1 is one picture of four small faces. A
sheet teaches the LoRA to draw sheets, so it stays out, and four single
pictures replaced it: laughing, surprised, sulky, sleepy.

![The four expressions, each from the master picture](faces.webp)

## Captions

Each picture gets a text file with the same name: its caption. The trainer
pairs the two and learns what the words don't explain. So a caption names
everything that changes from picture to picture and nothing that stays:

```
jahlion in a plain white karate gi with a black belt, barefoot, fighting
stance with both fists raised, knees bent, full body, side view facing
right, looking ahead to the right, not at the viewer, focused, plain white
background.
```

- **`jahlion` first.** A made-up word the model doesn't know, so it can
  come to mean only jah.
- **Never the lion itself.** The mane, the fur, the mint ears, the dot eyes
  and the chibi proportions are in every picture and never in a caption.
  Whatever no caption explains ends up in `jahlion`.
- **Always the outfit.** If the denim jacket went unmentioned, `jahlion`
  would mean "lion in a denim jacket".
- **Always the gaze**, and the view, the pose, the mood and the background.

## Mirrors

jah is symmetric, and most poses face right. Every picture was also flipped,
with "left" and "right" swapped in its caption. 70 pictures became 140
training images. Asymmetric details flip too, such as the nerd shirt's
pocket; we accepted that.

## What failed

- **The three-quarter back view.** The editor never drew one: every attempt
  was a profile with the face showing. It went into the dataset anyway,
  captioned as a three-quarter back view. Chapter 4 shows what that taught
  the LoRA.
- **Front details on the back.** Two of four back views of the nerd outfit
  put the shirt pocket on his back.

The captions are written by boterie's `studio/scripts/make-dataset-jah-q1.py`,
which also builds the mirrors. The runs are boterie's sessions 2026-12-20 #1
and 2026-12-21 #1. Rounds 1 and 2 cost USD 0.38; the expressions ran on the
training pod of chapter 3.
