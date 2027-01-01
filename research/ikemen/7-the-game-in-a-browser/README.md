---
title: A fighting game in a browser tab
description: How does a desktop game run on a web page? Where its files live, and what made it load and play faster.
published: true
publishedAt: "2026-12-26"
chapter: 6
coverImage: fight.webp
tags: [fighting, pulp-fight, ikemen]
---

# A fighting game in a browser tab

Dalva and King can now fight on a web page:
[Pulp Fight](https://games.jaime.stream/pulp-fight/). It is IKEMEN GO itself,
compiled for the browser, with a trimmed set of files. It plays at about 60
frames per second on a laptop. On a phone it works, but not well, and the first
load took about 30 seconds.

![Dalva and King fighting in the browser at 60 frames per second](fight.webp)

## What it is made of

The engine is written in Go, and Go can compile to **WebAssembly**, a format
browsers run at close to normal speed. The hard part, connecting the engine to a
page's graphics, sound and files, was done by
[fiiight](https://github.com/mathmati/fiiight), an open-source port. We compile
our own copy with a few changes.

```mermaid
flowchart LR
  G[Desktop game] --> P[Pack script]
  F[fiiight source] -->|Go compiler| W[ikemen.wasm.gz, 6 MB]
  P --> C[content.zip, 52 MB]
  W --> R[(R2 bucket)]
  C --> R
  R --> B[Page in the browser]
  J[jaime-games] -->|cover, loading, touch| B
```

The page gives the engine a pretend disk. It first reads only the list of files at
the end of `content.zip`, then fetches each file by asking the server for that
piece of the zip.

## Where the files are

| What | Where |
| --- | --- |
| Desktop game, 14 fighters, 465 MB | `C:\Games\Pulp-Fight`, on Marco's machine |
| Engine source with our changes | A clone of fiiight, branch `pulp-fight`, on Marco's machine |
| Pack and menu scripts | boterie, `studio/scripts/`: `pulp-fight-build.py` (desktop), `pulp-fight-web.py` (browser), `pulp_fight_skin.py` (menus) |
| The page | [jaime-games](https://github.com/MarcoAAlmeida/jaime-games/tree/main/games/pulp-fight), `games/pulp-fight/` |
| Engine and `content.zip`, live | R2 bucket `jaime-games-media`, under `pulp-fight/<version>/` |
| Downloaded files | The player's browser, in Cache Storage |
| Settings and saves | The player's browser, in `localStorage` |

Files in the bucket never change. Every new pack gets a new version number, in
`game.json`. We learned why while testing: when a pack was replaced at the same
address, the browser mixed pieces of the old and new files, and the game didn't
start.

What is inside `content.zip`:

| Folder | Size | When it downloads |
| --- | --- | --- |
| Dalva, with her pub suit | 26.6 MB | In the background |
| Menus, life bars and their sounds | 13.7 MB | Before START |
| King | 6.7 MB | In the background |
| Music, one song | 3.2 MB | In the background |
| Fonts, stages, scripts, video | 1.5 MB | Some before START, the rest in the background |

## What made it faster

Each problem was measured first, and most of the causes were a surprise.

| Problem | Cause | Change | Result |
| --- | --- | --- | --- |
| Slow start | The engine unpacks every menu picture, 86 million pixels, most of them never shown | Unused pictures became a single clear pixel; faster unpacking of 256-colour pictures | START after 7 to 14 s instead of 17 s |
| Big download | Six songs, unused pictures, a 5.6 MB sound bank for MIDI music | One song, no sound bank | 52 MB instead of 78 MB |
| Waiting for everything | All of it is needed sooner or later, but not at once | Only the engine and menus load before START; the rest follows while you play | 20 MB before START |
| 8.7 s freeze after START | The whole song was decoded before playing | Decoded as it plays | No freeze |
| Fights at 25 fps | The graphics chip made the page wait each time a sprite's corners were rewritten, about 80 times a frame | Told the browser that this data changes all the time (`STREAM_DRAW`) | 60 fps |

*Times are from one laptop with the files on the same machine, a few runs each, so
they are rough. On the live site, START took 18 s on a first visit and 8 s on the
second.*

The last row is a single word in the code. The processor was only 22% busy, so
WebAssembly was never the limit.

One more change, waiting for the screen's refresh instead of a timer, made no
difference we could measure. We kept it.

Some waiting can't be removed yet, so the page explains it: a progress bar, a note
on the first visit, and a message while the engine starts.

![The cover with a progress bar and the note "First visit: this takes about 30 seconds. Next time is quicker."](loading.webp)

## What can still be done

None of this has been tried. The easiest are first.

1. **Trim the menu and fight sounds.** `fight.snd` and `system.snd` are 8 of the
   20 MB before START. Unused sounds can go, as the pictures did.
2. **Download the pub suit only when it is chosen.** It is a second full set of
   Dalva's drawings, 11.4 MB.
3. **Remove debug information from the engine**, for a smaller file.
4. **Unpack each menu picture when it is first shown.** The engine unpacks them
   all again on every visit, so this should help second visits too.
5. **Let the browser play the music** instead of decoding it in the engine.
6. **Run the engine in a worker**, a second thread, so the page never looks stuck.
   This is the most work.

Phones could also draw the game at a lower resolution. We don't plan to spend time
on them: a fighting game wants real buttons.

## Not checked yet

- Only Dalva and King are in the browser version. The other 12 fighters of the
  desktop game haven't been tried there, and the port is based on a slightly older
  engine than the desktop game's.
- The menus are placeholders, with reference labels such as "S2 TITLE".

## Credits

[IKEMEN GO](https://github.com/ikemen-engine/Ikemen-GO), by the Ikemen team, and
[fiiight](https://github.com/mathmati/fiiight), its browser port. King, by
Jmorphman, from SNK's character, with sprite rips by aokmaniac13. The music and
Dalva were made with AI in our studio.
