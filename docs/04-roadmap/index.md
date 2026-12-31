# Roadmap

The one roadmap for the jaime universe (`jaime`, `jaime-games`, `boterie` and
`pulp-fight`). It lists what comes next and the decisions that shape it.
Finished work and past plans are not kept here.

## Goal

jaime.stream is a studio that develops a method for telling stories with a
recurring cast, across comics, films, games and sound. The site is for people
interested in the method: what was tried, what worked and what didn't. The
readers are people who build things: fellow engineers, and people in creative
AI. jah, the relaxed lion, is the mascot.

Each story is a production made with that method, and speaks for itself on
its own channel. Pulp Fight is the first one, and making it is how the method
gets built.

## Principles

- **The method leads.** The homepage presents how things are made; it tells
  no story of its own. Productions are the examples. jah is a nod to the Lion of Judah: keep him respectful.
- **The look is jaime's design system**, dark first with light fully
  supported. games.jaime.stream copies it by hand; jaime is the source.
- **The domain is incidental.** Code and copy name the site in one place, so
  a move to another domain is a config change.
- **Research lives in `jaime/research/<topic>/`** and is published as notes.
  **Games live in `jaime-games/games/<id>/`**, one manifest each, and its
  `catalog.json` is the one list of games.
- **Order, not dates.** What is under "Now" is done from the top, and cut
  from the bottom if time runs short.

## Now: describe what we made, and show it well

Nothing new gets built except what presents the work that already exists.

### 1. Attrition, told properly

[Attrition](https://games.jaime.stream/attrition/) went from an empty folder
to two people playing on two phones in a few days, and the site barely says
so: two notes, on terrain and on the look. It gets a full series, its own
place on the homepage, and pictures that show the 3D world.

| Note | What it tells |
| --- | --- |
| Introduction | How the game was made in a few days, slice by slice, and what AI did in it |
| Your staff is the interface | Two invented nations and a cast of advisors in place of dials: portraits, dossiers, and gibberish voices over the radio |
| A front that fights by itself | Rules rewritten six times in play: a crew that aims for you, drones as the only way to see, and why matches needed a stalemate |
| Two phones, one war | The match room on Cloudflare: hidden orders, one clock, pauses, and what happens when someone drops |

They join "How games handle terrain" and "A miniature world", which stay.
The plan is in `research/attrition/README.md`.

### 2. An editorial pass over the rest

- **Pulp Fight and IKEMEN, MIR, jah and the LoRAs, local models:** clear
  titles, summaries that say what question each note answers, good covers,
  and a link to the next note.
- **Choose the highlights** of each line, and take out what doesn't hold up.
- **Marco approves** the choices and the texts.

### 3. The new homepage

- **The method leads**, with highlights from Attrition, MIR and Pulp Fight
  side by side.
- **Play, Watch, Listen, Read**, with the films and demos listed.
- **English and Portuguese** for menus, titles and summaries. The notes
  themselves stay in English.

### 4. A page per tag

Everything about one subject on one page. First to be cut if time runs short.

## Later

Nothing here starts before "Now" is done.

- **Pulp Fight, the next steps:** chapters that open with the fights, story
  progress kept outside IKEMEN, and more games in the same universe.
- **MIR, the next chapters:** a third attempt at the melody, comparing
  separation models, and switching voices.
- **Attrition, the game:** next are its AI and its strategy. It stays
  playable as it is. Concept: `jaime-games/concepts/attrition/README.md`.
- **The site:** search, sharing by QR code, regular editorial rounds, and
  the remaining pages (Pattern Library, account) restyled.
- **Reach:** LinkedIn articles, Telegram, Patreon.
- **Sprite Dojo**, and **jah as an IKEMEN GO fighter** with the rest of his
  sprites.
- **Housekeeping** in the repos.

## Where concepts live

Concepts (games, research lines, features) are drafted as Claude Docs, where
comments and suggestions are easy. Once a concept is settled enough to build
from, its text moves into the repo that will build it, and the repo copy is
the one that counts:

- **Game concepts:** `jaime-games/concepts/<id>/README.md`. Not under
  `games/`, where every folder must be a playable game with a `game.json`.
  When the game starts, its manifest links back to the concept.
- **Research concepts:** the topic's plan, `jaime/research/<topic>/README.md`.
- **Site features:** `jaime/docs/03-knowledge/`.

## Tracking

Work is tracked on the Trello board
[jaime.stream](https://trello.com/b/SaSDl0es/jaimestream) (private), one card
per workstream or task, labelled by repo. GPU sessions are logged in
`boterie/studio/sessions/`. This page stays the source of truth for goals
and decisions.
