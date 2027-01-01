// Everything on the site, for the homepage, the section and tag pages and the
// search (shared/items.ts). A part that can't be reached is left out.
import { DEMOS } from '#shared/demos'
import { FILMS, youtubeId } from '#shared/films'
import type { CatalogGame } from '#shared/games'
import { siteTags, type SiteItem } from '#shared/items'
import { queryCollection } from '@nuxt/content/server'
import type { H3Event } from 'h3'
import { listPatterns } from '../catalog/patterns'

async function patterns(event: H3Event): Promise<SiteItem[]> {
  const db = usePatternsDb(event)
  const found: SiteItem[] = []
  for (let page = 1; ; page++) {
    const { patterns, total } = await listPatterns(db, { page, limit: 60 })
    found.push(...patterns.map((p): SiteItem => ({
      id: `pattern/${p.id}`,
      kind: 'pattern',
      section: 'listen',
      title: p.title,
      text: '',
      to: `/app/patterns?q=${encodeURIComponent(p.title)}`,
      tags: [...new Set([...siteTags(p.tags), 'strudel' as const])]
    })))
    if (!patterns.length || found.length >= total) return found
  }
}

const left = (what: string) => (error: unknown) => {
  console.error(`/api/items is without its ${what}:`, error)
  return []
}

export default defineEventHandler(async (event): Promise<SiteItem[]> => {
  const [notes, games, music] = await Promise.all([
    queryCollection(event, 'notes').select('path', 'title', 'description', 'coverImage', 'publishedAt', 'chapter', 'tags', 'authRequired').all(),
    event.$fetch<CatalogGame[]>('/api/games').catch(left('games')),
    patterns(event).catch(left('patterns'))
  ])
  return [
    ...notes.map((n): SiteItem => ({
      id: n.path.replace('/notes/', ''),
      kind: 'note',
      section: 'read',
      title: n.title,
      text: n.description,
      to: n.path,
      tags: siteTags(n.tags),
      image: n.coverImage,
      date: n.publishedAt.slice(0, 10),
      chapter: n.chapter ?? undefined,
      locked: n.authRequired || undefined
    })),
    ...games.map((g): SiteItem => ({
      id: `game/${g.id}`,
      kind: 'game',
      section: 'play',
      title: g.title,
      text: g.about,
      to: g.url,
      tags: siteTags(g.tags),
      image: g.thumbnail,
      date: g.started,
      how: g.how,
      status: g.status,
      portuguese: g.how.includes('in Portuguese') || undefined
    })),
    ...FILMS.map((f): SiteItem => ({
      id: `film/${f.id}`,
      kind: 'film',
      section: 'watch',
      title: f.title,
      text: f.text,
      to: f.to ?? '/watch',
      tags: f.tags,
      image: f.image,
      date: f.date,
      portuguese: f.portuguese,
      film: { src: f.src, youtube: f.youtube && youtubeId(f.youtube), youtubePt: f.youtubePt && youtubeId(f.youtubePt), seconds: f.seconds, vertical: f.vertical }
    })),
    ...DEMOS.map((d): SiteItem => ({
      id: `demo/${d.id}`,
      kind: 'demo',
      section: 'listen',
      title: d.title,
      text: d.text,
      to: d.to,
      tags: d.tags,
      image: d.image
    })),
    ...music
  ]
})
