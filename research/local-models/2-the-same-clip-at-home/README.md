---
title: The same clip at home
description: We made one clip of our film again on a laptop with 4 GB of video memory, with the same model and settings as on the rented machine. Can you tell them apart?
published: true
publishedAt: "2026-12-30"
chapter: 2
coverImage: cover.webp
tags: [pulp-fight, video]
---

# The same clip at home

[Chapter 1](../1-four-gigabytes/README.md) drew pictures on a laptop with 4 GB
of video memory. This time we tried film. One of these two clips was made on a
rented machine in about 4 minutes. The other was made on the laptop, and took
2 hours and 45 minutes.

<video src="both.mp4" autoplay loop muted></video>

*Top: the rented machine. Bottom: the laptop. Both are shown smaller than they
were made, without their sound.*

Marco, who directs the film, saw no difference between them.

## First try: a small model

We began with Wan 2.2 5B Turbo, a video model small enough to be comfortable on
the laptop. It made 5 seconds in about two and a half minutes, which is
impressive. We gave it a shot we had already filmed on a rented machine:
Dalva looks at a warehouse gate, and the warm light inside turns blue.

<video src="glow.mp4" autoplay loop muted></video>

*Top: MiniMax H3, rented. Bottom: Wan 2.2 5B Turbo, on the laptop.*

The light never turns blue. In another clip a man lost his moustache and became
somebody else.

It would be easy to conclude that the laptop isn't good enough. But the test
wasn't fair, because almost everything was different:

| | Rented | Laptop, first try |
| --- | --- | --- |
| Model | MiniMax H3, a 21 GB file | Wan 2.2 5B Turbo, 3.6 GB |
| Pictures it was given | the first and the last | only the first |
| Drawing steps | 20 | 4 |
| Size | 1344×768 | 1120×640 |

The last picture matters a lot. In the rented version of this shot, the last
picture already had the blue light in it.

## Second try: change nothing

So we took clip 3 of our film, in which Dalva learns to gather light between
her hands, and kept everything the same: the four model files (54 GB in all),
the words, the first and last picture, the size, the length, the 20 steps and
the seed, which is the number that decides the random noise a clip starts from.

Only two things changed: the computer, and the program. The rented machine used
ComfyUI. The laptop used
[stable-diffusion.cpp](https://github.com/leejet/stable-diffusion.cpp), which
can work through a model that is much bigger than the graphics card.

![Three moments of the clip, twice: Dalva with her hands stretched out, turning, and with a spark between her hands](frames.webp)

*The start, the middle and the end. Left: rented. Right: laptop.*

Dalva's face, her movement, the timing and the hands match. The differences are
small, and mostly in the middle, where the model has to invent: the brick wall
has a slightly different shape, and a lamp appears for a moment.

**The small model and its settings had made the difference, not the laptop.**

## How it fits

The part that draws is a 21 GB file, and the part that reads our words is 27
GB. The laptop has 4 GB of video memory and 32 GB of normal memory. The program
reads one piece from the disk, uses it, drops it and reads the next. Each of
the 20 steps goes through all 50 blocks of the model that way.

| Part of the work | Time |
| --- | --- |
| Reading the words and the two pictures | 45 s |
| Drawing, 20 steps of about 7 min 45 s | 2 h 35 min |
| Turning the result into 124 video frames | 9 min |

The graphics card was busy the whole time. The rest of the laptop hardly
noticed.

**Normal memory was the real danger.** Our first trial stopped itself because
only 0.3 GB was left. Closing the browser gave back about 8 GB, and after that
nothing went wrong.

## What it means for a film

A clip is 5 seconds long. We want scenes of 1 to 2 minutes, so 12 to 24 clips,
and that is with one take of each:

| Scene | On the laptop | On a rented machine |
| --- | --- | --- |
| 1 minute, 12 clips | 33 hours | 50 minutes |
| 2 minutes, 24 clips | 66 hours | 1 h 40 min |

For our last film the rented machine cost USD 2.69 an hour, or about 18 cents a
clip. Setting it up comes on top.

Still pictures are another matter. The laptop drew this one in under 4 minutes,
with Ryo's character sheet as its guide:

![Ryo kneels on the deck of a ship and gives a tin cup of water to a little girl wrapped in a blanket](deck.webp)

*Drawn on the laptop with MiniMax H3 Image, in a compressed version.*

A storyboard is mostly looking and deciding, and on a rented machine we pay
while we think. We also used to draw four versions of every picture at once,
because the meter was running, and they often repeated the same mistake. At
home we can draw one, look at it, change something and draw again.

So this is our plan:

| Work | Where |
| --- | --- |
| Storyboards and still pictures | the laptop |
| Films of 1 to 2 minutes | a rented machine |
| One clip that has to be made again | the laptop, overnight |
| Hundreds of drawings for a fighter, training a LoRA | a rented machine |

## What this doesn't show

- It is one clip. Another might differ more.
- We compared it by eye. We didn't measure how alike the two are.
- The still pictures at home used a compressed model. We haven't yet drawn one
  of the film's stills again with the same files, so the first row of the plan
  still has to be proven.
- The laptop also uses electricity, which we didn't measure.

## Try it

`fetch.sh` downloads the four files, 54 GB, and checks them. `bench_h3video.py`
makes the clip with the words in `prompt.txt`; it expects the program in a
folder called `app` beside it, and the first and last picture in `h3video/in`,
with the words in `h3video`. `film_out.py` turns the result into an mp4. The
times are in `results.jsonl`. `bench_wan.py` and `results-wan.jsonl` belong to
the first try.
