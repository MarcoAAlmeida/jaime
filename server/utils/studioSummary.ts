import type { H3Event } from 'h3'
import type { StudioManifest, StudioMark, StudioRunEntry, StudioRunSummary } from '#shared/studio'
import { acceptedFile, drawingOf, pictureItem } from '#shared/studio'

type Mark = Pick<StudioMark, 'item' | 'verdict' | 'pick'>

/** Title, date and kind, from a run's small index object. Runs created before it kept the kind have that only in their manifest. */
export async function studioEntry(bucket: R2Bucket, run: string, meta?: Record<string, string>): Promise<StudioRunEntry> {
  const kind = meta?.kind ?? (await (await bucket.get(`runs/${run}/manifest.json`))?.json<StudioManifest>())?.kind
  return { run, title: decodeURIComponent(meta?.title ?? '') || run, createdAt: meta?.createdAt ?? '', kind: kind === 'pictures' ? 'pictures' : 'moves' }
}

/** A run with its figures, or null if nothing of it is stored. Lists every file of the run, which is slow for thousands. */
export async function studioSummary(event: H3Event, run: string): Promise<StudioRunSummary | null> {
  const bucket = useStudioBucket(event)
  const base = `runs/${run}/`
  const [index, files, { results: marks }] = await Promise.all([
    bucket.head(`index/${run}`),
    listStudio(bucket, base),
    usePatternsDb(event).prepare(`SELECT item, verdict, pick FROM studio_marks
      WHERE run = ? AND verdict IS NOT NULL AND (item LIKE 'drawing/%' OR item LIKE 'picture/%') ORDER BY item`).bind(run).all<Mark>(),
  ])
  if (!index && !files.length) return null
  const entry = await studioEntry(bucket, run, index?.customMetadata)
  const tries = files.map(o => o.key.slice(base.length)).filter(f => f.startsWith('tries/'))
  const there = new Set(tries)
  const items = new Set(tries.map(f => entry.kind === 'pictures' ? pictureItem(f) : `drawing/${drawingOf(f)}`))
  const verdicts = new Set(marks.map(m => m.item))
  const accepted = marks.filter(m => m.verdict === 'accept')
  const first = files.reduce<Date | null>((d, o) => !d || o.uploaded < d ? o.uploaded : d, null)
  return {
    ...entry,
    createdAt: entry.createdAt || first?.toISOString() || '',
    pictures: tries.length,
    waiting: [...items].filter(i => !verdicts.has(i)).length,
    accepted: accepted.length,
    rejected: marks.length - accepted.length,
    bytes: files.reduce((sum, o) => sum + o.size, 0),
    preview: accepted.map(acceptedFile).find(f => there.has(f)) ?? tries[0] ?? null,
  }
}
