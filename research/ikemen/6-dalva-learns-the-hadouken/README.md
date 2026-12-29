---
title: Dalva learns the Hadouken
description: Ryu's fireball in Dalva's game, first with his body and then with hers. Why the hands took three attempts, a second Dalva in four suits, and a kata in an abandoned warehouse.
published: true
publishedAt: "2026-12-26"
chapter: 6
coverImage: cover.webp
tags: [animation, pulp-fight, image-editing, video]
---

# Dalva learns the Hadouken

[Chapter 5](../5-how-a-special-move-is-made/README.md) asked if Dalva could borrow
Ryu's fireball. She can.

<video src="kata.mp4" autoplay loop muted></video>

*Ryu teaches Dalva the Hadouken.*

## Borrow first, draw later

The first version cost nothing. We copied Ryu's ball, sounds and code, and used his
drawings for the throw. So for less than a second Dalva turns into Ryu:

![The game: Ryu stands in for Dalva while throwing a giant ball at Kung Fu Man, and the ball lands](borrowed.webp)

It looks silly, but it lets us play the move before drawing anything. She got
three, each with its own buttons:

- the **Hadouken**, on all three punches
- the **giant ball**, a super move
- a **continuous beam**, also a super

Only then did we count what she really needed: Ryu shows 20 frames in these moves,
and four of them repeat a pose. **16 drawings** cover everything.

## A second Dalva

At a pub, the arcade machine was often a hacked one, with fireballs filling the
screen. **Pub Dalva** is that version: Dalva waits for one ball to land before
throwing the next, and Pub Dalva doesn't. In the same time, Dalva threw 6 and Pub
Dalva 11.

She isn't a second set of drawings. A second small `.def` file in the same folder
points to the same moves with other rules, and other colours:

![Dalva in yellow, and Pub Dalva in oxblood, charcoal, khaki and pink](suits.webp)

Each drawing stores numbers, not colours, and a palette says which colour each number
is. A new suit is a new palette. Two things about IKEMEN GO 0.99 that we
learned by trying:

- With this kind of sprite file, it ignored separate colour files. The palettes had to
  be inside the sprite file.
- The fighter then has to switch to the chosen palette itself, at the start of the
  round.

Seeing her this closely, we noticed a thin white line around her. It was
left from the grey background she was drawn on. A script cleaned it off 509 drawings.

![Dalva's legs with a pale line around them, and without it](outline.webp)

## Her own drawings

As in [chapter 4](../4-a-fighter-in-one-night/README.md), a script paints the
original fighter in Dalva's colours as a guide, and the model redraws it, four frames on
one sheet. The throw and the kneeling worked the first time. The charging pose didn't.

![First guide with arms that can't be made out, and a wrong pose; second guide with outlined arms, and the right pose](charging.webp)

In the first guide her arms are yellow on a yellow jacket, so the model guessed, and put
her hands in front. With both arms drawn on, with outlines, it understood. It even
added a small ball between her hands, which nobody had asked for.

**If you can't read the pose in the guide, the model can't either.**

## The hands

Then came the moment the ball leaves. Ryu's hands have a very specific shape there,
the one everybody knows from the Hadouken. The wrists meet, the palms face the ball, and one hand points up while
the other points down. Dalva was only reaching forward.

![Four pairs of hands: Ryu's, Dalva's before, a failed repair with bare fingers, and after](hands.webp)

It took three attempts:

1. **Rough hands painted on the picture, for the model to finish.** One picture in
   sixteen got the shape. Others had bare fingertips or a white line around her.
2. **That one good pair pasted into every picture, to be painted again.** The shape was better,
   but the bare fingers and white lines came back.
3. **No model.** One sheet had a perfect upper hand. A script cut it out, flipped it to
   make the lower hand, and put the pair on her wrists.

![Two kata pictures before and after: only the hands change](before-after.webp)

The third way changes only her hands and the bit of wall behind them. In the dark rooms
the script also gives the gloves a thin blue edge, as if lit by the ball. Without it,
black gloves disappear.

In the game drawing the model had already given her a second visible arm, so only the hands were
missing:

![The throwing pose in the game drawing, before with one flat hand, after with both hands in the Hadouken shape](game-hands.webp)

And the whole move, at the game's speed:

![Ryu and Dalva throw a Hadouken side by side, frame by frame](side-by-side.webp)

## Back in the game

Her drawings then took the place of Ryu's body, for both Dalvas:

![Dalva fires the beam at Kung Fu Man; Pub Dalva in khaki throws the giant ball](in-game.webp)

One thing was left: the supers were too hard to do. Ryu's need the fireball motion twice
in a row, and the beam also two punches at once. We looked for easier motions
that no other punch of hers used:

| Move | Ryu's way | The easy way |
| --- | --- | --- |
| Hadouken | ↓ ↘ → + punch | the same |
| Giant ball | ↓ ↘ → ↓ ↘ → + punch | → ↓ ↘ + punch |
| Beam | ↓ ↘ → ↓ ↘ → + two punches | ↓ ↓ + punch |

King's code already follows the first new motion. "Down, down" was on its list of motions, but
nobody had written it. The first test ended in a crouching punch, and then we wrote it.

## The kata

King taught Dalva her first kata on a pier. This one takes place in an abandoned
warehouse, in three versions: moonlight, her taxi, and dawn. Each picture is made in
three steps.

![An empty warehouse at dawn; rough figures of Ryu and Dalva pasted in; the finished painting](warehouse.webp)

The film needs three pictures, stance, charge and throw, and the video model makes the movement
between them. So the room has to stay the same in all three. At dawn it didn't:

![The dawn stance with a different floor and sky, and drawn again in the right room](floor.webp)

"The warehouse stays exactly as it is" was not enough. Naming what must stay, the wooden
planks, the orange sky and the two cranes, was.

The taxi version is at the top of this page. Here are the other two:

<video src="moonlight.mp4" loop muted></video>

*Moonlight.*

<video src="dawn.mp4" loop muted></video>

*Dawn.*

## What we learned

- **Play it before you draw it.** Ryu's body was enough to know the move was worth it.
- **Draw the guide for someone who has never seen the move.**
- **Small repairs are better done by hand or by script.** Ask the model to change one hand, and it
  repaints everything.
- **Know what makes the pose famous.** We checked feet, size and lean in every frame, and
  missed the hands.

## Next

Her own voice, since she still shouts like Ryu, and fairer numbers for Pub Dalva.

## Credits

Ryu, by Phantom.of.the.Server, from Capcom's character. King, by Jmorphman, from SNK's
character, with sprite rips by aokmaniac13. Kung Fu Man, by Elecbyte. The characters
belong to their owners, and the images here are only to explain the work. The figures
are made by `throw_figures.py`, in this topic's
[folder](https://github.com/MarcoAAlmeida/jaime/tree/main/research/ikemen).
