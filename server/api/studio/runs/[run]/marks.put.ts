import type { StudioChannel, StudioMark } from '#shared/studio'
import { channelsFor, isMarkItem, isRunFile } from '#shared/studio'

const CHANNELS: StudioChannel[] = ['youtube', 'tiktok', 'bible']

// PUT /api/studio/runs/:run/marks { item, verdict, pick, note, youtube, tiktok, bible } —
// saves one mark; an empty one is removed. A channel that isn't given stays as it is.
export default defineEventHandler(async (event) => {
  const run = studioRun(event)
  await requireOperator(event)
  const b = await readBody<Partial<StudioMark>>(event)
  const verdict = b?.verdict ?? null
  const pick = b?.pick ?? null
  const note = b?.note ?? ''
  if (!isMarkItem(b?.item) || ![null, 'accept', 'reject'].includes(verdict)
    || (pick !== null && !isRunFile(pick)) || typeof note !== 'string' || note.length > 4000
    || !CHANNELS.every(c => b![c] === undefined || b![c] === false || (b![c] === true && channelsFor(b!.item!).includes(c))))
    throw createError({ statusCode: 400, statusMessage: 'Not a mark' })

  const db = usePatternsDb(event)
  const wishes = CHANNELS.map(c => b[c] === undefined ? null : Number(b[c]))
  await db.batch([
    db.prepare(`INSERT INTO studio_marks (run, item, verdict, pick, note, updated_at, youtube, tiktok, bible) VALUES (?1, ?2, ?3, ?4, ?5, ?6, coalesce(?7, 0), coalesce(?8, 0), coalesce(?9, 0))
      ON CONFLICT (run, item) DO UPDATE SET verdict = excluded.verdict, pick = excluded.pick, note = excluded.note, updated_at = excluded.updated_at,
        youtube = coalesce(?7, youtube), tiktok = coalesce(?8, tiktok), bible = coalesce(?9, bible)`)
      .bind(run, b.item, verdict, pick, note.trim() ? note : '', new Date().toISOString(), ...wishes),
    db.prepare(`DELETE FROM studio_marks WHERE run = ? AND item = ? AND verdict IS NULL AND pick IS NULL AND note = '' AND youtube = 0 AND tiktok = 0 AND bible = 0`)
      .bind(run, b.item),
  ])
  return { ok: true }
})
