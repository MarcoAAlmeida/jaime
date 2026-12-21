import { expect, test } from '@playwright/test'

// Voxscope is a series; its first demo, A cappella, has a song with the
// voice and the music apart. For landscape only.
test.describe.configure({ retries: 1 })

test('a song loads with its sung passages, and the menu changes the song', async ({ page }) => {
  await page.goto('/voxscope')
  await expect(page).toHaveURL(/\/voxscope\/a-cappella$/)
  await expect(page.getByRole('heading', { level: 1, name: 'A cappella' })).toBeVisible()
  await expect(page.getByTestId('voxscope-play')).toBeEnabled({ timeout: 30_000 })
  await expect(page.getByTestId('voxscope-credit')).toContainText('Fairuz')
  await expect(page.getByTestId('voxscope-passage')).toHaveCount(3)

  await page.getByTestId('voxscope-song').selectOption('azul')
  await expect(page).toHaveURL(/song=azul/)
  await expect(page.getByTestId('voxscope-credit')).toContainText('Gal Costa')
  await expect(page.getByTestId('voxscope-passage')).toHaveCount(1, { timeout: 30_000 })

  // An openly licensed song names its licence, with a link.
  await page.getByTestId('voxscope-song').selectOption('oslodum')
  await expect(page.getByTestId('voxscope-credit')).toContainText('Gilberto Gil')
  await expect(page.getByTestId('voxscope-credit').getByRole('link', { name: 'Sampling Plus 1.0' }))
    .toHaveAttribute('href', 'https://creativecommons.org/licenses/sampling+/1.0/')
  await expect(page.getByTestId('voxscope-play')).toBeEnabled({ timeout: 30_000 })

  // Oslodum has three parts: the music, Gil, and the chorus behind him.
  await expect(page.getByTestId('voxscope-chorus')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Chorus only' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'All', exact: true })).toBeVisible()
})

test('a phone held upright shows only the note to turn it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/voxscope')
  await expect(page.getByTestId('voxscope-turn')).toBeVisible()
  await expect(page.getByTestId('voxscope-player')).toBeHidden()

  await page.setViewportSize({ width: 844, height: 390 })
  await expect(page.getByTestId('voxscope-turn')).toBeHidden()
  await expect(page.getByTestId('voxscope-play')).toBeEnabled({ timeout: 30_000 })
})

test('the fullscreen button fills the screen with the player, and gives it back', async ({ page }) => {
  await page.goto('/voxscope/a-cappella?song=azul')
  await expect(page.getByTestId('voxscope-play')).toBeEnabled({ timeout: 30_000 })
  const music = page.getByTestId('voxscope-music')
  const before = (await music.boundingBox())!.height

  const button = page.getByTestId('voxscope-full')
  await button.click()
  await expect(button).toHaveText('Exit fullscreen')
  await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(true)
  await button.click()
  await expect(button).toHaveText('Fullscreen')
  await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(false)
  await expect.poll(async () => (await music.boundingBox())!.height).toBe(before)
})

test('the spectrogram follows the song to a later passage', async ({ page }) => {
  await page.goto('/voxscope/a-cappella')
  await expect(page.getByTestId('voxscope-play')).toBeEnabled({ timeout: 30_000 })
  await page.getByRole('button', { name: 'Spectrogram' }).click()
  await page.getByRole('button', { name: /^Sung 2/ }).click()
  // Drawn in pieces, each placed at its time: 60 pixels a second, from 2:05.
  await expect.poll(() => page.getByTestId('voxscope-voice').locator('canvas').evaluateAll(
    pieces => Math.max(...pieces.filter(c => (c as HTMLCanvasElement).height > 120).map(c => parseFloat((c as HTMLElement).style.left) || 0)),
  ), { timeout: 10_000 }).toBeGreaterThan(6000)
})

test('on a phone the waveforms start thin, and a switch makes them big', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 })
  await page.goto('/voxscope/a-cappella?song=azul')
  await expect(page.getByTestId('voxscope-play')).toBeEnabled({ timeout: 30_000 })
  const music = page.getByTestId('voxscope-music')
  const toggle = page.getByTestId('voxscope-waveforms')
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  const thin = (await music.boundingBox())!.height

  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(async () => (await music.boundingBox())!.height).toBeGreaterThan(thin + 20)
  await toggle.click()
  await expect.poll(async () => (await music.boundingBox())!.height).toBeLessThan(thin + 5)
})
