---
title: Choosing one jah
description: From a single crop of old art to a master picture, 35 consistent pictures and a palette, with an image editor and one small change at a time.
published: true
publishedAt: "2026-12-20"
chapter: 1
coverImage: sheet-poses.webp
tags: [characters, jah, image-editing]
---

# Choosing one jah

A LoRA learns what its pictures have in common. If the pictures disagree, on
the eyes, the mane or the size of the head, it learns the disagreement. So
before any training, jah needed one look, written down, and a set of pictures
that all agree with it.

This chapter is how we got there in one day, 2026-12-18: 200 images made,
35 kept, USD 0.57 of GPU time. No LoRA was involved; it is what the LoRA will
learn from.

## Where we started

jah had been drawn many ways (see the [introduction](../introduction/README.md)).
The one we liked best came from a reference sheet made on 2026-11-22 with NoobAI
XL: an upright young lion in a denim jacket.

![The 2026-11-22 sheet: one design, but the eyes, the mane and the proportions change from picture to picture](old-sheet.webp)

The design is good; the sheet is not a dataset. Look at the eyes: round,
narrow, winking, a different size in almost every picture. The mane changes
shape, the head is half the body in one picture and a third in the next, and
the sheet mixes in colour swatches.

## One master picture

We took the first picture of that sheet, cut it out, and enlarged it four
times. Then we asked an image editor,
[Qwen-Image-Edit 2511](https://huggingface.co/Qwen/Qwen-Image-Edit-2511), to
redraw it cleanly. The editor takes a picture and an instruction and returns
the edited picture; it ran with a 4-step "Lightning" LoRA, so each image takes
a few seconds.

The instruction described the design in full (chibi proportions about two
heads tall, the crimson mane ending in a bib on the chest, mint green ears,
the outfit, flat colours and clean outlines) and changed one thing: the eyes.
Three eye styles, four seeds each, the same seeds for all three:

![Round, oval and dot eyes, four seeds each](eyes.webp)

We chose the dot eyes, third from the left:

- **They read at any size.** A dot is still a dot at 128 pixels. Irises
  and lashes turn to noise.
- **They can't drift much.** A dot has no iris to wander and no lashes to
  multiply, so it has fewer ways to differ between pictures.
- **They suit a mascot.** Friendly, simple, nothing uncanny.

One more edit fixed the highlights, so each eye has exactly one, in the same
place. Changing only the eyes left everything else as it was:

![The crop we started from, enlarged four times, and the master](crop-to-master.webp)

This picture, `master-v1.png`, is now the source of truth for jah. Its colours,
sampled from flat areas, are the palette: mane `#d6313b`, fur `#feb168`, snout
`#fff4c5`, ears `#4ed8af`.

## One change per edit

The rest of the pictures come from the master, by the same rule: **one
picture in, one small change out**. Each prompt asks for one thing, a pose,
an expression, an outfit, and ends with the same identity text, describing
the design word for word every time.

That gave 18 poses in his everyday clothes (the moves of a platformer and of
a fight: run, dash, jump, land, wall slide, crouch, guard, punch, kick, aim and
blow a blowpipe, hurt, dazed, knocked out), a turnaround and expressions:

![The identity sheet: turnaround and expressions](sheet-identity.webp)

![Key poses in the everyday outfit](sheet-poses.webp)

Outfits came the same way: a suit, a suit with the mane tied in a bun, beach
clothes, and fatigues for shooting games. The fatigues were redone on top of
the fight poses, so every action pose exists in two outfits. That will matter
for the LoRA: it can see that the clothes change and the lion doesn't.

![Outfits, and the fight poses in fatigues](sheet-outfits.webp)

## What failed

**Two pictures in.** The editor can take a second picture as a reference. Our
first fatigues attempt gave it the kicking pose and jah in fatigues. It copied
the standing jah's pose instead, dropped the kick, and in one image added a
second figure with a gun:

![Top: two pictures in, the kick is gone. Bottom: one picture in, "change only his clothes", the kick kept in all four](fatigues.webp)

Redone as single-picture edits, with "Change only his clothes to … Keep his
pose, hands, any prop he holds, face, eyes … exactly the same", the pose and
the props held in all 20 images. A second picture works in one case only: a
crop of the master's face, to fix eyes that drifted. Even then the eyebrows
came out a little brighter than the palette, on two pictures.

**The word "opponent".** To make jah look at someone in the fight poses, a
prompt mentioned an opponent. The editor drew one: a stranger in the
picture. "He looks to the right" gives the same gaze with nobody there.

**Drifting eyes.** Some pictures came back with eyes a little off: two
highlights, a dot too big. At 35 pictures that's hard to see by flipping
through them. A small local page found them: it cropped each picture's face
(the largest patch of fur and snout colour), showed the crops side by side
with the master's, and let us flag the bad ones with a click. The flagged
ones were redone with the face-crop fix.

## The 35 pictures

| Set | Pictures |
| --- | --- |
| Everyday clothes: poses | 18 |
| Fatigues: the action poses | 9 |
| Outfits, standing: fatigues, suit, suit with a bun, beach | 4 |
| Mascot: thumbs up, two thumbs up | 2 |
| Turnaround and expressions, each a sheet | 2 |

They are in boterie's `studio/characters/jah/picks/`.

Batch by batch, 200 images were made: 16 for the master and its eyes, 84, 36
and 8 for the sheets and eye fixes, 48 for the fatigues, 8 for the mascots
([numbers.json](numbers.json)). The GPU was a rented A40 at USD 0.59 an hour,
across five short sessions: USD 0.57 in all.

## A first look at 128 pixels

The platformer will draw jah small. Shrunk to 128 pixels high with the
palette locked, a few of the pictures still read as jah:

![Seven of the pictures at 128 px, enlarged without smoothing](pixel-128.webp)

These are still separate pictures, though, and a game needs frames that
follow each other. Chapter 5 comes back to this with the LoRA.

## What the LoRA will learn from

The 35 pictures agree on the lion and differ in pose, outfit and gaze, which
is what a LoRA dataset needs. They also share two habits the LoRA could pick up:
every one has a plain white background, and two of them are sheets of several
pictures rather than one. Chapter 2 deals with both.

The design and the files are recorded in boterie's
`studio/characters/jah/canon.md`. The figures here are made by
[`figures.py`](../figures.py); the runs are boterie's session 2026-12-18 #1.
