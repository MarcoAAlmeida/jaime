// The films on the site, newest first. Only films Marco has approved for the
// public go here; the studio's others stay private.
import type { TagName } from './tags'

export interface Film {
  id: string
  title: string
  text: string
  /** the video's address */
  src: string
  /** its cover: 16:9, or 9:16 for a vertical film */
  image: string
  seconds: number
  date: string
  tags: TagName[]
  /** the page that tells how it was made */
  to?: string
  /** Taller than wide: shown on the shelf, and played full screen. */
  vertical?: boolean
  /** Spoken or written in Portuguese, without an English version. */
  portuguese?: boolean
}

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
