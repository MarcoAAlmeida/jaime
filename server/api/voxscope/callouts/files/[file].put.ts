import { isCalloutFile } from '#shared/callouts'

// PUT /api/voxscope/callouts/files/:file — boterie's script adds or replaces an original or a face.
export default defineEventHandler(async (event) => {
  await requireCalloutsScript(event)
  const file = getRouterParam(event, 'file')
  if (!isCalloutFile(file)) throw createError({ statusCode: 400, statusMessage: 'Not a callouts file' })
  const body = await readRawBody(event, false)
  if (!body?.length || body.length > 2 * 1024 * 1024) throw createError({ statusCode: 400, statusMessage: 'Empty or too large' })
  await useStudioBucket(event).put(calloutFileKey(file), body, { httpMetadata: { contentType: file.endsWith('.wav') ? 'audio/wav' : 'image/webp' } })
  return { ok: true }
})
