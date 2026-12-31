import type { Page } from '@playwright/test'
import { Buffer } from 'node:buffer'
import { existsSync, readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { studioToken } from '../server/studio/tokens'

const SIGN_IN = '/auth/github?e2e=1&next=/&e2e_id=555001&e2e_login=MarcoAAlmeida&e2e_email=e2e-operator@example.com'
const secret = existsSync('.dev.vars') ? /^STUDIO_SECRET=["']?([^"'\r\n]+)/m.exec(readFileSync('.dev.vars', 'utf8'))?.[1] : undefined
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')

/** Puts a run on the local site, with no marks, and opens it. */
async function openRun(page: Page, run: string, manifest: object, files: string[]) {
  const bearer = async (scope: 'add' | 'manage') => ({ authorization: `Bearer ${await studioToken(secret!, scope, run)}` })
  for (const f of files)
    expect((await page.request.put(`/api/studio/runs/${run}/files/${f}`, { headers: { ...await bearer('add'), 'content-type': 'image/png' }, data: PNG })).ok()).toBe(true)
  expect((await page.request.put(`/api/studio/runs/${run}/manifest`, { headers: await bearer('manage'), data: manifest })).ok()).toBe(true)
  await page.goto(SIGN_IN)
  // In the page, because the session cookie is Secure and page.request won't send it over http.
  await page.evaluate(async (base) => {
    const { marks } = await (await fetch(base)).json() as { marks: { item: string }[] }
    for (const { item } of marks)
      await fetch(`${base}/marks`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ item, verdict: null, pick: null, note: '', youtube: false, tiktok: false, bible: false }) })
  }, `/api/studio/runs/${run}`)
  await page.goto(`/studio/${run}`)
  await page.waitForLoadState('networkidle')
}

test('the operator opens the studio from the menu', async ({ page }) => {
  await page.goto('/auth/github?e2e=1&next=/&e2e_id=555001'
    + '&e2e_login=MarcoAAlmeida&e2e_email=e2e-operator@example.com')
  await expect(page.getByRole('banner').getByRole('listitem')).toHaveText(['Notes', 'Voxscope', 'Studio', 'Games', 'Patterns', 'Copyright', 'Shortcuts'])
  await page.getByRole('link', { name: 'Studio', exact: true }).first().click()
  await expect(page).toHaveURL(/\/studio$/)
  await expect(page.getByRole('heading', { name: 'Studio' })).toBeVisible()
})

test('nobody else can open the studio or a run', async ({ page }) => {
  for (const path of ['/studio', '/studio/any-run', '/api/studio/runs'])
    expect((await page.goto(path))?.status(), path).toBe(404)
})

test.describe('reviewing', () => {
  test.skip(!secret, 'needs STUDIO_SECRET in .dev.vars')

  test('pictures: each one has its own mark and note, in the list and enlarged', async ({ page }) => {
    await openRun(page, 'e2e-pictures', {
      kind: 'pictures', title: 'Hats', createdAt: '2026-01-01T00:00:00Z', drawings: [], moves: [],
      groups: [{ id: 'hat', title: 'Hat', refs: [{ label: 'Reference', file: 'refs/hat.png' }], variants: [{ id: 'a', label: 'Soft' }, { id: 'a-2', label: 'Hard' }] }, { id: 'shoe', title: 'Shoe' }],
    }, ['refs/hat.png', 'tries/hat/a-1.png', 'tries/hat/a-2-1.png', 'tries/hat/a-2-2.png', 'tries/shoe/x.png'])
    const cards = page.getByTestId('studio-picture')
    await expect(cards).toHaveCount(3)
    await expect(cards.nth(1)).toContainText('Hard · 1')
    await expect(page.getByTestId('studio-reference')).toBeVisible()

    await cards.nth(0).getByRole('button', { name: 'Accept' }).click()
    await expect(page.getByTestId('studio-progress')).toHaveText('4 pictures, 3 to mark')
    await expect(page.getByRole('tab', { name: 'To mark 2' })).toBeVisible()

    // Enlarged: letters typed in a note don't mark, and moving on keeps the note.
    await page.getByRole('button', { name: 'Enlarge Hard · 1' }).click()
    await expect(page.getByTestId('studio-large')).toBeVisible()
    await page.keyboard.press('r')
    await page.getByLabel('Feedback on Hard · 1, enlarged').fill('')
    await page.getByLabel('Feedback on Hard · 1, enlarged').pressSequentially('a rare hat')
    await page.keyboard.press('ArrowRight')
    await expect(page.getByTestId('studio-large')).toHaveAttribute('alt', 'Hard · 1')
    await page.getByRole('button', { name: 'Next picture' }).click()
    await expect(page.getByTestId('studio-large')).toHaveAttribute('alt', 'Hard · 2')
    await page.getByLabel('Feedback on Hard · 2, enlarged').fill('half written')
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('studio-large')).toBeHidden()
    await expect(page.getByTestId('studio-saved')).toHaveText('Saved')

    await page.reload()
    await expect(page.getByLabel('Feedback on Hard · 1')).toHaveValue('a rare hat')
    await expect(page.getByLabel('Feedback on Hard · 2')).toHaveValue('half written')
    await expect(cards.nth(1).getByRole('button', { name: 'Reject' })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByTestId('studio-progress')).toHaveText('4 pictures, 2 to mark')
    await page.waitForLoadState('networkidle')
    await page.getByRole('tab', { name: 'Accepted 1' }).click()
    await expect(cards).toHaveCount(1)
    await page.getByRole('tab', { name: 'Rejected 1' }).click()
    await expect(cards).toHaveCount(1)
    await expect(cards).toContainText('Hard · 1')

    // Feedback is apart from the state: one of the two with a note is rejected, the other isn't marked.
    await page.getByRole('tab', { name: 'All 3' }).click()
    await page.getByRole('button', { name: 'With feedback 2' }).click()
    await expect(cards).toHaveCount(2)
    await page.getByRole('tab', { name: 'To mark 1' }).click()
    await expect(cards).toHaveCount(1)
    await expect(cards).toContainText('Hard · 2')
    await page.getByRole('tab', { name: 'All 2' }).click()
    await page.getByRole('button', { name: 'No feedback 1' }).click()
    await expect(cards).toHaveCount(1)
    await page.getByLabel('Feedback on Soft · 1').fill('soft')
    await page.getByLabel('Feedback on Soft · 1').blur()
    await expect(page.getByRole('button', { name: 'No feedback 0' })).toBeVisible()
    await expect(cards).toHaveCount(1) // it doesn't jump away while he writes
    await page.getByRole('button', { name: 'No feedback 0' }).click()
    await expect(cards).toHaveCount(3)
  })

  test('films: one plays, can be skipped through, and is marked like a picture', async ({ page }) => {
    await page.goto('/')
    const film = Buffer.from(await page.evaluate(async () => {
      const canvas = Object.assign(document.createElement('canvas'), { width: 160, height: 90 })
      const c = canvas.getContext('2d')!
      const paint = setInterval(() => {
        c.fillStyle = `hsl(${performance.now() / 5} 80% 50%)`
        c.fillRect(0, 0, 160, 90)
      }, 40)
      const recorder = new MediaRecorder(canvas.captureStream(25), { mimeType: 'video/webm' })
      const parts: Blob[] = []
      recorder.ondataavailable = e => parts.push(e.data)
      recorder.start()
      await new Promise(r => setTimeout(r, 1200))
      await new Promise((r) => { recorder.onstop = r; recorder.stop() })
      clearInterval(paint)
      return btoa(String.fromCharCode(...new Uint8Array(await new Blob(parts).arrayBuffer())))
    }), 'base64')
    // A stored file never changes, so each run of this test needs its own name.
    const name = `tries/scene/take-${Date.now()}.webm`
    const sent = await page.request.put(`/api/studio/runs/e2e-film/files/${name}`, { headers: { 'authorization': `Bearer ${await studioToken(secret!, 'add', 'e2e-film')}`, 'content-type': 'video/webm' }, data: film })
    expect(sent.status()).toBe(201)
    await openRun(page, 'e2e-film', { kind: 'pictures', title: 'Training', createdAt: '2026-01-01T00:00:00Z', drawings: [], moves: [], groups: [{ id: 'scene', title: 'Scene' }] }, [])
    const card = page.getByTestId('studio-picture').last()
    const player = card.getByTestId('studio-film')
    await expect.poll(() => player.evaluate((v: HTMLVideoElement) => v.videoWidth)).toBe(160)
    await player.evaluate(async (v: HTMLVideoElement) => { v.muted = true; await v.play() })
    await expect.poll(() => player.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0.1)
    await card.getByRole('button', { name: 'Accept' }).click()
    await expect(card.getByRole('button', { name: 'Accept' })).toHaveAttribute('aria-pressed', 'true')
    await card.getByRole('button', { name: /^Enlarge/ }).click()
    await expect.poll(() => page.getByTestId('studio-large').evaluate((v: HTMLVideoElement) => v.videoWidth)).toBe(160)
  })

  test('the small icons: how it was made, a link to exactly one, and the channels and the bible', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    const many = Array.from({ length: 14 }, (_, i) => `tries/shoe/a-${String(i).padStart(2, '0')}.png`)
    const film = 'tries/hat/film.mp4'
    const run = 'e2e-icons'
    const manage = { authorization: `Bearer ${await studioToken(secret!, 'manage', run)}` }
    const info = {
      resources: [{ name: 'MiniMax H3 Image', type: 'checkpoint', version: 'int8' }, { name: 'Pulp Cover Art', type: 'lora', strength: 0.8 }],
      refs: [{ label: 'Estela', file: 'refs/hat.png' }], workflow: 'image to image', prompt: `A dock at night. ${'Fog and rain. '.repeat(40)}`,
      meta: [{ label: 'Seed', value: '20261733' }, { label: 'Steps', value: '6' }],
    }
    const montage = { parts: [{ label: 'Shot 1', note: '5.0 s', run, file: many[12] }, { label: 'Titles' }], source: { path: 'studio/scripts/film.py', commit: 'abc1234', text: 'print(1)' } }
    await openRun(page, run, {
      kind: 'pictures', title: 'Icons', createdAt: '2026-01-01T00:00:00Z', drawings: [], moves: [],
      groups: [{ id: 'hat', title: 'Hat' }, { id: 'shoe', title: 'Shoe', variants: [{ id: 'a', label: 'Soft' }] }],
    }, ['refs/hat.png', film, 'tries/hat/plain.png', ...many])
    for (const [file, i] of [[many[12], info], [film, montage]] as const)
      expect((await page.request.put(`/api/studio/runs/${run}/info/${file}`, { headers: manage, data: i })).ok()).toBe(true)

    // The channels: films only, apart from the verdict, and saved.
    const card = page.locator(`[data-file="${film}"]`)
    await expect(page.getByTestId('studio-youtube')).toHaveCount(1)
    await card.getByTestId('studio-youtube').click()
    await card.getByTestId('studio-tiktok').click()
    await card.getByTestId('studio-tiktok').click()
    // The bible: pictures only.
    const plain = page.locator('[data-file="tries/hat/plain.png"]')
    await expect(card.getByTestId('studio-bible')).toHaveCount(0)
    await plain.getByTestId('studio-bible').click()
    await expect(page.getByTestId('studio-saved')).toHaveText('Saved')
    await page.reload()
    await expect(plain.getByTestId('studio-bible')).toHaveAttribute('aria-pressed', 'true')
    await expect(card.getByTestId('studio-youtube')).toHaveAttribute('aria-pressed', 'true')
    await expect(card.getByTestId('studio-tiktok')).toHaveAttribute('aria-pressed', 'false')
    await expect(page.getByTestId('studio-progress')).toHaveText('16 pictures, 16 to mark')
    await page.waitForLoadState('networkidle')

    await page.locator('[data-file="tries/hat/plain.png"]').getByTestId('studio-info').click()
    await expect(page.getByTestId('studio-info-none')).toBeVisible()
    await page.keyboard.press('Escape')

    // A montage shows its script, and its parts lead to the clips, in another group.
    await card.getByTestId('studio-info').click()
    await expect(page.getByRole('dialog')).toContainText('studio/scripts/film.py')
    await page.getByRole('button', { name: 'Show the script' }).click()
    await expect(page.getByRole('dialog').locator('pre')).toHaveText('print(1)')
    await page.getByTestId('studio-parts').getByRole('link', { name: 'Shot 1' }).click()
    const linked = page.locator(`[data-file="${many[12]}"]`)
    await expect(page.getByRole('dialog')).toBeHidden()
    await expect(linked).toBeInViewport()
    await expect(linked).toHaveAttribute('aria-current', 'true')

    await linked.getByTestId('studio-info').click()
    const dialog = page.getByRole('dialog')
    for (const t of ['Resources used', 'MiniMax H3 Image', '0.8', 'Estela', 'Seed: 20261733']) await expect(dialog).toContainText(t)
    await dialog.getByRole('button', { name: 'Show more' }).click()
    await expect(dialog.getByRole('button', { name: 'Show less' })).toBeVisible()
    await dialog.getByRole('button', { name: 'Copy all' }).click()
    await expect(dialog.getByRole('button', { name: 'Copied' })).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('MiniMax H3 Image int8')
    await page.keyboard.press('Escape')

    // The copied link opens at the same one, on a phone too.
    await linked.getByTestId('studio-link').click()
    const link = await page.evaluate(() => navigator.clipboard.readText())
    expect(link).toMatch(/\/studio\/e2e-icons\?show=shoe\/a-12\.png$/)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(link)
    await expect(linked).toBeInViewport()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    await page.goto(`/studio/${run}?show=shoe/gone.png`)
    await expect(page.getByText('The file in this link isn\'t here')).toBeVisible()
  })

  test('the search finds single files, and going back returns to it', async ({ page }) => {
    const word = `kick${Date.now()}`
    await openRun(page, 'e2e-search', {
      kind: 'pictures', title: 'Findable', createdAt: '2026-01-01T00:00:00Z', drawings: [], moves: [], tags: ['pulp-fight'],
      groups: [{ id: 'ryo', title: 'Ryo', characters: ['ryo'], names: { 'one.png': `1 · ${word}` } }],
    }, ['tries/ryo/one.png', 'tries/ryo/two.png'])
    await page.goto('/studio')
    await page.waitForLoadState('networkidle')
    await page.getByRole('tab', { name: 'Search files' }).click()
    await page.getByLabel('Search files', { exact: true }).last().fill(`ryo ${word}`)
    const found = page.getByTestId('studio-found-file')
    await expect(found).toHaveCount(1)
    await expect(found).toContainText('undecided')
    await found.getByRole('link').click()
    await expect(page.locator('[data-file="tries/ryo/one.png"]')).toHaveAttribute('aria-current', 'true')
    await page.goBack()
    await expect(found).toHaveCount(1)
    await page.setViewportSize({ width: 390, height: 844 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    await found.getByRole('button', { name: 'Search pulp-fight' }).click()
    await expect(found.nth(1)).toBeVisible()
  })

  test('sounds: waveforms, one playing at a time, marked like pictures', async ({ page }) => {
    // 2 s of a 440 Hz tone at half volume.
    const n = 16000
    const wav = Buffer.alloc(44 + n * 2)
    wav.write('RIFF', 0)
    wav.writeUInt32LE(36 + n * 2, 4)
    wav.write('WAVEfmt ', 8)
    wav.writeUInt32LE(16, 16)
    wav.writeUInt16LE(1, 20)
    wav.writeUInt16LE(1, 22)
    wav.writeUInt32LE(8000, 24)
    wav.writeUInt32LE(16000, 28)
    wav.writeUInt16LE(2, 32)
    wav.writeUInt16LE(16, 34)
    wav.write('data', 36)
    wav.writeUInt32LE(n * 2, 40)
    for (let i = 0; i < n; i++) wav.writeInt16LE(Math.round(16384 * Math.sin(2 * Math.PI * 440 * i / 8000)), 44 + i * 2)
    const auth = { 'authorization': `Bearer ${await studioToken(secret!, 'add', 'e2e-sounds')}`, 'content-type': 'audio/wav' }
    for (const f of ['refs/king.wav', 'tries/voice/a-1.wav', 'tries/voice/a-2.wav'])
      expect((await page.request.put(`/api/studio/runs/e2e-sounds/files/${f}`, { headers: auth, data: wav })).ok()).toBe(true)
    await openRun(page, 'e2e-sounds', { kind: 'pictures', title: 'Shouts', createdAt: '2026-01-05T12:00:00Z', drawings: [], moves: [],
      groups: [{ id: 'voice', title: 'Voice', refs: [{ label: 'King', file: 'refs/king.wav' }], names: { 'a-1.wav': 'Venom Strike' } }] }, [])
    await expect(page.getByTestId('studio-progress')).toHaveText('2 sounds, 2 to mark')
    const cards = page.getByTestId('studio-picture')
    await expect(cards.nth(0)).toContainText('Venom Strike')
    await expect(cards.nth(1)).toContainText('2')
    const sounds = page.getByTestId('studio-sound')
    await expect(sounds).toHaveCount(3) // the reference too
    for (let i = 0; i < 3; i++) await expect(sounds.nth(i)).toHaveAttribute('data-state', 'ready')
    await expect(cards.nth(0).getByTestId('studio-sound-info')).toContainText('2.00 s · peak -6.0 dB')

    await page.getByRole('button', { name: 'Play King' }).click()
    await expect(page.getByRole('button', { name: 'Pause King' })).toBeVisible()
    await page.getByRole('button', { name: 'Play Venom Strike' }).click()
    await expect(page.getByRole('button', { name: 'Pause Venom Strike' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Play King' })).toBeVisible()
    await expect(cards.nth(0).getByTestId('studio-sound-info')).not.toContainText('0.00 s /')

    await cards.nth(0).getByRole('button', { name: 'Accept' }).click()
    await page.getByRole('button', { name: 'Enlarge Venom Strike' }).click()
    const large = page.getByTestId('studio-large').getByRole('group', { name: 'Venom Strike, enlarged' })
    await expect(large).toHaveAttribute('data-state', 'ready')
    await large.getByRole('button', { name: 'Spectrogram' }).click()
    await expect(large.getByRole('button', { name: 'Spectrogram' })).toHaveAttribute('aria-pressed', 'true')
    await large.getByRole('button', { name: 'Repeat Venom Strike, enlarged' }).click()
    await large.getByRole('button', { name: 'Play Venom Strike, enlarged' }).click()
    await page.waitForTimeout(2600) // longer than the sound: it repeats
    await expect(large.getByRole('button', { name: 'Pause Venom Strike, enlarged' })).toBeVisible()
    await page.getByRole('button', { name: 'Next sound' }).click()
    await page.keyboard.press('r')
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('studio-progress')).toHaveText('2 sounds, 0 to mark')
    await expect(page.getByTestId('studio-saved')).toHaveText('Saved')

    await page.goto('/studio')
    await page.waitForLoadState('networkidle')
    await page.getByLabel('Kind').click()
    await page.getByRole('option', { name: 'Sounds' }).click()
    await expect(page.getByTestId('studio-run').filter({ hasText: 'Shouts' })).toBeVisible()
  })

  test('a picture can be downloaded and shared as a file', async ({ page }) => {
    // The share menu belongs to the system, so a stand-in notes what it is given. The first try comes too late after the click.
    await page.addInitScript(() => {
      const shared: string[] = []
      let late = true
      Object.assign(window, { shared })
      Object.defineProperty(navigator, 'canShare', { value: () => true, configurable: true })
      Object.defineProperty(navigator, 'share', { configurable: true, value: async ({ files }: { files: File[] }) => {
        if (late) {
          late = false
          throw new DOMException('Too late', 'NotAllowedError')
        }
        shared.push(...files.map(f => `${f.name} ${f.type} ${f.size}`))
      } })
    })
    await openRun(page, 'e2e-save', { kind: 'pictures', title: 'Hats', createdAt: '2026-01-01T00:00:00Z', drawings: [], moves: [], groups: [{ id: 'hat', title: 'Hat' }] }, ['tries/hat/a-1.png'])
    const saving = page.waitForEvent('download')
    await page.getByRole('link', { name: 'Download 1' }).click()
    const download = await saving
    expect(download.suggestedFilename()).toBe('e2e-save-hat-a-1.png')
    expect(readFileSync(await download.path())).toEqual(PNG)

    await page.getByRole('button', { name: 'Share 1' }).click()
    await page.getByRole('button', { name: 'Ready: share 1' }).click()
    await expect(page.getByRole('button', { name: 'Share 1' })).toBeVisible()
    expect(await page.evaluate(() => (window as unknown as { shared: string[] }).shared)).toEqual([`e2e-save-hat-a-1.png image/png ${PNG.length}`])

    await page.getByRole('button', { name: 'Enlarge 1' }).click()
    await expect(page.getByRole('link', { name: 'Download 1, enlarged' })).toBeVisible()
  })

  test('the list: previews, filters and order', async ({ page }) => {
    const pictures = (title: string, createdAt: string) => ({ kind: 'pictures', title, createdAt, drawings: [], moves: [], groups: [{ id: 'g', title: 'G' }] })
    await openRun(page, 'e2e-list-old', pictures('Listed B', '2026-01-02T12:00:00Z'), ['tries/g/a-1.png', 'tries/g/a-2.png'])
    await openRun(page, 'e2e-list-new', pictures('Listed A', '2026-01-03T12:00:00Z'), ['tries/g/a-1.png'])
    await page.getByRole('button', { name: 'Accept' }).first().click()
    await expect(page.getByTestId('studio-saved')).toHaveText('Saved')

    await page.goto('/studio')
    await page.waitForLoadState('networkidle')
    const rows = page.getByTestId('studio-run')
    await page.getByLabel('Search sessions').fill('listed')
    await expect(rows).toHaveText([/Listed A/, /Listed B/]) // the latest first
    await expect(page.getByTestId('studio-preview')).toHaveCount(2)
    await expect.poll(() => page.getByTestId('studio-preview').first().evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(1)
    await page.getByRole('button', { name: 'Date' }).click()
    await expect(rows).toHaveText([/Listed B/, /Listed A/])
    await page.getByRole('button', { name: 'Files', exact: true }).click()
    await expect(rows).toHaveText([/Listed B/, /Listed A/])

    await page.getByLabel('Review state').click()
    await page.getByRole('option', { name: 'Nothing to mark' }).click()
    await expect(rows).toHaveText([/Listed A/])
    await page.getByLabel('Kind').click()
    await page.getByRole('option', { name: 'Fighter frames' }).click()
    await expect(rows).toHaveCount(0)
    await expect(page.getByText('No session matches these filters.')).toBeVisible()
  })

  test('the list: five sessions a page, reading only those', async ({ page }) => {
    for (let i = 1; i <= 6; i++)
      await openRun(page, `e2e-paged-${i}`, { kind: 'pictures', title: `Paged ${i}`, createdAt: `2030-01-0${i}T12:00:00Z`, drawings: [], moves: [], groups: [{ id: 'g', title: 'G' }] }, ['tries/g/a-1.png'])
    const asked: string[] = []
    page.on('request', (r) => {
      const url = new URL(r.url())
      if (url.pathname === '/api/studio/details') asked.push(...url.searchParams.get('runs')!.split(','))
    })
    await page.goto('/studio')
    const rows = page.getByTestId('studio-run')
    await expect(rows).toHaveText([/Paged 6/, /Paged 5/, /Paged 4/, /Paged 3/, /Paged 2/])
    await expect(page.getByText('1 to mark')).toHaveCount(5)
    expect(asked).toEqual([6, 5, 4, 3, 2].map(i => `e2e-paged-${i}`))

    await page.getByRole('button', { name: 'Page 2', exact: true }).click()
    await expect(page).toHaveURL(/\?page=2$/)
    await expect(rows.first()).toHaveText(/Paged 1/)
    await rows.first().click()
    await expect(page).toHaveURL(/e2e-paged-1$/)
    // The address changes before the session shows, and going back in between can leave the session on screen.
    await expect(page.getByRole('heading', { name: 'Paged 1' })).toBeVisible()
    await page.goBack()
    await expect(rows.first()).toHaveText(/Paged 1/)

    // A search looks at every session, and starts again at the first page.
    await page.getByLabel('Search sessions').fill('paged')
    await expect(rows).toHaveCount(5)
    await expect(page.getByTestId('studio-total')).toContainText('6 of')
    // An order by size needs them all, and then the total is known.
    await page.getByRole('button', { name: 'Size', exact: true }).click()
    await expect(page.getByTestId('studio-total')).toHaveText(/^6 of \d+ sessions, \d+ KB$/)
  })

  test('clearing: rejected pictures, then the whole session', async ({ page }) => {
    await openRun(page, 'e2e-clearing', { kind: 'pictures', title: 'Cleared soon', createdAt: '2026-01-04T12:00:00Z', drawings: [], moves: [], groups: [{ id: 'g', title: 'G' }] },
      ['tries/g/a-1.png', 'tries/g/a-2.png'])
    await page.getByTestId('studio-picture').nth(0).getByRole('button', { name: 'Accept' }).click()
    await page.getByTestId('studio-picture').nth(1).getByRole('button', { name: 'Reject' }).click()
    await expect(page.getByTestId('studio-progress')).toHaveText('2 pictures, 0 to mark')
    await expect(page.getByTestId('studio-saved')).toHaveText('Saved')

    // Marked for the bible: neither the rejected picture nor its session can go.
    const bible = page.getByTestId('studio-picture').nth(1).getByTestId('studio-bible')
    await bible.click()
    await expect(page.getByTestId('studio-saved')).toHaveText('Saved')
    const select = page.getByRole('checkbox', { name: 'Select Cleared soon' })
    const choose = async () => {
      await page.goto('/studio')
      await page.waitForLoadState('networkidle')
      await page.getByLabel('Search sessions').fill('cleared soon')
      await select.click()
      await expect(page.getByTestId('studio-selected')).toContainText('1 selected')
    }
    await choose()
    await page.getByRole('button', { name: 'Clear rejected files' }).click()
    await expect(page.getByRole('button', { name: 'Nothing to clear' })).toBeDisabled()
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('studio-clearing')).toBeHidden()
    await page.getByRole('button', { name: 'Delete sessions' }).click()
    await expect(page.getByTestId('studio-kept')).toHaveText('Stays: 1 for the bible')
    await expect(page.getByRole('button', { name: 'Nothing to delete' })).toBeDisabled()
    if (process.env.SHOT) await page.getByRole('dialog').screenshot({ path: process.env.SHOT })

    await page.goto('/studio/e2e-clearing')
    await page.waitForLoadState('networkidle')
    await bible.click()
    await expect(page.getByTestId('studio-saved')).toHaveText('Saved')
    await choose()
    await page.getByRole('button', { name: 'Clear rejected files' }).click()
    await page.getByRole('button', { name: /^Clear 1 file,/ }).click()
    await expect(page.getByTestId('studio-clearing')).toBeHidden()
    await expect(page.getByTestId('studio-selected')).toBeHidden()
    await expect(page.getByText('1 rejected')).toBeVisible() // the mark stays

    await select.click()
    await page.getByRole('button', { name: 'Delete sessions' }).click()
    const confirm = page.getByRole('button', { name: /^Delete \d+ KB$/ })
    await expect(page.getByText('1 accepted file not known to be in the R2 archive')).toBeVisible()
    await expect(confirm).toBeDisabled()
    await page.getByRole('checkbox', { name: 'Delete them anyway' }).click()
    await confirm.click()
    await expect(page.getByTestId('studio-run')).toHaveCount(0)
  })

  test('moves: a move plays and its drawing is marked', async ({ page }) => {
    await openRun(page, 'e2e-moves', {
      title: 'Walk', createdAt: '2026-01-01T00:00:00Z',
      drawings: ['1', '2'].map(id => ({ id, label: `0,${id}`, axis: [0, 1], scale: 1, refs: { King: { file: 'refs/king.png', axis: [0, 1], scale: 1 } } })),
      moves: [{ id: '0', title: 'Stance', frames: [{ drawing: '1', ticks: 6 }, { drawing: '2', ticks: 6 }] }, { id: '5', title: 'Turning', frames: [{ drawing: '2', ticks: 6 }] }],
    }, ['refs/king.png', 'tries/1/a-1.png', 'tries/1/a-2.png', 'tries/2/a-1.png'])
    await expect(page.getByTestId('studio-progress')).toHaveText('2 of 2 drawn, 2 to mark')
    await page.getByRole('button', { name: 'Game', exact: true }).click()
    for (const n of [1, 2]) // the frame shown now is the solid one, and it changes by itself
      await expect(page.getByRole('button', { name: `Show frame ${n}` })).toHaveClass(/bg-inverted/)
    await page.getByTestId('studio-drawing').first().getByRole('button', { name: 'Accept try 2' }).click()
    await expect(page.getByTestId('studio-progress')).toHaveText('2 of 2 drawn, 1 to mark')
    const list = page.getByRole('tablist').first()
    await expect(list.getByRole('tab', { name: 'To mark 2' })).toBeVisible()
    await page.getByRole('button', { name: 'Accept everything unmarked' }).click()
    await expect(list.getByRole('tab', { name: 'Accepted 2' })).toBeVisible()
    await expect(page.getByTestId('studio-saved')).toHaveText('Saved')
    await page.reload()
    await expect(page.getByTestId('studio-progress')).toHaveText('2 of 2 drawn, 0 to mark')
    await page.waitForLoadState('networkidle')

    // Rejected: only the moves with a rejected drawing, and only that drawing.
    const cards = page.getByTestId('studio-drawing')
    const inMove = page.getByRole('tablist').nth(1)
    await list.getByRole('tab', { name: 'Rejected 0' }).click()
    await expect(cards).toHaveCount(0)
    await list.getByRole('tab', { name: 'All 2' }).click()
    await cards.first().getByRole('button', { name: 'Reject all tries' }).click()
    await inMove.getByRole('tab', { name: 'Accepted 1' }).click()
    await expect(cards).toHaveCount(1)
    await expect(cards).toContainText('sprite 0,2')
    await inMove.getByRole('tab', { name: 'To mark 0' }).click()
    await expect(cards).toHaveCount(0)
    await list.getByRole('tab', { name: 'Rejected 1' }).click()
    await expect(page.getByTestId('studio-move')).toHaveCount(1)
    await expect(cards).toHaveCount(1)
    await expect(cards).toContainText('sprite 0,1')
    await cards.getByRole('button', { name: 'Accept try 1' }).click()
    await expect(list.getByRole('tab', { name: 'Rejected 0' })).toBeVisible()
    await expect(cards).toHaveCount(1) // it doesn't jump away while he works on it

    // Feedback: a move has some through its own note or a sprite's.
    const moves = page.getByTestId('studio-move')
    await list.getByRole('tab', { name: 'All 2' }).click()
    await page.getByLabel('Feedback on Stance').fill('too stiff')
    await page.getByLabel('Feedback on Stance').blur()
    await page.getByRole('button', { name: 'With feedback 1' }).click()
    await expect(moves).toHaveText(['Stance'])
    await page.getByLabel('Feedback on sprite 0,2').fill('left hand')
    await page.getByLabel('Feedback on sprite 0,2').blur()
    await expect(moves).toHaveText(['Stance', 'Turning']) // both use that sprite
    await page.getByRole('button', { name: 'No feedback 0' }).click()
    await expect(list.getByRole('tab', { name: 'Accepted 0' })).toBeVisible()
    await expect(page.getByTestId('studio-saved')).toHaveText('Saved')

    // Clearing the tries he passed over leaves the accepted one. Both drawings are accepted; the first has two tries.
    await page.goto('/studio')
    await page.waitForLoadState('networkidle')
    await page.getByLabel('Search sessions').fill('e2e-moves')
    await page.getByRole('checkbox', { name: 'Select Walk' }).click()
    await page.getByRole('button', { name: 'Clear unchosen tries' }).click()
    await page.getByRole('button', { name: /^Clear 1 file,/ }).click()
    await expect(page.getByTestId('studio-clearing')).toBeHidden()
    await page.getByTestId('studio-run').click()
    await expect(cards.first().getByTestId('studio-accept')).toHaveCount(1)
    await expect(page.getByTestId('studio-progress')).toHaveText('2 of 2 drawn, 0 to mark')
  })
})
