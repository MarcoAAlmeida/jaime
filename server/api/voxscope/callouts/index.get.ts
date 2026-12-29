import type { Callouts } from '#shared/callouts'

// GET /api/voxscope/callouts — the sounds to record, and the takes there are.
export default defineEventHandler(async (event): Promise<Callouts> => {
  await requireCallouts(event)
  const [manifest, stored] = await Promise.all([calloutManifest(event), listStudio(useStudioBucket(event), CALLOUT_TAKES)])
  const names = new Map(stored.map(o => [o.key.slice(CALLOUT_TAKES.length, -'.wav'.length), o.etag]))
  const takes: Callouts['takes'] = {}
  // Only the slots on the list: a take stays when its sound is taken off.
  for (const name of manifest.sounds.flatMap(s => s.slots.map(v => `${s.id}/${v}`))) {
    const version = names.get(name)
    if (version) takes[name] = { version, before: names.has(`${name}.before`) }
  }
  return { ...manifest, takes }
})
