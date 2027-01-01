# LoRAs

Teaching an image model to draw jah, this site's mascot, the same way every
time. This page is the plan; the chapters become the LoRA notes on
jaime.stream.

## Goal

A jah LoRA that draws the same lion, in the same colours, in any pose, any
outfit and any scene. It has three uses, and the chapters test all three:

- **Character sheets**: turnarounds, expressions and poses, in six outfits
  (relaxed jeans, a white karate gi, beachwear, suit, corporate nerd,
  fatigues), all flat colours with a bold outline.
- **Illustrations for this site**: jah at a computer, typing, giving a
  presentation, scratching his head over a report, sunbathing; for the notes
  and for finding your way around the site.
- **Game sprites**: a platformer first, then a fighting game with every move
  an IKEMEN GO fighter needs.

The LoRA comes first; the games wait for it. The honest question still runs
through every chapter: does the LoRA beat what we already have, the image
editor given jah's master picture? Where it doesn't, the notes say so.

Everything to make is listed, with an id each, in boterie's
`studio/characters/jah/animations.md`: the outfits, the sheets, the
illustrations and 118 animations with their key poses.

Chapters 5 to 7 are on hold (2026-12-21): after chapter 4 we stopped
training LoRAs. The LoRA is kept with these notes in case a later use needs it.

## Key poses, then motion

Tia Retrô, the atelier's character, was animated with one video clip per
move, started from her standing sprite. Her turns were one clip from facing
right to facing left, and she spins like a doll hung from a thread. For jah
the LoRA draws the key poses of every move (for a turn: the head leads, a
foot steps out, the arms go out for balance, the body comes round, the feet
close), and the video model only fills in between neighbouring key poses.

## Chapters

| # | Chapter | Question | GPU | Status |
| --- | --- | --- | --- | --- |
|  | [What is a LoRA?](introduction/README.md) | How does a small add-on teach a model a character? | done earlier | published |
| 1 | [Choosing one jah](1-one-jah/README.md) | How did one crop of old art become a consistent character? | done (USD 0.57) | published |
| 2 | [What does the model learn from?](2-dataset/README.md) | What does the LoRA learn from: the missing side and back views, scenes, new outfits? How do captions keep jah apart from his clothes? | USD 0.38 | published |
| 3 | [Training on a rented GPU](3-training/README.md) | The settings, how long it takes and what it costs | USD 2.56 | published |
| 4 | [Does it still look like jah?](4-does-it-hold/README.md) | Sheets, illustrations and key poses, with and without the LoRA, same prompts and seeds | USD 2.13 | published |
| 5 | jah around the site | The character sheets and the illustrations, made with the LoRA | a few dollars | planned |
| 6 | From LoRA to sprites | The platformer's frames: key poses, video in between, cut out, 128 px | about USD 5 | planned |
| 7 | A fighter's moves | Every IKEMEN GO action, in a plain white gi: guards, hits, falls and the two supers (the roar beam, the mane blaze) | to estimate | planned |

## How the chapters are made

The pictures are made in boterie, the art studio, on rented GPUs. Each GPU
session has a log there (`studio/sessions/`) with what ran, what it cost and
what we learned. The notes are written here from those logs, and every number
in them comes from one.

1. The question, and why jah needs the answer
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

## Where the trained LoRAs are kept

Not public. The working copy is on Marco's machine in boterie's gitignored
outputs; a backup is in Cloudflare R2, bucket `boterie-studio` (private, no
public access, location ENAM), in case the local copy is lost.

| LoRA | R2 object | Local file (boterie) | SHA-256 |
| --- | --- | --- | --- |
| jah-q1 step 3000, trigger `jahlion`, base Qwen-Image-2512 (chosen 2026-12-21) | `loras/jah/jah-q1-step3000.safetensors` (295 MB) | `studio/outputs/jah/lora-jah-q1/out/jah-q1.safetensors` | `1047ce76456f3f986d96e82459087e899c2459844e4167aa6c033c353333629d` |

To get it back (from any of the three repos, with wrangler logged in to the
account):

```bash
pnpm exec wrangler r2 object get boterie-studio/loras/jah/jah-q1-step3000.safetensors \
  --file jah-q1.safetensors --remote
sha256sum jah-q1.safetensors   # must match the table
```

Then put it where it is used: `studio/outputs/jah/lora-jah-q1/out/` locally,
or `models/loras/` of ComfyUI on a pod, under the name the batch expects
(`jah-q1.safetensors`). To add one: `wrangler r2 object put
boterie-studio/loras/<character>/<name>.safetensors --file <file> --remote`
(wrangler uploads up to 300 MB in one go), then add a row here.

## Rights

Every picture here is ours, made with models whose licences allow it:
Qwen-Image-Edit 2511 (Apache-2.0) for the current jah, NoobAI XL for the early
attempts in the introduction. jah is a nod to the Lion of Judah: keep
everything about him respectful.
