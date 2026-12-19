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
  planned?: { chapter: number, title: string, description: string }[]
}

export const TOPICS: Topic[] = [
  {
    slug: 'mir',
    title: 'Music information retrieval',
    description: 'Getting from a recording to the beat, the drums and the notes, and from there to a Strudel pattern.',
    image: '/research/mir/introduction/spectrogram.png',
    planned: [
      { chapter: 6, title: 'Can we pull the mix apart?', description: 'Separating drums, bass and voice with Demucs, then repeating the drum and bass tests.' },
      { chapter: 7, title: 'From sound to notes', description: "Spotify's Basic Pitch on the separated bass, against the pitch trackers from chapter 4." },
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
      { chapter: 2, title: 'Training on a rented GPU', description: 'The settings, how long it takes and what it costs.' },
      { chapter: 3, title: 'Does it still look like jah?', description: 'New poses and outfits next to the originals: what holds, and what drifts.' },
    ],
  },
]

export const chapterLabel = (chapter?: number | null) =>
  chapter == null ? 'Note' : chapter === 0 ? 'Introduction' : `Chapter ${chapter}`
