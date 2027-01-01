// The games on the homepage come from games.jaime.stream/catalog.json, which
// the jaime-games repo builds from one manifest per game (its
// shared/catalog.ts is the source of this shape). Nothing about a game is
// kept here: a new game there shows up here within minutes.

export const GAMES_SITE = 'https://games.jaime.stream'

export interface CatalogGame {
  id: string
  title: string
  about: string
  how: string
  status: 'playable' | 'preview' | 'in-progress'
  version?: string
  started: string
  featured?: boolean
  /** from shared/tags.ts */
  tags?: string[]
  kind: 'page' | 'static' | 'link'
  /** absolute */
  url: string
  /** absolute, 16:9 */
  thumbnail: string
}

export interface Catalog {
  version: 1
  games: CatalogGame[]
}

/** Featured games first, then the catalog's own order (newest first). */
export function homepageGames(catalog: Catalog): CatalogGame[] {
  if (catalog?.version !== 1 || !Array.isArray(catalog.games)) return []
  return [...catalog.games].sort((a, b) => Number(!!b.featured) - Number(!!a.featured))
}

export const STATUS_LABELS: Partial<Record<CatalogGame['status'], string>> = {
  'preview': 'Preview',
  'in-progress': 'In progress'
}
