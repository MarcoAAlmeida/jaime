// GET /api/voxscope/callouts/link — the shared link's key, or null. Operator only.
export default defineEventHandler(async (event) => {
  await requireOperator(event)
  return { key: await calloutKey(event) }
})
