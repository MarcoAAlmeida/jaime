// The demos about voices, listed on /voxscope, on /listen and on the homepage.
import type { TagName } from './tags'

export const DEMOS: { id: string, to: string, title: string, text: string, icon: string, tags: TagName[], image?: string }[] = [
  { id: 'a-cappella', to: '/voxscope/a-cappella', title: 'A cappella', text: 'A song with the voice and the music apart: hear each one alone, and see the melody being sung.', icon: 'i-lucide-mic-vocal', tags: ['voices', 'melody', 'stem-separation'], image: '/home/a-cappella.webp' },
  { id: 'gibberish', to: '/voxscope/gibberish', title: 'Gibberish', text: 'A language as a foreigner hears it: real lines, then made-up words with the same sounds, in 14 languages.', icon: 'i-lucide-languages', tags: ['voices'] }
]
