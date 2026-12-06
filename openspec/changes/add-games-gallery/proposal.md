## Why

jaime.stream already serves small browser games as static folders (`/atelier`, `/atelier-room`,
`/hub`), and more are coming from the boterie studio (pet-chase, the jah platformer, Dead Air).
Nothing on the site lists them: each one is only reachable by a link someone was given. Marco
also wants the games to stand as a record of how the design evolved, so a game that is later
abandoned in favour of a newer one stays playable and listed.

## What Changes

- A new page, `/games`, in the landing layout: one card per game, newest first, each with a
  thumbnail, title, the date it started, one or two lines on what that game tried, its status
  (playable, in progress, retired, coming soon) and a Play link.
- A "Games" link in the landing header, next to Docs and Articles.
- The list comes from one typed data file in the app (`app/utils/games.ts`); adding a game is one
  entry plus its static folder under `public/`.
- Each game lives in its own static folder and is updated in place (no version folders). A new
  game may copy assets from an older one into its own folder; the older game keeps its folder,
  its URL and its card.
- Thumbnails are static images under `public/game-thumbs/`.
- The game builds themselves stay outside the Nuxt app (built in boterie, copied into
  `public/<game>/`); this change only adds new folders `public/pet-chase/` and
  `public/jah-platformer/` and the runner's fullscreen update in `public/atelier/`.

## Impact

- New capability spec `games-gallery`.
- New page `app/pages/games.vue`, data `app/utils/games.ts`, header link in
  `app/layouts/landing.vue`, images in `public/game-thumbs/`.
- No server, database or auth changes.
