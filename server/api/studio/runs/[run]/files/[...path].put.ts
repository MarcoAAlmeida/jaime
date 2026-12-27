import { isRunFile } from '#shared/studio'

const MAX = 10 * 1024 * 1024
const TYPES: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' }

// PUT /api/studio/runs/:run/files/<tries|refs>/… — a machine adds one
// picture. A picture never changes: sending it again answers 200 and keeps
// the first, so a machine can safely retry.
export default defineEventHandler(async (event) => {
  const run = studioRun(event)
  await requireStudioToken(event, 'add', run)
  const path = getRouterParam(event, 'path')
  if (!isRunFile(path)) throw createError({ statusCode: 400, statusMessage: 'Not a picture path' })
  if (Number(getRequestHeader(event, 'content-length') ?? 0) > MAX)
    throw createError({ statusCode: 413, statusMessage: 'Picture too large' })
  const body = await readRawBody(event, false)
  if (!body?.length) throw createError({ statusCode: 400, statusMessage: 'Empty picture' })
  if (body.length > MAX) throw createError({ statusCode: 413, statusMessage: 'Picture too large' })

  const saved = await useStudioBucket(event).put(`runs/${run}/${path}`, body, {
    onlyIf: { etagDoesNotMatch: '*' },
    httpMetadata: { contentType: TYPES[path.split('.').pop()!] },
  })
  setResponseStatus(event, saved ? 201 : 200)
  return { saved: Boolean(saved) }
})
