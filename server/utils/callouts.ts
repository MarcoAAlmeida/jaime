import type { CalloutManifest } from '#shared/callouts'
import type { H3Event } from 'h3'
import { canRecord, isCalloutId } from '#shared/callouts'
import { timingSafeEqualStrings } from '../auth/crypto'

const ROOT = 'callouts'
export const calloutFileKey = (file: string) => `${ROOT}/files/${file}`
export const CALLOUT_MANIFEST = `${ROOT}/manifest.json`
export const CALLOUT_TAKES = `${ROOT}/takes/`
export const takeKey = (sound: string, voice: string) => `${CALLOUT_TAKES}${sound}/${voice}.wav`
/** The take that the current one replaced, for undo. */
export const beforeKey = (sound: string, voice: string) => `${CALLOUT_TAKES}${sound}/${voice}.before.wav`

/** boterie's script, with the token `manage` for "callouts". */
export const requireCalloutsScript = (event: H3Event) => requireStudioToken(event, 'manage', ROOT)

/** The key of the link Marco shares, for people without an account. Only one works at a time. */
export const CALLOUT_LINK = `${ROOT}/link`
export const CALLOUT_COOKIE = 'callouts_key'
export async function calloutKey(event: H3Event): Promise<string | null> {
  return await (await useStudioBucket(event).get(CALLOUT_LINK))?.text() ?? null
}
export async function isCalloutKey(event: H3Event, key: string | undefined): Promise<boolean> {
  const current = key ? await calloutKey(event) : null
  return Boolean(key && current) && timingSafeEqualStrings(key!, current!)
}

/** Somebody who may record (an account let in, or the shared link), or the script; a 404 for anyone else. */
export async function requireCallouts(event: H3Event): Promise<void> {
  if (getRequestHeader(event, 'authorization')) return requireCalloutsScript(event)
  if (!canRecord(await getCurrentUser(event)) && !await isCalloutKey(event, getCookie(event, CALLOUT_COOKIE))) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
}

export async function calloutManifest(event: H3Event): Promise<CalloutManifest> {
  return await (await useStudioBucket(event).get(CALLOUT_MANIFEST))?.json<CalloutManifest>() ?? { voices: [], sounds: [] }
}

/** The sound and voice in the URL, or a 404 if there is no such slot. */
export async function calloutSlot(event: H3Event): Promise<{ sound: string, voice: string }> {
  const sound = getRouterParam(event, 'sound')
  const voice = getRouterParam(event, 'voice')
  if (!isCalloutId(sound) || !isCalloutId(voice)
    || !(await calloutManifest(event)).sounds.some(s => s.id === sound && s.slots.includes(voice)))
    throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  return { sound, voice }
}
