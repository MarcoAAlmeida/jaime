import type { CalloutTake } from '#shared/callouts'

// POST /api/voxscope/callouts/takes/:sound/:voice/undo — swaps the take with
// the one before it, so undoing twice brings the newer one back.
export default defineEventHandler(async (event): Promise<CalloutTake> => {
  await requireCallouts(event)
  const { sound, voice } = await calloutSlot(event)
  const bucket = useStudioBucket(event)
  const [now, before] = await Promise.all([takeKey(sound, voice), beforeKey(sound, voice)].map(async key => (await bucket.get(key))?.arrayBuffer()))
  if (!now || !before) throw createError({ statusCode: 409, statusMessage: 'Nothing to undo' })
  const httpMetadata = { contentType: 'audio/wav' }
  await bucket.put(beforeKey(sound, voice), now, { httpMetadata })
  const saved = await bucket.put(takeKey(sound, voice), before, { httpMetadata })
  return { version: saved.etag, before: true }
})
