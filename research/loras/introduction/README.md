---
title: What is a LoRA?
description: How a small add-on file teaches an image model a new character, and why prompts alone could not draw jah twice the same way.
published: true
publishedAt: "2026-12-20"
chapter: 0
coverImage: lora-v1.webp
tags: [characters, jah, lora]
---

# What is a LoRA?

An image model knows millions of lions and none of them is jah. Ask it for
"a chibi lion with a crimson mane and mint green ears" and you get a lion
with some of those things, different every time. A game can't use that: the
lion in frame 12 must be the lion in frame 11.

A **LoRA** (low-rank adaptation) is a small file that teaches a large model
something new, here one character, without changing the model itself. This
introduction shows what it is, and why we needed one.

## Prompts alone

Our first attempt, on 2026-11-16, was words only. We asked
[NoobAI XL](https://huggingface.co/Laxhar/noobai-XL-1.0), an anime-style
image model, for ten mascot looks, 20 images each.

![Two of the ten looks, 8 of the 20 images each: different lions every time](prompts-alone.webp)

Within one prompt the mane, the colours, the age and the body all change.
Of 400 images we kept none. A second batch, narrowed to one direction, gave
384 images and 3 we liked, and even those disagreed on the mane's style and
colours.

Two common fixes didn't get there either:

- **img2img**, which starts from a picture we liked instead of from noise:
  128 images in four scenes, none kept.
- **IP-Adapter**, which feeds a reference picture into the model alongside
  the words, burnt the images at the usual weight (0.6). At 0.3 it gave clean
  images that kept only part of the design.

## The idea

An image model is, for this purpose, a long chain of large matrices of
numbers, the *weights*, learned once from billions of pictures. Teaching it
a character by retraining all of them would be expensive, and would leave us
with a second multi-gigabyte model per character.

Hu et al. (2021) proposed something smaller for language models. Keep each
pre-trained weight matrix $W_0$ ($d \times k$ numbers) frozen, and learn only a
correction to it, written as the product of two thin matrices:

$$
W = W_0 + BA
$$

$B$ has $d \times r$ numbers and $A$ has $r \times k$, for an $r$ much smaller
than $d$ and $k$.

![The frozen matrix plus the product of two thin trained ones, drawn to scale for d = k = 12 and r = 2](low-rank.webp)

$r$ is the **rank**. $W_0$ has $d \cdot k$ numbers; $B$ and $A$ together have
$r(d + k)$. With $d = k = 3072$ and $r = 16$:

$$
\frac{r(d + k)}{d \cdot k} = \frac{16 \cdot 6144}{3072^2} = \frac{98{,}304}{9{,}437{,}184} \approx 1\%
$$

The paper's own numbers, for
GPT-3 175B: "LoRA can reduce the number of trainable parameters by 10,000
times and the GPU memory requirement by 3 times."

Three details matter in practice:

- **It starts as nothing.** "We use a random Gaussian initialization for A
  and zero for B, so $\Delta W = BA$ is zero at the beginning of training."
  The first step of training draws exactly what the model drew before.
- **It can be turned up and down.** The correction is scaled by a constant,
  $\alpha / r$ in the paper: $W = W_0 + \frac{\alpha}{r} BA$. Image tools expose a
  *strength* on top: 0 is the plain model, 1 is the LoRA as trained.
- **It costs nothing at run time.** "we can explicitly compute and store
  $W = W_0 + BA$ and perform inference as usual": no slower than the model
  alone.

The paper is about language models. Image tools apply the same trick to
image models, and every LoRA in these notes is one.

A LoRA learns from pictures with captions. A made-up word in every caption,
the **trigger**, gives the character a name: write it in a prompt and the
model draws what the pictures had in common.

## Our first LoRA

On 2026-11-17 we trained one, `jah-v1`, on NoobAI with
[kohya-ss sd-scripts](https://github.com/kohya-ss/sd-scripts). The dataset was
two pictures, each cut three ways (full body, upper body, head) and mirrored:
12 images. Rank 16, 720 steps, 28 minutes on a rented A40 GPU, USD 0.56 for
the whole session. The result is a 228 MB file, next to a 6.9 GB model.

![jah-v1, epoch 9, at three strengths, in four scenes: one lion, again and again](lora-v1.webp)

That lion is an old look of jah, since replaced (chapter 1), but the jump is
plain: from the trigger, "lion, chibi" and a scene, the same character, in poses he was
never shown. Two pictures did what 784 prompted images could not.

It also showed the usual failures:

- **The dataset leaks.** Mirrored pairs and crops in the training set
  became extra small lions in some portraits.
- **More isn't better.** Later epochs and full strength made the
  backgrounds samey and let wrong mane colours back in. Epoch 9 at
  strength 0.8–1.0 was the best trade.
- **It can't draw what it never saw.** Asked for his back, it invented a
  ball of coral and mint "sausages". The next version learned from back
  views too.

## LoRAs for an editor

Since then we moved to a different kind of model,
[Qwen-Image-Edit 2511](https://huggingface.co/Qwen/Qwen-Image-Edit-2511): an
image *editor*, which takes a picture and an instruction ("change only his
clothes to…") and returns the edited picture. It is Apache-2.0, and its model
card claims "improved character consistency" over the previous version. The
current jah was made with it (chapter 1).

A LoRA for an editor learns from *pairs*: a control picture going in, the
target coming out, and a caption. We trained two this way for Dalva, the
taxi driver of [The Last Fare](https://jaime.stream/last-fare/), with
[ai-toolkit](https://github.com/ostris/ai-toolkit) (MIT), which lists
Qwen-Image-Edit 2511 among the models it trains. The second, on 29 pairs and
1500 steps, was clearly her in every uniform scene, and taught a lesson for jah: every pair had the
same front-facing face as its control picture, and the LoRA learned to make
her stare at the camera.

The jah LoRA will be an editor LoRA too. The next chapters build it: the
pictures it learns from, the training, the test against the editor alone,
and the sprites.

## Sources

- Edward J. Hu, Yelong Shen, Phillip Wallis, Zeyuan Allen-Zhu, Yuanzhi Li,
  Shean Wang, Lu Wang, Weizhu Chen. *LoRA: Low-Rank Adaptation of Large
  Language Models.* arXiv:2106.09685, 2021.
  [arxiv.org/abs/2106.09685](https://arxiv.org/abs/2106.09685)
- Qwen. *Qwen-Image-Edit-2511* model card.
  [huggingface.co/Qwen/Qwen-Image-Edit-2511](https://huggingface.co/Qwen/Qwen-Image-Edit-2511)
- Ostris. *ai-toolkit.* [github.com/ostris/ai-toolkit](https://github.com/ostris/ai-toolkit)

The figures are made by [`figures.py`](../figures.py). The runs behind them are
boterie's sessions 2026-11-16 #2 and #3, 2026-11-17 #2 and #3, and 2026-12-09 #1.
