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
- **English and Portuguese.** Titles, summaries and addresses exist per
  language from the catalogue on.
- **Order, not dates.** Each workstream below says what it waits on, never
  how long it takes.

## Workstreams

In order of priority.

### 1. Pulp Fight, the first production

A visual novel whose chapters open as the player wins stages of a fighting
game, made with IKEMEN GO and played at games.jaime.stream. Its films go on
the Pulp Fighter channel on YouTube.

- **Chapters that open with the fights.** Winning a stage releases the next
  part of the story.
- **Story progress lives outside IKEMEN**, so that a later game in the same
  universe can read it and open chapters too.
- **Then a second, small game in the same universe** that reuses the cast's
  sprites or artwork. It is the first test of the method: how much of a
  production carries over to the next.
- **What we learn is written up** in `research/ikemen/` and
  `research/local-models/`, and published as notes.

### 2. The site and its editing

The notes are the heart of the site, so they get edited like a publication,
not dumped from the research folders. In this order:

1. **The homepage mock**, revised: a method story as the lead, highlights
   from MIR, and both languages.
2. **The editorial round:** clear out content, choose what to feature, and
   agree how later rounds run. An assistant proposes; nothing is published
   without Marco's yes.
3. **An editorial pass over the published notes**: consistent titles,
   descriptions and covers; each note says what question it answers and
   links to the next.
4. **The catalogue and a page per tag.** One list of everything public,
   tagged from `shared/tags.ts`. A World tag's page is that initiative's
   page: its goal, what it has shown so far, where it is going, and its notes
   in reading order.
5. **The new homepage**, fed by the catalogue. The remaining pages (Pattern
   Library, account) are restyled along the way.
6. **Search**, including finding something quickly on a phone and sharing it
   as a QR code.

### 3. Research lines

- **MIR: from a recording to a Strudel pattern** (`research/mir/`). Next are
  chapters 8 to 10: comparing separation models, then voices and switching
  voices.
- **Attrition, described in notes** (`research/attrition/`). The game is on
  hold, but it is worth telling on its own: what it is, how its rules and its
  AI work, and what we tried. Chapters 1 (terrain) and 2 (a miniature world)
  are published.

### On hold

- **Attrition, the game** (jaime-games). A turn-based artillery game of
  strategic decisions: two invented nations on a desert front, against the AI
  or a friend. It stays playable as it is. Concept and plan, for when it
  resumes: `jaime-games/concepts/attrition/README.md`.
- **LinkedIn articles**, at least until the editorial round is done.

### Backlog

- **Sprite Dojo** (jaime-games): small sandboxes to try out characters and
  level building, one mechanic at a time.
- **jah as an IKEMEN GO fighter**, and the rest of his sprites (LoRA chapters
  5 to 7).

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

## Open questions

1. What the second game in Pulp Fight's universe is: a puzzle game with the
   artwork, or a platformer with the sprites.
2. Whether the notes themselves are translated, or only menus, titles and
   summaries at first.
3. The roles of Telegram and Patreon (to discuss before either is set up).

## Tracking

Work is tracked on the Trello board
[jaime.stream](https://trello.com/b/SaSDl0es/jaimestream) (private), one card
per workstream or task, labelled by repo. GPU sessions are logged in
`boterie/studio/sessions/`. This page stays the source of truth for goals
and decisions.
