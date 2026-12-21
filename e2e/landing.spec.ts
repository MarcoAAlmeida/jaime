import { expect, test } from '@playwright/test'

// The homepage is a studio front door: a plain headline, notes as the
// primary action, three doors (read, play, listen), and the list
// of games. The chat rooms are not linked from it.
test.describe.configure({ retries: 1 })

const HEADLINE = "What I build when nobody's asking for a feature."

test('the headline is visible above the fold', async ({ page }) => {
  await page.goto('/')
  const h1 = page.getByRole('heading', { level: 1 })
  await expect(h1).toHaveText(HEADLINE)
  await expect(h1).toBeInViewport()
  await expect(page.getByTestId('jah-hero')).toBeVisible()
})

test('exactly one primary action, and it leads to the notes', async ({ page }) => {
  await page.goto('/')
  const primary = page.locator('main a.bg-primary, main button.bg-primary')
  await expect(primary).toHaveCount(1)
  await expect(primary).toHaveText('Start with the notes')
  await primary.click()
  await expect(page).toHaveURL(/\/notes$/)
})

test('the three doors lead to notes, games and the pattern library', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByTestId('door-read')).toHaveAttribute('href', '/notes')
  await expect(page.getByTestId('door-play')).toHaveAttribute('href', 'https://games.jaime.stream')
  await expect(page.getByTestId('door-listen')).toHaveAttribute('href', '/app/patterns')
  await expect(page.getByTestId('door-read')).toContainText(/Read · (\d+ notes?|coming soon)/)
})

test('the games listed come from games.jaime.stream\'s catalog', async ({ page }) => {
  await page.goto('/')
  const tiles = page.getByTestId('games').getByTestId('game-card')
  expect(await tiles.count()).toBeGreaterThan(0)
  for (const href of await tiles.evaluateAll(els => els.map(e => e.getAttribute('href'))))
    expect(href).toMatch(/^https:\/\//)
  // featured games come first, and the retired ones are gone
  await expect(tiles.first()).toContainText(/Dotrioska|Two Dots Drop|Atelier Room|Last Fare/)
  await expect(page.getByTestId('games')).not.toContainText(/pet-chase|The hub/)
})

test('the chat rooms are not linked from the homepage', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('a[href^="/app/composition"], a[href^="/app/jam"]')).toHaveCount(0)
  await expect(page.locator('body')).not.toContainText('Composition Room')
})

test('the top menu links to the music samples and copyright page', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Copyright', exact: true }).click()
  await expect(page).toHaveURL(/\/copyright$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Music samples and copyright')
})

test('dark is the default theme', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveClass(/dark/)
})

test('the homepage has no horizontal overflow at phone width', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow).toBeLessThanOrEqual(0)
})
