import { SELF, env } from 'cloudflare:test'
import { beforeEach, describe, expect, it } from 'vitest'
import { issueToken } from '../server/auth/tokens'
import { findOrCreateUser } from '../server/auth/users'
import { studioToken } from '../server/studio/tokens'

const db = env.PATTERNS_DB
const RUN = 'dalva-test'
const FILE = 'tries/1/a.png'
const MANIFEST = {
  title: 'Dalva é mascarada', createdAt: '2026-12-27T17:00:00Z',
  drawings: [{ id: '1', label: '0,0', axis: [512, 990], scale: 2.3, refs: {} }],
  moves: [{ id: '0', title: 'Stance', frames: [{ drawing: '1', ticks: 6 }] }],
}

beforeEach(async () => {
  await db.batch(['sessions', 'auth_tokens', 'users', 'studio_marks'].map(t => db.prepare(`DELETE FROM ${t}`)))
  const { objects } = await env.STUDIO.list()
  if (objects.length) await env.STUDIO.delete(objects.map(o => o.key))
})

async function signIn(email: string): Promise<string> {
  const user = await findOrCreateUser(db, email)
  const raw = await issueToken(db, user.id)
  const res = await SELF.fetch(`https://jaime.stream/auth/callback?token=${raw}`, { redirect: 'manual' })
  return (res.headers.get('set-cookie') ?? '').split(';')[0]!
}
const operator = () => signIn('marcoalmeida.dev.br@gmail.com')

function call(path: string, headers: Record<string, string> = {}, method = 'GET', body?: BodyInit) {
  return SELF.fetch(`https://jaime.stream/api/studio/runs${path}`, { method, headers, body })
}
async function bearer(scope: 'add' | 'manage', run = RUN) {
  return { authorization: `Bearer ${await studioToken('test-studio-secret', scope, run)}` }
}
const png = new Uint8Array([137, 80, 78, 71])
const upload = async (path = FILE, headers?: Record<string, string>, body = png) =>
  call(`/${RUN}/files/${path}`, headers ?? await bearer('add'), 'PUT', body)
const create = async () => call(`/${RUN}/manifest`, { ...await bearer('manage'), 'content-type': 'application/json' }, 'PUT', JSON.stringify(MANIFEST))

describe('a machine adding pictures', () => {
  it('adds one, and a retry keeps the first', async () => {
    expect((await upload()).status).toBe(201)
    expect((await upload(FILE, undefined, new Uint8Array([1, 2]))).status).toBe(200)
    const kept = await env.STUDIO.get(`runs/${RUN}/${FILE}`)
    expect(new Uint8Array(await kept!.arrayBuffer())).toEqual(png)
  })

  it('is refused without a token, or with one for another run or scope', async () => {
    for (const h of [{}, await bearer('add', 'other'), await bearer('manage')])
      expect((await upload(FILE, h)).status).toBe(404)
  })

  it('cannot write outside the picture folders', async () => {
    for (const p of ['manifest.json', 'tries/1/a.html', 'other/1/a.png', 'tries/%2e%2e/%2e%2e/x.png'])
      expect((await upload(p)).status, p).toBeGreaterThanOrEqual(400)
    expect((await env.STUDIO.list()).objects).toHaveLength(0)
  })

  it('cannot read or change the run', async () => {
    await create()
    const h = await bearer('add')
    expect((await call(`/${RUN}`, h)).status).toBe(404)
    expect((await call(`/${RUN}/manifest`, h, 'PUT', '{}')).status).toBe(404)
  })
})

describe('reviewing a run', () => {
  it('the operator lists it, opens it, sees a picture and marks it', async () => {
    expect((await create()).status).toBe(200)
    await upload()
    const cookie = await operator()
    expect(await (await call('', { cookie })).json()).toEqual([{ run: RUN, title: MANIFEST.title, createdAt: MANIFEST.createdAt }])

    const pic = await call(`/${RUN}/files/${FILE}`, { cookie })
    expect(pic.headers.get('content-type')).toBe('image/png')
    expect(new Uint8Array(await pic.arrayBuffer())).toEqual(png)

    const mark = { item: 'drawing/1', verdict: 'accept', pick: FILE, note: 'good hands' }
    const save = (m: object) => call(`/${RUN}/marks`, { cookie, 'content-type': 'application/json' }, 'PUT', JSON.stringify(m))
    expect((await save(mark)).status).toBe(200)
    // Marco's machine reads the marks with its own token.
    const run = await (await call(`/${RUN}`, await bearer('manage'))).json()
    expect(run).toMatchObject({ tries: [FILE], marks: [mark], manifest: MANIFEST })

    await save({ item: 'drawing/1', verdict: null, pick: null, note: '' })
    expect(await (await call(`/${RUN}`, { cookie })).json()).toMatchObject({ marks: [] })
    expect((await save({ item: 'nonsense', verdict: 'accept' })).status).toBe(400)
  })

  it('anyone else gets a 404 everywhere', async () => {
    await create()
    await upload()
    for (const headers of [{}, { cookie: await signIn('nobody@example.com') }] as Record<string, string>[]) {
      for (const p of ['', `/${RUN}`, `/${RUN}/files/${FILE}`]) expect((await call(p, headers)).status, p).toBe(404)
      expect((await call(`/${RUN}/marks`, { ...headers, 'content-type': 'application/json' }, 'PUT', '{"item":"drawing/1"}')).status).toBe(404)
    }
  })

  it('refuses a manifest whose move uses an unknown drawing', async () => {
    const bad = { ...MANIFEST, drawings: [] }
    const res = await call(`/${RUN}/manifest`, { ...await bearer('manage'), 'content-type': 'application/json' }, 'PUT', JSON.stringify(bad))
    expect(res.status).toBe(400)
  })
})
