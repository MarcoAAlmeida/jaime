import { expect, test } from '@playwright/test'

// /shortcuts is Marco's alone: the operator sees it in the menu and gets
// the links; anyone else gets the not-found page and no links.
const OPERATOR = '/auth/github?e2e=1&next=/shortcuts&e2e_id=555001'
  + '&e2e_login=MarcoAAlmeida&e2e_email=e2e-operator@example.com'

test('the operator finds Shortcuts in the menu, with a logo on each link', async ({ page }) => {
  await page.goto(OPERATOR)
  await page.waitForURL(/\/shortcuts/)
  await expect(page.getByTestId('shortcut')).toHaveCount(11)
  for (const repo of ['jaime', 'jaime-games', 'boterie', 'pulp-fight'])
    await expect(page.locator(`a[data-testid="shortcut"][href="https://github.com/MarcoAAlmeida/${repo}"]`)).toHaveCount(1)
  await expect(page.getByTestId('shortcut').first().locator('svg path')).toHaveCount(1)
  await expect(page.getByRole('link', { name: 'Shortcuts' }).first()).toBeAttached()
})

test('anyone else gets the not-found page, the API refuses, and the menu has no Shortcuts', async ({ browser }) => {
  const p = await (await browser.newContext()).newPage()
  await p.goto('/auth/github?e2e=1&next=/notes&e2e_id=555002'
    + '&e2e_login=plainuser&e2e_email=e2e-plain@example.com')
  await p.waitForURL(/\/notes/)
  await expect(p.getByRole('link', { name: 'Shortcuts' })).toHaveCount(0)
  expect((await p.goto('/shortcuts'))?.status()).toBe(404)
  expect((await p.request.get('/api/admin/shortcuts')).status()).toBe(404)

  const anon = await (await browser.newContext()).newPage()
  expect((await anon.goto('/shortcuts'))?.status()).toBe(404)
  expect((await anon.request.get('/api/admin/shortcuts')).status()).toBe(404)
})
