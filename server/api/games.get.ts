// The homepage's games: games.jaime.stream's catalog, kept for five minutes
// (and served stale while it refreshes). If that site can't be reached,
// this fails and the homepage shows a link to it instead.
import { GAMES_SITE, homepageGames, type Catalog } from '#shared/games'

export default defineCachedEventHandler(async () => {
  const catalog = await $fetch<Catalog>(`${GAMES_SITE}/catalog.json`, { timeout: 5000 })
  const games = homepageGames(catalog)
  if (!games.length) throw createError({ statusCode: 502, statusMessage: 'games.jaime.stream sent no games' })
  return games
}, { name: 'games-catalog', maxAge: 300, swr: true })
