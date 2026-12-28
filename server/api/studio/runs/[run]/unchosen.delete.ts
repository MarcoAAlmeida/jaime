import type { StudioAmount } from '#shared/studio'
import { unchosenFiles } from '../../../../studio/clearing'

// DELETE /api/studio/runs/:run/unchosen?files=<confirmed> — removes the
// other tries of drawings with an accepted one. Marks and notes stay.
export default defineEventHandler(async (event): Promise<StudioAmount> => {
  const run = studioRun(event)
  await requireOperator(event)
  const { files, marks, clearing } = await readClearing(event, run)
  requireConfirmed(event, 'files', clearing.unchosen.files)
  await deleteRunFiles(event, run, unchosenFiles(files, marks).map(f => f.file))
  return clearing.unchosen
})
