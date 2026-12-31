---
title: How a stage works
description: A stage is a few pictures and a page of text. How the layers, the camera and the floor fit together, what can move, and what to draw for a new one, using Estela's roof as the example.
published: false
publishedAt: "2026-12-30"
chapter: 11
coverImage: roof.webp
tags: [fighting, pulp-fight, ikemen]
---

# How a stage works

![Estela stands over Dalva on a newspaper's roof at night, in front of a red neon star, a water tower and the city](roof.webp)

*Estela's stage in the game. The star flickers, the chimneys steam and newspaper pages blow past.*

Every fight in Pulp Fight happens in front of a stage. Can we make our own, and can they
move? Yes to both, and it takes less than a fighter does.

**A stage is a stack of pictures and a page of text. The text says where each picture goes,
how fast it follows the camera, and where the floor is.**

## Two files

| File | What it holds |
| --- | --- |
| `estela-roof.sff` | The pictures, in the same format as a [fighter's sprites](../1-inside-a-character/README.md) |
| `estela-roof.def` | [The text](https://github.com/MarcoAAlmeida/pulp-fight/blob/d0fcfd5d49c7d3f3b9241b4acfa1ffcac243bd6a/game/stages/estela-roof.def): camera, floor, song and layers |

A song is a third file, which stages can share.

## Layers

The engine draws the layers in the order they are written, so the first one is the
furthest away. Estela's roof has nine:

![Four views of the stage: the sky with the tower and the star, the glow and steam on black, the roof alone, and everything together](layers.webp)

This is the roof itself, from the file:

```ini
[BG Roof]
type = normal        ; one still picture
spriteno = 0,1       ; which one
start = -800,468     ; its top left corner: 0 is the middle of the screen, and the top
delta = 1,1          ; how much it follows the camera, across and up
```

The fighters are [drawn between two groups](https://github.com/MarcoAAlmeida/pulp-fight/blob/d0fcfd5d49c7d3f3b9241b4acfa1ffcac243bd6a/src/system.go#L3680-L3782) of layers. A layer is behind them unless it says
`layerno = 1`, which puts it in front. One of the three pages does that, so now and then a
newspaper crosses in front of the fight.

## Depth is one number

When the camera moves, near things should move more than far ones. The engine does it with
[one line](https://github.com/MarcoAAlmeida/pulp-fight/blob/d0fcfd5d49c7d3f3b9241b4acfa1ffcac243bd6a/src/stage.go#L597):

```
position = start - camera × delta
```

- `delta = 1`: moves exactly with the fighters. The floor must be 1, or their feet slide.
- Below 1: further away. The sky and the star use 0.78.
- `delta = 0`: never moves, like the moon.
- Above 1: closer than the fighters.

<video src="camera.mp4" autoplay loop muted></video>

*The camera going from one end of the stage to the other. Watch the star against the
wall: it moves less.*

A special type, `parallax`, stretches one picture so that its near edge moves faster than its far
edge. It suits a floor seen in perspective.

## The camera and the floor

| Setting | Estela's roof | Meaning |
| --- | --- | --- |
| `localcoord` | 1280, 720 | The size of the screen that all the other numbers use |
| `boundleft`, `boundright` | -160, 160 | How far the camera goes to each side |
| `boundhigh` | -84 | How far it goes up, when somebody jumps |
| `zoffset` | 660 | The floor: where the feet are, counted from the top |
| `p1startx`, `p2startx` | -280, 280 | Where the two fighters begin |

These numbers decide how big the pictures must be:

```
width  = 1280 + 2 × 160 × delta
height =  720 + 84 × delta
```

The roof needs 1600 pixels across. The sky needs only 1530, because it moves less.
Smaller than that, and black shows at the edges.

The camera can also zoom out when the fighters move apart (`zoomout`). Ours don't use it.
Zooming out shows more of the stage, so the pictures would have to be larger.

## What can move

| Way | How | On Estela's roof |
| --- | --- | --- |
| A loop of drawings | `type = anim`, with a list of pictures and how long each one stays | Steam, 16 drawings. Pages, 10 each |
| Light | A picture added to what is behind it, stronger or weaker each time | The star's flicker: one picture, 11 steps |
| Drifting | `velocity`, and `tile` to make it come round again | The pages |
| Waving | `sin.x` and `sin.y` | The pages, up and down |
| On a timer | `BGCtrl`: show, hide, move or recolour a layer at a set time | Not used |
| Film | `type = video` | Not used |
| 3D | `model`, a `.glb` file | Not used |

Times are in ticks, 60 a second. This is part of the star's flicker, where the number after
`AS` is the brightness, up to 256:

```ini
[Begin Action 1]
1,0, 0,0, 150, , AS256D256   ; full light for two and a half seconds
1,0, 0,0, 3, , AS60D256      ; nearly out for a twentieth
1,0, 0,0, 4, , AS230D256
1,0, 0,0, 2, , AS40D256
```

**Light is the cheapest effect.** One extra picture makes the whole sign feel alive.

The pictures of Estela's stage, with everything that moves, weigh 3.7 MB. The two 3D stages in the
game, by SuperFromND, use a 12 MB model each.

### Film, with care

The engine can loop a film as a layer. We have only read that code, not tried it on a stage. Two
things to know first: everything in a film is at the same depth, and in the
[browser version](../7-the-game-in-a-browser/README.md) it is
[drawn at its own size](https://github.com/MarcoAAlmeida/pulp-fight/blob/d0fcfd5d49c7d3f3b9241b4acfa1ffcac243bd6a/src/video_js.go#L15-L26), so
it would have to be made at the right one.

## Between rounds

A stage can name [another stage for a later round](https://github.com/MarcoAAlmeida/pulp-fight/blob/d0fcfd5d49c7d3f3b9241b4acfa1ffcac243bd6a/src/stage.go#L1098-L1118), with `round2def` and so on. The same place
could go from night to dawn, or start to rain. We haven't tried this one either.

The song can [change too](https://github.com/MarcoAAlmeida/pulp-fight/blob/d0fcfd5d49c7d3f3b9241b4acfa1ffcac243bd6a/src/music.go#L98-L111): for a
round, for the last round, when a fighter is low on life, and for the victory.

## Drawing a new one

1. **One wide painting**, seen straight on, at eye level. Ours are 1600 pixels across.
2. **An open floor.** The feet are 60 pixels above the bottom edge, and the lower part of the
   picture must be ground for the whole width.
3. **A quiet middle.** The fighters are about 424 pixels tall. Behind them, keep detail and
   contrast low, and stay away from the colours they wear. We darkened Estela's sky so that her blue
   dress stands out.
4. **Nothing important at the top**, where the life bars are.
5. **Cut it where the depth changes.** Everything behind the wall became one layer, and
   the roof another. What a near layer uncovers when the camera moves has to be painted too.
6. **Add what moves last**, on separate pictures with a transparent or black background.

Estela's stage is one painting made with AI. A
[script](https://github.com/MarcoAAlmeida/boterie/blob/main/studio/scripts/estela-screens.py) cut it
in two at the top of the wall, and drew the glow, the steam and the pages.

## What we learned

- **Two depths are enough to feel space.** A single painting cut once already does it.
- **Small movements are better than big ones.** The eye should stay on the fight.
- **The camera's limits come first.** They decide the size of every picture.

Of our four stages, this is the only one that moves. The warehouse, the alley behind the
club and the first newspaper roof are still one picture each.

## Credits

IKEMEN GO is by its [contributors](https://github.com/ikemen-engine/Ikemen-GO), and the stage format comes
from M.U.G.E.N, by Elecbyte. The code quoted is from
[Pulp Fight](https://github.com/MarcoAAlmeida/pulp-fight), as it was on 30 December 2026. Estela moves like Mature, by tJ on a base by
Warusaki3, and Dalva like King, by Jmorphman. The layers and the clip are made by
`stage_figures.py`, in this topic's
[folder](https://github.com/MarcoAAlmeida/jaime/tree/main/research/ikemen), and the first picture is
from the game.
