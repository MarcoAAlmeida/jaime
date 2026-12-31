import type { StudioFoundState, StudioKind } from '#shared/studio'
import { searchAssets } from '../../studio/assets'

const KINDS: unknown[] = ['picture', 'film', 'sound'] satisfies StudioKind[]
const STATES: unknown[] = ['accepted', 'undecided', 'rejected'] satisfies StudioFoundState[]
const MAX = 100

// GET /api/studio/search?q=ryo kick&kind=film&state=accepted&limit=24&offset=0 —
// the files whose name, group, session, tags, characters or prompt have every
// word, for Marco and for boterie's script.
export default defineEventHandler(async (event) => {
  await requireStudioReader(event, EVERY_RUN)
  const { q = '', kind = null, state = null, limit = 24, offset = 0 } = getQuery(event)
  const isCount = (n: number, max: number) => Number.isInteger(n) && n >= 0 && n <= max
  if (typeof q !== 'string' || q.length > 200 || (kind !== null && !KINDS.includes(kind)) || (state !== null && !STATES.includes(state))
    || !isCount(Number(limit), MAX) || !isCount(Number(offset), 1e6))
    throw createError({ statusCode: 400, statusMessage: 'Not a search' })
  return await searchAssets(usePatternsDb(event), { text: q, kind: kind as StudioKind | null, state: state as StudioFoundState | null, limit: Number(limit), offset: Number(offset) })
})
