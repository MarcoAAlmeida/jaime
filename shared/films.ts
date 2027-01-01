// The films on the site, newest first, kept by hand: to add one, paste its
// YouTube link here and put a cover in public/home/. Only films that are
// public or unlisted on YouTube will play. The clips that belong to a note
// are our own files instead.
import type { TagName } from './tags'

export interface Film {
  id: string
  title: string
  text: string
  /** its YouTube link, as copied from the Share button */
  youtube?: string
  /** or, for a note's clip, the address of our own file */
  src?: string
  /** its cover: 16:9, or 9:16 for a vertical film */
  image: string
  seconds: number
  date: string
  tags: TagName[]
  /** the page that tells how it was made */
  to?: string
  /** Taller than wide: shown on the shelf. */
  vertical?: boolean
  /** Spoken or written in Portuguese, without an English version. */
  portuguese?: boolean
}

/** The id in a YouTube link of any kind: watch, youtu.be, shorts or embed. */
export const youtubeId = (link: string) =>
  /(?:youtu\.be\/|[?&]v=|\/(?:shorts|embed|live)\/)([\w-]{11})(?![\w-])/.exec(link)?.[1]

export const FILMS: Film[] = [
  {
    id: 'kata-king',
    title: 'King teaches Dalva a kata',
    text: 'A punch and a kick, then both again, faster.',
    src: '/research/ikemen/4-a-fighter-in-one-night/kata.mp4',
    image: '/home/kata-king.webp',
    seconds: 18,
    date: '2026-12-26',
    tags: ['animation', 'pulp-fight', 'video'],
    to: '/notes/ikemen/4-a-fighter-in-one-night'
  },
  {
    id: 'kata-ryu',
    title: 'Ryu teaches Dalva the Hadouken',
    text: 'An abandoned warehouse, a taxi with its lights on, and one fireball each.',
    src: '/research/ikemen/6-dalva-learns-the-hadouken/kata.mp4',
    image: '/home/kata-ryu.webp',
    seconds: 6,
    date: '2026-12-26',
    tags: ['animation', 'pulp-fight', 'video'],
    to: '/notes/ikemen/6-dalva-learns-the-hadouken'
  },
  {
    id: 'kata-moonlight',
    title: 'The Hadouken by moonlight',
    text: 'The same kata, in another light.',
    src: '/research/ikemen/6-dalva-learns-the-hadouken/moonlight.mp4',
    image: '/home/kata-moonlight.webp',
    seconds: 6,
    date: '2026-12-26',
    tags: ['animation', 'pulp-fight', 'video'],
    to: '/notes/ikemen/6-dalva-learns-the-hadouken'
  }
]
