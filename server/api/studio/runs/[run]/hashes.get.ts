// GET /api/studio/runs/:run/hashes — the MD5 of every file, for boterie's
// script: it finds which studio file a clip on Marco's computer is.
export default defineEventHandler(async (event): Promise<Record<string, string>> => {
  const run = studioRun(event)
  await requireStudioToken(event, 'manage', run)
  const base = `runs/${run}/`
  const files = await listStudio(useStudioBucket(event), `${base}tries/`)
  return Object.fromEntries(files.map(o => [o.key.slice(base.length), o.etag]))
})
