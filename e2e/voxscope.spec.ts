import { expect, test } from '@playwright/test'

// A song with the voice and the music apart, on two waveforms. The page
// is for landscape only.
test.describe.configure({ retries: 1 })

test('a song loads with its sung passages, and the menu changes the song', async ({ page }) => {
  await page.goto('/voxscope')
  await expect(page.getByTestId('voxscope-play')).toBeEnabled({ timeout: 30_000 })
  await expect(page.getByTestId('voxscope-credit')).toContainText('Fairuz')
  await expect(page.getByTestId('voxscope-passage')).toHaveCount(3)

  await page.getByTestId('voxscope-song').selectOption('azul')
  await expect(page).toHaveURL(/song=azul/)
  await expect(page.getByTestId('voxscope-credit')).toContainText('Gal Costa')
  await expect(page.getByTestId('voxscope-passage')).toHaveCount(1, { timeout: 30_000 })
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
