import { isCalloutFile } from '#shared/callouts'

// GET /api/voxscope/callouts/files/:file — an original sound, or a fighter's face.
export default defineEventHandler(async (event) => {
  await requireCallouts(event)
  const file = getRouterParam(event, 'file')
  const stored = isCalloutFile(file) ? await useStudioBucket(event).get(calloutFileKey(file)) : null
  if (!stored) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  setResponseHeaders(event, {
    'content-type': stored.httpMetadata?.contentType ?? 'application/octet-stream',
    'cache-control': 'private, max-age=3600',
    'x-content-type-options': 'nosniff',
  })
  return stored.body
})
