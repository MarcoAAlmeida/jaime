import { SELF, env } from 'cloudflare:test'
import { beforeEach, describe, expect, it } from 'vitest'
import { issueToken } from '../server/auth/tokens'
import { findOrCreateUser, setVoiceAccess } from '../server/auth/users'
import { studioToken } from '../server/studio/tokens'

const db = env.PATTERNS_DB
const MANIFEST = {
  voices: [{ id: 'king', name: 'King', face: 'king.webp' }, { id: 'dalva', name: 'Dalva', face: 'dalva.webp' }],
  sounds: [{ id: '181-0', title: 'Win', seconds: 1.2, from: 'king', ref: '181-0.wav', slots: ['dalva'] }],
}
const wav = (n: number) => new Uint8Array([...new TextEncoder().encode('RIFF0000WAVEfmt '), ...Array.from({ length: 40 }, () => n)])

beforeEach(async () => {
  await db.batch(['sessions', 'auth_tokens', 'users'].map(t => db.prepare(`DELETE FROM ${t}`)))
  const { objects } = await env.STUDIO.list()
  if (objects.length) await env.STUDIO.delete(objects.map(o => o.key))
})

async function signIn(who: 'other' | 'voice' | 'operator'): Promise<string> {
  const user = await findOrCreateUser(db, `${who}@example.com`)
  if (who === 'voice') await setVoiceAccess(db, user.id, true)
  if (who === 'operator') await db.prepare('UPDATE users SET github_login = ? WHERE id = ?').bind('MarcoAAlmeida', user.id).run()
  const res = await SELF.fetch(`https://jaime.stream/auth/callback?token=${await issueToken(db, user.id)}`, { redirect: 'manual' })
  return (res.headers.get('set-cookie') ?? '').split(';')[0]!
}
const call = (path: string, headers: Record<string, string> = {}, method = 'GET', body?: BodyInit) =>
  SELF.fetch(`https://jaime.stream/api/voxscope/callouts${path}`, { method, headers, body })
const script = async () => ({ authorization: `Bearer ${await studioToken('test-studio-secret', 'manage', 'callouts')}` })
const setUp = async (m: unknown = MANIFEST) => call('', { ...await script(), 'content-type': 'application/json' }, 'PUT', JSON.stringify(m))
const bytes = async (cookie: string) => new Uint8Array(await (await call('/takes/181-0/dalva', { cookie })).arrayBuffer())

describe('callouts', () => {
  it('are only for the operator and accounts let in', async () => {
    expect((await setUp()).status).toBe(200)
    const [other, voice, operator] = [await signIn('other'), await signIn('voice'), await signIn('operator')]
    const cases: [Record<string, string>, number][] = [[{}, 404], [{ cookie: other }, 404], [{ cookie: voice }, 200], [{ cookie: operator }, 200], [await script(), 200], [{ authorization: 'Bearer x' }, 404]]
    for (const [headers, status] of cases) {
      expect((await call('', headers)).status).toBe(status)
      expect((await call('/takes/181-0/dalva', headers, 'PUT', wav(1))).status).toBe(status)
    }
    // Recording doesn't open the rest: neither the list nor the originals can be changed.
    expect((await call('', { cookie: voice }, 'PUT', JSON.stringify(MANIFEST))).status).toBe(404)
    expect((await call('/files/181-0.wav', { cookie: voice }, 'PUT', wav(1))).status).toBe(404)
  })

  it('a new take replaces the last, and undo swaps them', async () => {
    await setUp()
    const cookie = await signIn('voice')
    const put = async (n: number) => (await call('/takes/181-0/dalva', { cookie }, 'PUT', wav(n))).json()
    const undo = () => call('/takes/181-0/dalva/undo', { cookie }, 'POST')
    expect(await put(1)).toMatchObject({ before: false })
    expect((await undo()).status).toBe(409)
    expect(await put(2)).toMatchObject({ before: true })
    await put(3)
    expect(await bytes(cookie)).toEqual(wav(3))
    expect((await undo()).status).toBe(200)
    expect(await bytes(cookie)).toEqual(wav(2))
    await undo()
    expect(await bytes(cookie)).toEqual(wav(3))
    const { takes } = await (await call('', { cookie })).json() as { takes: Record<string, object> }
    expect(Object.keys(takes)).toEqual(['181-0/dalva'])
    expect(takes['181-0/dalva']).toMatchObject({ before: true })
    await setUp({ ...MANIFEST, sounds: [] })
    expect(await (await call('', { cookie })).json()).toMatchObject({ takes: {} })
  })

  it('refuses what is not a recording, or has no slot', async () => {
    await setUp()
    const cookie = await signIn('voice')
    expect((await call('/takes/181-0/dalva', { cookie }, 'PUT', new Uint8Array(100))).status).toBe(400)
    expect((await call('/takes/181-0/king', { cookie }, 'PUT', wav(1))).status).toBe(404)
    expect((await call('/takes/999-0/dalva', { cookie }, 'PUT', wav(1))).status).toBe(404)
    expect((await call('/files/manifest.json', { cookie })).status).toBe(404)
    for (const bad of [{}, { voices: [], sounds: MANIFEST.sounds }, { ...MANIFEST, sounds: [{ ...MANIFEST.sounds[0], ref: '../x.wav' }] }, { ...MANIFEST, sounds: [{ ...MANIFEST.sounds[0], acts: { dalva: { move: 'none', cue: 0 } } }] }, { ...MANIFEST, moves: { a: { file: 'a.webp', width: 10, height: 10, columns: 1, ends: [0.2, 0.1] } } }])
      expect((await setUp(bad)).status).toBe(400)
  })

  it('the shared link lets anyone record, until it is replaced or turned off', async () => {
    await setUp()
    const operator = { cookie: await signIn('operator') }
    const voice = { cookie: await signIn('voice') }
    for (const headers of [{}, voice]) for (const method of ['GET', 'POST', 'DELETE']) expect((await call('/link', headers, method)).status).toBe(404)
    expect(await (await call('/link', operator)).json()).toEqual({ key: null })
    const make = async () => (await (await call('/link', operator, 'POST')).json() as { key: string }).key
    const open = async (key: string) => {
      const res = await SELF.fetch(`https://jaime.stream/callouts/${key}`, { redirect: 'manual' })
      expect([res.status, res.headers.get('location')]).toEqual([302, '/voxscope/callouts'])
      return (res.headers.get('set-cookie') ?? '').split(';')[0]!
    }
    expect(await open('guess')).toBe('')
    const guest = { cookie: await open(await make()) }
    expect((await call('', guest)).status).toBe(200)
    expect((await call('/takes/181-0/dalva', guest, 'PUT', wav(1))).status).toBe(200)
    expect((await call('/link', guest)).status).toBe(404)
    expect((await call('', guest, 'PUT', JSON.stringify(MANIFEST))).status).toBe(404)
    const next = { cookie: await open(await make()) }
    expect((await call('', guest)).status).toBe(404)
    expect((await call('', next)).status).toBe(200)
    await call('/link', operator, 'DELETE')
    expect((await call('', next)).status).toBe(404)
  })

  it('the operator lets an account in on /admin', async () => {
    const cookie = await signIn('operator')
    const user = await findOrCreateUser(db, 'someone@example.com')
    const patch = (body: object) => SELF.fetch(`https://jaime.stream/api/admin/users/${user.id}`, { method: 'PATCH', headers: { cookie, 'content-type': 'application/json' }, body: JSON.stringify(body) })
    expect(await (await patch({ voiceAccess: true })).json()).toMatchObject({ voiceAccess: true, aiAccess: false })
    expect(await (await patch({ aiAccess: true })).json()).toMatchObject({ voiceAccess: true, aiAccess: true })
    expect((await patch({})).status).toBe(400)
  })
})
