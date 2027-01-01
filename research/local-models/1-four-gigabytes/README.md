---
title: Can a small laptop draw?
description: "Two image models on a graphics card with 4 GB of memory: one picture in 54 seconds, or in just over 2 minutes."
published: true
publishedAt: "2026-12-30"
chapter: 1
coverImage: street.webp
tags: [pulp-fight, lora]
---

# Can a small laptop draw?

We draw Pulp Fight's art on rented graphics cards with 24 to 48 GB of memory.
Marco's laptop has 4. Can it draw anything useful?

Yes. **One model drew a full-size picture in about 54 seconds, the other in
about 2 minutes 11.** Both are good enough for trying ideas. Neither drew our
characters correctly from a description.

![A harbour street at night, four times: two by SDXL on top, two by Z-Image Turbo below](street.webp)

*Top: SDXL with Pulp Cover Art. Bottom: Z-Image Turbo. Same words for all four.*

## How a big model fits in a small card

SDXL's file is 6.9 GB, so it can't sit in 4 GB of video memory. The program we
used, [stable-diffusion.cpp](https://github.com/leejet/stable-diffusion.cpp),
does two things:

- **It keeps the model in normal memory** and sends pieces to the graphics
  card when they are needed, like a computer swapping pages. SDXL was drawn
  in 18 pieces.
- **It can use compressed models.** Our copy of Z-Image Turbo stores most of
  its numbers in about 4 bits each. Its file is 3.7 GB.

Neither model used more than 2.9 GB of video memory.

## The test

| | |
| --- | --- |
| Laptop | NVIDIA RTX A1000 with 4 GB, Intel i7-12800H, 32 GB of memory |
| Program | stable-diffusion.cpp, build 1352 (27 December 2026), CUDA version |
| Pictures | three scenes, two tries each, 1216×832 |
| SDXL 1.0 | with the Pulp Cover Art LoRA at 0.8, 30 steps: the recipe behind our characters |
| Z-Image Turbo | 8 steps, no LoRA |

A LoRA is a small add-on that teaches a model a style. Both models got the same
description. SDXL also got a list of things to avoid, which Z-Image Turbo
doesn't use at these settings.

## How long it took

| Model | Average | Fastest | Slowest | Most video memory |
| --- | --- | --- | --- | --- |
| Z-Image Turbo | 54 s | 50 s | 56 s | 2.9 GB |
| SDXL + Pulp Cover Art | 131 s | 121 s | 139 s | 2.9 GB |

Six pictures each. Every time includes starting the program and loading the
model. SDXL is slower mostly because it takes 30 steps instead of 8; a single
step is a little quicker, about 3.5 seconds against 4.5.

SDXL was still downloading while Z-Image Turbo's six were drawn. A seventh,
with nothing else running, took 52 seconds, so the download made little
difference.

## What they are good at

**SDXL with Pulp Cover Art looks more like a real pulp cover.** The brushwork
is loose, the shadows are heavy and the colours are few. It is also careless
with instructions.

**Z-Image Turbo follows the description better.** It drew the ships in the fog,
the neon, the typewriter and the clock. Its pictures are cleaner and glossier,
closer to a modern illustration. Its two tries of a scene also look very alike.

![Dalva and her cab, four times. One of SDXL's is a man](cab.webp)

We asked for Dalva: a woman of 35, in a yellow cap and a yellow uniform, at the
wheel.

- SDXL gave her a dark cap and a dark jacket, then drew a man.
- Z-Image Turbo got the cap, the uniform and the hair right both times. But
  the cab became a convertible, and once she stands beside it.

![Estela at her typewriter, four times](newsroom.webp)

Estela should be 45, in a high-collared petrol-blue dress, with star earrings.

- SDXL found the blue, but drew a low neckline both times and no stars.
- Z-Image Turbo drew the stars and had her typing, but the dress is a brighter
  blue with an ordinary collar.
- Both made her too young. The large models we rent do that too.

Neither can spell. The signs are mostly nonsense.

## What we'll use it for

| On the laptop | On a rented card |
| --- | --- |
| Moods, city views and trying out a scene | Pictures of Dalva, Estela and Ryo that must match |
| Testing a description before paying for a big batch | Hundreds of drawings for a fighter |
| | Training LoRAs, and films |

We have since gone further than this table: [chapter 2](../2-the-same-clip-at-home/README.md)
makes a film clip on the same laptop, and draws Ryo from his character sheet.

## What this doesn't show

- It is twelve pictures on one laptop, judged by eye.
- The description was written for SDXL. Z-Image Turbo might do better with one
  of its own.
- We didn't try any way of keeping a character the same here. Chapter 2 does.

## Try it

`fetch.sh` downloads the program and the models, about 15 GB, and checks every
file. `bench.py` draws the pictures and times them; it expects the program,
unzipped, in a folder called `app` beside it. The times are in `results.jsonl`,
and `figures.py` makes the pictures on this page.
