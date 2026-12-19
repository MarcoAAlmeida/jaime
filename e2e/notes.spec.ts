import { expect, test } from '@playwright/test'

// Notes are flat (no nav tree), reachable from the home page and /notes.
// Not tied to any one note, so writing or archiving one breaks nothing.
test.describe.configure({ retries: 2 })

const hrefs = (page: import('@playwright/test').Page) =>
  page.getByTestId('note-card').evaluateAll(els => els.map(e => e.getAttribute('href')))

test('the home page shows the newest notes from the index', async ({ page }) => {
  await page.goto('/notes')
  await expect(page.getByRole('heading', { level: 1, name: 'Notes' })).toBeVisible()
  const all = await hrefs(page)
  if (all.length === 0)
    await expect(page.getByTestId('notes-empty')).toBeVisible()

  await page.goto('/')
  expect(await hrefs(page)).toEqual(all.slice(0, 3))
})

test('a published note renders, with its files; a topic\'s plan does not', async ({ page }) => {
  await page.goto('/notes/mir/introduction')
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
  const images = page.locator('main img[src^="/research/mir/introduction/"]')
  expect(await images.count()).toBeGreaterThan(0)
  for (const src of await images.evaluateAll(els => els.map(e => e.getAttribute('src')!)))
    expect((await page.request.get(src)).headers()['content-type']).toBe('image/png')

  await expect(page.getByText('[1]').first()).toBeVisible()

  const clip = await page.locator('main audio').first().getAttribute('src')
  expect((await page.request.get(clip!)).headers()['content-type']).toBe('audio/mpeg')

  // research/mir/README.md is the plan, not a note.
  expect((await page.goto('/notes/mir'))?.status()).toBe(404)
})
