// GET /api/voxscope/callouts/takes/:sound/:voice — the current take.
export default defineEventHandler(async (event) => {
  await requireCallouts(event)
  const { sound, voice } = await calloutSlot(event)
  const take = await useStudioBucket(event).get(takeKey(sound, voice))
  if (!take) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  setResponseHeaders(event, { 'content-type': 'audio/wav', 'cache-control': 'private, no-cache', 'x-content-type-options': 'nosniff' })
  return take.body
})
