import type { User } from './user'
import { isOperator } from './operator'

// Callouts (/voxscope/callouts): people record new voice lines for the
// fighters of Pulp Fight. Each sound has the original to listen to and one
// slot per voice. Everything is in the private R2 bucket STUDIO, under
// `callouts/`; boterie's `studio/scripts/callouts.py` puts the originals
// there and fetches the takes.

/** A take is as long as the original plus this, in seconds. */
export const EXTRA_SECONDS = 0.5

export interface CalloutVoice { id: string, name: string, face: string }
/** A move of the game as a sheet of drawings, in rows of `columns`. */
export interface CalloutMove {
  file: string
  width: number
  height: number
  columns: number
  /** When each drawing ends, in seconds from the start of the move. */
  ends: number[]
}
export interface CalloutSound {
  /** The number in the game's sound file, such as "181-0". */
  id: string
  title: string
  seconds: number
  /** Whose voice the original is. */
  from: string
  ref: string
  /** The voices that need a take of it. */
  slots: string[]
  /** By voice, the move it goes with, and when in the move the game starts the sound, in seconds. */
  acts?: Record<string, { move: string, cue: number }>
}
export interface CalloutManifest { voices: CalloutVoice[], sounds: CalloutSound[], moves?: Record<string, CalloutMove> }
export interface CalloutTake { version: string, before: boolean }
/** Takes by "<sound>/<voice>". */
export interface Callouts extends CalloutManifest { takes: Record<string, CalloutTake> }

const isId = (s: unknown): s is string => typeof s === 'string' && /^[a-z0-9][a-z0-9-]{0,39}$/.test(s)
export const isCalloutId = isId
export const isCalloutFile = (s: unknown): s is string => typeof s === 'string' && /^[a-z0-9][a-z0-9-]{0,39}\.(?:wav|webp)$/.test(s)

const isMove = (m: CalloutMove) => isCalloutFile(m?.file) && [m.width, m.height, m.columns].every(n => Number.isInteger(n) && n > 0)
  && Array.isArray(m.ends) && m.ends.length > 0 && m.ends.every((t, i) => typeof t === 'number' && t > (m.ends[i - 1] ?? 0))

export function isCalloutManifest(m: CalloutManifest): boolean {
  if (!Array.isArray(m?.voices) || !Array.isArray(m.sounds)) return false
  const known = new Set(m.voices.map(v => v?.id))
  const moves = m.moves ?? {}
  if (!Object.values(moves).every(isMove)) return false
  return m.voices.every(v => isId(v?.id) && typeof v.name === 'string' && isCalloutFile(v.face))
    && m.sounds.every(s => isId(s?.id) && typeof s.title === 'string' && s.seconds > 0 && s.seconds < 30
      && known.has(s.from) && isCalloutFile(s.ref) && Array.isArray(s.slots) && s.slots.every(v => known.has(v))
      && Object.entries(s.acts ?? {}).every(([v, a]) => known.has(v) && Object.hasOwn(moves, a?.move) && a.cue >= 0))
}

export const canRecord = (user: Pick<User, 'email' | 'githubLogin' | 'voiceAccess'> | null | undefined): boolean =>
  Boolean(user && (user.voiceAccess || isOperator(user)))
