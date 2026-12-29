import { describe, expect, it } from 'vitest'
import { tagProblems, TAGS } from '../shared/tags'

describe('tags', () => {
  it('are lowercase words joined by hyphens, so they can be addresses', () => {
    for (const tag of Object.keys(TAGS)) expect(tag).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })
  it('names every problem with an item', () => {
    expect(tagProblems(['rhythm', 'audio-analysis'])).toEqual([])
    expect(tagProblems([])).toEqual(['it has no tags'])
    expect(tagProblems(['rythm', 'jah', 'jah', 'constructor'])).toEqual(['"rythm" is not a tag', '"constructor" is not a tag', '"jah" is there twice'])
  })
})
