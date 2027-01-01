import { describe, expect, it } from 'vitest'
import { FILMS, youtubeId } from '../shared/films'
import { newestNotes, searchItems, searchTags, type SiteItem } from '../shared/items'
import { tagProblems } from '../shared/tags'

const note = (id: string, date: string, chapter: number): SiteItem =>
  ({ id, kind: 'note', section: 'read', title: id, text: '', to: `/notes/${id}`, tags: ['rhythm'], date, chapter })

describe('newestNotes', () => {
  it('takes the newest note of each topic, the later chapter on the same day', () => {
    const items = [note('a/1', '2026-12-01', 1), note('a/2', '2026-12-01', 2), note('b/1', '2026-12-03', 1), note('c/1', '2026-11-01', 1)]
    expect(newestNotes(items, 2).map(i => i.id)).toEqual(['b/1', 'a/2'])
  })
})

describe('searchItems', () => {
  const items: SiteItem[] = [
    { ...note('mir/9-voices', '2026-12-20', 9), title: 'How does a voice work?', tags: ['voices'] },
    { ...note('x/1', '2026-12-20', 1), title: 'Something else', text: 'With a voice in it', tags: ['animation'] }
  ]
  it('puts a match in the title first', () => {
    expect(searchItems([...items].reverse(), 'voice').map(i => i.id)).toEqual(['mir/9-voices', 'x/1'])
  })
  it('finds Portuguese titles and tags, with or without accents', () => {
    expect(searchItems(items, 'como funciona').map(i => i.id)).toEqual(['mir/9-voices'])
    expect(searchItems(items, 'animacao').map(i => i.id)).toEqual(['x/1'])
    expect(searchTags(['animation', 'voices'], 'animação')).toEqual(['animation'])
  })
  it('wants every word, and finds nothing for an empty query', () => {
    expect(searchItems(items, 'voice piano')).toEqual([])
    expect(searchItems(items, '  ')).toEqual([])
  })
})

it('reads the id from any kind of YouTube link', () => {
  for (const link of ['https://youtu.be/abc-DEF_123?si=x', 'https://www.youtube.com/watch?app=desktop&v=abc-DEF_123', 'https://youtube.com/shorts/abc-DEF_123?feature=share'])
    expect(youtubeId(link)).toBe('abc-DEF_123')
  expect(youtubeId('https://www.youtube.com/@someone')).toBeUndefined()
})

it('every film can be played', () => {
  for (const film of FILMS) {
    expect(film.src ?? youtubeId(film.youtube ?? ''), film.id).toBeTruthy()
    if (film.youtubePt) expect(youtubeId(film.youtubePt), film.id).toBeTruthy()
  }
})

it('films have tags from the list and ids of their own', () => {
  expect(FILMS.flatMap(f => tagProblems(f.tags))).toEqual([])
  expect(new Set(FILMS.map(f => f.id)).size).toBe(FILMS.length)
})
