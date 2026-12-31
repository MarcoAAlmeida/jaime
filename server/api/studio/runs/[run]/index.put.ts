import type { StudioInfo, StudioManifest } from '#shared/studio'
import { isRunFile } from '#shared/studio'
import { indexAssets, indexGroups } from '../../../../studio/assets'

// PUT /api/studio/runs/:run — writes the run's rows for the search again,
// from what is stored: for a run made before there was a search, or to repair
// one. It also moves recipes that are still files (info/<file>.json) into the rows.
export default defineEventHandler(async (event) => {
  const run = studioRun(event)
  await requireStudioToken(event, 'manage', run)
  const bucket = useStudioBucket(event)
  const db = usePatternsDb(event)
  const base = `runs/${run}/`
  const manifest = await bucket.get(`${base}manifest.json`)
  if (!manifest) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  await indexGroups(db, run, await manifest.json<StudioManifest>())

  const objects = await listStudio(bucket, base)
  const tries = objects.map(o => ({ file: o.key.slice(base.length), uploaded: o.uploaded })).filter(o => o.file.startsWith('tries/') && isRunFile(o.file))
  await indexAssets(db, run, tries)
  const there = new Map(tries.map(t => [t.file, t.uploaded]))
  const old = objects.map(o => o.key).filter(k => k.startsWith(`${base}info/`))
  for (let i = 0; i < old.length; i += 50) {
    const part = old.slice(i, i + 50)
    const recipes = await Promise.all(part.map(async (key) => {
      const file = key.slice(`${base}info/`.length, -'.json'.length)
      const uploaded = there.get(file)
      const recipe = uploaded && await (await bucket.get(key))?.json<StudioInfo>()
      return recipe ? [{ file, uploaded, recipe }] : [] // its file is gone, so the recipe goes too
    }))
    await indexAssets(db, run, recipes.flat())
    await bucket.delete(part)
  }
  return { files: tries.length, recipes: old.length }
})
