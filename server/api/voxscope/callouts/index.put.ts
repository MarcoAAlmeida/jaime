import type { CalloutManifest } from '#shared/callouts'
import { isCalloutManifest } from '#shared/callouts'

// PUT /api/voxscope/callouts — boterie's script says which sounds to record. Takes stay.
export default defineEventHandler(async (event) => {
  await requireCalloutsScript(event)
  const m = await readBody<CalloutManifest>(event)
  if (!isCalloutManifest(m)) throw createError({ statusCode: 400, statusMessage: 'Not a list of callouts' })
  await useStudioBucket(event).put(CALLOUT_MANIFEST, JSON.stringify(m), { httpMetadata: { contentType: 'application/json' } })
  return { ok: true }
})
