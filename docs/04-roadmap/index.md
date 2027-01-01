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

### 1. An introduction to Attrition

[Attrition](https://games.jaime.stream/attrition/) has two notes, on terrain
and on the look, and nothing that says what the game is. One short note comes
before them: what Attrition is, how it was made in a few days, slice by
slice, and what AI did in it. The plan is in `research/attrition/README.md`.

### 2. An editorial pass over the rest

- **Pulp Fight and IKEMEN, MIR, jah and the LoRAs, local models:** clear
  titles, summaries that say what question each note answers, good covers,
  and a link to the next note.
- **Choose the highlights** of each line, and take out what doesn't hold up.
- **Marco approves** the choices and the texts.

## Later

Nothing here starts before "Now" is done.

- **Pulp Fight, the next steps:** chapters that open with the fights, story
  progress kept outside IKEMEN, and more games in the same universe.
- **MIR, the next chapters:** a third attempt at the melody, comparing
  separation models, and switching voices.
- **Attrition, more notes**, each only if it deserves one: the staff as the
  interface, a front that fights by itself, and the match room for two phones.
- **Attrition, the game:** next are its AI and its strategy. It stays
  playable as it is. Concept: `jaime-games/concepts/attrition/README.md`.
- **The site:** sharing by QR code, regular editorial rounds, and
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
