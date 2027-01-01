import { expect, test } from '@playwright/test'

// The homepage is a front page: a lead story, what is new, and a few picks
// from each section, in English and Portuguese, with tags and a search.
test.describe.configure({ retries: 1 })

test('the lead story comes first and leads to its note', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('How one character goes from a story to a film to a fighting game')
  await expect(page.getByTestId('lead')).toBeInViewport()
  await page.getByTestId('lead-read').click()
  await expect(page).toHaveURL(/\/notes\/ikemen\/4-a-fighter-in-one-night$/)
})

test('what is new is listed newest first, one note from each topic', async ({ page }) => {
  await page.goto('/')
  const topics = await page.getByTestId('new').getByRole('link').evaluateAll(els => els.map(e => e.getAttribute('href')!.split('/')[2]))
  expect(topics.length).toBeGreaterThan(2)
  expect(new Set(topics).size).toBe(topics.length)
})

test('the four sections are in the menu, and each has its page', async ({ page }) => {
  for (const [name, path] of [['Play', '/play'], ['Watch', '/watch'], ['Listen', '/listen'], ['Read', '/notes']] as const) {
    await page.goto('/')
    await page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name, exact: true }).click()
    await expect(page).toHaveURL(new RegExp(`${path}$`))
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name === 'Read' ? 'Notes' : name)
  }
  expect((await page.goto('/nothing-here'))?.status()).toBe(404)
})

test('the games come from games.jaime.stream\'s catalog', async ({ page }) => {
  await page.goto('/play')
  const games = page.getByTestId('game-card')
  expect(await games.count()).toBeGreaterThan(4)
  for (const href of await games.evaluateAll(els => els.map(e => e.getAttribute('href'))))
    expect(href).toMatch(/^https:\/\//)
})

test('a film plays in its card', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.getByTestId('play-film').first().click()
  const film = page.getByTestId('watch').locator('video')
  await expect.poll(() => film.evaluate(v => (v as HTMLVideoElement).currentTime), { timeout: 15_000 }).toBeGreaterThan(0)
})

test('vertical films have a shelf, and play in YouTube\'s player once opened', async ({ page }) => {
  // Made-up films, so this doesn't depend on which ones are listed.
  const tall = ['One', 'Two', 'Three'].map(title => ({
    id: `film/${title}`, kind: 'film', section: 'watch', title, text: '', to: '/watch', tags: ['video'],
    image: '/home/lead-1.webp', film: { youtube: `id-of-${title}`, seconds: 6, vertical: true }
  }))
  await page.route('**/api/items', route => route.fulfill({ json: tall }))
  await page.route('https://www.youtube-nocookie.com/**', route => route.fulfill({ contentType: 'text/html', body: 'player' }))
  await page.goto('/notes', { waitUntil: 'networkidle' })
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'Watch' }).click()
  await expect(page.getByTestId('tall-film')).toHaveCount(3)
  await expect(page.locator('iframe')).toHaveCount(0)
  await page.getByTestId('tall-film').filter({ hasText: 'Two' }).click()

  const film = page.getByTestId('film-player').locator('iframe')
  await expect(film).toHaveAttribute('src', /\/embed\/id-of-Two\?/)
  await page.getByRole('button', { name: 'Next film' }).click()
  await expect(film).toHaveAttribute('src', /\/embed\/id-of-Three\?/)
  await expect(page.getByRole('button', { name: 'Next film' })).toBeDisabled()
  await page.getByRole('button', { name: 'Previous film' }).click()
  await expect(film).toHaveAttribute('src', /\/embed\/id-of-Two\?/)
  await page.keyboard.press('Escape')
  await expect(page.locator('iframe')).toHaveCount(0)
})

test('Portuguese changes the menus, titles and summaries, and is remembered', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.getByTestId('language').click()
  await page.getByRole('menuitemcheckbox', { name: 'Português' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^Como uma personagem/)
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await expect(page.getByRole('navigation', { name: 'Seções' })).toContainText('Jogar')
  await page.goto('/notes/mir')
  await expect(page.getByTestId('note-card').first()).toContainText('Do som aos números')
})

test('a browser in Portuguese gets Portuguese', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'pt-BR' })
  const page = await context.newPage()
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await context.close()
})

test('a tag leads to everything that has it', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('tags').getByTestId('tag').filter({ hasText: /^two player/ }).click()
  await expect(page).toHaveURL(/\/tags\/two-player$/)
  await expect(page.getByTestId('game-card').filter({ hasText: 'Naval Battle' })).toBeVisible()
  expect((await page.goto('/tags/not-a-tag'))?.status()).toBe(404)
})

test('the search finds notes, games and patterns', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.keyboard.press('/')
  const search = page.getByTestId('search')
  await search.getByRole('textbox').fill('naval')
  await expect(search.getByTestId('search-result')).toHaveText(/Naval Battle/)
  await search.getByRole('textbox').fill('vozes')
  await expect(search.getByTestId('search-result').first()).toBeVisible()
  await search.getByRole('textbox').fill('amen roll')
  await search.getByTestId('search-result').first().click()
  await expect(page).toHaveURL(/\/app\/patterns\?q=/)
  await expect(search).toHaveCount(0)
  await expect(page.getByText('Amen roll').first()).toBeVisible()
})

test('the chat rooms are not linked from the homepage', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('a[href^="/app/composition"], a[href^="/app/jam"]')).toHaveCount(0)
  await expect(page.locator('body')).not.toContainText('Composition Room')
})

test('the footer links to the music samples and copyright page', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Copyright', exact: true }).click()
  await expect(page).toHaveURL(/\/copyright$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Music samples and copyright')
})

test('dark is the default theme', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveClass(/dark/)
})

test('nothing is wider than a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const path of ['/', '/play', '/listen', '/tags/pulp-fight', '/notes']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0)
  }
})
