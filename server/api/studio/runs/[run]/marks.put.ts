import type { StudioMark } from '#shared/studio'
import { isMarkItem, isRunFile } from '#shared/studio'

// PUT /api/studio/runs/:run/marks { item, verdict, pick, note } — saves one
// mark; an empty one is removed.
export default defineEventHandler(async (event) => {
  const run = studioRun(event)
  await requireOperator(event)
  const b = await readBody<Partial<StudioMark>>(event)
  const verdict = b?.verdict ?? null
  const pick = b?.pick ?? null
  const note = b?.note ?? ''
  if (!isMarkItem(b?.item) || ![null, 'accept', 'reject'].includes(verdict)
    || (pick !== null && !isRunFile(pick)) || typeof note !== 'string' || note.length > 4000)
    throw createError({ statusCode: 400, statusMessage: 'Not a mark' })

  const db = usePatternsDb(event)
  if (!verdict && !pick && !note.trim()) {
    await db.prepare('DELETE FROM studio_marks WHERE run = ? AND item = ?').bind(run, b.item).run()
  }
  else {
    await db.prepare(`INSERT INTO studio_marks (run, item, verdict, pick, note, updated_at) VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT (run, item) DO UPDATE SET verdict = excluded.verdict, pick = excluded.pick, note = excluded.note, updated_at = excluded.updated_at`)
      .bind(run, b.item, verdict, pick, note, new Date().toISOString()).run()
  }
  return { ok: true }
})
