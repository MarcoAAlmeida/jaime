import type { StudioManifest, StudioRunSummary } from '#shared/studio'
import { drawingOf } from '#shared/studio'

interface Stored { tries: string[], bytes: number }
interface Marked { run: string, accepted: number, rejected: number, preview: string | null }

async function listAll(bucket: R2Bucket, prefix: string, include?: ('customMetadata')[]): Promise<R2Object[]> {
  const objects: R2Object[] = []
  let cursor: string | undefined
  do {
    const page = await bucket.list({ prefix, cursor, include })
    objects.push(...page.objects)
    cursor = page.truncated ? page.cursor : undefined
  } while (cursor)
  return objects
}

/** Runs created before the index kept the kind have it only in their manifest. */
async function kindOf(bucket: R2Bucket, run: string, known?: string): Promise<StudioRunSummary['kind']> {
  const kind = known ?? (await (await bucket.get(`runs/${run}/manifest.json`))?.json<StudioManifest>())?.kind
  return kind === 'pictures' ? 'pictures' : 'moves'
}

// GET /api/studio/runs — every run with its figures, newest first.
export default defineEventHandler(async (event): Promise<StudioRunSummary[]> => {
  await requireOperator(event)
  const bucket = useStudioBucket(event)
  const [index, files, marks] = await Promise.all([
    // One small object per run holds its title, date and kind.
    listAll(bucket, 'index/', ['customMetadata']),
    listAll(bucket, 'runs/'),
    // An accepted drawing names its picture in `pick`; a picture's own mark is named after it.
    usePatternsDb(event).prepare(`SELECT run, SUM(verdict = 'accept') AS accepted, SUM(verdict = 'reject') AS rejected,
        MIN(CASE WHEN verdict = 'accept' THEN COALESCE(pick, 'tries/' || substr(item, length('picture/') + 1)) END) AS preview
      FROM studio_marks WHERE verdict IS NOT NULL AND (item LIKE 'drawing/%' OR item LIKE 'picture/%') GROUP BY run`).all<Marked>(),
  ])

  const stored = new Map<string, Stored>()
  for (const o of files) {
    const [, run = '', ...rest] = o.key.split('/')
    const s = stored.get(run) ?? { tries: [], bytes: 0 }
    s.bytes += o.size
    if (rest[0] === 'tries') s.tries.push(rest.join('/'))
    stored.set(run, s)
  }
  const marked = new Map(marks.results.map(m => [m.run, m]))

  const runs = await Promise.all(index.map(async (o): Promise<StudioRunSummary> => {
    const run = o.key.slice('index/'.length)
    const { tries, bytes } = stored.get(run) ?? { tries: [], bytes: 0 }
    const m = marked.get(run)
    const kind = await kindOf(bucket, run, o.customMetadata?.kind)
    return {
      run,
      title: decodeURIComponent(o.customMetadata?.title ?? ''),
      createdAt: o.customMetadata?.createdAt ?? '',
      kind,
      pictures: tries.length,
      items: kind === 'pictures' ? tries.length : new Set(tries.map(drawingOf)).size,
      accepted: m?.accepted ?? 0,
      rejected: m?.rejected ?? 0,
      bytes,
      preview: m?.preview && tries.includes(m.preview) ? m.preview : tries[0] ?? null,
    }
  }))
  return runs.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
})
