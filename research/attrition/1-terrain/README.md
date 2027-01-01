---
title: How games handle terrain
description: Tiles, hexes or heightmaps, seen from above, at an angle or in free 3D. What Cannon Fodder, Warzone 2100, Beyond All Reason, Battle for Wesnoth, Unity of Command II and a few tactics games chose, and what it means for Attrition.
published: true
publishedAt: "2026-12-24"
chapter: 1
coverImage: wesnoth.webp
tags: [strategy, attrition, 3d]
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

Where a game is open source we read its code; the rest comes from its
developers' posts, its own guides, or reviews. Where we couldn't check
something, the note says so.

## Cannon Fodder (1993): a scrolling tile map

Sensible Software's Amiga game, later ported to PC and consoles, is seen
straight down. The map scrolls tile by tile under a small squad; to keep the
Amiga fast, the coders redrew "only the newly revealed portions of the
terrain", and kept battlefields small, because "huge maps might have sounded
appealing, but they drained performance and often left players trudging
through empty terrain"
([Generation Amiga](https://www.generationamiga.com/2025/08/10/breaking-boundaries-how-cannon-fodder-pushed-the-amigas-limits/)).

Variety came from **tile sets, not geometry**. Amiga Power's review (issue
32, December 1993) counted "five different terrains - Jungle, Desert,
Arctic, Heathland and Underground Base" across 23 missions and 72 maps
([everygamegoing](https://everygamegoing.com/larticle/cannon-fodder-000/45846)).

[Open Fodder](https://github.com/OpenFodder/openfodder), an open-source
engine that plays the original data (GPL 3), shows how a map is stored:

- Tiles are **16×16 pixels** (`TILE_WIDTH_PIXELS` in `Source/Tiles.cpp`).
  The view is 22 tiles by 16 by default; the `--columns` and `--rows`
  options change it.
- A mission is two files. The **`.map`** has a 96-byte header that names its
  two tile banks (for the jungle, `junbase.blk` and `junsub0.blk`) and holds
  the width and height, then one 16-bit word per tile, whose low 9 bits are
  the tile's number (`Source/Map/Original.cpp`, `MapRuntime.cpp`). The
  **`.spt`** lists the sprites: soldiers, buildings and the like, ten bytes
  each, with a position and a type.
- The **rules live with the tile set, not the map.** Each bank comes with a
  `.hit` table that gives every tile a terrain type, or two types split by an
  8×8 mask from a `.bht` file for tiles that are half water, half ground.
  There are 15 types, from ground and rough ground to shallow and deep water,
  "sinking" ground and drops (`Source/Tiles.hpp`).
- Destruction is a **tile swap**: a `.swp` table gives each destructible tile
  its wrecked replacement, and an explosion on that tile writes the new
  number into the map (`MapRuntime.cpp`).

So the map file is nothing but indices; what a tile looks like, whether
you can walk on it and what it turns into when blown up all come from tables
per tile set. A level designer only paints.

**For us:** one tile set per theater (desert, snow, jungle) is exactly the
shape of Attrition's setting, small maps that are full beat big maps that are
empty, and a crater can be a tile swap rather than a change in the ground.

## Warzone 2100 (1999): a heightmap laid over tiles

![A heavily fortified base in Warzone 2100, seen at an angle from the 3D camera over flat desert ground](warzone-2100.webp)

*Warzone 2100. Screenshot by Pumpkin Studios / Eidos Interactive, GNU GPL,
from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Warzone_2100_-_bigbase.jpg).*

Pumpkin Studios' game "was one of the first real-time strategy games to be
in 3D", says its own
[quick start guide](https://github.com/Warzone2100/warzone2100/blob/master/doc/quickstartguide.asciidoc).
Its source was released under the GPL in 2004
([Wikipedia](https://en.wikipedia.org/wiki/Warzone_2100)) and the
[community](https://github.com/Warzone2100/warzone2100) still develops it.
The camera is free: it "can zoom in and out, rotate, and pan" (Wikipedia);
you rotate by holding the right mouse button, and Backspace turns the view
back to north (quick start guide).

The map is a hybrid. The
[old EditWorld guide](https://warzone.atlassian.net/wiki/spaces/EW/pages/7637034/EditWorld+-+Beginners+Guide)
(2012, for an editor since replaced by FlaME) explains the idea: the heights
start as a greyscale image with one pixel per tile, "if your map is going to
be 100 by 100 tiles, the PCX file should be 100 by 100 pixels"; a map uses
one texture set; and "each texture tile is assigned to a particular terrain
type". Painting with a tile set to cliff face makes the ground "impassable to
all but aircraft".

The current format, read in
[wzmaplib](https://github.com/Warzone2100/warzone2100/tree/master/lib/wzmaplib),
keeps that shape:

- `game.map` holds each tile's height and texture; `ttypes.ttp` maps each
  texture to one of twelve terrain types (sand, sandy brush, baked earth,
  green mud, red brush, pink rock, road, water, cliff face, rubble, sheet
  ice, slush), which "affects game simulation behavior" (README).
- Heights run from 0 to 510 (`TILE_MAX_HEIGHT` is 255 × 2 in `map.h`; old
  maps stored a byte). Since version 4.1 the JSON format keeps full
  precision.
- A tile's 16 bits are a texture number (9 bits), a rotation, x and y flips,
  and one bit that says which diagonal splits the tile into two triangles
  (`map.h`).
- There are three texture sets: Arizona, Urban and Rockies
  (`terrain_type.h`).

So the tile grid carries the **rules** (what can pass), and the heights carry
the **look**. The renderer blends ground types by texture splatting, and a
list per tile set marks some tiles as **decals**, drawn on top of the blended
ground; the code calls them "a kind of hack now" (`src/terrain.cpp`,
`src/map.cpp`).

**Sight.** Each tile counts, per player, how many units watch it and how many
sensors cover it (`src/visibility.cpp`). Vision spreads from a unit as a wave
over the terrain heights, so ridges hide what is behind them. On screen,
unexplored ground is black ("These areas are black on the screen", quick
start guide), and ground you have explored but nobody on your side sees now
is drawn at half its light (`maxLevel /= 2` in `src/advvis.cpp`).

**Range.** Warzone also answers a question Attrition is about to face.
"Artillery weapons, by themselves, cannot fire more than their sensor range
(8 tiles without upgrades). However, even the lowly mortar has an 18-tile
weapon range. To use it, players need to use sensors." A sensor tower or tank
spots, and the guns assigned to it fire: "the artillery can be very far away
-- only the sensor turret needs to get within range" (quick start guide).
Range is measured in tiles, and seeing is separate from shooting.

We found no crater or scorch system in Warzone's terrain code, but didn't
look beyond `src/` and the map library.

## Beyond All Reason (today): a deformable heightmap

[Beyond All Reason](https://www.beyondallreason.info/) runs on the
[Recoil](https://github.com/beyond-all-reason/RecoilEngine) engine, "a fork
and continuation" of the Spring RTS engine. It is the closest relative of
what Attrition has now: a continuous heightmap, a 3D camera, and "fully
simulated projectile ballistics, explosion physics and terrain deformation"
([gameplay](https://www.beyondallreason.info/gameplay)).

**How a map is made.** "THERE IS NO INGAME MAP EDITOR FOR BAR", says
[Beherith's mapping guide](https://docs.google.com/document/d/1PL8U2bf-c5HuSVAihdldDTBA5fWKoeHKNb130YDdd-w/edit),
which BAR's
[mapmaking page](https://www.beyondallreason.info/guide/mapmaking-resources)
points to. Terrain is generated in World Machine or World Creator, painted
in Photoshop or GIMP if needed, and compiled with
[PyMapConv](https://github.com/Beherith/springrts_smf_compiler). Maps come
in whole kilometres, "multiples of 1024 elmos", and should not exceed 16K by
16K. The guide adds a metal map (where the resource is), a specular texture
and detail normal textures; Spring "only supports 4 different splat detail
normals".

The compiled format, described in Recoil's `rts/Map/SMF/SMFFormat.h`, is a
heightmap and a tile map at once: a 16-bit heightmap with one value per
corner, type and metal maps at half resolution, and the ground texture cut
into tiles of 32 texels, stored once in a `.smt` file and referenced by
index ("the map is a tilemap").

**Craters in play.** A weapon's `craterAreaOfEffect` sets the "diameter of
terrain deformation"; "about the inner half of this is the hole, and the
outer half is the raised (!) rim" (`rts/Sim/Weapons/WeaponDef.cpp`). After
an explosion the engine rewrites the heights, then updates line of sight and
tells the pathfinder the terrain changed (`RecalcArea` in
`rts/Map/BasicMapDamage.cpp`). So yes: a crater changes who sees what and
where units can drive, and every one costs a line-of-sight and path update.
A map can opt out with `notDeformable`, and a game with `disableMapDamage`
(`rts/Map/MapDamage.cpp`). A 2023 remaster made craters look better, "added
depth, rubble, and scorched ground"
([news](https://beyondallreason.info/news/a-revolution-in-bar-graphics-remastered-textures-effects-and-lighting)).

**Sight.** "Radar gets blocked by mountains" (gameplay page). Areas with no
line of sight and no radar are drawn dark with diagonal lines, and radar
blips "are not accurate, leading to missed targets when your units are
firing at blips into the fog of war"; to maximize accuracy, "it's necessary
to have visual line of sight to your targets"
([radar guide](https://www.beyondallreason.info/guide/radar)).

**Camera.** The engine offers first-person, overhead (`ta`), `spring`,
rotatable overhead, free and overview cameras (`rts/Game/Camera/`). On its
first launch BAR switches to the `spring` camera, and its settings offer
the others (`luaui/Include/options/upkeep.lua` and `rows/control.lua` in the
[game's repo](https://github.com/beyond-all-reason/Beyond-All-Reason)).

**For us:** BAR is a real-time game with thousands of units, where a
continuous, deformable world earns its cost. Attrition is turn-based with a
handful of pieces, where what matters is reading the front at a glance.

## Battle for Wesnoth: a hex map as text

![A Battle for Wesnoth battle: forest, hills, mountains and a road on a hex map, with no grid lines drawn](wesnoth.webp)

*Battle for Wesnoth 1.6. Screenshot by the Battle for Wesnoth development
team, GNU GPL, from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Wesnoth-1.6-5.jpg).*

[Wesnoth](https://github.com/wesnoth/wesnoth) is an open-source (GPL 2), turn-based
war game on hexes, drawn in 2D from straight above. Its maps are
plain text: "a map data file consists of any number of lines, each with the
same number of terrain codes", and since text is square and hexes are not,
"tiles in even-numbered columns are shifted down 1/2 of a tile"
([TerrainCodesWML](https://wiki.wesnoth.org/TerrainCodesWML)). A code can
stack a base and an overlay: "Gs^Fp means Semi-dry Grass(Gs) with a
Forest(Fp) overlay".

Rules hang off the codes, not the map. A terrain can be an alias of others
for movement and defence (`mvt_alias`, `def_alias`), and each unit's movement
type gives its cost and defence per terrain
([TerrainWML](https://wiki.wesnoth.org/TerrainWML)). A terrain can also
change the light on its hex.

The look is drawn by rules too: "a building rule is used to specify images
to place when terrains are in a certain formation", matched against the
neighbouring hexes and rotated to all six directions, with variant images for
the time of day
([TerrainGraphicsWML](https://wiki.wesnoth.org/TerrainGraphicsWML)). That is
why the screenshot shows no hexes: forest, hill and road blend into each
other, with no grid lines drawn.

## Unity of Command II: hexes, a front and fog

Of the war games with a front line, the one whose developers explained their
map is 2x2 Games' Unity of Command II, a turn-based Second World War game on
hexes, in the studio's own 3D engine ("written in python!",
[dev diary 15](https://www.unityofcommand.net/blog/2018/03/15/developer-diary-15-game-on/)).

- **Terrain per hex, placed by hand.** Contours, rivers and cities came from
  GIS data; then "the next step is to fill it up. By hand!", with care to
  "avoid hex-shaped treelines and coastlines"
  ([dev diary 28](https://www.unityofcommand.net/blog/2021/03/04/developer-diary-28/)).
  The editor is freeform, and the hex's type follows what is in it: "if there
  are trees in a hex, it must be a forest"
  ([dev diary 13](https://www.unityofcommand.net/blog/2017/10/19/dev-diary-13-front-lines/)).
- **The front line** "renders in much the same way as the movement
  boundary"; the hard part was the rules, "we did not know where the front
  line was" (dev diary 13).
- **Fog of war** "is an overlay that tints the map in enemy colors", and
  "the player should never be counting hexes to figure this out"
  ([dev diary 14](https://www.unityofcommand.net/blog/2017/12/07/developer-diary-14-fog-of-war/)).
  Some information always shows through the fog, such as enemy supply hubs
  (dev diary 15).

We didn't find what the camera does. We were also asked for an isometric
diorama game with a front line, and found none whose developers explain
their map; Unity of Command II is the nearest.

## The tactics games: small boards

Turn-based games lean the other way: small boards and art made for them.

- **The Battle of Polytopia** (Midjiwan, 2016) "is set in a procedurally
  generated world made of square tiles"
  ([Wikipedia](https://en.wikipedia.org/wiki/The_Battle_of_Polytopia)). We
  found no source we could read for its view or art style.
- **Into the Breach** plays each level "across just five turns on an 8x8
  grid", and its "party trick is that you get to see the moves the Vek will
  make on their turn"
  ([PC Gamer](https://www.pcgamer.com/into-the-breach-review/)). Its maps are
  hand-made: with 8×8 tiles, "it would be much cheaper to hand-design 100
  maps than to design a procedural system" (the writer, Alex Wiltshire,
  summing up the designer Davis), and in Davis's words, "it was important to control the map
  design in a way that it didn't generate maps that aren't fun to play on"
  ([Game Developer](https://www.gamedeveloper.com/design/reimagining-failure-in-strategy-game-design-in-i-into-the-breach-i-)).
- **Bad North** generates "island dioramas from handcrafted tilesets" with
  Wave Function Collapse, the subject of Oskar Stålberg's 2018 talk
  ([80.lv](https://80.lv/articles/using-wave-function-collapse-algorithm-for-dioramas)).
  "There are over 300 tiles in Bad North", made in Maya, and "the edges are
  scanned to establish where other tiles could conceivably connect to them"
  (Tommy Thompson, in
  [Game Developer](https://www.gamedeveloper.com/game-platforms/how-townscaper-works-a-story-four-games-in-the-making)).
  In the same article Stålberg adds that "each tile that's being placed knows
  its navigability", and that Wave Function Collapse "is pretty bad for long,
  thin things". The result looks hand-made: a diorama.
- **Townscaper**, by Stålberg alone, uses an **irregular grid** so the town
  never looks like a grid at all. Boris the Brave rebuilt it from Stålberg's
  posts: fill a hexagon with triangles, merge random pairs, subdivide
  everything into quads, relax the mesh
  ([Sylves tutorial](https://boristhebrave.com/docs/sylves/1/articles/tutorials/townscaper.html)).
  The game is "more sophisticated" than this, the tutorial says.

We could not read Stålberg's talks themselves: the
[Bad North talk](https://www.youtube.com/watch?v=0bcZb-SsnrA) and
[Beyond Townscapers](https://www.youtube.com/watch?v=Uxeo9c-PX-w) came back
without a description or transcript, and the GDC Vault refused us. So this
note has nothing first-hand on how either game's camera works, and the
Townscaper grid is a reconstruction.

## Side by side

| Game | Made of | Seen | Changes in play | Range and sight |
| --- | --- | --- | --- | --- |
| Cannon Fodder | 16 px square tiles, one set per terrain; rules per tile in a table | Straight down, scrolling | Destroyed tiles swap to wrecked tiles | not checked |
| Warzone 2100 | Heights over a tile grid; tile textures carry terrain types | Free 3D | none found | Range in tiles; sensors spot for artillery; vision blocked by heights; explored but unseen ground at half light |
| Beyond All Reason | 16-bit heightmap, texture in 32-texel tiles | 3D, spring camera by default | Craters deform the ground, then sight and paths are recomputed | Line of sight; radar blocked by hills |
| Battle for Wesnoth | Hexes as text codes, base plus overlay | Straight down, 2D, no grid drawn | not checked | not checked |
| Unity of Command II | Hexes, terrain placed by hand | 3D, not checked | not checked | Front line drawn like a boundary; fog tints in enemy colours |
| Polytopia | Square tiles, generated | not checked | not checked | not checked |
| Into the Breach | 8×8 square tiles, hand-made | not checked | not checked | Enemy moves shown in advance |
| Bad North | 300+ handmade tiles, placed by WFC | not checked | not checked | not checked |
| Attrition today | Generated heightmap, hex strip on top | Free 3D | Craters deform the ground | Fog cleared along shell paths |

## What this means for Attrition

Attrition built a Beyond All Reason world (continuous, deformable, free
camera) for a game that plays like the tactics games (turn-based, few
pieces, a front to read). The comparison points to five changes worth
exploring:

1. **A hex board instead of a heightmap.** Hexes are the classic shape for
   war games: six equal neighbours make distance, range and the front easy
   to count. Wesnoth and Unity of Command II show it working, and both avoid
   the look we dislike now: Wesnoth hides the grid and blends neighbouring
   terrains by rule, and Unity of Command II avoids "hex-shaped treelines".
   Shells can still fly in continuous space over the board, as in Warzone,
   where the grid carries the rules and the look sits on top.
2. **Rules per tile type, not per map cell.** Cannon Fodder's `.hit`
   tables, Warzone's `ttypes.ttp` and Wesnoth's terrain codes all do the
   same thing: the map stores only which tile goes where, and a table per
   tile set says what each tile means. Our generator could write such a map,
   and a text format like Wesnoth's is easy to read and to diff.
3. **A fixed view.** One known angle lets the art be drawn for it and keeps
   a phone screen readable. The evidence here is thinner than the first
   draft claimed: Cannon Fodder and Wesnoth are straight down, and we
   couldn't confirm the camera of Polytopia, Into the Breach or Bad North.
   The next chapter has to test the isometric angle rather than assume it.
4. **Tile sets per theater**, made by hand and placed by a generator (Wave
   Function Collapse is one option, weak at "long, thin things" like
   roads, rivers and a front line), so a map looks hand-made and every match
   is different.
5. **Craters as marks, not geometry.** BAR's source shows the price of real
   craters: every one rewrites the heights and recomputes sight and paths.
   Cannon Fodder swaps a tile for its wrecked version, and Warzone draws
   decals over the ground. A crater as a tile state (scorched, cratered) is
   cheaper, and it reads better from a fixed angle.

Range, spotting and fog belong to the rules, track A of the
[plan](../README.md). Warzone's sensors and its half-lit explored ground,
and Unity of Command II's fog tinted in enemy colours, are the models to
start from there; the board's shape has to suit both. The next chapter tries
the diorama: a mood board, then mocks of Attrition's front as a small hex
board, with pieces in the cast's style.
