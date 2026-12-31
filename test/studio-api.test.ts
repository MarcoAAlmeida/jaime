import type { StudioFound } from '../shared/studio'
import { SELF, env } from 'cloudflare:test'
import { beforeEach, describe, expect, it } from 'vitest'
import { issueToken } from '../server/auth/tokens'
import { findOrCreateUser } from '../server/auth/users'
import { studioToken } from '../server/studio/tokens'
import { pictureLink, shownFile, variantOf } from '../shared/studio'

const db = env.PATTERNS_DB
const RUN = 'dalva-test'
const FILE = 'tries/1/a.png'
const MANIFEST = {
  title: 'Dalva é mascarada', createdAt: '2026-12-27T17:00:00Z',
  drawings: [{ id: '1', label: '0,0', axis: [512, 990], scale: 2.3, refs: {} }],
  moves: [{ id: '0', title: 'Stance', frames: [{ drawing: '1', ticks: 6 }] }],
}

beforeEach(async () => {
  await db.batch(['sessions', 'auth_tokens', 'users', 'studio_marks', 'studio_assets', 'studio_groups'].map(t => db.prepare(`DELETE FROM ${t}`)))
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
const details = async (cookie: string, ...runs: string[]) =>
  await (await SELF.fetch(`https://jaime.stream/api/studio/details?runs=${runs}`, { headers: { cookie } })).json()
async function bearer(scope: 'add' | 'manage', run = RUN) {
  return { authorization: `Bearer ${await studioToken('test-studio-secret', scope, run)}` }
}
const png = new Uint8Array([137, 80, 78, 71])
const upload = async (path = FILE, headers?: Record<string, string>, body = png) =>
  call(`/${RUN}/files/${path}`, headers ?? await bearer('add'), 'PUT', body)
const create = async () => call(`/${RUN}/manifest`, { ...await bearer('manage'), 'content-type': 'application/json' }, 'PUT', JSON.stringify(MANIFEST))

describe('films', () => {
  it('are stored, and served whole or in parts', async () => {
    const film = 'tries/scene/a.mp4'
    expect((await upload(film, undefined, new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]))).status).toBe(201)
    const cookie = await operator()
    const get = (range?: string, file = film) => call(`/${RUN}/files/${file}`, range ? { cookie, range } : { cookie })
    const whole = await get()
    expect([whole.status, whole.headers.get('content-type'), whole.headers.get('accept-ranges')]).toEqual([200, 'video/mp4', 'bytes'])
    expect((await whole.arrayBuffer()).byteLength).toBe(10)
    for (const [range, from, bytes] of [['bytes=2-4', '2-4', [2, 3, 4]], ['bytes=7-', '7-9', [7, 8, 9]], ['bytes=-2', '8-9', [8, 9]], ['bytes=8-99', '8-9', [8, 9]]] as const) {
      const part = await get(range)
      expect([part.status, part.headers.get('content-range')], range).toEqual([206, `bytes ${from}/10`])
      expect([...new Uint8Array(await part.arrayBuffer())], range).toEqual(bytes)
    }
    expect((await get('bytes=10-')).status).toBe(416)
    expect((await get('bytes=0-1', 'tries/scene/none.mp4')).status).toBe(404)
    expect((await call(`/${RUN}/files/${film}`, { range: 'bytes=0-1' })).status).toBe(404) // signed out
  })
})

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
    const entry = { run: RUN, title: MANIFEST.title, createdAt: MANIFEST.createdAt, kind: 'moves' }
    expect(await (await call('', { cookie })).json()).toEqual([entry])
    expect(await details(cookie, RUN, 'not-there')).toEqual([{
      ...entry,
      pictures: 1, waiting: 1, accepted: 0, rejected: 0, bytes: png.length + new TextEncoder().encode(JSON.stringify(MANIFEST)).length, preview: FILE,
    }])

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

  it('gives the details of a few runs at a time, to the operator only', async () => {
    const get = (runs: string, cookie = '') => SELF.fetch(`https://jaime.stream/api/studio/details?runs=${runs}`, { headers: { cookie } })
    expect((await get(RUN)).status).toBe(404)
    expect((await get(RUN, await signIn('nobody@example.com'))).status).toBe(404)
    const cookie = await operator()
    for (const bad of ['', '../x', 'a,b,c,d,e,f']) expect((await get(bad, cookie)).status, bad).toBe(400)
  })

  it('refuses a manifest whose move uses an unknown drawing', async () => {
    const bad = { ...MANIFEST, drawings: [] }
    const res = await call(`/${RUN}/manifest`, { ...await bearer('manage'), 'content-type': 'application/json' }, 'PUT', JSON.stringify(bad))
    expect(res.status).toBe(400)
  })
})

describe('sounds', () => {
  it('are stored with their type, served in parts and marked like pictures', async () => {
    const cookie = await operator()
    for (const [ext, type] of [['wav', 'audio/wav'], ['mp3', 'audio/mpeg'], ['ogg', 'audio/ogg'], ['flac', 'audio/flac'], ['m4a', 'audio/mp4']]) {
      const file = `tries/voice/a.${ext}`
      expect((await upload(file, undefined, new Uint8Array([0, 1, 2, 3]))).status, ext).toBe(201)
      const part = await call(`/${RUN}/files/${file}`, { cookie, range: 'bytes=1-2' })
      expect([part.status, part.headers.get('content-type'), part.headers.get('content-range')]).toEqual([206, type, 'bytes 1-2/4'])
      const mark = { item: `picture/voice/a.${ext}`, verdict: 'accept', pick: null, note: '' }
      expect((await call(`/${RUN}/marks`, { cookie, 'content-type': 'application/json' }, 'PUT', JSON.stringify(mark))).status, ext).toBe(200)
    }
    expect((await upload('tries/voice/a.exe')).status).toBe(400)
  })
})

describe('a run of pictures', () => {
  const GROUP = { id: 'face.front', title: 'Face', refs: [{ label: 'Reference', file: 'refs/a.png' }], variants: [{ id: 'a', label: 'LoRA 0.30' }], names: { 'a-1.png': 'Front' } }
  const PICTURES = { kind: 'pictures', title: 'Faces', createdAt: '2026-12-27T19:00:00Z', drawings: [], moves: [], groups: [GROUP] }
  const put = async (m: object) => call(`/${RUN}/manifest`, { ...await bearer('manage'), 'content-type': 'application/json' }, 'PUT', JSON.stringify(m))

  it('keeps one mark for each picture and one for the group', async () => {
    expect((await put(PICTURES)).status).toBe(200)
    await upload('tries/face.front/a-x_00001_.png')
    const cookie = await operator()
    const save = (m: object) => call(`/${RUN}/marks`, { cookie, 'content-type': 'application/json' }, 'PUT', JSON.stringify(m))
    const marks = [
      { item: 'group/face.front', verdict: null, pick: null, note: 'older' },
      { item: 'picture/face.front/a-x_00001_.jpg', verdict: 'reject', pick: null, note: '' },
      { item: 'picture/face.front/a-x_00001_.png', verdict: 'accept', pick: null, note: '' },
    ]
    for (const m of marks) expect((await save(m)).status, m.item).toBe(200)
    expect(await (await call(`/${RUN}`, { cookie })).json()).toMatchObject({ manifest: PICTURES, tries: ['tries/face.front/a-x_00001_.png'], marks })
    for (const item of ['picture/face.front', 'picture/../a.png', 'picture/a/b/c.png', 'picture/a/b.html'])
      expect((await save({ item, verdict: 'accept' })).status, item).toBe(400)
  })

  it('is listed with its marks and an accepted picture as its preview', async () => {
    await put(PICTURES)
    const files = ['a-1.png', 'a-2.png', 'a-3.png'].map(f => `tries/face.front/${f}`)
    for (const f of files) await upload(f)
    // A run from before the index kept the kind.
    await env.STUDIO.put(`index/${RUN}`, '', { customMetadata: { title: 'Faces', createdAt: PICTURES.createdAt } })
    const cookie = await operator()
    const save = (item: string, verdict: string | null, note = '') => call(`/${RUN}/marks`, { cookie, 'content-type': 'application/json' }, 'PUT', JSON.stringify({ item, verdict, pick: null, note }))
    await save('picture/face.front/a-1.png', 'reject')
    await save('picture/face.front/a-2.png', 'accept')
    await save('picture/face.front/a-3.png', null, 'only a note')
    await save('group/face.front', 'accept')
    expect(await (await call('', { cookie })).json()).toMatchObject([{ kind: 'pictures' }])
    expect(await details(cookie, RUN)).toMatchObject([{ kind: 'pictures', pictures: 3, waiting: 1, accepted: 1, rejected: 1, preview: files[1] }])
  })

  it('refuses contents that do not fit the kind, and names that do not fit a path', async () => {
    const bad = [
      { ...PICTURES, kind: undefined }, { ...PICTURES, kind: 'moves' }, { ...PICTURES, kind: 'films' }, { ...PICTURES, groups: undefined }, { ...PICTURES, groups: [] },
      { ...PICTURES, groups: [GROUP, GROUP] }, { ...PICTURES, drawings: MANIFEST.drawings, moves: MANIFEST.moves }, { ...MANIFEST, kind: 'pictures' },
      { ...PICTURES, groups: [{ ...GROUP, id: '.hidden' }] }, { ...PICTURES, groups: [{ ...GROUP, id: 'a/b' }] },
      { ...PICTURES, groups: [{ ...GROUP, refs: [{ label: 'x', file: '../secret' }] }] }, { ...PICTURES, groups: [{ ...GROUP, variants: [{ id: 'a b', label: 'x' }] }] },
      { ...PICTURES, groups: [{ ...GROUP, names: ['x'] }] }, { ...PICTURES, groups: [{ ...GROUP, names: { 'a-1.png': 1 } }] },
    ]
    for (const m of bad) expect((await put(m)).status, JSON.stringify(m)).toBe(400)
    expect((await put({ ...MANIFEST, kind: 'moves' })).status).toBe(200)
  })

  it('knows which variant made a picture', () => {
    const variants = [{ id: 'a' }, { id: 'a-2' }, { id: 'lora-030' }]
    expect(variantOf('tries/x/a-2-1.png', variants)?.id).toBe('a-2')
    expect(variantOf('tries/x/a-1.png', variants)?.id).toBe('a')
    expect(variantOf('tries/x/lora-030-front_00001_.png', variants)?.id).toBe('lora-030')
    expect(variantOf('tries/x/b-1.png', variants)).toBeUndefined()
  })
})

describe('clearing a run', () => {
  const A = 'tries/g/a-1.png', B = 'tries/g/a-2.png', C = 'tries/g/a-3.png'
  const pictures = { kind: 'pictures', title: 'Faces', createdAt: '2026-12-27T19:00:00Z', drawings: [], moves: [], groups: [{ id: 'g', title: 'G' }] }
  const json = { 'content-type': 'application/json' }
  let cookie = ''
  const mark = (item: string, verdict: string, pick: string | null = null) =>
    call(`/${RUN}/marks`, { cookie, ...json }, 'PUT', JSON.stringify({ item, verdict, pick, note: 'why' }))
  const plan = async () => await (await call(`/${RUN}/clearing`, { cookie })).json() as { all: { files: number }, rejected: { files: number, bytes: number }, unarchived: string[] }
  const keys = async () => (await env.STUDIO.list()).objects.map(o => o.key).sort()

  beforeEach(async () => {
    cookie = await operator()
    await call(`/${RUN}/manifest`, { ...await bearer('manage'), ...json }, 'PUT', JSON.stringify(pictures))
    for (const f of [A, B, C, 'refs/r.png']) await upload(f)
    await mark('picture/g/a-1.png', 'accept')
    await mark('picture/g/a-2.png', 'reject')
    // Another run, whose name starts the same, must never be touched.
    await env.STUDIO.put(`runs/${RUN}-2/${B}`, png)
  })

  it('removes only the rejected pictures, and keeps the marks', async () => {
    expect((await plan()).rejected).toEqual({ files: 1, bytes: png.length })
    const before = await keys()
    expect((await call(`/${RUN}/rejected?files=1`, { cookie }, 'DELETE')).status).toBe(200)
    expect(await keys()).toEqual(before.filter(k => k !== `runs/${RUN}/${B}`))
    const run = await (await call(`/${RUN}`, { cookie })).json() as { marks: unknown[] }
    expect(run.marks).toHaveLength(2)
    expect(await details(cookie, RUN)).toMatchObject([{ pictures: 2, waiting: 1, accepted: 1, rejected: 1, preview: A }])
  })

  it('a rejected drawing loses its tries, except one that came later', async () => {
    await call(`/${RUN}/manifest`, { ...await bearer('manage'), ...json }, 'PUT', JSON.stringify(MANIFEST))
    await upload('tries/1/old.png')
    await mark('drawing/1', 'reject')
    await new Promise(r => setTimeout(r, 20))
    await upload('tries/1/redrawn.png')
    expect((await call(`/${RUN}/rejected?files=2`, { cookie }, 'DELETE')).status).toBe(200)
    expect(await keys()).toContain(`runs/${RUN}/tries/1/redrawn.png`)
    expect(await keys()).not.toContain(`runs/${RUN}/tries/1/old.png`)
  })

  it('clears the tries he passed over, only for drawings with an accepted one', async () => {
    const drawings = ['1', '2', '3', '4'].map(id => ({ ...MANIFEST.drawings[0], id }))
    await call(`/${RUN}/manifest`, { ...await bearer('manage'), ...json }, 'PUT', JSON.stringify({ ...MANIFEST, drawings }))
    for (const d of ['1', '2', '3', '4']) for (const t of ['a', 'b', 'c']) await upload(`tries/${d}/${t}.png`)
    await mark('drawing/1', 'accept', 'tries/1/b.png')
    await mark('drawing/2', 'reject')
    await mark('drawing/4', 'accept', 'tries/4/gone.png') // its accepted try isn't stored: keep what there is
    await new Promise(r => setTimeout(r, 20))
    await upload('tries/1/later.png')
    const before = await keys()
    expect((await call(`/${RUN}/unchosen?files=3`, { cookie }, 'DELETE')).status).toBe(409)
    expect((await call(`/${RUN}/unchosen?files=2`, await bearer('manage'), 'DELETE')).status).toBe(404)
    expect(await keys()).toEqual(before)
    expect((await call(`/${RUN}/unchosen?files=2`, { cookie }, 'DELETE')).status).toBe(200)
    // The pictures' own marks (one accepted, one unmarked in the same group) change nothing.
    expect(await keys()).toEqual(before.filter(k => k !== `runs/${RUN}/tries/1/a.png` && k !== `runs/${RUN}/tries/1/c.png`))
    expect((await (await call(`/${RUN}`, { cookie })).json() as { marks: unknown[] }).marks).toHaveLength(5)
  })

  it('deletes the whole run and nothing else', async () => {
    const { all, unarchived } = await plan()
    expect(unarchived).toEqual([A])
    expect((await call(`/${RUN}?files=${all.files}&unarchived=1`, { cookie }, 'DELETE')).status).toBe(200)
    expect(await keys()).toEqual([`runs/${RUN}-2/${B}`])
    expect((await db.prepare('SELECT COUNT(*) AS n FROM studio_marks').first<{ n: number }>())!.n).toBe(0)
    // Files without an index entry are still listed, so they can be cleared.
    expect(await (await call('', { cookie })).json()).toMatchObject([{ run: `${RUN}-2`, title: `${RUN}-2`, createdAt: '' }])
    expect(await details(cookie, `${RUN}-2`)).toMatchObject([{ pictures: 1, createdAt: expect.stringMatching(/^\d{4}-/) }])
  })

  it('never clears what is marked for the bible', async () => {
    const bible = (item: string, on: boolean) => call(`/${RUN}/marks`, { cookie, ...json }, 'PUT', JSON.stringify({ item, verdict: 'reject', bible: on }))
    await bible('picture/g/a-2.png', true)
    await mark('picture/g/a-3.png', 'reject')
    const before = await keys()
    expect(await plan()).toMatchObject({ rejected: { files: 1 }, bible: 1 })
    expect((await call(`/${RUN}/rejected?files=2`, { cookie }, 'DELETE')).status).toBe(409)
    expect((await call(`/${RUN}/rejected?files=1`, { cookie }, 'DELETE')).status).toBe(200)
    expect(await keys()).toEqual(before.filter(k => k !== `runs/${RUN}/${C}`))
    // The whole run stays too, until the marker is off.
    expect((await call(`/${RUN}?files=4&unarchived=1`, { cookie }, 'DELETE')).status).toBe(409)
    await bible('picture/g/a-2.png', false)
    expect((await call(`/${RUN}?files=4&unarchived=1`, { cookie }, 'DELETE')).status).toBe(200)
  })

  it('never clears a passed-over try marked for the bible', async () => {
    await call(`/${RUN}/manifest`, { ...await bearer('manage'), ...json }, 'PUT', JSON.stringify(MANIFEST))
    for (const t of ['a', 'b', 'c']) await upload(`tries/1/${t}.png`)
    await mark('drawing/1', 'accept', 'tries/1/b.png')
    await call(`/${RUN}/marks`, { cookie, ...json }, 'PUT', JSON.stringify({ item: 'picture/1/a.png', bible: true }))
    expect((await call(`/${RUN}/unchosen?files=1`, { cookie }, 'DELETE')).status).toBe(200)
    expect(await keys()).toContain(`runs/${RUN}/tries/1/a.png`)
    expect(await keys()).not.toContain(`runs/${RUN}/tries/1/c.png`)
  })

  it('refuses when the run changed since it was confirmed', async () => {
    const before = await keys()
    for (const p of [`/${RUN}/rejected`, `/${RUN}/rejected?files=2`, `/${RUN}`, `/${RUN}?files=5`, `/${RUN}?files=5&unarchived=0`, `/${RUN}?files=4&unarchived=1`])
      expect((await call(p, { cookie }, 'DELETE')).status, p).toBe(409)
    expect(await keys()).toEqual(before)
  })

  it('knows what the archive script has stored', async () => {
    const put = async (body: object, scope: 'add' | 'manage' = 'manage') => (await call(`/${RUN}/archived`, { ...await bearer(scope), ...json }, 'PUT', JSON.stringify(body))).status
    expect(await put({ files: [A], keys: ['images/studio/x.zip'] }, 'add')).toBe(404)
    expect(await put({ files: ['manifest.json'], keys: [] })).toBe(400)
    expect(await put({ files: [A], keys: ['images/studio/x.zip'] })).toBe(200)
    expect((await plan()).unarchived).toEqual([])
    await mark('picture/g/a-3.png', 'accept')
    expect((await plan()).unarchived).toEqual([C])
  })

  it('is for the operator only, not for machines', async () => {
    const before = await keys()
    for (const h of [{}, { cookie: await signIn('nobody@example.com') }, await bearer('add'), await bearer('manage')] as Record<string, string>[]) {
      expect((await call(`/${RUN}/rejected?files=1`, h, 'DELETE')).status).toBe(404)
      expect((await call(`/${RUN}?files=5&unarchived=1`, h, 'DELETE')).status).toBe(404)
    }
    expect(await keys()).toEqual(before)
  })
})

describe('the wish list for the channels', () => {
  const FILM = 'tries/scene/a.mp4'
  const item = 'picture/scene/a.mp4'
  const save = async (cookie: string, m: object) => (await call(`/${RUN}/marks`, { cookie, 'content-type': 'application/json' }, 'PUT', JSON.stringify(m))).status
  const wishes = async (headers: Record<string, string>) => SELF.fetch('https://jaime.stream/api/studio/wishes', { headers })

  it('keeps each channel apart from the verdict, and the script reads it', async () => {
    await create()
    await upload(FILM)
    const cookie = await operator()
    expect(await save(cookie, { item, verdict: null, pick: null, note: '', youtube: true })).toBe(200)
    expect(await save(cookie, { item, verdict: 'accept', pick: null, note: 'the best one' })).toBe(200) // an older page doesn't know the channels
    const all = [{ run: RUN, file: FILM, verdict: 'accept', note: 'the best one', youtube: true, tiktok: false }]
    for (const h of [{ cookie }, await bearer('manage', '*')]) expect(await (await wishes(h)).json()).toMatchObject(all)
    expect(await (await call(`/${RUN}`, { cookie })).json()).toMatchObject({ marks: [{ item, youtube: true, tiktok: false }] })

    await save(cookie, { item, verdict: null, pick: null, note: ' ', youtube: false, tiktok: true })
    expect(await (await wishes({ cookie })).json()).toMatchObject([{ youtube: false, tiktok: true }])
    await save(cookie, { item, verdict: null, pick: null, note: '', youtube: false, tiktok: false })
    expect((await db.prepare('SELECT * FROM studio_marks').all()).results).toEqual([])
  })

  it('marks pictures for the bible, and nothing else', async () => {
    const cookie = await operator()
    const picture = 'picture/scene/a.png'
    expect(await save(cookie, { item: picture, bible: true })).toBe(200)
    expect(await save(cookie, { item: picture, verdict: 'accept' })).toBe(200)
    expect(await (await wishes(await bearer('manage', '*'))).json()).toMatchObject([{ run: RUN, file: 'tries/scene/a.png', verdict: 'accept', youtube: false, tiktok: false, bible: true }])
    await save(cookie, { item: picture, bible: false })
    expect(await (await wishes({ cookie })).json()).toEqual([])
    for (const other of [item, 'picture/scene/a.wav', 'group/scene', 'drawing/1'])
      expect(await save(cookie, { item: other, bible: true }), other).toBe(400)
  })

  it('takes films only for the channels, and is private', async () => {
    const cookie = await operator()
    expect(await save(cookie, { item: 'picture/scene/a.png', youtube: true })).toBe(400)
    expect(await save(cookie, { item, tiktok: 1 })).toBe(400)
    for (const h of [{}, await bearer('manage'), await bearer('add', '*'), { cookie: await signIn('nobody@example.com') }] as Record<string, string>[])
      expect((await wishes(h)).status).toBe(404)
  })
})

describe('how a file was made', () => {
  const INFO = {
    resources: [{ name: 'MiniMax H3 Image', type: 'checkpoint' }, { name: 'Pulp', type: 'lora', strength: 0.8 }],
    refs: [{ label: 'Reference', file: 'refs/a.png' }], prompt: 'a lion', meta: [{ label: 'Seed', value: '7' }],
    parts: [{ label: 'Take 1', run: 'other-run', file: 'tries/scene/a.mp4' }, { label: 'Take 2' }],
    source: { path: 'studio/scripts/fight-wong.py', commit: '9b6e876', text: 'print(1)' },
  }
  const put = async (info: unknown, headers?: Record<string, string>, file = FILE) =>
    (await call(`/${RUN}/info/${file}`, headers ?? await bearer('manage'), 'PUT', JSON.stringify(info))).status

  it('is told by the script, can be corrected, and is read by the operator', async () => {
    await create()
    await upload()
    const cookie = await operator()
    const get = async () => (await call(`/${RUN}/info/${FILE}`, { cookie })).json()
    expect((await call(`/${RUN}/info/${FILE}`, { cookie })).status).toBe(204) // nobody has told yet
    expect(await put({ prompt: 'wrong' })).toBe(200)
    expect(await put(INFO)).toBe(200)
    expect(await get()).toEqual(INFO)
    expect(await details(cookie, RUN)).toMatchObject([{ pictures: 1 }]) // it isn't counted as a picture
  })

  it('refuses anything else, and anybody else', async () => {
    for (const bad of [null, [], 'text', { prompt: 1 }, { refs: [{ label: 'x', file: '../a.png' }] }, { parts: [{ label: 'x', file: FILE }] }, { source: {} }, { prompt: 'x'.repeat(300_000) }])
      expect(await put(bad), JSON.stringify(bad)?.slice(0, 40)).toBeGreaterThanOrEqual(400)
    for (const h of [{}, await bearer('add'), await bearer('manage', 'other')] as Record<string, string>[]) {
      expect(await put(INFO, h)).toBe(404)
      expect((await call(`/${RUN}/info/${FILE}`, h)).status).toBe(404)
    }
  })

  it('gives the script the hash of every file', async () => {
    await upload()
    const res = await call(`/${RUN}/hashes`, await bearer('manage'))
    expect(await res.json()).toEqual({ [FILE]: '3bdaf5969285188ac756c339f69f5c79' })
    expect((await call(`/${RUN}/hashes`, { cookie: await signIn('nobody@example.com') })).status).toBe(404)
  })

  it('has an address of its own', () => {
    expect(pictureLink(RUN, FILE)).toBe('/studio/dalva-test?show=1/a.png')
    expect(shownFile('1/a.png')).toBe(FILE)
    for (const bad of [undefined, '', '../a.png', '1/a.html', ['1/a.png', '2/b.png']]) expect(shownFile(bad), String(bad)).toBeUndefined()
  })
})

describe('the search', () => {
  const found = async (cookie: string, query: string) =>
    await (await SELF.fetch(`https://jaime.stream/api/studio/search?${query}`, { headers: { cookie } })).json<{ total: number, files: StudioFound[] }>()
  const files = async (cookie: string, query: string) => (await found(cookie, query)).files.map(f => f.file)
  const json = async () => ({ ...await bearer('manage'), 'content-type': 'application/json' })
  const manifest = async (m: object) => call(`/${RUN}/manifest`, await json(), 'PUT', JSON.stringify({ drawings: [], moves: [], createdAt: MANIFEST.createdAt, ...m }))
  const pictures = {
    kind: 'pictures', title: 'The bible', tags: ['pulp-fight'],
    groups: [
      { id: 'oscar', title: 'Óscar', tags: ['pulp-fight', 'characters'], characters: ['oscar'], names: { '1-kick.png': '116 · He kicks' } },
      { id: 'places', title: 'Places' },
    ],
  }
  const tell = async (file: string, info: object) => call(`/${RUN}/info/${file}`, await json(), 'PUT', JSON.stringify(info))
  const mark = async (cookie: string, m: object) =>
    expect((await call(`/${RUN}/marks`, { cookie, 'content-type': 'application/json' }, 'PUT', JSON.stringify({ verdict: null, pick: null, note: '', ...m }))).status).toBe(200)
  const KICK = 'tries/oscar/1-kick.png'
  const DOCK = 'tries/places/dock.png'

  it('finds files by name, tag, character and prompt, best matches first', async () => {
    // The files may arrive before the manifest or after it.
    await upload(KICK)
    expect((await manifest(pictures)).status).toBe(200)
    await upload(DOCK)
    await upload('tries/places/theme.mp3')
    await upload('refs/a.png')
    await tell(DOCK, { prompt: 'A dock at night, that Óscar left', resources: [{ name: 'MiniMax H3', type: 'checkpoint' }] })
    const cookie = await operator()
    expect(await files(cookie, 'q=oscar')).toEqual([KICK, DOCK]) // named first, then only in the prompt
    expect(await files(cookie, 'q=ÓSCAR kicks')).toEqual([KICK])
    expect(await files(cookie, 'q=oscar characters')).toEqual([KICK])
    expect(await files(cookie, 'q=fight')).toEqual([]) // a tag is found whole, not by a part of it
    expect(await files(cookie, 'q=pulp fight kick')).toEqual([KICK])
    expect(await files(cookie, 'q=minimax')).toEqual([DOCK])
    expect(await files(cookie, 'q=hat')).toEqual([]) // "that" doesn't start with it
    expect(await files(cookie, 'q=pulp-fight&kind=sound')).toEqual(['tries/places/theme.mp3'])
    expect((await found(cookie, 'q=pulp-fight&limit=1&offset=1'))).toMatchObject({ total: 3, files: [{}] })
    expect((await found(cookie, 'q=kick')).files[0]).toMatchObject({
      run: RUN, runTitle: 'The bible', kind: 'picture', name: '116 · He kicks', tags: ['pulp-fight', 'characters'], characters: ['oscar'], state: 'undecided', bible: false, prompt: null,
    })
    // New tags count for the files that are there already.
    await manifest({ ...pictures, tags: ['tia'] })
    expect(await files(cookie, 'q=tia')).toHaveLength(2)
  })

  it('leaves out rejected files, except those for the bible', async () => {
    await manifest(pictures)
    for (const f of [KICK, DOCK]) await upload(f)
    const cookie = await operator()
    await mark(cookie, { item: 'picture/oscar/1-kick.png', verdict: 'reject', bible: true })
    await mark(cookie, { item: 'picture/places/dock.png', verdict: 'reject' })
    expect((await found(cookie, 'q=')).files).toMatchObject([{ file: KICK, state: 'rejected', bible: true }])
    await mark(cookie, { item: 'picture/places/dock.png', verdict: 'accept' })
    expect((await found(cookie, 'state=accepted')).files).toMatchObject([{ file: DOCK, state: 'accepted' }])
  })

  it('finds a fighter\'s drawings by the move, and only the chosen try', async () => {
    await manifest({ ...MANIFEST, tags: ['fighting'], characters: ['dalva'] })
    for (const f of ['tries/1/a.png', 'tries/1/b.png']) await upload(f)
    const cookie = await operator()
    expect(await files(cookie, 'q=dalva stance')).toHaveLength(2)
    await mark(cookie, { item: 'drawing/1', verdict: 'accept', pick: 'tries/1/b.png' })
    expect(await files(cookie, 'q=dalva stance')).toEqual(['tries/1/b.png'])
    await db.prepare('UPDATE studio_assets SET created_at = \'2999\' WHERE file = ?').bind(FILE).run() // a try from after the choice
    expect(await files(cookie, 'q=dalva stance')).toEqual(['tries/1/b.png', FILE])
  })

  it('forgets a file, with its recipe, when it is cleared or its run is deleted', async () => {
    await manifest(pictures)
    for (const f of [KICK, DOCK]) await upload(f)
    await tell(DOCK, { prompt: 'x' })
    const cookie = await operator()
    await mark(cookie, { item: 'picture/places/dock.png', verdict: 'reject' })
    expect((await call(`/${RUN}/rejected?files=1`, { cookie }, 'DELETE')).status).toBe(200)
    const rows = async (t: string) => (await db.prepare(`SELECT * FROM ${t}`).all()).results.length
    expect(await rows('studio_assets')).toBe(1)
    expect((await tell(DOCK, { prompt: 'x' })).status).toBe(404) // it can't come back
    expect((await call(`/${RUN}?files=2&unarchived=0`, { cookie }, 'DELETE')).status).toBe(200)
    expect([await rows('studio_assets'), await rows('studio_groups')]).toEqual([0, 0])
  })

  it('can be written again from what is stored, taking in the recipes kept as files', async () => {
    await manifest(pictures)
    for (const f of [KICK, DOCK]) await upload(f)
    await db.batch(['studio_assets', 'studio_groups'].map(t => db.prepare(`DELETE FROM ${t}`)))
    await env.STUDIO.put(`runs/${RUN}/info/${DOCK}.json`, JSON.stringify({ prompt: 'fog' }))
    await env.STUDIO.put(`runs/${RUN}/info/tries/places/gone.png.json`, JSON.stringify({ prompt: 'fog' }))
    const again = async (h: Record<string, string>) => call(`/${RUN}`, h, 'PUT')
    expect((await again(await bearer('add'))).status).toBe(404)
    for (let i = 0; i < 2; i++) expect((await again(await bearer('manage'))).status).toBe(200)
    const cookie = await operator()
    expect(await files(cookie, 'q=fog')).toEqual([DOCK])
    expect(await files(cookie, 'q=oscar')).toEqual([KICK])
    expect(await (await call(`/${RUN}/info/${DOCK}`, { cookie })).json()).toEqual({ prompt: 'fog' })
    expect((await env.STUDIO.list({ prefix: `runs/${RUN}/info/` })).objects).toEqual([])
  })

  it('refuses unknown tags, and anybody else', async () => {
    for (const bad of [{ tags: ['pulpfight'] }, { tags: 'jah' }, { tags: ['jah', 'jah'] }, { characters: ['Óscar'] }, { groups: [{ id: 'a', title: 'A', tags: ['nope'] }] }])
      expect((await manifest({ ...pictures, ...bad })).status, JSON.stringify(bad)).toBe(400)
    const cookie = await operator()
    for (const bad of ['kind=x', 'state=unchosen', 'limit=1000', 'offset=-1'])
      expect((await SELF.fetch(`https://jaime.stream/api/studio/search?${bad}`, { headers: { cookie } })).status, bad).toBe(400)
    const status = async (headers: Record<string, string>) => (await SELF.fetch('https://jaime.stream/api/studio/search?q=a', { headers })).status
    expect(await status(await bearer('manage', '*'))).toBe(200)
    for (const h of [{}, await bearer('manage'), { cookie: await signIn('nobody@example.com') }] as Record<string, string>[]) expect(await status(h)).toBe(404)
  })
})
