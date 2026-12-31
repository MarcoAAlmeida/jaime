import type { StudioMark, StudioWish } from '#shared/studio'
import { acceptedFile } from '#shared/studio'

// GET /api/studio/wishes — the films of every run that Marco wants on
// YouTube or TikTok, and the pictures he marked for the bible, for him and for boterie's script.
export default defineEventHandler(async (event): Promise<StudioWish[]> => {
  await requireStudioReader(event, EVERY_RUN)
  const { results } = await usePatternsDb(event)
    .prepare('SELECT run, item, verdict, pick, note, youtube, tiktok, bible, updated_at FROM studio_marks WHERE youtube = 1 OR tiktok = 1 OR bible = 1 ORDER BY run, item')
    .all<Pick<StudioMark, 'item' | 'verdict' | 'pick' | 'note'> & { run: string, youtube: number, tiktok: number, bible: number, updated_at: string }>()
  return results.map(m => ({
    run: m.run, file: acceptedFile(m), verdict: m.verdict, note: m.note, youtube: Boolean(m.youtube), tiktok: Boolean(m.tiktok), bible: Boolean(m.bible), updatedAt: m.updated_at,
  }))
})
