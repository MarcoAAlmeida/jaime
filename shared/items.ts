// Everything on the site as one list: notes, games, films, demos and
// patterns, each with its tags. /api/items builds it; the homepage, the
// section and tag pages and the search all read it.
import type { Film } from './films'
import type { CatalogGame } from './games'
import { ITEM_WORDS, TAG_WORDS } from './portuguese'
import { isTag, type TagName } from './tags'

export const SECTIONS = {
  play: { title: 'Play', text: 'Small games in the browser, alone or with a friend on another phone.' },
  watch: { title: 'Watch', text: 'Short films with the studio\'s characters.' },
  listen: { title: 'Listen', text: 'Voices taken apart, and music written as code.' },
  read: { title: 'Read', text: 'What I tried, what worked and what didn\'t.' }
} as const
export type Section = keyof typeof SECTIONS
export const SECTION_NAMES = Object.keys(SECTIONS) as Section[]

export interface SiteItem {
  /** A note's is its path after /notes/; the others start with their kind. */
  id: string
  kind: 'note' | 'game' | 'film' | 'demo' | 'pattern'
  section: Section
  title: string
  text: string
  to: string
  tags: TagName[]
  image?: string
  /** YYYY-MM-DD */
  date?: string
  chapter?: number
  /** a game's line on players and devices */
  how?: string
  status?: CatalogGame['status']
  /** a note only signed-in visitors can read */
  locked?: boolean
  portuguese?: boolean
  /** youtube and youtubePt are the videos' ids here, not their links */
  film?: Pick<Film, 'src' | 'youtube' | 'youtubePt' | 'seconds' | 'vertical'>
}

const byDate = (a: SiteItem, b: SiteItem) =>
  (b.date ?? '').localeCompare(a.date ?? '') || (b.chapter ?? 0) - (a.chapter ?? 0)

export const newestFirst = (items: readonly SiteItem[]) => [...items].sort(byDate)

/** The newest notes, one from each topic, so a busy topic can't fill the list. */
export function newestNotes(items: readonly SiteItem[], count: number): SiteItem[] {
  const topics = new Set<string>()
  return newestFirst(items.filter(i => i.kind === 'note')).filter((i) => {
    const topic = i.id.split('/')[0]!
    return !topics.has(topic) && topics.add(topic)
  }).slice(0, count)
}

/** Lower case, without accents. */
export const plain = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')

const words = (query: string) => plain(query).split(/[\s,#]+/).filter(Boolean)
const tagText = (tag: TagName) => `${tag} ${tag.replaceAll('-', ' ')} ${TAG_WORDS[tag][0]}`

/** Items with every word of the query, in either language; those with it in the title first. */
export function searchItems(items: readonly SiteItem[], query: string): SiteItem[] {
  const wanted = words(query)
  if (!wanted.length) return []
  return items.map((item) => {
    const [title, text] = ITEM_WORDS[item.id] ?? ['', '']
    const titles = plain(`${item.title} ${title}`)
    const all = plain([titles, item.text, text, item.kind, ...item.tags.map(tagText)].join(' '))
    return { item, score: wanted.every(w => all.includes(w)) ? 1 + wanted.filter(w => titles.includes(w)).length : 0 }
  }).filter(found => found.score).sort((a, b) => b.score - a.score).map(found => found.item)
}

export function searchTags(tags: readonly TagName[], query: string): TagName[] {
  const wanted = words(query)
  return tags.filter(tag => wanted.some(w => plain(tagText(tag)).includes(w)))
}

/** The site's tags among these; a pattern has others of its own. */
export const siteTags = (tags: readonly string[] = []) => tags.filter(isTag)
