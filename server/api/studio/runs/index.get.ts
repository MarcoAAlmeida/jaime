import type { StudioManifest, StudioMark, StudioRunSummary } from '#shared/studio'
import { acceptedFile, drawingOf, pictureItem } from '#shared/studio'

interface Stored { tries: string[], bytes: number, first: Date }
type Mark = Pick<StudioMark, 'item' | 'verdict' | 'pick'> & { run: string }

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
    listStudio(bucket, 'index/', ['customMetadata']),
    listStudio(bucket, 'runs/'),
    usePatternsDb(event).prepare(`SELECT run, item, verdict, pick FROM studio_marks
      WHERE verdict IS NOT NULL AND (item LIKE 'drawing/%' OR item LIKE 'picture/%') ORDER BY item`).all<Mark>(),
  ])

  const stored = new Map<string, Stored>()
  for (const o of files) {
    const [, run = '', ...rest] = o.key.split('/')
    const s = stored.get(run) ?? { tries: [], bytes: 0, first: o.uploaded }
    s.bytes += o.size
    if (o.uploaded < s.first) s.first = o.uploaded
    if (rest[0] === 'tries') s.tries.push(rest.join('/'))
    stored.set(run, s)
  }
  const marked = new Map<string, Mark[]>()
  for (const m of marks.results) marked.set(m.run, [...(marked.get(m.run) ?? []), m])

  // Files without an index entry take space too (a machine that kept sending
  // after its run was deleted), so they are listed under the run's name.
  const about = new Map(index.map(o => [o.key.slice('index/'.length), o.customMetadata]))
  const runs = await Promise.all([...new Set([...about.keys(), ...stored.keys()])].map(async (run): Promise<StudioRunSummary> => {
    const { tries, bytes, first } = stored.get(run) ?? { tries: [], bytes: 0, first: null }
    const meta = about.get(run)
    const own = marked.get(run) ?? []
    const verdicts = new Set(own.map(m => m.item))
    const kind = await kindOf(bucket, run, meta?.kind)
    const items = new Set(tries.map(f => kind === 'pictures' ? pictureItem(f) : `drawing/${drawingOf(f)}`))
    const there = new Set(tries)
    const accepted = own.filter(m => m.verdict === 'accept')
    return {
      run,
      title: decodeURIComponent(meta?.title ?? '') || run,
      createdAt: meta?.createdAt ?? first?.toISOString() ?? '',
      kind,
      pictures: tries.length,
      waiting: [...items].filter(i => !verdicts.has(i)).length,
      accepted: accepted.length,
      rejected: own.length - accepted.length,
      bytes,
      preview: accepted.map(acceptedFile).find(f => there.has(f)) ?? tries[0] ?? null,
    }
  }))
  return runs.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
})
