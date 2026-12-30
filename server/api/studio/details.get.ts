import type { StudioRunSummary } from '#shared/studio'
import { isRunId, MAX_DETAILS } from '#shared/studio'

// GET /api/studio/details?runs=a,b — the figures of a few runs. One that is
// gone by now is left out.
export default defineEventHandler(async (event): Promise<StudioRunSummary[]> => {
  await requireOperator(event)
  const runs = [...new Set(String(getQuery(event).runs ?? '').split(','))]
  if (runs.length > MAX_DETAILS || !runs.every(isRunId))
    throw createError({ statusCode: 400, statusMessage: `Ask for 1 to ${MAX_DETAILS} runs` })
  return (await Promise.all(runs.map(run => studioSummary(event, run)))).filter(r => r !== null)
})
