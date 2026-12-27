import type { StudioManifest } from '#shared/studio'

const isName = (s: unknown) => typeof s === 'string' && /^[A-Za-z0-9._-]{1,64}$/.test(s)

// PUT /api/studio/runs/:run/manifest — creates a run or replaces its
// manifest. Pictures and marks stay.
export default defineEventHandler(async (event) => {
  const run = studioRun(event)
  await requireStudioToken(event, 'manage', run)
  const m = await readBody<StudioManifest>(event)
  if (typeof m?.title !== 'string' || typeof m.createdAt !== 'string'
    || !Array.isArray(m.drawings) || !Array.isArray(m.moves)
    || !m.drawings.every(d => isName(d?.id)) || !m.moves.every(v => isName(v?.id) && Array.isArray(v.frames)))
    throw createError({ statusCode: 400, statusMessage: 'Not a studio manifest' })
  const known = new Set(m.drawings.map(d => d.id))
  if (!m.moves.every(v => v.frames.every(f => known.has(f.drawing))))
    throw createError({ statusCode: 400, statusMessage: 'A move uses an unknown drawing' })

  const bucket = useStudioBucket(event)
  await bucket.put(`runs/${run}/manifest.json`, JSON.stringify(m), { httpMetadata: { contentType: 'application/json' } })
  await bucket.put(`index/${run}`, '', { customMetadata: { title: encodeURIComponent(m.title.slice(0, 200)), createdAt: m.createdAt } })
  return { ok: true }
})
