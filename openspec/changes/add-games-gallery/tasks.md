## 1. Data and images

- [ ] 1.1 Add `app/utils/games.ts`: a typed list (id, title, url, started, description, status, thumbnail, controls)
- [ ] 1.2 Add thumbnails under `public/games/` (screenshots of each playable game; a placeholder for coming soon)

## 2. Page and link

- [ ] 2.1 Add `app/pages/games.vue` (landing layout, page header, card grid, status badge, Play link only when playable)
- [ ] 2.2 Add "Games" to the landing header links

## 3. Games

- [ ] 3.1 Copy the pet-chase build to `public/pet-chase/` and the jah platformer build to `public/jah-platformer/`
- [ ] 3.2 Update `public/atelier/` with the runner's fullscreen build

## 4. Verification

- [ ] 4.1 `npm run typecheck` and `npm test` pass
- [ ] 4.2 Local dev: `/games` lists every game newest first; Play opens each playable game; coming soon has no Play link; the header link works
