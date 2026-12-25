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
match, and, under way, two people playing on two phones.

## Roadmap

Four tracks, each opening with a discussion before anything is built. The
order matters: the rules decide how a match is won, so they come before an
AI learns to play.

| Track | Question | Status |
| --- | --- | --- |
| A · Rules that decide the match | Fog of war from scratch, battery range, and battery movement redesigned around range | after slice 4 |
| B · AI | Which kinds of opponent are realistic (scripted, search, learning from matches, self-play, language models), and what each teaches | after track A |
| C · The look | Camera, board, terrain and art: how to make the game attractive | started |
| D · Strategy | Faction choices at setup, new unit types | after A and B |

### Track C, the look

Two roads, explored in this order:

1. **An isometric diorama** (main road). A fixed, angled view of a small
   board built from tiles, probably hexes, with pieces whose art matches the
   cast's portraits. First a mood board and mocks, then a prototype in
   Babylon.js.
2. **A 3D model pipeline in boterie** (second road). Can an AI turn a
   character or building picture into a usable low-poly 3D model? Tried on
   rented GPUs in boterie, and compared with painted 2D sprites.

## Chapters

| # | Chapter | Question | Status |
| --- | --- | --- | --- |
|  | Introduction | How was a playable game made in a few days, and what did AI do in it? | planned |
| 1 | [How games handle terrain](1-terrain/README.md) | Tiles, hexes or heightmaps; top-down, isometric or free 3D: what do other games do, and why? | published |
| 2 | An isometric diorama | What does Attrition look like as a small tiled board seen from a fixed angle? | planned |
| 3 | From a picture to a 3D model | Can AI make the game's pieces in 3D, in the cast's style? | planned |

Later chapters follow the tracks: range and fog of war, then the AI.

## How the chapters are made

Readers are fellow engineers. Every chapter answers one question, cites
sources actually read, shows what we built or tried, and reports what
failed. [The research guide](../README.md) has the rules for folders and
publishing.
