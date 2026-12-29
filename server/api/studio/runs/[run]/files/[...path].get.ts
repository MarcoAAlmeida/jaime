import { isFilm, isRunFile, isSound } from '#shared/studio'

// GET /api/studio/runs/:run/files/… — a picture, film or sound, for Marco only.
// A player asks for a film or sound in parts (Range), and needs that to skip.
export default defineEventHandler(async (event) => {
  const run = studioRun(event)
  await requireStudioReader(event, run)
  const path = getRouterParam(event, 'path')
  if (!isRunFile(path)) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  const plays = isFilm(path) || isSound(path)
  const bucket = useStudioBucket(event)
  const key = `runs/${run}/${path}`

  let range: { offset: number, length: number } | undefined
  let size = 0
  const asked = plays ? /^bytes=(\d*)-(\d*)$/.exec(getRequestHeader(event, 'range') ?? '') : null
  if (asked && (asked[1] || asked[2])) {
    size = (await bucket.head(key))?.size ?? 0
    // "bytes=-500" is the last 500 bytes.
    const first = asked[1] ? Number(asked[1]) : Math.max(0, size - Number(asked[2]))
    const last = asked[1] && asked[2] ? Math.min(Number(asked[2]), size - 1) : size - 1
    if (size && first > last) {
      setResponseHeader(event, 'content-range', `bytes */${size}`)
      throw createError({ statusCode: 416, statusMessage: 'Range Not Satisfiable' })
    }
    range = { offset: first, length: last - first + 1 }
  }
  const file = await bucket.get(key, range && size ? { range } : undefined)
  if (!file) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  setResponseHeaders(event, {
    'content-type': file.httpMetadata?.contentType ?? 'application/octet-stream',
    'cache-control': 'private, max-age=31536000, immutable',
    'x-content-type-options': 'nosniff',
  })
  if (plays) setResponseHeader(event, 'accept-ranges', 'bytes')
  if (range) {
    setResponseStatus(event, 206)
    setResponseHeader(event, 'content-range', `bytes ${range.offset}-${range.offset + range.length - 1}/${size}`)
  }
  return file.body
})
