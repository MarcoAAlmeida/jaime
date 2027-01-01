// The research topics on /notes, in display order. A topic's slug is its
// folder in research/; its published notes are listed by their `chapter`.
// `planned` notes are placeholders: remove one when its note is published.
export interface Topic {
  slug: string
  title: string
  description: string
  image: string
  /** Show the whole image (a character) instead of filling the frame. */
  contain?: boolean
  /** Something on the site to play with, shown after the notes. */
  tryIt?: { to: string, title: string, description: string }
  planned?: { chapter: number, title: string, description: string }[]
}

export const TOPICS: Topic[] = [
  {
    slug: 'mir',
    title: 'Taking songs apart with code',
    description: 'From a recording to its beat, its notes and its voice, and what it takes to play it back in Strudel.',
    image: '/research/mir/introduction/spectrogram.png',
    tryIt: { to: '/voxscope', title: 'Voxscope', description: 'Play with voices: a song with the singer and the music apart, and 14 languages as they sound to someone who doesn\'t speak them.' },
    planned: [
      { chapter: 8, title: 'Which model unmixes best?', description: 'The same instrumental songs through several separators, judged by which instruments come out whole.' },
      { chapter: 9, title: 'Can we switch one voice for another?', description: "Fairuz's song with Gal Costa's voice, one layer at a time." },
    ],
  },
  {
    slug: 'loras',
    title: 'LoRAs',
    description: "Teaching an image model to draw jah, this site's mascot, the same way every time.",
    image: '/jah/jah-thumbs-up.webp',
    contain: true,
    planned: [
      { chapter: 0, title: 'What is a LoRA?', description: 'How a small add-on file teaches an image model a new character.' },
      { chapter: 1, title: 'Choosing one jah', description: 'Settling on a single look, and the 35 pictures the LoRA will learn from.' },
    ],
  },
  {
    slug: 'attrition',
    title: 'Attrition',
    description: 'Building a strategy game with AI, and AI opponents for a strategy game: how it looks, how a match is won, and how it learns to play.',
    image: '/topics/attrition.webp',
    planned: [
      { chapter: 3, title: 'From a picture to a 3D model', description: "Can AI make the game's pieces as low-poly 3D models, in the cast's style?" },
    ],
  },
  {
    slug: 'ikemen',
    title: 'Twisting a fighting game into something else, with AI',
    description: 'New fighters, new stages and a story inside an open fighting game engine, starting with Dalva, the taxi driver from The Last Fare.',
    image: '/research/ikemen/1-inside-a-character/cast.webp',
  },
  {
    slug: 'local-models',
    title: 'Pictures and films at home',
    description: 'What a laptop with a small graphics card can draw and film, and when it is better to rent a machine.',
    image: '/research/local-models/2-the-same-clip-at-home/cover.webp',
  },
]

export const chapterLabel = (chapter?: number | null) =>
  chapter == null ? 'Note' : chapter === 0 ? 'Introduction' : `Chapter ${chapter}`
