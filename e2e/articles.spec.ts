import { expect, test } from '@playwright/test'

// Explanation-type content, flat (no nav tree),
// reachable from both the home page and the /articles index.
test.describe.configure({ retries: 2 })

// UPageCard renders its clickable `:to` link as its own element (the
// one carrying our data-testid) separate from the visible card body —
// the link itself is a zero-size click-through overlay with no text
// content, so it never reports as "visible" and can't be found by
// text. Its accessible name (aria-label, from the card's `title`) is
// reliable though. For the actual visible card box (title, image,
// badges), scope by the nearest `[data-slot="root"]` ancestor that
// contains that link.
function articleLink(page: import('@playwright/test').Page, title: string) {
  return page.getByRole('link', { name: title, exact: true })
}
function articleCard(page: import('@playwright/test').Page, title: string) {
  // Ancestor sections also carry data-slot="root" and structurally
  // "have" the link as a descendant — the card's own root is always
  // the innermost (last in document order) match.
  return page.locator('[data-slot="root"]').filter({ has: articleLink(page, title) }).last()
}

const REGULAR_TITLE = 'Why Docs and Articles are two different things here'

test('the home page and the articles index both list articles, linking to the same pages', async ({ page }) => {
  await page.goto('/')
  await expect(articleCard(page, REGULAR_TITLE)).toBeVisible()
  const href = await articleLink(page, REGULAR_TITLE).getAttribute('href')

  await page.goto('/articles')
  await expect(articleLink(page, REGULAR_TITLE)).toHaveAttribute('href', href!)
})
