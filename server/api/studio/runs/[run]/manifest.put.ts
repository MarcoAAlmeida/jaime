import type { StudioGroup, StudioManifest } from '#shared/studio'
import { isCharacter, isGroupId, isRunFile } from '#shared/studio'
import { tagProblems } from '#shared/tags'
import { indexGroups } from '../../../../studio/assets'

const isName = (s: unknown) => typeof s === 'string' && /^[A-Za-z0-9._-]{1,64}$/.test(s)

const isText = (s: unknown) => typeof s === 'string'
const isGroup = (g: StudioGroup) => isGroupId(g?.id) && isText(g.title)
  && (g.refs === undefined || (Array.isArray(g.refs) && g.refs.every(r => isText(r?.label) && isRunFile(r.file))))
  && (g.variants === undefined || (Array.isArray(g.variants) && g.variants.every(v => isGroupId(v?.id) && isText(v.label))))
  && (g.names === undefined || (typeof g.names === 'object' && g.names !== null && !Array.isArray(g.names) && Object.values(g.names).every(isText)))

/** What is wrong with the tags and characters of the run or one of its groups. None at all is allowed. */
function labelProblems({ tags, characters }: Pick<StudioGroup, 'tags' | 'characters'>): string[] {
  if ([tags, characters].some(l => l !== undefined && (!Array.isArray(l) || !l.every(isText)))) return ['tags and characters are lists of words']
  return [...(tags?.length ? tagProblems(tags) : []), ...(characters ?? []).filter(c => !isCharacter(c)).map(c => `"${c}" can't be a character's name: use a-z, 0-9 and -`)]
}

/** The kind says which contents the run has; the other kind's must be absent. */
function fitsKind(m: StudioManifest): boolean {
  if (m.kind === undefined || m.kind === 'moves') return m.groups === undefined
  return m.kind === 'pictures' && !m.drawings.length && !m.moves.length
    && Array.isArray(m.groups) && m.groups.length > 0 && m.groups.every(isGroup)
    && new Set(m.groups.map(g => g.id)).size === m.groups.length
}

// PUT /api/studio/runs/:run/manifest — creates a run or replaces its
// manifest. Pictures and marks stay.
export default defineEventHandler(async (event) => {
  const run = studioRun(event)
  await requireStudioToken(event, 'manage', run)
  const m = await readBody<StudioManifest>(event)
  if (typeof m?.title !== 'string' || typeof m.createdAt !== 'string'
    || !Array.isArray(m.drawings) || !Array.isArray(m.moves)
    || !m.drawings.every(d => isName(d?.id)) || !m.moves.every(v => isName(v?.id) && Array.isArray(v.frames)))
    throw createError({ statusCode: 400, statusMessage: 'Not a studio manifest' })
  if (!fitsKind(m))
    throw createError({ statusCode: 400, statusMessage: 'The contents don\'t fit the kind of run' })
  const problems = [m, ...m.groups ?? []].flatMap(labelProblems)
  if (problems.length) throw createError({ statusCode: 400, statusMessage: 'Wrong tags', message: [...new Set(problems)].join('; ') })
  const known = new Set(m.drawings.map(d => d.id))
  if (!m.moves.every(v => v.frames.every(f => known.has(f.drawing))))
    throw createError({ statusCode: 400, statusMessage: 'A move uses an unknown drawing' })

  const bucket = useStudioBucket(event)
  await bucket.put(`runs/${run}/manifest.json`, JSON.stringify(m), { httpMetadata: { contentType: 'application/json' } })
  await bucket.put(`index/${run}`, '', { customMetadata: { title: encodeURIComponent(m.title.slice(0, 200)), createdAt: m.createdAt, kind: m.kind ?? 'moves' } })
  await indexGroups(usePatternsDb(event), run, m)
  return { ok: true }
})
