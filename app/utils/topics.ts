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
      { chapter: 2, title: 'The dataset', description: 'What the LoRA learns from, and how captions keep jah apart from his clothes and poses.' },
      { chapter: 3, title: 'Training on a rented GPU', description: 'The settings, how long it takes and what it costs.' },
      { chapter: 4, title: 'Does it still look like jah?', description: 'Sheets, illustrations and key poses, with and without the LoRA.' },
      { chapter: 5, title: 'jah around the site', description: 'Character sheets in six outfits, and illustrations for the notes.' },
      { chapter: 6, title: 'From LoRA to sprites', description: "A platformer's frames: key poses, video in between, cut out, 128 px." },
      { chapter: 7, title: "A fighter's moves", description: 'Every move a fighting game needs, in a white gi: guards, hits, falls and two supers.' },
    ],
  },
]

export const chapterLabel = (chapter?: number | null) =>
  chapter == null ? 'Note' : chapter === 0 ? 'Introduction' : `Chapter ${chapter}`
