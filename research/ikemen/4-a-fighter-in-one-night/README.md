---
title: A fighter in one night
description: Dalva gets all of King's moves, shown moving side by side with the originals, then King and Dalva practise a kata on film. How the drawings and the videos were made, and what went wrong.
published: true
publishedAt: "2026-12-26"
chapter: 4
coverImage: cover.webp
tags: [animation, pulp-fight, image-editing, video]
---

# A fighter in one night

[Chapter 3](../3-from-one-fighter-to-another/README.md) ended with 15 usable
drawings and one move that failed every time. By the next morning Dalva was
in the game with every one of King's moves, and the two of them had a film.

<video src="kata.mp4" autoplay loop muted></video>

*King teaches Dalva a kata: a punch and a kick, then both again, faster.*

It took four sessions on a rented graphics card: about three hours, some 800
pictures, 12 video clips and USD 1.70.

## Four frames at a time

We used to redraw one frame of King at a time. Two changes fixed most of what
had failed:

- **King in Dalva's colours.** A script paints King's waistcoat and trousers
  yellow and blue first, so the model can tell a leg from an arm, and front
  from back.
- **Four frames on one sheet.** The frames before and after show which way the
  body is turning, and Dalva stays the same in all four.

The model draws each sheet four times, and we pick one. These are the pages we
picked from, with the four frames playing in turn.

![King's heavy kick, the recoloured guide and four tries, moving; the fourth is picked](sheet-heavy-kick-1.webp)

The Tornado Kick failed 12 times out of 12 in chapter 3. This time every try
turned the right way:

![King's Tornado Kick, the guide and four tries, moving; the second is picked](sheet-tornado-kick-2.webp)

![King running, the guide and four tries, moving; the second is picked](sheet-run-and-dash-1.webp)

## When all four are wrong

If every try has the same fault, the fault is usually in the guide.

In Silent Flash, King's leg goes over her head. Our script took it for a
sleeve and painted it yellow, so the model drew **an arm, four times**:

![Silent Flash, first round: the raised leg is yellow in the guide, and an arm in all four tries](sheet-silent-flash-2.webp)

With the leg painted blue, all four came out right:

![Silent Flash, second round: the raised leg is blue in the guide, and a leg in all four tries](sheet-silent-flash-again.webp)

The entrance was wrong in another way. King arrives and throws her hat away. A
taxi driver doesn't throw away her cap:

![The entrance, first round: Dalva throws her cap, and in some frames has two](sheet-entrance-2.webp)

So we played King's frames backwards and drew a cap into the guide. Now she
arrives holding it and puts it on:

![The entrance, second round: Dalva holds her cap, then puts it on](sheet-entrance-again.webp)

## The moves

Here is the result, read from the game's own files and playing at the game's
speed. King is on the left. Her timing and hit boxes are unchanged; only the
drawings are new.

### Moving around

| Stance | Walk |
| --- | --- |
| ![King and Dalva in their stance](stance.webp) | ![King and Dalva walking](walk.webp) |

| Run | Jump |
| --- | --- |
| ![King and Dalva running](run.webp) | ![King and Dalva jumping](jump.webp) |

| Roll | Dizzy |
| --- | --- |
| ![King and Dalva rolling over their hands](roll.webp) | ![King and Dalva dizzy](dizzy.webp) |

### Punches and kicks

| Heavy punch | Medium kick |
| --- | --- |
| ![King and Dalva punching](heavy-punch.webp) | ![King and Dalva spinning into a kick](medium-kick.webp) |

| Heavy kick | Close heavy kick |
| --- | --- |
| ![King and Dalva kicking high](heavy-kick.webp) | ![King and Dalva kicking twice](double-kick.webp) |

| Sweep | Jumping kick |
| --- | --- |
| ![King and Dalva sweeping the floor with a leg](sweep.webp) | ![King and Dalva kicking in the air](jumping-kick.webp) |

### Special moves

| Surprise Rose | Trap Shot |
| --- | --- |
| ![King and Dalva somersaulting into a stamp](surprise-rose.webp) | ![King and Dalva kicking very fast](trap-shot.webp) |

| Tornado Kick | Mirage Kick |
| --- | --- |
| ![King and Dalva spinning in the air](tornado-kick.webp) | ![King and Dalva kicking in sequence](mirage-kick.webp) |

| Silent Flash | Illusion Dance |
| --- | --- |
| ![King and Dalva flipping backwards with a kick](silent-flash.webp) | ![King and Dalva in a long chain of kicks](illusion-dance.webp) |

| Phantom Strike | Hook Buster |
| --- | --- |
| ![King and Dalva kicking twice, once in the air](phantom-strike.webp) | ![King and Dalva throwing an opponent from a handstand](hook-buster.webp) |

### Before and after a match

| Win | Lose |
| --- | --- |
| ![King and Dalva after winning](win.webp) | ![King and Dalva after losing](lose.webp) |

![Dalva puts her cap on and takes her stance](entrance.webp)

*The entrance, Dalva's own.*

## Small repairs

**Blank faces.** Under the cap, some drawings had no eyes or no face at all.
Asking the model to finish them gave lipstick and little else. What worked was
pasting in a face from one of the good drawings, then having the model redraw it.

![Two heads before and after: a blank under the cap, then a full face](faces.webp)

**Blur.** King's fastest kicks stretch the leg into a streak. The model either
drew a whole leg or added comic-book speed lines. So we ask for a whole leg and
pinch it in code.

![King's blurred leg, the whole leg the model drew, and the same leg pinched thin in the middle](blur.webp)

**King's ghost.** While playing, we saw King flash up for a moment inside
Dalva's moves. The first list of drawings had missed 235 frames, and later a
few more turned up in a back flip. Now the script that builds the character
stops if it finds King in any of its body frames.

In the end, 459 drawings of Dalva cover 509 of King's frames, in 31 colours.
Each is drawn 3.7 times larger than King's and shown smaller, so she has
King's size.

## From drawings to paintings

The game drawings also became guides for paintings. King is Dalva's *sifu*, her
teacher, so she gets a scene in the intro.

![King blocks Dalva's high kick on a pier at dusk; Dalva stands over a beaten man next to her taxi](paintings.webp)

*Painted, but not in the game yet.*

Describing two people doing the same move never worked: the poses, sizes and
hair all came out different. So we **pasted the game drawings onto an empty
pier** and had the model paint over them.

![Three pictures of the same kick: game drawings on a pier, painted by the model with a pinker sky, and put back on the original pier](kata-guide.webp)

The model repaints the sky every time, which would flicker in a film. The last
step cuts the two fighters out and puts them all on one pier.

## How the video is made

A video model draws all the frames of a short clip together. What you give it
decides how much is left to chance:

| You give | You get |
| --- | --- |
| Text only | Any people, in any place |
| Text and a first picture | Our people, but the move can end anywhere |
| **Text, a first and a last picture** | Our people, and the move ends where we say |

We used the third, with [Wan 2.2](https://github.com/Wan-Video/Wan2.2), an open
model, in its 14-billion-parameter version. The model fills in what happens in between:

![Four frames of a kick: the first and last are our pictures, the two in between are the model's](first-last.webp)

This is also what keeps the two together. King and Dalva hold the same pose in
the first picture and in the last, so they have to move alike. We measured how
much each half of the picture changes from frame to frame: in all six moves,
Dalva is **zero frames behind King**.

The film is made of short pieces that begin and end on the same few pictures,
so they join in any order:

```mermaid
flowchart LR
  G[Guard] -->|bounce| G
  G -->|17 frames| P[Punch]
  P -->|33 frames| G
  G -->|33 frames| K[Knee up]
  K -->|17 frames| H[High kick]
  H -->|33 frames| G
```

- **Speed.** A small add-on, lightx2v, cuts the work to four steps. On an A40, a
  17-frame clip takes 45 seconds at 1280×688 and a 33-frame clip takes 80.
- **Length.** Clips have one frame more than a multiple of four, because the
  model packs time in groups of four.
- **Joins.** Colours drift a little inside each clip. A script matches the sky,
  sea and planks of every frame to one still picture, and the flicker goes.

### Faster is not fewer frames

For the fast version we first asked for the same kick in 9 frames instead of 17.
It came out dark and smeared. Taking every second frame of the good clip was
sharper, and free.

<video src="smeared.mp4" autoplay loop muted></video>

*The same kick, slowed down. Left: made in 9 frames. Right: every second frame of 17.*

### Words that throw punches

Between moves they should only bounce. Our first prompt said "ready to strike",
so they did. The second never mentions fighting:

<video src="bob.mp4" autoplay loop muted></video>

*Left: "ready to strike". Right: "they hold the same guard the whole time".*

### The clips

| Punch | Kick |
| --- | --- |
| <video src="punch.mp4" loop muted></video> | <video src="kick.mp4" loop muted></video> |

| Faster punch | Faster kick |
| --- | --- |
| <video src="punch-fast.mp4" loop muted></video> | <video src="kick-fast.mp4" loop muted></video> |

## What we learned

- **Fix the guide, not the prompt.** The model follows the picture far more than the
  words.
- **If four tries share a fault, stop trying.** A fifth will have it too.
- **Code for what must be exact**, such as colours, blur and backgrounds. The model
  for everything else.
- **Play it.** Every check passed, and King was still in there.

Next, a move that King never had:
[how a special move is made](../5-how-a-special-move-is-made/README.md).

## Credits

King, by Jmorphman, from SNK's character, with sprite rips by aokmaniac13. Drawings
by [Qwen-Image-Edit 2511](https://huggingface.co/Qwen/Qwen-Image-Edit-2511) with
our own LoRA of Dalva; video by Wan 2.2 with
[lightx2v](https://github.com/ModelTC/Wan2.2-Lightning)'s four-step LoRAs. The
figures come from `evening_figures.py` and `moves.py`, in this topic's
[folder](https://github.com/MarcoAAlmeida/jaime/tree/main/research/ikemen).
