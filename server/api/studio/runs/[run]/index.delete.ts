import type { StudioAmount } from '#shared/studio'

// DELETE /api/studio/runs/:run?files=<confirmed>&unarchived=<confirmed> —
// removes the run: pictures, marks and notes. boterie's archive is another
// bucket, which this site can't reach. A run with pictures for the bible stays.
export default defineEventHandler(async (event): Promise<StudioAmount> => {
  const run = studioRun(event)
  await requireOperator(event)
  const { files, clearing } = await readClearing(event, run)
  if (clearing.bible) throw createError({ statusCode: 409, statusMessage: 'It has pictures for the bible' })
  requireConfirmed(event, 'files', clearing.all.files)
  requireConfirmed(event, 'unarchived', clearing.unarchived.length)
  await deleteRunFiles(event, run, files.map(f => f.file))
  const db = usePatternsDb(event)
  await db.batch(['studio_marks', 'studio_groups', 'studio_assets'].map(t => db.prepare(`DELETE FROM ${t} WHERE run = ?`).bind(run)))
  // Last, so that a run that was only half removed is still in the list.
  await useStudioBucket(event).delete(`index/${run}`)
  return clearing.all
})
