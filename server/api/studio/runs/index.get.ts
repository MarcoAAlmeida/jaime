import type { StudioRunEntry } from '#shared/studio'

// GET /api/studio/runs — every run by name, newest first. It doesn't look at
// their files, so it stays quick; /api/studio/details has the figures.
export default defineEventHandler(async (event): Promise<StudioRunEntry[]> => {
  await requireStudioReader(event, EVERY_RUN)
  const bucket = useStudioBucket(event)
  const [index, folders] = await Promise.all([
    // One small object per run holds its title, date and kind.
    listStudio(bucket, 'index/', ['customMetadata']),
    listStudioRuns(bucket),
  ])
  // Files without an index entry take space too (a machine that kept sending
  // after its run was deleted), so they are listed under the run's name.
  const about = new Map(index.map(o => [o.key.slice('index/'.length), o.customMetadata]))
  const runs = await Promise.all([...new Set([...about.keys(), ...folders])].map(run => studioEntry(bucket, run, about.get(run))))
  return runs.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
})
