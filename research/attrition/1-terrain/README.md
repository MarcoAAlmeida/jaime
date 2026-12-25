---
title: How games handle terrain
description: Tiles, hexes or heightmaps, seen from above, at an angle or in free 3D. What Cannon Fodder, Warzone 2100, Beyond All Reason and a few modern tactics games chose, and what it means for Attrition.
published: false
chapter: 1
---

# How games handle terrain

Attrition's map today is a generated heightmap: 10 by 10 km of dunes, ridges
and a dry riverbed, drawn as flat-shaded triangles that a free camera can
turn and tilt over. It was the quickest way to get a world out of nothing,
and it looks like a desert. But it adds little to how a match is played, and
the front drawn over it as a strip of coloured hexes is, frankly, ugly.

Before choosing what replaces it, this note looks at how other games built
their ground. Four questions separate them:

1. **What is the map made of?** A grid of tiles (square, hexagonal, or
   irregular) or a continuous heightmap.
2. **How is it seen?** Straight down, from a fixed angle (isometric), or
   with a free 3D camera.
3. **Does it change during play?** Craters, scorch, destroyed buildings.
4. **What can each side see?** Fog of war and line of sight.

## Cannon Fodder (1993): a scrolling tile map

Sensible Software's Amiga game, later ported to PC and consoles, is seen
straight down. The map is made of tiles that scroll under a small squad; to
keep the Amiga fast, the coders redrew only the tiles newly revealed at the
edge of the screen, and kept maps small, because huge maps "drained
performance and often left players trudging through empty terrain"
([Generation Amiga](https://www.generationamiga.com/2025/08/10/breaking-boundaries-how-cannon-fodder-pushed-the-amigas-limits/)).
The open-source port, [Open Fodder](https://github.com/segrax/openfodder),
measures its view in tiles too: 22 columns by 16 rows by default.

Variety came from **tile sets, not geometry**. Amiga Power counted five
terrains: jungle, desert, arctic, heathland and an underground base
([review](https://everygamegoing.com/larticle/cannon-fodder-000/45846)).
Each mission is drawn from one set; a different set is a different world.

**For us:** one tile set per theater (desert, snow, jungle) is exactly the
shape of Attrition's setting. And small maps that are full beat big maps
that are empty.

## Warzone 2100 (1999): a heightmap laid over tiles

Pumpkin Studios' game was one of the first real-time strategy games in 3D
([Wikipedia](https://en.wikipedia.org/wiki/Warzone_2100)), with a camera you
can pan, zoom and rotate (hold the right mouse button; Backspace turns it
back to north, per the
[quick start guide](https://github.com/Warzone2100/warzone2100/blob/master/doc/quickstartguide.asciidoc)).

Its map is a hybrid. A Warzone map holds "a height map, a tile map, gateway
information, some structures and some optional features", and the height
map is a greyscale image with **one pixel per tile**: a 100×100-tile map
needs a 100×100-pixel image, up to 250×250 tiles in the old editor
([EditWorld guide](https://warzone.atlassian.net/wiki/spaces/EW/pages/7637034/EditWorld+-+Beginners+Guide)).
A map picks one texture set, and each texture tile has a terrain type:
painting with a "cliff face" tile makes the ground impassable to everything
but aircraft. So the tile grid carries the **rules** (what can pass), and
the heights carry the **look** (hills that vehicles tilt over, ridges that
block shots).

Warzone also answers a question Attrition is about to face: **artillery
range**. Its quick start guide says artillery "cannot fire more than their
sensor range (8 tiles without upgrades). However, even the lowly mortar has
an 18-tile weapon range. To use it, players need to use sensors"; a sensor
tower or a sensor tank spots, and the guns assigned to it fire, "very far
away — only the sensor turret needs to get within range"
([quick start guide](https://github.com/Warzone2100/warzone2100/blob/master/doc/quickstartguide.asciidoc)).
Range is measured in tiles, and seeing is separate from shooting.

## Beyond All Reason (today): a deformable heightmap

[Beyond All Reason](https://www.beyondallreason.info/) runs on the Recoil
engine, "a fork and continuation" of the Spring RTS engine
([Recoil](https://github.com/beyond-all-reason/RecoilEngine)). It is the
closest relative of what Attrition has now: a continuous heightmap, a free
3D camera, and, in its own words, "fully simulated projectile ballistics,
explosion physics and terrain deformation"
([gameplay](https://www.beyondallreason.info/gameplay)). A graphics
remaster gave its craters "added depth, rubble, and scorched ground"
([news](https://beyondallreason.info/news/a-revolution-in-bar-graphics-remastered-textures-effects-and-lighting)).

Terrain matters for sight there: radar "gets blocked by mountains", areas
with no line of sight and no radar are drawn dark with diagonal lines, and
radar blips are inaccurate, so shots fired at blips in the fog miss; "to
maximize your accuracy, it's necessary to have visual line of sight"
([radar guide](https://www.beyondallreason.info/guide/radar)).

The cost of a deformable world shows up in the engine's history: a Spring
developer noted that most games built on it avoided weapons that deform the
ground "due to the high lag that it causes (via pathfinding)"
([forum](https://springrts.com/phpbb/viewtopic.php?p=298471)). Every crater
changes the paths units can take.

**For us:** BAR is a real-time game with thousands of units, where a
continuous world earns its cost. Attrition is turn-based with a handful of
pieces, where what matters is reading the front at a glance.

## The tactics games: small boards, one angle

Turn-based games lean the other way: small boards, a fixed view, and art
made for that view.

- **The Battle of Polytopia** plays on a procedurally generated **square
  grid** seen from an isometric angle, in a colourful low-poly style
  ([Wikipedia](https://en.wikipedia.org/wiki/The_Battle_of_Polytopia)).
- **Into the Breach** fits a whole battle on an **8×8** board where "every
  monster, mech and mountain take up one space"
  ([Kotaku](https://kotaku.com/into-the-breach-the-kotaku-review-1823365331)).
  Its designers hand-made the maps, because with so few tiles that was
  cheaper than a generator that might make unfun ones
  ([Game Developer](https://www.gamedeveloper.com/design/reimagining-failure-in-strategy-game-design-in-i-into-the-breach-i-)).
  Reviewers single out how readable it is: enemy attacks on cardinal
  directions on a regular grid let you see every threat
  ([notes](https://gist.github.com/ssteinbach/8780b0112a58a19f8154ae2061bb33fc)).
- **Bad North** builds tiny islands, procedurally, from **handcrafted tile
  sets**, with an algorithm called Wave Function Collapse that only places
  tiles whose edges fit their neighbours
  ([80.lv](https://80.lv/articles/using-wave-function-collapse-algorithm-for-dioramas)).
  The result looks hand-made: a diorama.
- **Townscaper**, by the same developer, goes further and uses an
  **irregular grid** of quads, made by merging and relaxing triangles, so
  the town never looks like a grid at all
  ([Boris the Brave](https://boristhebrave.com/docs/sylves/1/articles/tutorials/townscaper.html)).

## Side by side

| Game | Made of | Seen | Changes in play | Range and sight |
| --- | --- | --- | --- | --- |
| Cannon Fodder | Square tiles, one set per terrain | Straight down, scrolling | | |
| Warzone 2100 | Heightmap over a tile grid; tile types carry rules | Free 3D | | Range in tiles; sensors spot for artillery |
| Beyond All Reason | Continuous heightmap | Free 3D | Craters deform the ground | Line of sight; radar blocked by hills |
| Polytopia | Square tiles, generated | Isometric | | |
| Into the Breach | 8×8 square tiles, hand-made | Isometric | | Everything visible |
| Bad North | Handcrafted tiles, generated by WFC | Fixed angle, diorama | | |
| Attrition today | Generated heightmap, hex strip on top | Free 3D | Craters deform the ground | Fog cleared along shell paths |

## What this means for Attrition

Attrition built a Beyond All Reason world (continuous, deformable, free
camera) for a game that plays like the tactics games (turn-based, few
pieces, a front to read). The comparison points to four changes worth
exploring:

1. **A tile board instead of a heightmap.** Hexes are the classic shape for
   war games: six equal neighbours make distance, range and the front easy
   to count. Shells can still fly in continuous space over it, as in
   Warzone, where the grid carries the rules and the look sits on top.
2. **A fixed isometric view.** One known angle lets the art be drawn for
   that angle, as Polytopia and Into the Breach do, and keeps a phone
   screen readable.
3. **Tile sets per theater**, made by hand and placed by a generator (Wave
   Function Collapse is one option), so a map looks hand-made and every
   match is different. The generator we have can decide which tile goes
   where.
4. **Craters as marks, not geometry.** A crater can be a decal or a tile
   state (scorched, cratered) instead of a change in heights. Cheaper, and
   it reads better from a fixed angle.

Range and spotting (Warzone's sensors) belong to the rules, track A of the
[plan](../README.md), and the board's shape has to suit both. The next
chapter tries the diorama: a mood board, then mocks of Attrition's front as
a small isometric hex board, with pieces in the cast's style.
