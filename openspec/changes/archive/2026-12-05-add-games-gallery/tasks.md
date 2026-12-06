## 1. Data and images

- [x] 1.1 Add `app/utils/games.ts`: a typed list (id, title, url, started, description, status, thumbnail, controls)
- [x] 1.2 Add thumbnails under `public/game-thumbs/` (screenshots of each playable game; a placeholder for coming soon)

## 2. Page and link

- [x] 2.1 Add `app/pages/games.vue` (landing layout, page header, card grid, status badge, Play link only when playable)
- [x] 2.2 Add "Games" to the landing header links

## 3. Games

- [x] 3.1 Copy the pet-chase build to `public/pet-chase/` and the jah platformer build to `public/jah-platformer/`
- [x] 3.2 Update `public/atelier/` with the runner's fullscreen build

## 4. Verification

- [x] 4.1 `npm run typecheck` and `npm test` pass
- [x] 4.2 Local dev: `/games` lists every game newest first; Play opens each playable game; coming soon has no Play link; the header link works
