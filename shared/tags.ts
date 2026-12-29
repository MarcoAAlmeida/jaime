// The site's tags: one list for everything on jaime.stream (notes, games,
// demos, films, patterns, the studio's diaries and sessions). Add, rename or
// drop a tag here first. A published note with a tag that isn't here fails
// the build (scripts/lib/research-notes.ts). Games are tagged in jaime-games
// (games/<id>/game.json) and diaries in boterie (studio/sessions/*.md).

export const TAG_GROUPS = {
  subject: 'What it is about',
  world: 'Whose world it is in',
  craft: 'How it was made'
} as const
export type TagGroup = keyof typeof TAG_GROUPS

export interface Tag {
  group: TagGroup
  /** what the tag covers */
  about: string
}

export const TAGS = {
  'rhythm': { group: 'subject', about: 'Beats, drums, tempo and timing' },
  'melody': { group: 'subject', about: 'Tunes, notes and chords' },
  'bass': { group: 'subject', about: 'Bass lines' },
  'texture': { group: 'subject', about: 'Pads, drones, noise and effects' },
  'voices': { group: 'subject', about: 'Singing and speech' },
  'covers': { group: 'subject', about: 'A version of music that already existed' },
  'characters': { group: 'subject', about: 'Designing a character and keeping them the same' },
  'animation': { group: 'subject', about: 'Making a character move' },
  'fighting': { group: 'subject', about: 'Fighting games and fight scenes' },
  'strategy': { group: 'subject', about: 'Games won by planning' },
  'platforming': { group: 'subject', about: 'Run, jump and climb' },
  'arcade': { group: 'subject', about: 'Short games of reflexes' },
  'two-player': { group: 'subject', about: 'Played by two people' },
  'story': { group: 'subject', about: 'Told as a story' },
  'pulp-fight': { group: 'world', about: 'Dalva the night cab driver, Estela and The Last Fare' },
  'jah': { group: 'world', about: 'The house lion' },
  'tia': { group: 'world', about: 'Thimble-sized Tia and her atelier' },
  'attrition': { group: 'world', about: 'The artillery war of two invented nations' },
  'dots': { group: 'world', about: 'The dots and their shafts' },
  'strudel': { group: 'craft', about: 'Music written as code' },
  'audio-analysis': { group: 'craft', about: 'Measuring a recording with software' },
  'stem-separation': { group: 'craft', about: 'Splitting a song into voice, drums, bass and the rest' },
  'lora': { group: 'craft', about: 'Teaching an image model a character' },
  'image-editing': { group: 'craft', about: 'Redrawing pictures with an AI image editor' },
  'video': { group: 'craft', about: 'Films made with a video model' },
  '3d': { group: 'craft', about: '3D scenes and models' },
  'ikemen': { group: 'craft', about: 'The IKEMEN GO fighting game engine' }
} as const satisfies Record<string, Tag>
export type TagName = keyof typeof TAGS

export function isTag(name: string): name is TagName {
  return Object.hasOwn(TAGS, name)
}

/** Every problem with an item's tags, or none. */
export function tagProblems(tags: readonly string[]): string[] {
  if (!tags.length) return ['it has no tags']
  return [
    ...tags.filter(tag => !isTag(tag)).map(tag => `"${tag}" is not a tag`),
    ...tags.filter((tag, i) => tags.indexOf(tag) !== i).map(tag => `"${tag}" is there twice`)
  ]
}
