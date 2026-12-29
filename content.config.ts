import { defineContentConfig, defineCollection, z } from '@nuxt/content'
import { noteSources } from './scripts/lib/research-notes'

export default defineContentConfig({
  collections: {
    // Notes: the published write-ups under research/, flat (no nav tree).
    notes: defineCollection({
      type: 'page',
      source: noteSources(),
      schema: z.object({
        published: z.boolean(),
        // A signed-out visitor sees the note listed, with a lock; its body
        // is not served to them.
        authRequired: z.boolean().optional(),
        // Every teaser (home section + index) shows this — required,
        // not optional, so a card is never blank.
        coverImage: z.string(),
        // Drives sort order, newest first.
        publishedAt: z.string(),
        // Place in its topic's reading order; 0 is the introduction.
        chapter: z.number().optional(),
        // From the site's one list, shared/tags.ts; the build checks them.
        tags: z.array(z.string())
      })
    })
  }
})
