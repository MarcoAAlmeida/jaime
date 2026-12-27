import { timingSafeEqualStrings } from '../auth/crypto'

// Machine tokens for /api/studio, derived from STUDIO_SECRET so nothing is
// stored. A rented machine only ever holds an `add` token: it can add
// pictures to one run, never read, replace or delete. `manage` (the
// manifest, reading marks) stays on Marco's machine.
export type StudioScope = 'add' | 'manage'

export async function studioToken(secret: string, scope: StudioScope, run: string): Promise<string> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const mac = await crypto.subtle.sign('HMAC', key, enc.encode(`${scope}:${run}`))
  return [...new Uint8Array(mac)].map(b => b.toString(16).padStart(2, '0')).join('')
}

export async function hasStudioToken(
  secret: string | undefined, header: string | undefined, scope: StudioScope, run: string,
): Promise<boolean> {
  if (!secret || !header?.startsWith('Bearer ')) return false
  return timingSafeEqualStrings(header.slice(7), await studioToken(secret, scope, run))
}
