import type { StudioInfo } from '#shared/studio'
import { isRunFile, isRunId } from '#shared/studio'
import { indexAssets } from '../../../../../studio/assets'

const MAX = 256 * 1024
const isText = (s: unknown) => typeof s === 'string'
const maybe = (s: unknown) => s === undefined || isText(s)
function isListOf<T>(list: T[] | undefined, fits: (x: T) => boolean) {
  return list === undefined || (Array.isArray(list) && list.length <= 500 && list.every(x => typeof x === 'object' && x !== null && fits(x)))
}

function isInfo(i: StudioInfo | null): i is StudioInfo {
  return typeof i === 'object' && i !== null && !Array.isArray(i)
    && [i.workflow, i.prompt, i.negative].every(maybe)
    && isListOf(i.resources, r => isText(r.name) && isText(r.type) && maybe(r.version) && (r.strength === undefined || typeof r.strength === 'number'))
    && isListOf(i.refs, r => isText(r.label) && (r.file === undefined || isRunFile(r.file)))
    && isListOf(i.meta, m => isText(m.label) && isText(m.value))
    && isListOf(i.parts, p => isText(p.label) && maybe(p.note) && (p.file === undefined ? p.run === undefined : isRunId(p.run) && isRunFile(p.file)))
    && (i.source === undefined || (isText(i.source?.path) && maybe(i.source.commit) && maybe(i.source.text)))
}

// PUT /api/studio/runs/:run/info/tries/… — boterie's script says how a file
// was made. Unlike the file, this can be corrected later.
export default defineEventHandler(async (event) => {
  const run = studioRun(event)
  await requireStudioToken(event, 'manage', run)
  const path = getRouterParam(event, 'path')
  const raw = await readRawBody(event) ?? ''
  if (raw.length > MAX) throw createError({ statusCode: 413, statusMessage: 'Too much information' })
  let info: StudioInfo | null = null
  try { info = JSON.parse(raw) }
  catch { /* refused below */ }
  if (!isRunFile(path) || !isInfo(info)) throw createError({ statusCode: 400, statusMessage: 'Not a file\'s information' })
  // Only for a file that is there: a cleared one must not come back to the search.
  const stored = path.startsWith('tries/') ? await useStudioBucket(event).head(`runs/${run}/${path}`) : null
  if (!stored) throw createError({ statusCode: 404, statusMessage: 'That file isn\'t in the run' })
  await indexAssets(usePatternsDb(event), run, [{ file: path, uploaded: stored.uploaded, recipe: info }])
  return { ok: true }
})
