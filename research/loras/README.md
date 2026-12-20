# LoRAs

Teaching an image model to draw jah, this site's mascot, the same way every
time. This page is the plan; the chapters become the LoRA notes on
jaime.stream.

## Goal

A jah LoRA good enough to make the sprites of a platformer: the same lion,
in the same colours, from every angle and in every pose the game needs. A
fighting game may follow and use the same LoRA; the fight poses are in the
dataset already.

The honest question runs through every chapter: does a LoRA beat what we
already have, the image editor given jah's master picture? If it doesn't, the
notes say so.

## Chapters

| # | Chapter | Question | GPU | Status |
| --- | --- | --- | --- | --- |
|  | [What is a LoRA?](introduction/README.md) | How does a small add-on teach a model a character? | done earlier | draft |
| 1 | [Choosing one jah](1-one-jah/README.md) | How did one crop of old art become a consistent character? | done (USD 0.57) | draft |
| 2 | The dataset | What does the LoRA learn from, and how do captions decide what it remembers? | maybe, about USD 0.50 for scenes | planned |
| 3 | Training on a rented GPU | The settings, how long it takes and what it costs | about USD 3–4 | planned |
| 4 | Does it still look like jah? | Is the LoRA better than the plain editor? Same prompts and seeds, with and without it | small | planned |
| 5 | From LoRA to sprites | Can it make a platformer's frames: side view, the same scale, cut out, 128 px? | small | planned |

Chapters 2 and 5 are not yet placeholders on `/notes`: add them to
`app/utils/topics.ts` with the next site change.

## How the chapters are made

The pictures are made in boterie, the art studio, on rented GPUs. Each GPU
session has a log there (`studio/sessions/`) with what ran, what it cost and
what we learned. The notes are written here from those logs, and every number
in them comes from one.

1. The question, and why the game needs the answer
2. How it works, briefly, with sources
3. What we ran: model, settings, time, cost
4. Results: picture grids, side by side, the same seeds
5. What failed

[`figures.py`](figures.py) makes every figure from boterie's files, and the
numbers in `numbers.json`. boterie's raw outputs are not in git, so the
figures can be remade only on a machine that has them; the batch files that
produced the pictures are in boterie's git (`studio/batches/`).

Readers are fellow engineers. [The research guide](../README.md) has the rules
for folders and publishing. Cite only sources actually read. Report failures.
No filler.

## Rights

Every picture here is ours, made with models whose licences allow it:
Qwen-Image-Edit 2511 (Apache-2.0) for the current jah, NoobAI XL for the early
attempts in the introduction. jah is a nod to the Lion of Judah: keep
everything about him respectful.
