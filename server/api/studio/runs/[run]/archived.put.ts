import { isRunFile } from '#shared/studio'

const isKey = (s: unknown) => typeof s === 'string' && /^[\w./-]{1,300}$/.test(s)

// PUT /api/studio/runs/:run/archived { files, keys } — boterie's script says
// which pictures it has put in the R2 archive, and in which objects.
export default defineEventHandler(async (event) => {
  const run = studioRun(event)
  await requireStudioToken(event, 'manage', run)
  const b = await readBody<{ files?: unknown[], keys?: unknown[] }>(event)
  if (!Array.isArray(b?.files) || !b.files.every(isRunFile) || !Array.isArray(b.keys) || !b.keys.every(isKey))
    throw createError({ statusCode: 400, statusMessage: 'Not a list of archived pictures' })
  const bucket = useStudioBucket(event)
  const key = `runs/${run}/archive.json`
  const old = await (await bucket.get(key))?.json<{ files: string[], keys: string[] }>()
  const files = [...new Set([...(old?.files ?? []), ...b.files])]
  await bucket.put(key, JSON.stringify({ files, keys: [...new Set([...(old?.keys ?? []), ...b.keys])] }), { httpMetadata: { contentType: 'application/json' } })
  return { archived: files.length }
})
