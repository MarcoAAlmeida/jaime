import type { CalloutTake } from '#shared/callouts'

const MAX = 4 * 1024 * 1024

// PUT /api/voxscope/callouts/takes/:sound/:voice — a new take (wav). The one
// it replaces is kept, once, for undo.
export default defineEventHandler(async (event): Promise<CalloutTake> => {
  await requireCallouts(event)
  const { sound, voice } = await calloutSlot(event)
  if (Number(getRequestHeader(event, 'content-length') ?? 0) > MAX) throw createError({ statusCode: 413, statusMessage: 'Too long' })
  const body = await readRawBody(event, false)
  if (!body || body.length > MAX || body.length <= 44 || body.toString('latin1', 0, 4) !== 'RIFF' || body.toString('latin1', 8, 12) !== 'WAVE')
    throw createError({ statusCode: 400, statusMessage: 'Not a wav recording' })
  const bucket = useStudioBucket(event)
  const httpMetadata = { contentType: 'audio/wav' }
  const old = await (await bucket.get(takeKey(sound, voice)))?.arrayBuffer()
  if (old) await bucket.put(beforeKey(sound, voice), old, { httpMetadata })
  const saved = await bucket.put(takeKey(sound, voice), body, { httpMetadata })
  return { version: saved.etag, before: Boolean(old) }
})
