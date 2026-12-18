# Roadmap: jaime.stream as a creative AI showcase

The one roadmap for the jaime universe (`jaime`, `jaime-games`, `boterie`).
Set 2026-12-18. Every earlier roadmap and plan is archived and no longer
applies (`docs/99-archive/` in each repo).

## Goal

Use two weeks of PTO to turn jaime.stream into a showcase of AI used for
creative work, using what the experiments so far taught us, then build
more games on top of it. Two parts:

1. **Rebranding** (about 2 days): the new look and the showcase home page.
2. **Games** (the remaining days): more mini-games, or an overarching game
   that lets visitors play some of the mini-games as part of one
   storyline. Not decided yet.

- jaime is a personal studio for exploring AI outside corporate work
  (document extraction, payroll). It is not a product and not a career
  move; branding gets no more investment than it needs.
- The site works as a portfolio of experiments: Strudel music and live
  coding, the `@jah` chat, generative art (LoRAs, images, video, audio)
  and games.
- Presentable enough to share with fellow engineers; open to friends and
  people in creative AI too.
- Visitors playing the games, hearing patterns and joining the chat is
  welcome where it already works. No plans at a larger scale: it is not a
  high-visibility project.

## Direction (decided)

- **Showcase with a mascot.** The home page presents the experiments.
  jah, the relaxed lion, is the mascot. The site itself tells no story,
  has no band of characters, and its home page is not a game. (A story
  may live inside a game in part 2; that is the game's business, not the
  site's.)
- **Complete visual overhaul**, with a new palette (not today's pine
  green).
- **Dark mode first, light mode fully supported.**
- jah's canon character sheet is picked from the attempts in boterie, as a
  task of its own. jah is a nod to the Lion of Judah: keep everything
  about him respectful.

## Part 1: rebranding (about 2 days)

| # | Workstream | Repo | Status |
| --- | --- | --- | --- |
| 1 | Repo setup: common docs layout, archived plans, one roadmap, shared AGENTS.md section, `refers_to/` mesh | all three | done 2026-12-18 |
| 2 | Pick jah's canon character sheet from the attempts | boterie | done 2026-12-18 (`boterie/studio/characters/jah/canon.md`) |
| 3 | Design system: palette (dark first, light too), type, mascot use, tokens | Design System artifact, then `jaime/design/tokens` | in progress |
| 4 | Showcase home page | jaime (OpenSpec change) | not started |
| 5 | Restyle the existing pages (Composition Room, Pattern Library, articles, docs, account) | jaime (OpenSpec changes) | not started |
| 6 | Bring the new look to games.jaime.stream | jaime-games | not started, if in scope |

## Part 2: games (remaining days)

To shape once part 1 is done. The choice: more stand-alone mini-games, or
one overarching game that strings some of them into a storyline.

## Tracking

Implementation is tracked where each repo already tracks it: OpenSpec
changes in jaime and jaime-games, session files in `boterie/studio/sessions/`.
Each one names the workstream it serves. This page keeps only status,
decisions and open questions.

The state of the work across the three repos is on the Trello board
[jaime.stream](https://trello.com/b/SaSDl0es/jaimestream) (private): one card
per workstream or task, labelled by repo. This page stays the source of
truth for goals and decisions.

## Open questions

1. Scope of the rebranding: jaime.stream only, or games.jaime.stream too?
2. The boterie experiments (LoRAs, images, video, audio): shown on the site
   as galleries and write-ups, or only mentioned?
3. `@jah` chat and the Composition Room: open to visitors, or sign-in only
   with the showcase describing them?

## Decisions

| Date | Decision |
| --- | --- |
| 2026-12-18 | Showcase with a mascot, not the hub world as home page. |
| 2026-12-18 | Rebranding takes about 2 days; the rest of the PTO goes to games (more mini-games, or an overarching game). |
| 2026-12-18 | Earlier roadmaps are moot and archived: jaime's `@jah` intelligence roadmap, jaime-games' games roadmap, boterie's unified roadmap, hub-world vision and studio plans. |
| 2026-12-18 | One roadmap, here; the other repos point to it. |
| 2026-12-18 | Same docs layout in every repo (`docs/index.md`). |
| 2026-12-18 | Repos refer to each other through `refers_to/` submodules, full mesh, `update = none`. |
| 2026-12-18 | The platformer is completely redesigned in jaime-games; the old one in boterie is phased out. Other games will follow. |
| 2026-12-18 | Work across the three repos is tracked on the Trello board jaime.stream. |
