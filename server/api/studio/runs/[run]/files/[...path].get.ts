import { isRunFile } from '#shared/studio'

// GET /api/studio/runs/:run/files/… — a picture, for Marco only.
export default defineEventHandler(async (event) => {
  const run = studioRun(event)
  await requireStudioReader(event, run)
  const path = getRouterParam(event, 'path')
  const file = isRunFile(path) ? await useStudioBucket(event).get(`runs/${run}/${path}`) : null
  if (!file) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  setResponseHeaders(event, {
    'content-type': file.httpMetadata?.contentType ?? 'application/octet-stream',
    'cache-control': 'private, max-age=31536000, immutable',
    'x-content-type-options': 'nosniff',
  })
  return file.body
})
