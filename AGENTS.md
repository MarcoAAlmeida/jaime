# jaime

jaime.stream: side projects built with AI. Small games, music
experiments, and notes on how they came together. jah, a relaxed chibi
lion, is the house mascot.


## Status

Live at `https://jaime.stream` — a Nuxt 4 + Nuxt UI 4 app on one
Cloudflare Worker (Durable Objects for rooms, D1 for content and domain
data, Workers AI for `@jah`). The roadmap is `docs/04-roadmap/index.md`
(jaime.stream as a creative AI showcase); the code and its tests describe
what the app does today, and this section is orientation. What exists:

- **Homepage** (`/`) — a front page: a lead story, the newest notes (one a
  topic, by date), films, three lines of research, then picks from Play,
  Listen and Read, and all the tags. The lead and the picks are editorial and
  written in `app/pages/index.vue`, by item id. Its parts are in
  `app/components/site/`.
- **One list of everything** — `/api/items` (`server/api/items.get.ts`, shape
  in `shared/items.ts`) joins the published notes, the games from
  games.jaime.stream's `catalog.json` (`server/api/games.get.ts`, cached five
  minutes), `shared/films.ts`, `shared/demos.ts` and the patterns. The
  homepage, `/play`, `/watch`, `/listen`, `/tags/<tag>` and the search (the
  button, or `/`) all read it. Games live only in `jaime-games`.
- **Films** — `shared/films.ts`, kept by hand: paste a film's YouTube link there
  (it must be public or unlisted) and add a cover. They play in YouTube's own
  player, loaded only when a visitor opens one. One marked `vertical` goes on a
  shelf of tall covers (`Shelf.vue`, `Player.vue`). Clips that belong to a note
  are our own files.
- **English and Portuguese** — menus, titles and summaries; the notes stay in
  English (`app/composables/useLanguage.ts`, a cookie, or else the browser's
  language). The Portuguese is in `shared/portuguese.ts`: add a title and
  summary there when you publish a note, game, film or demo. Missing ones show
  in English.
- **Chat rooms switched off** — the Composition Room, JAM and @jah
  answer 404 until they are refactored (Trello Backlog). The switch is
  `NUXT_PUBLIC_ROOMS_ENABLED` (off unless `true`, read at build time;
  `shared/rooms.ts`), and it also brings back their tests, which
  `playwright.config.ts` and `vitest.config.ts` skip while it is off.
  The code below stays, as it was.
- **Composition Room** (`/app/composition`) — the chat room. One shared
  Yjs document (`y-codemirror.next`, the single Durable Object as
  authority) with live cursors, presence and room-synced playback, in
  three tabs: Chat (the default), Composition, ASCII Art. Everyone who
  joins is an editor (the viewer role stays in the code, unused). The
  Strudel engine is `StrudelMirror` + `app/lib/prebake.ts` /
  `app/lib/strudelEditor.ts`.
- **@jah** — the room's AI participant, shown as a red lion
  (`public/jah-avatar.svg`, a recoloured game-icons lion; the lion is a
  nod to the Lion of Judah, so keep any copy about it respectful). It
  answers `@jah <question>` in chat through Workers AI via the
  `jaime-jah` AI Gateway (`server/jah/`). Gated by sign-in plus
  `ai_access` (a per-user flag or `AI_ACCESS_LOGINS`), with caps and an
  `ai_usage` trail; `JAH_ENABLED` is the kill switch. The system prompt
  has no character yet.
- **ASCII art panel** — art that swaps on the beat, from a catalog
  scraped into `PATTERNS_DB` (`scripts/scrape-ascii-gallery.mjs`).
- **Pattern library** (`/app/patterns`) — curated Strudel patterns
  authored as `content/patterns/*.md` and reconciled into `PATTERNS_DB`;
  with the rooms on, "Load into Composition Room" (and JAM) seeds a room
  with one via `?load=<patternId>`.
- **JAM** (`/app/jam`) — the older per-track jam room; being phased
  out.
- **Accounts** — passwordless email link and GitHub OAuth
  (`jaime_session` cookie; tables in `PATTERNS_DB`), an account page,
  and an operator-only `/admin` (`@jah` access, usage).
- **Notes** (`/notes`) — topics (`app/utils/topics.ts`), each listing its
  notes in reading order: the write-ups in `research/<topic>/<note>/README.md`,
  next to their scripts and data. Only those with `published: true` in their
  front matter are built, with the images they use
  (`scripts/lib/research-notes.ts`); restart the dev server after publishing
  one. `/copyright` explains the short music clips they may include. Read
  `research/README.md` before adding research or audio: folder structure,
  publishing, and the copyright rules.
- **Voxscope** (`/voxscope`) — a series of demos about voices, one page each
  in `app/pages/voxscope/`. The first, **A cappella**, has a song with the
  voice and the music apart, on two waveforms (`app/components/voxscope/Player.vue`). Landscape only. Its
  files in `public/songs/` come from `research/mir/playground/prepare.py`,
  next to the local version that plays whole songs (`serve.mjs`).
  The second, **Gibberish**, has three lines in 14 languages, each beside
  made-up words with that language's sounds, on the same player; a language
  menu with flags (its `circle-flags` icons are bundled in
  `nuxt.config.ts`). Its files in `public/voxscope/gibberish/` come from
  `research/mir/playground/gibberish.py`. `/voxscope` lists the demos.
  The third, **Callouts** (`/voxscope/callouts`), records new voice lines for Pulp
  Fight's fighters: the original to listen to, and a slot per voice with a count
  of three and a clock (`app/composables/useVoiceRecorder.ts`). The fighter does the
  move in step with the sound, from a sheet of the game's drawings (`CalloutMove.vue`). It is only for the
  operator, accounts with "Records callouts" on `/admin` (`canRecord`), and whoever
  opens the link the operator shares there (`/callouts/<key>`, one at a time, kept in
  a cookie). It is listed only for the first two. Originals and takes are in the private bucket
  `STUDIO`, under `callouts/`; the script is boterie's `studio/scripts/callouts.py`.
- **Studio** (`/studio`) — the art studio's review tool, for the operator
  only (404 for anyone else). A run is one batch from boterie, of two kinds:
  a fighter's frames, where every move plays beside the originals and each
  drawing's tries are accepted or rejected (`Moves.vue`), or any other
  pictures in groups, such as portraits and scenes (`Pictures.vue`). Both
  have notes, the states To mark, Accepted and Rejected as tabs, and a
  feedback filter apart from them. A picture can be a film (mp4 or webm, up
  to 40 MB) or a sound (wav, mp3, ogg, flac or m4a, up to 40 MB), served in
  parts so the player can skip. A sound is a waveform (`Sound.vue`, with
  wavesurfer.js); one plays at a time, and enlarged it has zoom, speed, a
  spectrogram and a part to repeat. A group can name its files (`names`).
  Each one can be
  downloaded or sent with the device's share menu, as a file: there are no
  public links (`Save.vue`). The list of runs is a table with a preview, review
  progress and size, to sort and filter. It shows five a page and reads
  the files of those only (`/api/studio/details`); a filter or an order that needs
  every run reads the rest then. Every picture, film and sound has small icons
  (`Tools.vue`): how it was made (`Info.vue`: models, references, prompt,
  settings, the parts of a joined film as links, a montage's script), told by
  boterie's script and kept in the file's row in D1; and a link
  to exactly that one, `/studio/<run>?show=<group>/<file>`, which only works
  signed in. A film also has a YouTube and a TikTok toggle (`Channel.vue`):
  Marco's wish list, two columns of its mark. They upload nothing;
  `/api/studio/wishes` lists them. A picture has Canva's logo instead: Marco's
  marker "for the bible" (Pulp Fight's art bible), listed there too. It does
  nothing to the picture, but clearing never removes a marked one, nor a run that has any. Logos come from `@iconify-json/thesvg-color`: a new one goes in
  `LOGOS_IN_USE` in `nuxt.config.ts`. "Search files" on the list of runs finds single files by name, tag, character
  or prompt (`Search.vue`, `/api/studio/search`, `server/studio/assets.ts`): one row per file in `studio_assets`, one per group in
  `studio_groups`. Tags and characters are in the manifest, for the run or a group, and its files inherit them. Rejected files are left out, except those for the
  bible. Clearing deletes a file's row, then the file. Runs from before the search have no rows: `PUT /api/studio/runs/<run>` writes them from what is stored. From the list of runs Marco clears the rejected
  pictures or the unchosen tries of accepted drawings (marks stay) in the runs he selects, or deletes whole runs
  (`server/studio/clearing.ts`, operator only); it warns about accepted
  pictures that boterie's script hasn't reported as archived. Pictures are in the private R2 bucket
  `jaime-studio-review` (binding `STUDIO`), marks in `PATTERNS_DB`
  (`studio_marks`). Rented machines send pictures to `/api/studio` with a
  token made from the `STUDIO_SECRET` Worker secret (`server/studio/tokens.ts`):
  it can only add pictures to one run. The scripts are boterie's
  `studio/scripts/studio-run.py` and `studio-send.sh`.
- **Games** — `/games` redirects to games.jaime.stream, the landing page of
  `jaime-games`.
- **Content** — the curated patterns (`content/patterns/`)
  and the game-icons set bundled locally, with attribution in
  `content/credits/game-icons.md`.
- **CI/CD** — Cloudflare Workers Builds; see Branching and deploys.

## Source of truth

- The code and its tests (`test/`, `e2e/`) — current behavior
- `docs/04-roadmap/index.md` — the roadmap for all three repos: goals and
  decisions, not current behavior
- The Trello board — tasks (see "jaime universe" below)
- `docs/index.md` maps the docs; `docs/01-overview/` and
  `docs/02-architecture/` are background; if they conflict with the code,
  the code wins.

Archive folders are ignored (see "jaime universe" below).

## jaime universe

Three repos, one project: jaime.stream, a personal studio and showcase for
AI used for creative work. This section is the same in all three
AGENTS.md files; change it in all three at once.

| Repo | What it is | Real clone (Marco's machine) |
| --- | --- | --- |
| `jaime` | The site, jaime.stream: Nuxt 4 on a Cloudflare Worker; `@jah` chat, Strudel composition rooms, Pattern Library | `/c/Users/marco/pub/jaime` |
| `jaime-games` | The games, games.jaime.stream: Nuxt + PartyServer on Cloudflare Workers | `/c/Users/marco/pub/jaime-games` |
| `boterie` | The art studio: character art, LoRAs, image, video and audio experiments on rented GPUs | `/c/Users/marco/pub/boterie` |

- **One roadmap** for all three: `jaime/docs/04-roadmap/index.md` (from
  another repo: `refers_to/jaime/docs/04-roadmap/index.md`). Earlier
  roadmaps and plans are archived and no longer apply.
- **Same docs layout** in every repo: `docs/index.md`, `01-overview/`,
  `02-architecture/`, `03-knowledge/` (lessons, research, references),
  `04-roadmap/` (the roadmap in jaime; a pointer elsewhere), `99-archive/`.
- **Tasks** live on the Trello board "jaime.stream" (private), one card
  per workstream or task, labelled by repo. The roadmap keeps goals and
  decisions.
- **Tags**: one list for everything we make, `shared/tags.ts` in jaime. Use
  only tags on it; to add, rename or drop one, ask Marco and change that file
  first. Tag at least one when you create a note (`tags: [a, b]` in its front
  matter), a game (`tags` in `game.json`) or a boterie session file. An
  untagged or wrongly tagged published note stops jaime's deploy; an
  untagged game fails jaime-games' tests.
- **Ignore every archive folder** (`docs/99-archive/`): frozen history,
  not current scope. Do not read, search, cite or act on it, and do not
  edit it, unless asked.
- **`refers_to/`** holds the other two repos, plus any outside code this
  repo reads (jaime: Strudel, Hydra, airton), as git submodules with
  `update = none`, so a plain clone, `git submodule update`, CI and deploys
  never fetch them. Read code there; never edit or commit inside it.
  Change a sibling in its real clone: the table above locally, or the
  repo attached to the session in a cloud session (`/home/user/<repo>`).
  Not recursive: a submodule's own `refers_to/` stays empty.
  To read the latest of one:
  `git submodule update --init --checkout --remote --depth 1 refers_to/<repo>`,
  and `git submodule deinit -f refers_to/<repo>` when done. Build and test
  tools exclude `refers_to/`.

## App

Using Nuxt UI documentation from https://ui.nuxt.com/llms.txt
Follow complete Nuxt UI guidelines from https://ui.nuxt.com/llms-full.txt

Deploy with `npm run deploy` (build → apply the `PATTERNS_DB` D1
migrations `--remote` → reconcile the curated pattern catalog from
`content/patterns/*.md` → `wrangler deploy`), not `wrangler deploy`
alone — that would ship code against an un-migrated schema and a stale
catalog. Local dev and the test scripts run the same
migrate-then-sync `--local` first.

Typecheck with `npm run typecheck`: `nuxt typecheck` covers `app/`,
`server/` and `shared/`; `npm run typecheck:tests` covers `test/` and
`e2e/`, which it does not (`tsconfig.tests.json`, `tsconfig.e2e.json`).
`npm test` does not run it. Fix every error it reports rather than
leaving it as pre-existing.

## Music sources

- **Generating Strudel patterns from recordings:** use instrumental songs
  from [incompetech.com](https://incompetech.com/music/royalty-free/music.html)
  (Kevin MacLeod).
- **Its songs may be published in full**, separated into parts, changed, and
  turned into patterns. They are free under
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), not public
  domain, so the credit is required, where visitors can see it. Say what we
  changed:

  > "Title" Kevin MacLeod (incompetech.com)
  > Licensed under Creative Commons: By Attribution 4.0
  > https://creativecommons.org/licenses/by/4.0/
  > Changes: …

- **Old recordings:** [publicdomain4u.com](https://publicdomain4u.com/) links
  to early blues, jazz, gospel and country, with files on archive.org. In the
  US, recordings published before 1926 are public domain, and one more year
  joins each January. The site also has later ones, so check the year. Those
  before the limit may be published in full; credit the artist and the year.
- **Single sounds and samples:** [freesound.org](https://freesound.org/). The
  licence is set per sound. Prefer CC0 (no credit needed), then CC BY (credit
  the author, with a link). Avoid CC BY-NC. Downloads need an account.
- **Effects for games and videos:** [freesfx.co.uk](https://www.freesfx.co.uk/),
  with credit and a link. Only mixed into a project: the files can't be
  offered by themselves, so keep them out of the public repos.
- **Music for videos only:**
  [freesoundtrackmusic.com](https://www.freesoundtrackmusic.com/terms_of_use.html).
  Its terms forbid posting the files or making new music from them, so never
  use it for patterns or notes. An account gets 6 free tracks.
- **Commercial recordings** stay as short clips; see `research/README.md`.
- A file served by the site can be at most 25 MB (a Cloudflare limit).

## Branching and deploys

Single branch, `main`. Cloudflare
Workers Builds is connected to `MarcoAAlmeida/jaime`: **every push to
`main` runs `npm test` and then `npm run deploy`** (a failing test
stops the deploy). So a push is a deploy, and the policy follows from
that:

- Commit locally as often as needed; local commits are free. Do not
  push per fix.
- Push when a task (a Trello card) is done, which carries everything
  committed since the last push.
- To try something in the real environment before then, run
  `npm run deploy` locally (it does not run the tests, and ships the
  working tree, committed or not).
- Before that push, run `npm test` locally — the push is the first time
  CI runs the suite, and a failure there leaves the work un-deployed.
- Non-production branch builds are enabled (they run the tests and a
  no-op deploy), but no branches are used today.

The curated Pattern library is authored as one Markdown file per
pattern under `content/patterns/` (see its `README.md`), not SQL. The
deploy/`db:migrate:local` sync upserts them into D1 and prunes curated
rows dropped from the manifest; `origin='user'` rows are never touched.

The design system lives in `design/`: `design/tokens/tokens.json` and
`tokens.css` (role colors for dark and light, fonts, the "sticker" look:
2px black outline plus a hard offset shadow) and `design/assets/` (jah
logo disc, favicon head, jah poses). `app/assets/css/main.css` maps the
roles onto Nuxt UI (`mane` primary, `bark` neutral, in `app.config.ts`);
Nuxt UI toggles a `.dark` class, so the role values are repeated there
under `:root` (light) and `.dark`. Dark is the default theme
(`colorMode` in `nuxt.config.ts`), light is supported. Fonts: Bricolage
Grotesque (display), Atkinson Hyperlegible Next (body), JetBrains Mono.

The logo is jah's head in a cream disc: `public/jah/logo-disc.png`,
rendered by `<Logo>` (`app/components/Logo.vue`, `wordmark` adds
"jaime.stream"). Favicons and PWA icons are in `public/` (`favicon.ico`,
`icon-192.png`, `icon-512.png`, `apple-touch-icon.png`).

## Layout

Single project, not a monorepo — no nested `AGENTS.md` files. A sibling
project, `jaime-games`, lives in its own repo and deploys to
`games.jaime.stream`; it does not use jaime's design system yet (copy
from `design/` by hand when it does).

## Commits

Past tense, one of three types:

- `feat:` — new or changed behavior, tested locally
- `fix:` — a correction to behavior
- `chore:` — anything else: docs, content, config, tooling
