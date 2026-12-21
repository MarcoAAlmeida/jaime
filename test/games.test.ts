import { describe, expect, it } from 'vitest'
import { homepageGames, type Catalog, type CatalogGame } from '../shared/games'

const game = (id: string, featured?: boolean): CatalogGame => ({
  id, title: id, about: '', how: '', status: 'playable', started: '2026-12-01', kind: 'static',
  url: `https://games.jaime.stream/${id}/`, thumbnail: `https://games.jaime.stream/thumbs/${id}.png`, featured
})

describe('homepageGames', () => {
  it('puts featured games first and keeps the catalog order otherwise', () => {
    const catalog: Catalog = { version: 1, games: [game('a'), game('b', true), game('c'), game('d', true)] }
    expect(homepageGames(catalog).map(g => g.id)).toEqual(['b', 'd', 'a', 'c'])
  })
  it('gives nothing for a catalog it does not know', () => {
    expect(homepageGames({ version: 2, games: [game('a')] } as unknown as Catalog)).toEqual([])
    expect(homepageGames(null as unknown as Catalog)).toEqual([])
  })
})
