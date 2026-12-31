import type { StudioChannel, StudioManifest, StudioMark, StudioRun } from '#shared/studio'

// GET /api/studio/runs/:run — the manifest, the tries uploaded so far and
// Marco's marks.
export default defineEventHandler(async (event): Promise<StudioRun> => {
  const run = studioRun(event)
  await requireStudioReader(event, run)
  const bucket = useStudioBucket(event)
  const manifest = await bucket.get(`runs/${run}/manifest.json`)
  if (!manifest) throw createError({ statusCode: 404, statusMessage: 'Not Found' })

  const base = `runs/${run}/`
  const tries: string[] = []
  let cursor: string | undefined
  do {
    const page = await bucket.list({ prefix: `${base}tries/`, cursor })
    tries.push(...page.objects.map(o => o.key.slice(base.length)))
    cursor = page.truncated ? page.cursor : undefined
  } while (cursor)

  const marks = await usePatternsDb(event)
    .prepare('SELECT item, verdict, pick, note, youtube, tiktok, bible FROM studio_marks WHERE run = ? ORDER BY item')
    .bind(run).all<Omit<StudioMark, StudioChannel> & Record<StudioChannel, number>>()
  return { run, manifest: await manifest.json<StudioManifest>(), tries, marks: marks.results.map(m => ({ ...m, youtube: Boolean(m.youtube), tiktok: Boolean(m.tiktok), bible: Boolean(m.bible) })) }
})
