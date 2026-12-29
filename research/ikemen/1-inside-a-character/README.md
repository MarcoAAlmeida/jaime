---
title: Inside a fighting game character
description: What a character in IKEMEN GO is made of, from drawings and hit boxes to palettes and code, measured across 250 characters made by fans, and what it takes to add a new one.
published: true
publishedAt: "2026-12-25"
chapter: 1
coverImage: cast.webp
tags: [characters, animation, fighting, ikemen]
---

# Inside a fighting game character

We want to put Dalva, the taxi driver from
[The Last Fare](https://games.jaime.stream/last-fare/), into a fighting game.
Before drawing anything, this note opens up characters other people made, to
see how they work and how much there is to make.

The engine is [IKEMEN GO](https://github.com/ikemen-engine/Ikemen-GO), which
is open source and plays characters made for the older M.U.G.E.N. We measured
the 250 characters in one local collection.

![Six characters standing on the same line at their stored size, from a 76-pixel phone to a 444-pixel Bowser](cast.webp)

*Drawn at the size their files store them.*

They have little in common except the format. Scorpion is made of filmed
actors, King of sprites from arcade games, and the Nokia 3310 of Paint
drawings: its author, Synck, writes that it began out of boredom and took
three and a half months.

## A character is a folder

| File | What it holds |
| --- | --- |
| `.def` | The cover page: name, author, and which files to load |
| `.sff` | Every drawing, each with a number |
| `.air` | The animations: which drawings, for how long, with which hit boxes |
| `.cmd` | The controls: which buttons and directions start which move |
| `.cns`, `.st` | The rules: speed, damage, and what each move does |
| `.act` | Colour palettes |
| `.snd` | Voice and sound effects |

It is all plain text except the drawings, palettes and sounds.

## One kick, frame by frame

This is a medium kick by King, a Muay Thai fighter from SNK's games, in a
version made by Jmorphman.

![Nine frames of King's medium kick, with blue boxes where she can be hit and a red box on the one frame that hits](kick.webp)

**Drawings have two numbers**, a group and an item. The kick is group 240, so
its drawings are `240,0` to `240,6`. It borrows its first and last frames,
`5,1` and `10,0`, from other moves. Reuse like this is everywhere.

**Every drawing has an axis**, the yellow cross: the point that sits at the
character's position on the ground. Drawings are all different sizes, and
the axis is what stops her sliding about as they change.

**Time is counted in ticks**, 60 to a second. The whole kick lasts 28 ticks,
under half a second, and the leg takes only four quick frames to get there.
The frames that matter are held longer than the ones that lead to them.

**Boxes decide what touches what.** The game never looks at the drawing. If a
red box overlaps the opponent's blue box, the kick lands. Only frame 5 has a
red box. Her leg gets a blue box of its own while it is out, so kicking is
also a risk.

In the `.air` file, that frame is six lines:

```ini
Clsn1: 1                            ; one red box
  Clsn1[0] = 17, -90, 63, -62
Clsn2: 2                            ; two blue boxes
  Clsn2[0] = -18, -110, 28, -33
  Clsn2[1] = 28, -94, 64, -62
240,3, 0,0, 4                       ; drawing 240,3 for 4 ticks
```

The code then says what the kick does. Shortened a lot:

```ini
[StateDef 240]
anim = 240              ; play the animation above
ctrl = 0                ; no other move until it ends

[State 240, HitDef]
type = HitDef
trigger1 = AnimElem = 5 ; on the fifth frame
damage = ...
ground.hitTime = ...    ; how long the opponent is stunned
```

## Colours are a separate file

A drawing stores no colours, only numbers from 0 to 255. A palette says which
colour each number is. Change the palette and every drawing changes with it.

![King in six palettes: the same drawing with different suits, gloves and hair](palettes.webp)

*Six of the 12 palettes that come with King, most of them by other fans.*

This is why a fighter can have a dozen outfits for free. It is also a
constraint on the drawings: if hair and trousers share a number, no palette
can ever tell them apart.

## How much there is to draw

| Character | Drawings | Basics | Normal moves | Specials and effects | Lines of code |
| --- | --- | --- | --- | --- | --- |
| Nokia 3310 | 194 | 91 | 23 | 80 | 10,431 |
| Kung Fu Man | 240 | 119 | 60 | 61 | 7,715 |
| King | 794 | 237 | 160 | 397 | 21,487 |
| Akatsuki | 1,133 | 189 | 196 | 748 | 41,478 |
| Scorpion | 3,146 | 266 | 134 | 2,746 | 32,379 |
| Bowser | 3,704 | 1,538 | 825 | 1,341 | 40,475 |
| **Middle of all 250** | **884** | **182** | **138** | **512** | **25,794** |

*Basics are standing, walking, jumping, guarding, being hit and falling.
Normal moves include throws. A drawing counts once, however often it is used.
Each column's middle value is worked out on its own, so that row doesn't add up.*

Two things stand out. **Most drawings go to specials**, which are optional.
And **the basics are nobody's favourite, but everybody needs them**: the
engine expects animations with fixed numbers, such as 0 for standing, 20 for
walking and 5000 onwards for being hit, whoever the character is.

## What a new character takes

1. **Choose a fighter to learn from**: their timing, boxes and code
   already work, and can be kept.
2. **Draw the moves** under the same numbers, with the axis in the same place.
3. **Reduce them to one shared palette**, and pack them into an `.sff`.
4. **Adjust the boxes** to the new body.
5. **Change the moves** that should be hers alone, then sounds and portraits.

Steps 1 and 2 are what makes the numbers matter: keep them, and the
animations and code already know what to do with the new drawings.

## King, for Dalva

Kung Fu Man is the usual starting point and the dullest. King is closer to
Dalva than anyone else we looked at: a grown woman in a tailored suit and
trousers, who stays upright and fights mostly with her feet.

![Twenty-one of King's moves, one frame each: standing, guarding, punches, kicks, a sweep, a slide and her special moves](king-moves.webp)

She has 794 drawings, but Dalva doesn't need them all:

| Step | What it adds | New drawings |
| --- | --- | --- |
| First test | Stand, walk, one heavy kick | 22 |
| Basics | Every way to move, guard, be hit and fall | 112 |
| Normal moves | Nine punches and kicks instead of King's 24 | 54 |
| Character | Two throws, an entrance, a win and a loss | 41 |
| Specials | Venom Strike, Tornado Kick, Trap Shot, Silent Flash | 48 |
| **A whole fighter** | Without the first test, which overlaps the rest | **255** |

The open question is whether AI can redraw a move with a new character and
keep her the same from frame to frame. King's upside-down moves will be the
hardest, since we have no picture of Dalva upside down. That is for another
note.

## Can it run without a window?

Not quite. IKEMEN GO has no headless mode that we could find in its
[documentation](https://github.com/ikemen-engine/Ikemen-GO/wiki/Miscellaneous-info#cmd)
or its command-line help, and it opens a window even for this. But it can play
a match by itself and quit:

```bash
./Ikemen_GO.exe -p1 King '-p1.ai' 8 -p2 kfm '-p2.ai' 8 -s stages/kfm.def \
  -rounds 1 -time 30 -windowed -nosound -speedtest -log match.log
```

The quotes matter in PowerShell, which otherwise splits `-p1.ai` at the dot; the
game then looks for a character called `.ai` and stops with an error.

On our laptop, with version 0.99.0, that took five seconds from start to
finish. The log says who won and how much life each had left. That is enough
to test a new character automatically: does it load, does it finish a match,
and does it win far too often?

On a server with no screen, a virtual display should do the job. We haven't
tried it.

## Credits

King, by Jmorphman, from SNK's character, with sprite rips by aokmaniac13.
Akatsuki and Bowser, by OHMSBY. Nokia 3310, by Synck. Kung Fu Man, by
Elecbyte. Scorpion, from Ultimate Mortal Kombat 3; the file names no author.
The characters belong to their owners, and the images here are only to
explain how they work. The numbers come from `survey.py` and the images from
`figures.py`, in this note's
[topic folder](https://github.com/MarcoAAlmeida/jaime/tree/main/research/ikemen).
