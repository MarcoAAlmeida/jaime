---
title: A miniature world
description: Two rounds of mocks for Attrition's new look. Flat drawings that lost the scale and never felt like a diorama, then a real 3D scene in Babylon.js with terraced hex tiles, exaggerated pieces, shadows, tilt-shift and a day and night cycle. What each round got wrong, and what was decided.
published: true
publishedAt: "2026-12-25"
chapter: 2
coverImage: 3d-dusk.webp
tags: [strategy, attrition, 3d]
---

# A miniature world

[Chapter 1](../1-terrain/README.md) ended with a direction: a hex board with
the grid hidden, rules per tile type, a fixed view to test rather than
assume, and two ideas for the fog of war. This chapter tests that direction
with mocks, in two rounds. The first round was flat drawings, and it failed
in a useful way. The second was a real 3D scene, made in the same engine as
the game, and it settled how Attrition will look.

The question: **what does Attrition look like as a small world you look down
on, and how do we build it?**

## Round 1: flat drawings

The first mocks were SVG drawings of hex prisms, projected at an angle, in
the game's palette and with its interface on top. Qasr (teal) holds the
left, the Dunes (olive) the right, the front runs down the middle. Four sets
each tested one question.

**The angle.** A low isometric view, 30° from the ground, with the board's
edges showing like a model on a table, against a steep one at 56°.

![Flat mock: a hex board seen at a low 30° angle, its edges visible like a model on a table, with the front down the middle](flat-low.webp)

![Flat mock: the same board from a steeper 56°, showing more of the map](flat-steep.webp)

**The front.** Two irregular trench lines with sandbag parapets, wire in
front of each, a cratered no man's land between, the colour drained out.

![Flat mock: two sandbagged trench lines with craters between, in muted browns](flat-front.webp)

**The pieces.** Painted 2D sprites with bold outlines against faceted
low-poly toys.

![Flat mock: pieces as outlined painted sprites](flat-sprites.webp)

![Flat mock: pieces as faceted low-poly toys](flat-toys.webp)

**The fog of war.** The two models chapter 1 found worth borrowing: Unity of
Command II tints what you cannot see in the enemy's colour, and Warzone 2100
keeps explored ground at half light and unexplored ground black. Both show a
ghost where an enemy barracks was last seen.

![Flat mock: unseen enemy ground tinted olive, with a last-known barracks shown as a ghost](flat-fog-tint.webp)

![Flat mock: explored but unseen ground at half light, unexplored ground black](flat-fog-half.webp)

### What was wrong with them

Marco's verdict was short: the scale was lost, it looked like a chess game,
it did not feel like a diorama, and it was still very 2D. All four points
hold.

- **Scale.** About 20 hexes span a 10 km front, so each is roughly 500 m
  across. That is a board game, not a front. You can count the tiles.
- **No diorama.** The angle alone does nothing. What makes a miniature read
  as one is light and shadow, real height, depth of field, and many small
  things on every tile. A flat drawing has none of them.

He shared two references, with the worry that they would just be copied.
They were not; what was taken from them is a list of ingredients:

1. **Many small tiles**, so the grid stops being the picture and becomes the
   ground (The Battle of Polytopia).
2. **Height**: terraces with cliff sides, not flat tiles with thin edges.
3. **Density**: several small props per tile.
4. **Light**: a sun, soft shadows, dark creases where surfaces meet.
5. **Tilt-shift**: blurred near and far edges, the strongest single cue that
   something is a miniature (an AI-generated diorama image).
6. **Borders drawn on the ground**, not a grid laid over it.

Neither reference image is reproduced here: one is a commercial game's
screenshot, the other someone else's generated picture.

## The camera decides the pieces

Before building anything in 3D, one question had to be settled: today's
camera can pan, zoom, turn and tilt, and Marco wanted to keep zooming into
details. Zooming is harmless to a 2D sprite, but turning and tilting are
not: a gun drawn facing east keeps facing east on screen when the map
turns, and a sprite drawn at 45° looks wrong from straight above.

| | Camera | Pieces | What it costs |
| --- | --- | --- | --- |
| A | Pan and zoom, fixed angle | 2D sprites, one drawing each | Turning and tilting |
| B | Turning in fixed steps | Sprites drawn from 3 or 6 sides | Hard to keep consistent with image models |
| C | Everything as today | 3D models | A 3D model pipeline |
| D | Everything as today | 3D models, 2D only for smoke, fire, flags | The same as C |

A, then B later, would have worked only if the sprites were rendered from 3D
models in the first place. What decided it was the **shell camera**, which
follows a shell from any angle: the pieces have to be real 3D models in the
game. That is option D, and it makes the 3D model pipeline in boterie the
main source of the pieces (chapter 3).

## Round 2: a real 3D scene

The second round is a standalone Babylon.js page: the same engine and the
same version the game uses, so whatever works here can move into the game.
It was rendered in this session's headless browser with software graphics
(SwiftShader), at a phone's landscape size, in 6 to 12 seconds a frame.

What it is made of:

- **About 2,300 hexagonal prisms**, about 150 m across, drawn as thin
  instances of one mesh with a colour per instance. Sand comes in low
  terraces, rock in high cliffs, the dry riverbeds sunk below.
- **Around 48,000 more instances** for everything else: rocks, scrub, palms
  along the riverbeds, flat-roofed houses, tents, oil wells and tanks,
  center-pivot fields, roads, sandbags, wire posts, craters, wrecks.
- **One material** for all of it, flat-shaded, coloured per instance, so
  nothing needs a texture or an art file.
- **Light**: a directional sun with a 4096-pixel shadow map and
  percentage-closer filtering, a hemispheric sky light, screen-space
  ambient occlusion, depth of field for the tilt-shift, a glow layer for
  fire, and colour grading.
- **Placeholder pieces** (a gun, barracks, depots) built from boxes and
  cylinders in faction colours, until boterie makes real ones.

### The first pass was empty

The first renders kept everything at true size, and the board looked bare.
A battery is about 75 m across and a house 20 m, both far smaller than a
150 m tile, so zoomed out you see sand. Polytopia looks full because it
fakes scale: one tile holds a whole forest or town.

A technical lesson from that pass: almost no shadows showed at first. The
shadow bias is a fraction of the light's depth range, and with a range of
260 units a bias of 0.0006 meant 0.16 units, more than the height of a
sandbag. Tightening the range and dropping the bias to 0.00004 brought the
shadows back.

### The second pass

Marco's call: pieces and props need not keep their scale, and the desert
need not be filled up. Pieces became about 3.4 times true size and props 2
to 3 times. The desert stayed sparse, the terraces in the sand got taller,
and the front's edges were frayed with noise so it no longer reads as a grey
road.

![The whole front zoomed out: a hex board of sand terraces and rock cliffs on a table, the front a grey band across it, green irrigation circles and an oil field on Qasr's side](3d-wide.webp)

![One sector at medium zoom: the two trench lines with communication trenches, a Qasr battery in its sandbag ring, barracks behind](3d-mid.webp)

![The trenches close up: sandbagged fire bays casting shadows, wire, craters in no man's land](3d-close.webp)

![From the shell camera: a shell's trail arcing towards a burning enemy depot, rock cliffs and palms beyond](3d-shell.webp)

The trench close-up is the shot that works best: depth, shadow and a lot of
small things read as a miniature. The two sides read differently at a
glance: Qasr's paved roads, oil field and irrigated circles say money, the
Dunes' tracks, scrub and tents say the opposite.

### Day and night

Because the world is lit rather than painted, a day and night cycle is
mostly a change of light: the sun's direction, colour and strength, the
sky's colour, the exposure. At night the fires and muzzle flashes carry the
scene, each with a short-range point light.

![The whole board at dusk: a low orange sun, long shadows, the burning depot glowing](3d-dusk.webp)

![A sector at night: moonlit ground, the front dark, a battery lit by its own muzzle flash](3d-night.webp)

![The shell camera at night: the burning depot lights the ground and its smoke](3d-night-shell.webp)

On a phone, night has to stay a tint, never actually dark. And the second
picture shows a rule in the making: firing at night gives a battery away.

## Decided

On 2026-12-25:

1. **The world is 3D, made in code**: small hex tiles, terraced sand, rock
   cliffs, dry rivers, roads, towns. The generated heightmap goes. The hex
   grid becomes the ground itself, not a drawing over it.
2. **The pieces are 3D models in the game**, from a pipeline in boterie.
   Pieces and props are drawn larger than life; the rules keep true
   distances.
3. **The camera keeps every move it has**, the shell camera included.
4. **The miniature look** comes from sun, shadows, ambient occlusion and
   tilt-shift, with the board standing on a table.
5. **Sunny sectors, a bleak front.** Each side's ground tells who holds it.
6. **The desert stays sparse** for now; how full to make it is a later
   experiment.
7. **A day and night cycle** goes in as a look first. What night changes in
   the rules (shorter sight, flashes seen from afar, a time to move) is
   decided with the fog of war.

Still open: how pieces show when zoomed far out (markers, probably), what
the fog looks like (it follows from the rules), the size of a tile (it
follows from battery range), and the sound design. The test board is 16 by
8.5 km where the game's map is 10 km; the tile size will be set with the
rules.

## Sources

- Chapter 1 of this line, [How games handle terrain](../1-terrain/README.md),
  for Unity of Command II's and Warzone 2100's fog of war.
- The Battle of Polytopia, from a screenshot Marco shared, for small tiles,
  height and props.
- [Babylon.js](https://www.babylonjs.com/) 9: thin instances, the shadow
  generator, the SSAO2 and default rendering pipelines, the glow layer.
- The scene's source is kept with the game's concept, in
  `jaime-games/concepts/attrition/look-test/`.
