import type { AdminUser } from '#shared/admin'
import { effectiveAccess, parseAllowlist } from '../../../auth/aiAccess'
import { setAiAccess, setVoiceAccess } from '../../../auth/users'
import { requireOperator } from '../../../utils/adminAuth'

// PATCH /api/admin/users/:id { aiAccess } or { voiceAccess } — flip a per-user
// grant: `@jah`, or recording on /voxscope/callouts.
export default defineEventHandler(async (event): Promise<AdminUser> => {
  const db = usePatternsDb(event)
  await assertPatternsMigrated(db)
  await requireOperator(event)

  const id = getRouterParam(event, 'id')
  const body = await readBody<{ aiAccess?: unknown, voiceAccess?: unknown }>(event)
  if (typeof body?.aiAccess !== 'boolean' && typeof body?.voiceAccess !== 'boolean') {
    throw createError({ statusCode: 400, statusMessage: 'aiAccess or voiceAccess (boolean) is required' })
  }
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'user id is required' })
  }

  let updated = typeof body.aiAccess === 'boolean' ? await setAiAccess(db, id, body.aiAccess) : null
  if (typeof body.voiceAccess === 'boolean') updated = await setVoiceAccess(db, id, body.voiceAccess)
  if (!updated) {
    throw createError({ statusCode: 404, statusMessage: 'Account not found' })
  }

  const raw = (event.context.cloudflare as { env?: Env & { AI_ACCESS_LOGINS?: string } } | undefined)
    ?.env?.AI_ACCESS_LOGINS
  const allowlist = parseAllowlist(raw)

  return {
    id: updated.id,
    displayName: updated.displayName,
    email: updated.email,
    githubLogin: updated.githubLogin ?? null,
    status: updated.status,
    createdAt: updated.createdAt,
    aiAccess: updated.aiAccess,
    voiceAccess: updated.voiceAccess,
    effectiveAccess: effectiveAccess(updated, allowlist),
  }
})
