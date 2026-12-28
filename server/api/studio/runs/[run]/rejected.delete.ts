import type { StudioAmount } from '#shared/studio'
import { rejectedFiles } from '../../../../studio/clearing'

// DELETE /api/studio/runs/:run/rejected?files=<confirmed> — removes the
// rejected pictures. Marks and notes stay.
export default defineEventHandler(async (event): Promise<StudioAmount> => {
  const run = studioRun(event)
  await requireOperator(event)
  const { files, marks, clearing } = await readClearing(event, run)
  requireConfirmed(event, 'files', clearing.rejected.files)
  await deleteRunFiles(event, run, rejectedFiles(files, marks).map(f => f.file))
  return clearing.rejected
})
