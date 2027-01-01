# Attrition

Building a strategy game with AI, and building AI for a strategy game.
[Attrition](https://games.jaime.stream/attrition/) is a turn-based
artillery game on a desert front, made in a few days with Claude Code. This
page is the plan for the research behind it; the chapters become the
Attrition notes on jaime.stream.

The game's design lives in its concept,
`jaime-games/concepts/attrition/README.md`, and the code in
`jaime-games/games/attrition/`. This research line is about what we learn
while making it: how games solve the problems we run into, what we tried,
and what worked.

## Goal

Understand how AI works by building opponents for a game we know inside
out. That needs a game worth playing first, so the line covers the game
too: how it looks, how its rules decide a match, and how its art is made
with AI.

## Where the game stands

Slices 0 to 4 built it from nothing: a generated desert, a gun with
ballistics and wind, a crew that brackets its shots, a front that fights by
itself, voices and sound, advisors as the interface, an event log of every
match, and two people playing on two phones, through a match room on
Cloudflare. The first match between two people was played on 2026-12-25.

Slices 5 to 7 followed on the same day: drones as the only way to see the
enemy, ranges and movement in real units, the miniature world, and cameras
that follow the battle.

## Roadmap

Four tracks, each opening with a discussion before anything is built. The
order matters: the rules decide how a match is won, so they come before an
AI learns to play.

| Track | Question | Status |
| --- | --- | --- |
| A · Rules that decide the match | Fog of war from scratch, battery range, and battery movement redesigned around range | slice 5 built, to be tuned by play |
| B · AI | Which kinds of opponent are realistic (scripted, search, learning from matches, self-play, language models), and what each teaches | after track A |
| C · The look | Camera, board, terrain and art: how to make the game attractive | decided ([chapter 2](2-miniature-world/README.md)); built as slice 6 |
| D · Strategy | Faction choices at setup, new unit types | after A and B |

### Track A, the rules: slice 5

Decided on 2026-12-25. A round is 3 minutes of game time, and every
quantity is in real units (metres, km/h, minutes), kept on unit cards whose
values are tentative and will be tuned over a few sessions of play. A hex
grid over the whole map, 256 m tiles, records terrain, placement and what
each side has uncovered; ballistics, sensors, speeds and ranges stay in
metres.

- **Fog of war:** only surveillance drones uncover the enemy. A drone flies
  a diamond over an enemy front segment, a lap in about five rounds;
  barracks shoot at drones near them. Ground and buildings once seen stay
  known; the enemy battery leaves a ghost when no drone sees it.
- **Range** comes from the gun's muzzle velocity: about 6 km, so reaching
  the enemy's rear means moving up into ground its drones scan.
- **Movement:** straight to a point at the speed of the ground, no firing
  in a round it moves, and firing only within a depot's reach.
- **Night** is cosmetic only. Agents, radar, attack drones and air defence
  come later.

The full list is in the concept, under "Slice 5, decided".

### Track C, the look

Decided on 2026-12-25, after the first SVG mocks (an angle alone gave no
diorama feel, and 20 hexes across lost the scale):

- **The world is 3D, made in code:** one terraced tile per hex of the
  rules' board (256 m, 40 across the map), with props built from
  simple shapes (rocks, scrub, palms, sandbags, tents, tanks), a sun with
  shadows, ambient occlusion and tilt-shift depth of field. Zoomed out it
  reads as a miniature; zoomed in, tiles and pieces become readable.
- **The pieces are 3D models in the game**, because the shell camera sees
  them from any angle. That makes the **3D model pipeline in boterie the
  main road for the pieces**: low-poly models in the cast's style.
- **Detail follows the zoom:** far out, pieces show as clear markers;
  close in, as full models.
- **Pieces and props are drawn 3 to 4 times true size;** the rules keep
  true distances. The desert stays sparse for now.
- **A day and night cycle**, as a look only.
- 2D painting stays for the portraits, the interface and effects that look
  the same from every side (smoke, fire, flags).

## Chapters

The staff as the interface, a front that fights by itself, and the match room
for two phones have a section each in the introduction, and get a chapter of
their own only if they deserve one.

| # | Chapter | Question | Status |
| --- | --- | --- | --- |
| 0 | [A war game in five days](introduction/README.md) | How was a playable game made in a few days, and what did AI do in it? | published |
| 1 | [How games handle terrain](1-terrain/README.md) | Tiles, hexes or heightmaps; top-down, isometric or free 3D: what do other games do, and why? | published |
| 2 | [A miniature world](2-miniature-world/README.md) | What does Attrition look like as a 3D world of small tiles, props and light, and what did the first flat mocks get wrong? | published |
| 3 | From a picture to a 3D model | Can AI make the game's pieces as low-poly 3D models in the cast's style? | planned |

Later chapters follow the tracks: range and fog of war, then the AI.

## How the chapters are made

Readers are fellow engineers. Every chapter answers one question, cites
sources actually read, shows what we built or tried, and reports what
failed. [The research guide](../README.md) has the rules for folders and
publishing.
