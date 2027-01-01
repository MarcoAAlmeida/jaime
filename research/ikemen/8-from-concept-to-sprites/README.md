---
title: From concept to sprites
description: What the first two fighters cost in rework, and the pipeline proposed for the next ones.
published: false
chapter: 10
---

# From concept to sprites

**Proposal, 2026-12-27. Work in progress.** Dalva and Estela are our learning
pads. The third fighter should not repeat what they taught us.

## Where Estela's work went

Five runs in one evening, before her LoRA. About USD 0.60 of graphics card, so
money isn't the problem: the waste is in Marco's picking and starting over.

| What the pictures were for | Made |
| --- | --- |
| Finding out who she is (runs 1 to 3) | 132 |
| Outfits, hair, heads, views and expressions | 88 |
| Scenes | 30 |
| **Fighting moves** | **40** |
| **All** | **290** |

36 were picked, some of them replaced later. Finished sprites: **0 of 382**.

## Why it was redone

| What happened | Rule |
| --- | --- |
| Three runs to find a woman old enough, with outfits drawn on the faces that were then rejected | One question per run. No outfits before the face is settled |
| Run 5 gave good clothes on other women. Run 6 went on putting her head back | One master picture, and everything is edited from it |
| Her first moves used the base fighter's raw pixels and were all rejected. Dalva's second session had already shown that recoloured guides are needed | What we learn goes into the tool, not only into a session log |
| Dalva's list of 255 drawings was made by hand and missed 235 | Count from the fighter's files. The script now exists |
| The base chosen for Estela lacks 115 drawings | Check the base before designing on it |
| Outline scores said yes where the body was wrong, for both of them | Judge moving, beside the original, at game size |
| Scenes and evening gowns came before one finished move | Extras last |

## The pipeline

Each step ends in **one decision**. A step doesn't start until the one before is
approved.

```mermaid
flowchart TD
  A[1 Sheet] --> B[2 Base fighter]
  B --> C[3 Look]
  C --> D[4 Master picture]
  D --> E[5 Proof in the game]
  E -->|yes| F[6 Full set]
  E -->|no| D
  F --> G[7 Repairs]
  G --> H[8 Play]
  H --> I[9 Cover, portrait, scenes]
```

| # | Step | What it makes | Marco decides | Pictures, at most |
| --- | --- | --- | --- | --- |
| 1 | **Sheet** | One page: name, age, build, temper, one fighting costume, painter, issue, and what she must never look like | Is this the character? | 0 |
| 2 | **Base fighter** | Whose moves; every drawing counted; gaps and permission checked | Does it move like her? | 0 |
| 3 | **Look** | The painter's recipe: model, words, strength. Once per painter, on any subject | Is this the painter? | 24 |
| 4 | **Master** | One full figure, in costume, in the base's stance | Is this her? | 48 (two rounds) |
| 5 | **Proof** | Stance, a kick, a fall and the hardest special, **playing in the game** | Do we draw all of it? | 16 |
| 6 | **Full set** | Every drawing, four to a sheet, four tries | One try per sheet | one per drawing |
| 7 | **Repairs** | Rejected sheets with a corrected guide, blank faces | Same | about a quarter of the set |
| 8 | **Play** | The character, checked for leftovers of the base | Good to fight? | 0 |
| 9 | **Extras** | Cover, portrait, scenes, other outfits | Which ones? | as needed |

That is 88 pictures at most before the big decision, against Estela's 290. The
limits are first guesses, to correct with fighter three.

## Rules

- **Two failed rounds: stop.** The fault is in the sheet or in the guide. Change
  that, not the prompt.
- **Costume follows the base.** Jacket, legs, arms and hair need different
  colours, or the model confuses them. Long skirts and capes hide the pose.
- **Always recoloured, smoothed guides**, four frames to a sheet, with the
  facing written for each frame.
- **A character LoRA only if the proof needs it.** Estela's accepted moves were
  drawn without one; Dalva's used one. Not yet compared on the same sheets.
- **The painter's model can be anything**, Stable Diffusion 1.5 included. It only
  has to make the look and the master. Another model can carry them to the sprites.

## What the tools need

The parts exist in boterie, `studio/scripts/`, but several are tied to one
fighter: King's guides are 427 lines (`ikemen-guides.py`), Mature's another 206
(`mature-guides.py`), and the build script is Dalva's. A third fighter would mean
writing them a third time.

1. **One file per fighter**, with the sheet, base, costume colours, painter and
   master. All the scripts read it.
2. **One guide script**: which of the base's colours is which body part comes from
   that file.
3. **One proof command**: four moves, built into the game, on one review page
   beside the base.
4. **A gap test**: play with every listed drawing painted a flat colour. Whatever
   still looks like the base is missing from the list.

This is the work that saves the most, and none of it needs a graphics card.

## Estela from here

She doesn't start over. She has a master picture, a fighting costume, a full
count and accepted sheets, so she is at **step 5**:

- her four moves in the game, with and without the LoRA (trained for 250 steps,
  not yet tested), and the kick with a corrected guide;
- a decision about the missing finish of Nail Bomb;
- then the 382 drawings. No more outfits or scenes until she fights.

She is also the test of the shared tools: if they can finish her, they can start
fighter three.

## Sources

boterie's session logs 2026-12-26 #1 to #10, `studio/characters/estela/`, and a
count of the files in `studio/outputs/last-fare/estela-*`.
