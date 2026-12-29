---
title: Does it still look like jah?
description: The LoRA against the image editor on the same scenes and seeds, the sheets it made, and the views neither could draw.
published: true
publishedAt: "2026-12-21"
chapter: 4
coverImage: compare.webp
tags: [characters, jah, lora, image-editing]
---

# Does it still look like jah?

The LoRA from chapter 3 draws jah from a word. The question this chapter
asks is the one in the plan: is that better than what we already had, the
image editor given jah's master picture?

## Which checkpoint

Three checkpoints, the same prompts and seeds. One prompt says nothing about
where he looks; the other asks for a kick with his eyes on the target:

![Steps 1000, 2000 and 3000: playing guitar, and a high kick](checkpoints.webp)

They differ in detail more than in likeness. We chose step 3000, which
looked a little cleaner. It is the one used below.

## The LoRA against the editor

Fifteen scenes, each drawn both ways with the same seeds:

- **LoRA**: Qwen-Image-2512 with the LoRA, prompted with the same kind of
  caption it was trained on, 25 steps.
- **Editor**: Qwen-Image-Edit 2511 with a 4-step Lightning LoRA, given the
  master picture and "Draw this same lion character", followed by the same
  text.

![Left four: the LoRA. Right four: the editor with the master picture](compare.webp)

What we see:

- **The LoRA draws jah larger, in livelier poses.** The run leans forward,
  the kick goes high. The editor keeps him small in the frame and stiffer.
- **The editor drifts more on views it can't copy.** Seen from behind, its
  ears turn orange inside, and in one picture eyes appear in the back of his
  mane.
- **In new scenes both hold up.** The editor's backgrounds are busier; the
  LoRA's are flatter, nearer the dataset's style.

So the LoRA is better, but not by much, and it cost a day and about USD 3.
For one character, the editor and a good master picture already go a long way.

## Looking at the camera

The captions named the gaze in every picture so the LoRA would not learn to
stare at the camera. It half worked:

![Top: asked for a kick at a target and for reading a book, he still looks at the viewer. Bottom: side views follow the prompt](gaze.webp)

In side views he looks where he is told. In front and three-quarter views he
looks at the viewer whatever the prompt says, and with no gaze in the prompt
he always does. The editor in the comparison does the same.

## The sheets

The LoRA's main use was the character sheets: a turnaround in each of six
outfits, ten expressions, and the key poses of the games in jeans and in the
karate gi. 228 images made, 75 picked, about USD 1.20.

![Turnaround in jeans: the five drawn views and their mirrors](sheet-turn-jeans.webp)

![Ten expressions](sheet-faces.webp)

![Key poses in the karate gi, with his two supers: the roar and the mane blaze](sheet-poses-gi.webp)

![The six outfits](sheet-outfits.webp)

## The view neither could draw

A turnaround needs a three-quarter back view: from behind, turned a little.
The LoRA drew a profile with the face showing, every time. It learned that
from the dataset, whose "three-quarter back view" was the editor's profile
(chapter 2). The editor, given the master picture, failed the same way.

What worked was the editor starting from the nearest view it had, the back
view, and turning him a little:

![Top: the LoRA's "three-quarter back view". Bottom: the editor, starting from the back view](back34.webp)

The ears often came out pointed and cat-like, so we picked the round ones.

Why it is hard: an image model doesn't hold a 3D model of jah that it could
turn. Each picture is drawn from patterns in pictures it has seen. Front and
side views of characters are common; a three-quarter back view of a chibi
lion is rare. Where it has little to go on, it falls back to a view it
knows, the profile. The same causes two other faults we saw: the head
facing one way and the body another, and eyes that change shape and place
in turned views, where almost all our pictures show them from the front.
An edit that starts from a nearby view only has to turn him a little.

## What failed

- **Gaze in front views**, above. Accepted: we steer with prompts, or pick
  the pictures that look away.
- **The nerd outfit from behind.** Its prompt named the pens in the pocket
  and the ID badge, and the LoRA drew them on his back. Leaving them out of
  the prompt fixed it.
- **"From the waist up"** was ignored for the expressions: they came out
  full body. On a sheet that is fine.

## Where this leaves the LoRA

We are not training another one for now. This LoRA, step 3000, is kept
(privately) with these notes, in case a later use needs it: drawing jah in
scenes, or the key poses of the games.

The figures are made by [`figures.py`](../figures.py), the numbers are in
[numbers.json](numbers.json), and the runs are boterie's session 2026-12-21 #1.
