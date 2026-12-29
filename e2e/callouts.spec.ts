import type { Page } from '@playwright/test'
import { Buffer } from 'node:buffer'
import { existsSync, readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { studioToken } from '../server/studio/tokens'

const signIn = (login: string, id: number) => `/auth/github?e2e=1&next=/&e2e_id=${id}&e2e_login=${login}&e2e_email=e2e-${id}@example.com`
const secret = existsSync('.dev.vars') ? /^STUDIO_SECRET=["']?([^"'\r\n]+)/m.exec(readFileSync('.dev.vars', 'utf8'))?.[1] : undefined
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
const RATE = 8000

function wav(seconds: number) {
  const b = Buffer.alloc(44 + seconds * RATE * 2)
  b.write('RIFF')
  b.writeUInt32LE(b.length - 8, 4)
  b.write('WAVEfmt ', 8)
  b.writeUInt32LE(16, 16)
  b.writeUInt16LE(1, 20)
  b.writeUInt16LE(1, 22)
  b.writeUInt32LE(RATE, 24)
  b.writeUInt32LE(RATE * 2, 28)
  b.writeUInt16LE(2, 32)
  b.writeUInt16LE(16, 34)
  b.write('data', 36)
  b.writeUInt32LE(b.length - 44, 40)
  for (let i = 44; i < b.length; i += 2) b.writeInt16LE(Math.round(9000 * Math.sin(i / 9)), i)
  return b
}

async function setUp(page: Page) {
  const headers = { authorization: `Bearer ${await studioToken(secret!, 'manage', 'callouts')}` }
  for (const [file, data] of [['e2e.webp', PNG], ['e2e-1.wav', wav(1)]] as const)
    expect((await page.request.put(`/api/voxscope/callouts/files/${file}`, { headers, data })).ok()).toBe(true)
  const voices = [['king', 'King'], ['dalva', 'Dalva'], ['bootleg', 'Bootleg']].map(([id, name]) => ({ id, name, face: 'e2e.webp' }))
  // A new sound each time, so there are no takes from the last run.
  const id = `e2e-${Date.now()}`
  expect((await page.request.put('/api/voxscope/callouts', { headers, data: { voices, sounds: [{ id, title: 'Win pose', seconds: 1, from: 'king', ref: 'e2e-1.wav', slots: ['dalva', 'bootleg'], acts: { dalva: { move: 'win', cue: 0.2 } } }], moves: { win: { file: 'e2e.webp', width: 10, height: 10, columns: 2, ends: [0.1, 0.6, 1.2, 3] } } } })).ok()).toBe(true)
  return id
}

test.use({ launchOptions: { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] }, permissions: ['microphone'] })

test('callouts are not listed for others, and say so when opened', async ({ page }) => {
  await page.goto('/voxscope')
  await expect(page.getByRole('link', { name: /Callouts/ })).toHaveCount(0)
  await page.goto('/voxscope/callouts')
  await expect(page.getByTestId('callouts-closed')).toContainText('by invitation')
  await page.goto(signIn('somebody-else', 555077))
  await page.goto('/voxscope/callouts')
  await expect(page.getByTestId('callouts-closed')).toContainText('by invitation')
})

test('a line is counted in, recorded for the exact time, replaced and undone', async ({ page }) => {
  test.skip(!secret, 'needs STUDIO_SECRET in .dev.vars')
  const id = await setUp(page)
  await page.goto(signIn('MarcoAAlmeida', 555001))
  await page.goto('/voxscope')
  await page.getByRole('link', { name: /Callouts/ }).click()
  await page.waitForLoadState('networkidle')
  const slot = page.locator('[data-testid=callout-take][data-voice=dalva]')
  await expect(slot.getByRole('img', { name: 'Dalva', exact: true })).toBeVisible()
  await expect(page.getByTestId('callouts-voice').first()).toHaveText(/Dalva 0\/1/)

  // Some of these last half a second, so the page itself notes what it shows.
  await page.evaluate(() => {
    const seen: string[] = []
    const drawings: string[] = []
    Object.assign(window, { seen, drawings })
    new MutationObserver(() => {
      const clock = document.querySelector<HTMLElement>('[data-testid=callout-clock]')
      const now = clock ? `ending ${clock.dataset.ending}` : document.querySelector('[data-testid=callout-count]')?.textContent?.trim()
      if (now && seen.at(-1) !== now) seen.push(now)
      const drawing = document.querySelector<HTMLElement>('[data-voice=dalva] [data-testid=callout-move]')?.dataset.drawing
      if (clock && drawing && !drawings.includes(drawing)) drawings.push(drawing)
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true })
  })
  await slot.getByRole('button', { name: 'Record', exact: true }).click()
  await expect(page.locator('[data-voice=bootleg]').getByRole('button', { name: 'Record' })).toBeDisabled()
  await expect(slot.getByTestId('studio-sound')).toHaveAttribute('data-state', 'ready')
  expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toEqual(['1', '2', '3', 'ending false', 'ending true'])
  // The move starts where the game says the line: 0.2 s in, on its second drawing.
  expect((await page.evaluate(() => (window as unknown as { drawings: string[] }).drawings)).filter(d => d !== '0')).toEqual(['1', '2', '3'])
  await expect(slot.getByTestId('studio-sound-info')).toContainText('/ 1.50 s')
  await expect(slot.getByTestId('studio-sound-info')).not.toContainText('silent')
  await expect(slot.getByRole('img', { name: 'Recorded' })).toBeVisible()
  await expect(page.getByTestId('callouts-voice').first()).toHaveText(/Dalva 1\/1/)
  await expect(slot.getByRole('button', { name: 'Undo' })).toHaveCount(0)

  // The filters: a line just recorded stays until the filter is tapped again.
  const slots = page.getByTestId('callout-take')
  await expect(page.getByTestId('callouts-todo')).toHaveText('To record 1')
  await page.getByTestId('callouts-done').click()
  await expect(slots).toHaveCount(1)
  await expect(slots).toHaveAttribute('data-voice', 'dalva')
  await page.getByTestId('callouts-todo').click()
  await expect(slots).toHaveCount(1)
  await expect(slots).toHaveAttribute('data-voice', 'bootleg')
  await slots.getByRole('button', { name: 'Record', exact: true }).click()
  await expect(slots.getByRole('button', { name: 'Record again' })).toBeEnabled({ timeout: 10_000 })
  await expect(page.getByTestId('callouts-todo')).toHaveText('To record 0')
  await expect(slots).toHaveCount(1)
  await page.getByTestId('callouts-todo').click()
  await expect(page.getByTestId('callouts-none')).toHaveText('Everything here is recorded.')
  await page.getByTestId('callouts-all').click()
  await expect(slots).toHaveCount(2)

  // Without the count: remembered after a reload, as is the take.
  await page.getByTestId('callouts-count').click()
  await page.reload()
  await page.waitForLoadState('networkidle')
  await expect(page.getByTestId('callouts-count')).toHaveAttribute('aria-checked', 'false')
  await expect(slot.getByTestId('studio-sound')).toHaveAttribute('data-state', 'ready')
  const version = async () => page.evaluate(async (name) => {
    const { takes } = await (await fetch('/api/voxscope/callouts')).json() as { takes: Record<string, { version: string }> }
    return takes[name]!.version
  }, `${id}/dalva`)
  const first = await version()
  await slot.getByRole('button', { name: 'Record again' }).click()
  await expect(slot.getByRole('button', { name: 'Undo' })).toBeEnabled()
  expect(await version()).not.toBe(first)
  await slot.getByRole('button', { name: 'Undo' }).click()
  await expect(slot.getByRole('button', { name: 'Redo' })).toBeEnabled()
  expect(await version()).toBe(first)
})

test('the shared link opens the page without an account, until it is turned off', async ({ page, browser }) => {
  test.skip(!secret, 'needs STUDIO_SECRET in .dev.vars')
  await setUp(page)
  await page.goto(signIn('MarcoAAlmeida', 555001))
  await page.goto('/voxscope/callouts')
  await page.waitForLoadState('networkidle')
  await page.getByTestId('callouts-share').click()
  await page.getByRole('button', { name: /^(?:Make a link|Replace with a new link)$/ }).click()
  await expect(page.getByTestId('callouts-qr')).toBeVisible()
  const link = page.getByTestId('callouts-link').and(page.locator('input')).or(page.getByTestId('callouts-link').locator('input'))
  await expect(link).toHaveValue(/\/callouts\/[\w-]{20,}$/)

  const guest = await (await browser.newContext()).newPage()
  await guest.goto(await link.inputValue())
  await expect(guest).toHaveURL(/\/voxscope\/callouts$/)
  await expect(guest.getByTestId('callout-take')).toHaveCount(2)
  await expect(guest.getByTestId('callouts-share')).toHaveCount(0)

  await page.getByRole('button', { name: 'Turn it off' }).click()
  await expect(page.getByRole('button', { name: 'Make a link' })).toBeVisible()
  await guest.reload()
  await expect(guest.getByTestId('callouts-closed')).toBeVisible()
  await guest.context().close()
})
