import type { H3Event } from 'h3'
import type { DatedMark, StoredFile } from '../studio/clearing'
import { forgetAssets } from '../studio/assets'
import { clearingOf } from '../studio/clearing'

/** What is stored for a run, its marks, and what clearing it would remove. */
export async function readClearing(event: H3Event, run: string) {
  const bucket = useStudioBucket(event)
  const base = `runs/${run}/`
  const [objects, marks, archive] = await Promise.all([
    listStudio(bucket, base),
    usePatternsDb(event).prepare('SELECT item, verdict, pick, updated_at, bible FROM studio_marks WHERE run = ?').bind(run).all<DatedMark>(),
    bucket.get(`${base}archive.json`),
  ])
  const files = objects.map((o): StoredFile => ({ file: o.key.slice(base.length), size: o.size, uploaded: o.uploaded }))
  const archived = archive ? (await archive.json<{ files: string[] }>()).files : []
  return { files, marks: marks.results, archived, clearing: clearingOf(files, marks.results, archived) }
}

/** Marco confirmed a number of files; if there are others by now, he has to look again. */
export function requireConfirmed(event: H3Event, name: string, now: number): void {
  if (getQuery(event)[name] !== String(now))
    throw createError({ statusCode: 409, statusMessage: 'The session has changed since you confirmed' })
}

/**
 * Deletes files of one run, never anything outside it. Their rows go first, so
 * that the search never finds a file that is gone; if R2 then fails, the files
 * are still listed and can be cleared again.
 */
export async function deleteRunFiles(event: H3Event, run: string, files: string[]): Promise<void> {
  const bucket = useStudioBucket(event)
  for (let i = 0; i < files.length; i += 1000) {
    const part = files.slice(i, i + 1000)
    await forgetAssets(usePatternsDb(event), run, part)
    await bucket.delete(part.map(f => `runs/${run}/${f}`))
  }
}
