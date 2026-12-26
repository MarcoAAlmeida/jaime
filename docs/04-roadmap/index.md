# Roadmap

The one roadmap for the jaime universe (`jaime`, `jaime-games`, `boterie`).
It lists what comes next and the decisions that shape it. Finished work and
past plans are not kept here.

## Goal

jaime is a personal studio for AI used in creative work: music, images,
voices and games, with jah, the relaxed lion, as mascot. The site shows the
work as it happens, and the research behind it is written up for people who
build things: fellow engineers, and people in creative AI.

## Principles

- **Showcase with a mascot.** The homepage presents the initiatives; it tells
  no story of its own. jah is a nod to the Lion of Judah: keep him respectful.
- **The look is jaime's design system**, dark first with light fully
  supported. games.jaime.stream copies it by hand; jaime is the source.
- **The domain is incidental.** Code and copy name the site in one place, so
  a move to another domain is a config change.
- **Research lives in `jaime/research/<topic>/`** and is published as notes.
  **Games live in `jaime-games/games/<id>/`**, one manifest each, and its
  `catalog.json` is the one list of games.
- **Order, not dates.** Each workstream below says what it waits on, never
  how long it takes.

## Workstreams

### 1. Initiatives and editorial notes

The notes are the heart of the site, so they get edited like a publication,
not dumped from the research folders.

- **One way to describe an initiative.** An initiative is a research line or
  a game: a title, a one-line goal, what it has shown so far, and where it is
  going. The same fields feed a hero card on the homepage and the
  initiative's index page.
- **An index page per initiative** that opens with its goal and why it
  matters, then lists its notes in reading order.
- **An editorial pass over the published notes**: consistent titles,
  descriptions and covers; each note says what question it answers and
  links to the next.
- **Restyle the remaining pages** (Pattern Library, account) in the same pass.

### 2. Research lines

- **MIR: from a recording to a Strudel pattern** (`research/mir/`). Next are
  chapters 8 to 10: comparing separation models, then voices and switching
  voices.
- **jah's identity: a look and a voice.** The jah LoRA (`research/loras/`)
  gives him a consistent look; the voice work in MIR chapters 9 and 10 is
  where his voice comes from. Sprites (chapters 5 to 7, on hold) follow when
  a game needs them.
- **Attrition: a strategy game and its AI** (`research/attrition/`). What
  we learn while making Attrition: how other games solve its problems, what
  we tried, and above all how AI works, learned by building its opponents.
  Its plan carries the game's four tracks (rules, AI, the look, strategy).
  Chapters 1 (terrain) and 2 (a miniature world) are published; chapter 3
  is the 3D model pipeline in boterie for the game's pieces.
- **Side-quest: an IKEMEN GO fighter.** Learn the workflow for adding a
  character to IKEMEN GO (`research/ikemen/`), with Dalva from The Last Fare
  as the first one; jah's sprites stay on hold. The research is published,
  the game is played locally. One side-quest among many, not a goal of its
  own.

### 3. Games

- **Sprite Dojo** (jaime-games). Small sandboxes, like Tia's Atelier, to try
  out characters and level building: a sprite set, a few tiles, one mechanic
  at a time. It replaces the platformer redesign; jah's platformer v0.1 stays
  up as the bad example. Waits on nothing: it starts with the sprites we have
  and takes jah's as they arrive.
- **Attrition** (jaime-games). A turn-based artillery game, becoming a
  game of strategic decisions: you command, your units act. Two invented
  nations on a desert front, advisors as the interface, solo against the AI
  and two people on two phones (slice 4, first played on 2026-12-25).
  Concept and plan: `jaime-games/concepts/attrition/README.md`. Four
  tracks: rules that decide the match (slice 5: surveillance drones as the
  only fog lifter, real range and movement, unit cards in real units), then
  **AI**, the main reason for the game (how AI works, learned by building
  its opponents), the look (decided: a 3D miniature world on the rules' hex
  board, 3D pieces from boterie; built after slice 5), and strategy
  (faction choices, new units). Waits on nothing.

### 4. Reach

- **LinkedIn articles**, one per research line or milestone, with a short
  demo or video each, written from the notes. They wait on the initiative
  pages of workstream 1, which they link to.
- **Later, roles to discuss:** a Telegram bot, a YouTube channel and a
  Patreon page.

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

1. What exactly goes on an initiative's hero card, and how many cards the
   homepage shows.
2. The roles of LinkedIn, Telegram, YouTube and Patreon (to discuss before
   any of them is set up).

## Tracking

Work is tracked on the Trello board
[jaime.stream](https://trello.com/b/SaSDl0es/jaimestream) (private), one card
per workstream or task, labelled by repo. GPU sessions are logged in
`boterie/studio/sessions/`. This page stays the source of truth for goals
and decisions.
