import { isFilm, isRunFile, isSound } from '#shared/studio'

const MB = 1024 * 1024
const TYPES: Record<string, string> = {
  png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', mp4: 'video/mp4', webm: 'video/webm',
  wav: 'audio/wav', mp3: 'audio/mpeg', ogg: 'audio/ogg', flac: 'audio/flac', m4a: 'audio/mp4',
}

// PUT /api/studio/runs/:run/files/<tries|refs>/… — a machine adds one
// picture, film or sound. It never changes: sending it again answers 200 and keeps
// the first, so a machine can safely retry.
export default defineEventHandler(async (event) => {
  const run = studioRun(event)
  await requireStudioToken(event, 'add', run)
  const path = getRouterParam(event, 'path')
  if (!isRunFile(path)) throw createError({ statusCode: 400, statusMessage: 'Not a picture path' })
  const MAX = (isFilm(path) || isSound(path) ? 40 : 10) * MB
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
