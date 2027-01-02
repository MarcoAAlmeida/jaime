---
title: From King to Óscar
description: Can we paint every drawing of an old fighter again as someone new, on a laptop? The eight steps that made Ryo and Estela, and a diary of Óscar taking King's place.
published: true
publishedAt: "2027-01-01"
chapter: 9
coverImage: swap.webp
tags: [animation, voices, pulp-fight, ikemen, image-editing, lora]
---

# From King to Óscar

Óscar Shaeen is the next fighter of Pulp Fight, and he takes the place of King.
Everything of King's goes: drawings, sounds, stage and music. Can we do the
drawings at home, on a laptop, and not on a rented graphics card?

**Work in progress, started on 2027-01-01.** Part 1 is the method that made Ryo and
Estela. Part 2 is the diary of Óscar, and it grows as we go.

We don't edit the old sprites. **Every drawing is painted again**, and the old
fighter only gives the pose.

![Nine drawings of the original's kicks, and the same nine as Ryo](swap.webp)

*Left, what the model was shown. Right, what it painted in one go.*

# Part 1: the method

## 1. Count the drawings

A script reads the original fighter's files and lists every drawing of the body
that the game can show. Sparks and fireballs keep the original art. Ryo needed
556 drawings, and Estela 404.

![All 556 drawings of the original fighter on one grey page](count.webp)

*All 556. The count comes first, because our first list, made by hand for Dalva,
[missed 235](../4-a-fighter-in-one-night/README.md).*

## 2. Approve the character

First the face, then the clothes, then one **character sheet**: a large face, and
the whole figure from the front, the side and the back. No pose is drawn before
the sheet is accepted.

![Ryo's sheet: his face, and his figure from three sides](sheet.webp)

*Ryo's fighting sheet. Every drawing of him starts from this picture.*

## 3. Lay out the guides

A script puts the original's drawings on plain grey, usually nine of the same move
in one picture.

- They are enlarged about four times and slightly blurred, so that the model
  doesn't copy the pixels.
- Strong colours that could leak are painted over. The original's red gloves and
  headband became white.
- The script writes down where each drawing is, and where its feet touch the
  ground. Step 6 needs that.

![Nine drawings of kicks, enlarged, in three rows](guide.webp)

*One guide. The red is gone, and so are the hard pixel edges.*

## 4. Swap the fighter

The model is MiniMax H3 Image with
[Character Swap](https://huggingface.co/akatz-ai/MiniMax-H3-Image-Character-Swap-LoRA),
a small add-on (a LoRA) trained to put one person in another's place. It gets two
pictures and some words:

| What it gets | What it takes from it |
| --- | --- |
| Picture 1: the guide | Pose, place and size |
| Picture 2: the character sheet | Who it is |
| The words | What each figure is doing, the clothes and the build |

Ryo's words began like this:

> Replace the man in all nine figures of Picture 1 with the man from the character
> sheet in Picture 2. Keep exactly nine separate figures, in three rows of three,
> each in its own place and at the same size. It is an animation: each figure keeps
> its own exact pose and direction.

Then came one line for each figure, his clothes piece by piece, and one sentence
that mattered a lot: his build is that of the man in Picture 2, not of the fighter
in Picture 1.

### Why nine at once?

Estela's stance was first drawn one picture at a time. Her feet, her skirt and the
light changed a little in each, so she shook. Inside one picture, the model keeps
them the same.

![Estela's stance, drawn one at a time and nine in one picture](nine.webp)

*The same nine drawings, played in a loop. Watch her feet and her hem.*

## 5. Draw several tries

Each guide was drawn three times for Ryo and four times for Estela, on a rented
graphics card. The same words with another starting number (the seed) give another
try.

![The same two kicks in three tries](tries.webp)

*Three tries of the high kick. The pose holds. Small things change, such as the
fist behind his back.*

## 6. Cut them out

A script cuts the nine figures apart, removes the grey, and puts the feet where the
original's were. Without this, the fighter would slide or jump between drawings.

![The original and Ryo, kicking side by side at half speed](kick.webp)

*The original and Ryo, with the game's own timing, at half speed.*

## 7. Look at every drawing

Each move plays beside the original on a private page, and each drawing is accepted
or sent back. 24 of Ryo's 556 were drawn again.

![Three poses: the original, a try we did not use, and the accepted one](faults.webp)

*Three common faults: the old jacket comes back, the pose drifts, and a fist becomes
a pointing finger.*

## 8. Build the fighter

A script joins the accepted drawings with the original's moves, timing and sounds.
It stops if one of the original's body drawings is left.

![Ryo fights Bootleg Dalva in the rain](game.webp)

*Ryo in the game. The uppercut is the original's. The man isn't.*

## Where it is weak

- **Bulk and loose clothes leak.** The model copies the original's big arms and
  flying jacket unless the words forbid it.
- **Hands and feet** go wrong most often.
- **Poses that look alike** need their own words, or all the legs come out the same.
- **Size comes from Picture 1.** When Óscar took King's place on this pier, he came
  out as tall as King. Another pass, without the add-on, made him shorter because
  the words said so.

![King, Óscar at King's size, and Óscar made shorter](size.webp)

*The old picture, the swap, and the correction. Only Óscar was asked to change.*

# Part 2: Óscar takes King's place

## The plan

1. Draw one page of sprites on the laptop, to see if it can do the job.
2. List every picture of King that must be replaced. A first count of his files
   says about 467 drawings of his body, and 149 flames, smears and hats.
3. Draw them all.
4. Build Óscar as a new fighter in Pulp Fight.
5. Replace the sounds, starting with his voice. The stage and the music come last.

## Session 1: one high kick

**The question: can the laptop do step 4?** The page has the seven drawings of one of
King's high kicks, and two of his stance. A whole move can be played beside the
original, and Óscar fights with his feet.

| Setting | Ryo and Estela | Óscar, session 1 |
| --- | --- | --- |
| Model | MiniMax H3 Image | the same |
| Add-on | Character Swap, strength 1.0 | the same |
| Steps | 6 | 6 |
| Drawings in one picture | up to 9 | 9 |
| Picture size | up to 1536 × 1536 | 1536 × 1536 |
| Tries | 3 or 4 | 3 |
| Where | rented A40 | laptop, 4 GB graphics card |

### Results

**Yes, the laptop can do it.** The first page took 4 min 42 s, and the next two
tries under 3 minutes each.

![King's nine drawings, and the same nine as Óscar](king-oscar.webp)

*Left, what the model was shown. Right, the page we accepted: the third try, as it
came out. Nothing was corrected by hand.*

Then we cut the figures out and played them with the game's own timing.

![King and three tries of Óscar, doing the same kick](oscar-plays.webp)

*King, then the three tries, at half speed.*

- **The poses hold**, and he doesn't shake.
- **The clothes are the same** in all 27 figures. No red came through from King.
- **The raised foot changes** from try to try. The first one is closest to King's, but
  the third is the better page, so we kept the third.
- **The face is harder than on his sheet**, and the curved nose is weaker.
- **He is as big as King.** That can be changed for the whole fighter at once.

### What ComfyUI does

[ComfyUI](https://github.com/comfyanonymous/ComfyUI) is the program that runs the model
on the laptop. It doesn't draw by itself: it loads the model, gives it our pictures and
words, and saves what comes out. Each box does one job, and the lines show what goes
from one to the next. All of it together is a **workflow**.

![Our workflow in ComfyUI, with its boxes, the words and the queue of finished pictures](comfyui.webp)

*Our workflow for this page. On the right, the finished pictures and their times.*

| Box | Its job |
| --- | --- |
| Load Diffusion Model | The model that draws, MiniMax H3 Image |
| Character Swap add-on | Teaches it to put one person in another's place |
| Load CLIP | Reads the words and looks at the pictures |
| Load VAE | Turns the model's numbers into a picture, and pictures into numbers |
| Picture 1, Picture 2 | King's page, and Óscar's sheet |
| Words, size and pictures | Puts the instructions and the two pictures together |
| Draws | Paints in six steps. Another seed gives another try |

One page can be started by hand, with the Run button. For many pages, a small script
sends the same workflow to ComfyUI again and again, with other pictures and words. The
rest of the method happens outside ComfyUI: our own scripts lay out the guides, cut the
figures out and play them.

## Session 2: every drawing

King's files have 467 drawings of his body. Two show him in other clothes, so we left
them out. Óscar needs **465**: the seven of this kick, and 458 more on 51 pages.

Each page is drawn once. Every drawing is then accepted or rejected beside King's, and
only the rejected ones are drawn again.

### Results

The pages are being drawn.

## Session 3: a voice

**The question: can the laptop also give Óscar a voice, and can that voice shout?**

King's code plays 67 sounds of his own. We listened to all of them and chose **17 to
replace**: 6 spoken lines, 7 names of moves and 4 shouts. His blows, steps and cries
of pain stay for now.

Nobody records this voice. Óscar speaks mostly French and Arabic, with some
Portuguese. His voice is low, a little husky, calm and dry.

### How it should work

[VoxCPM2](https://github.com/OpenBMB/VoxCPM) is a free model that turns text into
speech in 30 languages. It can also invent a voice from a description. Its makers ask
for about 8 GB of graphics memory, and the laptop has 4, so we use a
[smaller version made for 4 GB cards](https://github.com/alexturkey/voxcpm2-turkce-ses-tasarimi).

1. **Describe** the voice in words. The model answers with a short recording.
2. **Choose** one recording. It is now the **voice sample**, and it never changes. It
   does for his voice what the character sheet does for his drawings.
3. **Say every line** from that sample, so that it is always the same person.

### The test

Three candidate voices came from the same description, with three different seeds. Each
one made two samples, one calm and one shouting. We listened to those six, kept two
voices, and gave both of them the real lines: 19, in French, Arabic and Portuguese.

We chose by ear. A speech recogniser also wrote down what it heard, which finds wrong or
extra words but says nothing about the acting.

### Results

**Yes. One voice was chosen, and it has an accepted recording for all 17 sounds**, plus
one extra entrance. Everything was made on the laptop, with under 3 GB of graphics memory.

| What happened | What we do now |
| --- | --- |
| The calm samples went on talking after their text, with words nobody wrote | Cut the sample where its text ends, before using it |
| Shouted single words often did not stop: some ran for 25 seconds | Set a time limit, and give the model the exact words of the sample |
| With an acting direction, a recording took about 16 seconds to make | With the sample's words instead, about 4 |
| Shouts made from the shouting sample were accepted as the same person | Keep two samples: calm for lines, shouting for shouts |
| Portuguese came out without an accent | Use the French sample with its exact words: the accent comes with it |
| "Habibti" in Latin letters was mispronounced | Write Arabic words in Arabic script, even inside a French line |

Giving the sample's words means giving up the acting direction. It suits shouts, where
the sample already has the energy. Most of the accepted calm lines used a direction.

We did not test shouting from the calm sample.

### The final choices

| When | Óscar says | In English | Seconds |
| --- | --- | --- | --- |
| Win 1 | « Le bar est fermé. Toi aussi. » | The bar's closed. So are you. | 2.2 |
| Win 2 | «يا حرام...» (*Ya haram*) | Poor thing... | 2.1 |
| Before fighting Dalva | « Habibti... encore ce taxi ? » | Darling... still that taxi? | 2.3 |
| Before fighting Bootleg Dalva | "Gostei da roupa, habibti. Mas esse chute é meu." | Love the outfit, darling. But that kick is mine. | 3.3 |
| Before fighting anyone else | « Ahla w sahla... maintenant, dégage. » | Welcome... now, get lost. | 3.2 |
| Taunt | « Tu me fatigues... sérieusement. » | You're tiring me out... seriously. | 2.4 |
| Full power | «خلص!» (*Khalas*) | Enough! | 1.8 |
| Venom Strike | « Cul sec ! » | Down in one! | 0.7 |
| Double Strike | « Un double ! » | Make it a double! | 0.8 |
| Surprise Rose | «شاهين!» (*Shahin*) | Falcon! | 0.9 |
| Trap Shot | « L'addition ! » | The bill! | 0.9 |
| Tornado Kick | « Tourbillon ! » | Whirlwind! | 1.0 |
| Silent Flash | «برق!» (*Barq*) | Lightning! | 0.8 |
| Phantom Strike | « Dernière tournée ! » | Last round! | 1.0 |
| Lighter attacks | « Tiens ! » | Take this! | 0.5 |
| Heavier attacks | « Dégage ! » | Get lost! | 0.7 |
| Power charge | « Allez ! » | Come on! | 0.5 |
| Illusion Dance | «يلا!» (*Yalla*) | Let's go! | 0.6 |

The times are after cutting the silence around each voice. He runs a bar, so several of
his moves are named after one. His surname, Shaeen, means "falcon".

**Still open:** whether the Arabic sounds Lebanese to a Lebanese speaker, and whether the
longer lines fit the fight. The two win lines and the taunt last about 2 seconds, and
King's last 1.2 to 1.6.

## Sources

The figures come from our own runs, those of Part 1 drawn by
[`swap_figures.py`](../swap_figures.py). Session logs 2026-12-27 #5 to #7,
2026-12-28 #5 and 2026-12-29 #1 in boterie have the details.
