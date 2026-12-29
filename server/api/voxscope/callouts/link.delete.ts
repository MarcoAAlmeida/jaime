// DELETE /api/voxscope/callouts/link — turns the shared link off.
export default defineEventHandler(async (event) => {
  await requireOperator(event)
  await useStudioBucket(event).delete(CALLOUT_LINK)
  return { key: null }
})
