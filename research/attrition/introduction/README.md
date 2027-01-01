---
title: A war game in five days
description: What Attrition is, how it went from an empty folder to two people playing on two phones in three days, and what AI did in it and what it didn't.
published: true
publishedAt: "2027-01-01"
chapter: 0
coverImage: cast.webp
tags: [strategy, attrition, two-player]
---

# A war game in five days

[Attrition](https://games.jaime.stream/attrition/) is a strategy game about a war that nobody is winning. Two invented desert nations face each other
across a strip of no man's land, and the front between them fights by itself, for ever. You command one artillery battery behind it, and your battery is
what can tip the balance. It runs in a browser, on a phone or a computer, against the machine or against a friend.

![A match against the computer: the desert as a board of hexagons, the front across the middle, your staff on the left and your drone's camera on the right](match.webp)

The first line of its plan was written on the evening of 21 December 2026. On the evening of the 24th, two people could play each other on two
phones. By the end of the 25th it had drones, a new look and its sixth set of rules. This note says what the game is, how that went so fast, and which
part AI played.

## How a match works

Each side hides a battery, three barracks, three fuel depots and a drone base in its own part of the map. Then both sides play at the same time, in rounds:

1. **Orders.** You have 30 seconds to choose what to shoot, where to send your drone, and whether to move.
2. **Resolve.** Everything happens at once. Shells fly through wind and land on real ground.
3. **Report.** Your staff tell you what you hit, what you lost, and how the front stands.

You don't aim: your crew does, and each shot at the same place lands closer than the last. What you decide is what to look for, and what to destroy
first. Barracks feed the front, so a side that loses one is slowly pushed back. Lose your battery, or the whole front, and you lose the war.

## Built in slices

The plan was cut into slices. Each one ended with something to play on a real phone, and what we felt while playing decided the next one.

| Day | What was added |
| --- | --- |
| 21 Dec | The concept. A desert made by code, to move around in and blow holes in. One gun, with gravity and wind |
| 22 Dec | The battery and its crew, a tutorial, the cast and their dialogue, the front, and a computer opponent |
| 23 Dec | Sound: shells that whistle as they come down, and mumbled voices over a radio |
| 24 Dec | The staff as the interface, a record of everything that happens in a match, and matches between two people |
| 25 Dec | The first match between two people. Drones, real distances, the world as a miniature, and cameras to follow the battle |

Three of those steps changed the game more than the rest.

### Your staff is the interface

The first version had panels full of numbers. They became five officers. Fire control, intelligence, the front, supply and help each have a portrait at
the edge of the screen, and tapping one opens what that officer knows and the decisions that belong to them. When something happens, the right officer
speaks up.

![The staff of both sides. Above, the Emirate of Qasr: rich, polished, short of people. Below, the Republic of the Dunes: poor, loud, proud of its spades](cast.webp)

This also gave the game its humour. Qasr's intelligence officer reads every loss as a line in the accounts: "Direct hit. Enemy emplacement, destroyed.
I've moved it from their column to ours."

### A front that fights by itself

The rules went through six versions in little more than a day, because playing showed what reading them couldn't. At first a shell uncovered the land it
flew over, so you explored by shooting. Now only drones can see. A match could also go on without end, so after 60 rounds it is a stalemate.

Some problems only showed up by counting. The layouts made by the computer could put the barracks far in the rear, and in 16 of 60 layouts
no enemy gun could reach any of the three. Barracks now have to stand closer to the front.

![No man's land at dusk, between the two trench lines](front-dusk.webp)

### Two phones, one war

A match between two people lives in a small server of its own, a Durable Object on Cloudflare. The phones only send orders. The server keeps the clock,
runs the rules, and sends each side only what that side may see, so nobody can find the enemy by looking inside the page. A pause needs both players to
agree, and someone who disconnects has a short time to come back before they lose.

That came quickly because the rules had been kept apart from the drawing from early on. The same code runs in the browser for a match against the
computer, on the server for a match between two people, and in the tests, with nothing on a screen.

## What AI did

| Part | Made with |
| --- | --- |
| Code | Claude Code, which wrote the game's code and its tests |
| Concept and plan | Written down with Claude. What the game should be, and when a slice was good enough, was decided by a person playing it |
| Portraits | Qwen-Image with a comic-book LoRA, then Qwen-Image-Edit for the expressions: 12 characters with 5 faces each, for about USD 2.30 of rented GPU time |
| The world | Code. The desert, trenches, villages and day and night are computed, not painted |
| Voices | Code. Each character mumbles at their own pitch. [Voxscope's Gibberish](/voxscope/gibberish) took the idea further, in 14 languages |
| Shells, explosions and buttons | Recordings by people, with free licences |
| The opponent | Ordinary rules in code, not a trained model. It sees only what a person in its place would see |

The last line may be a surprise: a game made with AI has an opponent that is not AI in that sense. Teaching a machine to play it well is the reason this
research line exists, and it hasn't started.

## What didn't work

- **The first portraits** were too realistic, and some had pencils stuck into their heads. The cartoon look came from a second round of tests, with twelve ready-made styles.
- **An officer who wouldn't stay himself.** Asked only to close his mouth, the model took away the drill instructor's moustache and big nose.
- **The sound of the front.** The endless battle in the background is switched off until the sound is designed again.
- **The first desert.** It was quick to make, and it looked like nothing in particular. The next two notes are about replacing it.

## What made it fast

- **Something to play at the end of every slice.** Many decisions came from a phone in the hand, not from the plan.
- **Writing decisions down.** The concept lives next to the code and changes with it, so every session with Claude Code starts from what was decided, and why.
- **Tests without a screen.** The computer plays whole matches against itself in moments, which finds unfair layouts before a person does.

## Where to go next

- [How games handle terrain](/notes/attrition/1-terrain): what other strategy games do about their maps.
- [A miniature world](/notes/attrition/2-miniature-world): how the desert became a board on a table.
- [Play Attrition](https://games.jaime.stream/attrition/). It has a tutorial, and the code is [on GitHub](https://github.com/MarcoAAlmeida/jaime-games/tree/main/games/attrition).
