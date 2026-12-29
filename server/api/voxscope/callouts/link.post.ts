import { randomToken } from '../../../auth/crypto'

// POST /api/voxscope/callouts/link — makes a link; the one before stops working.
export default defineEventHandler(async (event) => {
  await requireOperator(event)
  const key = randomToken(18)
  await useStudioBucket(event).put(CALLOUT_LINK, key)
  return { key }
})
