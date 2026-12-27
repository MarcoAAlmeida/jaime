import { expect, test } from '@playwright/test'

test('the operator opens the studio from the menu', async ({ page }) => {
  await page.goto('/auth/github?e2e=1&next=/&e2e_id=555001'
    + '&e2e_login=MarcoAAlmeida&e2e_email=e2e-operator@example.com')
  await page.getByRole('link', { name: 'Studio', exact: true }).first().click()
  await expect(page).toHaveURL(/\/studio$/)
  await expect(page.getByRole('heading', { name: 'Studio' })).toBeVisible()
})

test('nobody else can open the studio or a run', async ({ page }) => {
  for (const path of ['/studio', '/studio/any-run', '/api/studio/runs'])
    expect((await page.goto(path))?.status(), path).toBe(404)
})
