import type { StudioRunSummary } from '#shared/studio'

// GET /api/studio/runs — every run, newest first.
export default defineEventHandler(async (event): Promise<StudioRunSummary[]> => {
  await requireOperator(event)
  const bucket = useStudioBucket(event)
  const runs: StudioRunSummary[] = []
  let cursor: string | undefined
  do {
    // One small object per run holds what the list shows.
    const page = await bucket.list({ prefix: 'index/', cursor, include: ['customMetadata'] })
    for (const o of page.objects) {
      runs.push({
        run: o.key.slice('index/'.length),
        title: decodeURIComponent(o.customMetadata?.title ?? ''),
        createdAt: o.customMetadata?.createdAt ?? '',
      })
    }
    cursor = page.truncated ? page.cursor : undefined
  } while (cursor)
  return runs.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
})
