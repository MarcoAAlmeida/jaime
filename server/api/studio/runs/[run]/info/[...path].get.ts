import type { StudioInfo } from '#shared/studio'
import { isRunFile } from '#shared/studio'

// GET /api/studio/runs/:run/info/tries/… — how a picture, film or sound was
// made; an empty answer (204) when nobody has told.
export default defineEventHandler(async (event): Promise<StudioInfo | null> => {
  const run = studioRun(event)
  await requireStudioReader(event, run)
  const path = getRouterParam(event, 'path')
  if (!isRunFile(path)) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  return await (await useStudioBucket(event).get(infoKey(run, path)))?.json<StudioInfo>() ?? null
})
