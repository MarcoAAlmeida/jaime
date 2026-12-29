---
title: Training on a rented GPU
description: 140 images, 3000 steps, 2.6 hours on a rented A40 and USD 2.56, and what the model drew along the way.
published: true
publishedAt: "2026-12-21"
chapter: 3
coverImage: samples.webp
tags: [characters, jah, lora]
---

# Training on a rented GPU

## The setup

| | |
| --- | --- |
| Base model | [Qwen-Image-2512](https://huggingface.co/Qwen/Qwen-Image-2512), text to image, Apache-2.0 |
| Trainer | [ostris/ai-toolkit](https://github.com/ostris/ai-toolkit), commit 8aec173 |
| LoRA | rank 16, alpha 16 |
| Data | 140 images (70 pictures and their mirrors), 512 and 768 pixel buckets |
| Steps | 3000, batch 1: about 21 passes over each image |
| Optimiser | AdamW 8-bit, learning rate 1e-4 |
| Precision | base model in 8-bit, text encoder in bf16 |
| GPU | one A40 (48 GB), rented at USD 0.59 an hour |

Why a text-to-image model, when chapters 1 and 2 used an image editor? An
editor LoRA learns with a control picture next to every training image. Our
earlier character LoRA, for another character, used the same front-facing
picture as control for every image, and it drew her staring at the camera.
A drawing LoRA sees no control picture, so nothing fixed pulls the gaze.

The settings are the ones that worked for that earlier LoRA. We didn't
search for better ones.

## What it cost

The base model is a 58 GB download. Training ran at about 3 seconds a step:
3000 steps in 2.6 hours. With setup, and 20 idle minutes before the pod's
watchdog stopped it, the pod cost USD 2.56 ([numbers.json](numbers.json)).

## What it drew along the way

Every 1000 steps the trainer drew three test pictures with fixed seeds. The
prompts say nothing about jah's look, only `jahlion` and a scene: standing on
white, riding a bicycle in a park, in a red raincoat with an umbrella in the
rain.

![The same three prompts and seeds at steps 0, 1000, 2000 and 3000](samples.webp)

At step 0 the model doesn't know the word: it draws people. By step 1000
`jahlion` is jah: the mane, the mint ears, the tail tuft, the chibi
proportions and the flat style, in a park and in the rain, neither of which
is in the dataset. Later steps change details, not the character.

The outfit changes from picture to picture when the prompt doesn't name
one. That is what the captions were for: the denim jacket is not part of
`jahlion`.

A checkpoint was saved every 500 steps. Chapter 4 compares them.

## What failed

- **The first run ran out of memory.** ComfyUI, used earlier on the same pod,
  still held 27 GB of the GPU. Stopping it fixed that.
- **The text encoder in 8-bit.** The trainer's newest version could not move
  an 8-bit text encoder onto the GPU ("Couldn't swap QLinear.weight"). The
  same setting had worked for the earlier LoRA. In bf16 it fits on 48 GB.
- **Our own copy script.** It checked whether training still ran with
  `pgrep -f "python run.py"`, sent over ssh. The ssh command contains that
  text, so it always found itself and never noticed training had ended. The
  pod's watchdog stopped the pod anyway; `[p]ython run.py` fixes the check.

The config is boterie's `studio/training/jah-q1.yaml`. The run is boterie's
session 2026-12-21 #1.
