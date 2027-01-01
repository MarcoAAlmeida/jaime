import { expect, test } from '@playwright/test'

// Notes are grouped by topic: /notes lists the topics, a topic's page its
// notes in reading order. The home page shows the newest three.
test.describe.configure({ retries: 2 })

const hrefs = (page: import('@playwright/test').Page) =>
  page.getByTestId('note-card').evaluateAll(els => els.map(e => e.getAttribute('href')))

test('notes are grouped by topic and listed in reading order', async ({ page }) => {
  await page.goto('/notes')
  await expect(page.getByRole('heading', { level: 1, name: 'Notes' })).toBeVisible()
  await page.getByText('Taking songs apart with code', { exact: true }).click({ force: true })

  await expect(page).toHaveURL(/\/notes\/mir$/)
  await expect(page.getByTestId('note-card').first()).toHaveAttribute('href', '/notes/mir/introduction')
  expect((await hrefs(page)).slice(0, 3)).toEqual(['/notes/mir/introduction', '/notes/mir/1-hits', '/notes/mir/2-tempo'])

  await page.getByTestId('note-card').first().click()
  await expect(page.getByTestId('note-topic')).toHaveAttribute('href', '/notes/mir')

  // The introduction has only a next chapter; the one after it, both.
  const around = page.getByTestId('note-surround').getByRole('link')
  await expect(around).toHaveCount(1)
  await around.click()
  await expect(page).toHaveURL(/\/notes\/mir\/1-hits$/)
  await expect(around).toHaveCount(2)
})

test('planned notes are shown but lead nowhere; an unknown topic is not found', async ({ page }) => {
  await page.goto('/notes/attrition')
  await expect(page.getByTestId('planned-note').first()).toBeVisible()
  await expect(page.getByTestId('planned-note').getByRole('link')).toHaveCount(0)

  expect((await page.goto('/notes/nothing-here'))?.status()).toBe(404)
})

test('the home page shows up to three notes', async ({ page }) => {
  await page.goto('/')
  const shown = await hrefs(page)
  expect(shown.length).toBeGreaterThan(0)
  expect(shown.length).toBeLessThanOrEqual(3)
})

test('a published note renders, with its images and audio', async ({ page }) => {
  await page.goto('/notes/mir/introduction')
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
  const images = page.locator('main img[src^="/research/mir/introduction/"]')
  expect(await images.count()).toBeGreaterThan(0)
  for (const src of await images.evaluateAll(els => els.map(e => e.getAttribute('src')!)))
    expect((await page.request.get(src)).headers()['content-type']).toBe('image/png')

  await expect(page.getByText('[1]').first()).toBeVisible()

  const clip = await page.locator('main audio').first().getAttribute('src')
  expect((await page.request.get(clip!)).headers()['content-type']).toBe('audio/mpeg')
})

test('a note plays its videos, also when the browser cannot stream them', async ({ page }) => {
  // The first request fails, as it does in Safari; the page then fetches the file whole.
  let refused = false
  await page.route('**/kata.mp4', (route) => {
    if (refused) return route.continue()
    refused = true
    return route.abort()
  })
  await page.goto('/notes/ikemen/4-a-fighter-in-one-night')
  const film = page.locator('main video').first()
  await expect(film).toHaveAttribute('src', /^blob:/, { timeout: 15_000 })
  await expect.poll(() => film.evaluate(v => (v as HTMLVideoElement).readyState)).toBeGreaterThan(0)

  const clip = await page.locator('main video').nth(1).getAttribute('src')
  expect((await page.request.get(clip!)).headers()['content-type']).toBe('video/mp4')
})
