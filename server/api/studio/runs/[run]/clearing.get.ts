import type { StudioClearing } from '#shared/studio'

// GET /api/studio/runs/:run/clearing — what clearing the run would remove.
export default defineEventHandler(async (event): Promise<StudioClearing> => {
  const run = studioRun(event)
  await requireStudioReader(event, run)
  return (await readClearing(event, run)).clearing
})
