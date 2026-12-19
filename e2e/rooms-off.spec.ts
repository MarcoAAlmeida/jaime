import { expect, test } from '@playwright/test'
import { ROOMS_ENABLED } from './rooms'

// While the chat rooms are switched off, nothing reaches them.
test.skip(ROOMS_ENABLED, 'the rooms are switched on')

// /room redirects to /app/jam/room first (an old routeRule), then 404s.
test('room pages and their WebSockets answer 404', async ({ request }) => {
  for (const path of ['/app/composition', '/app/composition/abc', '/app/jam', '/app/jam/room/abc', '/composition', '/room'])
    expect((await request.get(path)).status(), path).toBe(404)
})

test('/app lands on the pattern library', async ({ page }) => {
  await page.goto('/app')
  await expect(page).toHaveURL(/\/app\/patterns$/)
})

test('the pattern library offers no way into a room', async ({ page }) => {
  await page.goto('/app/patterns')
  await expect(page.getByTestId('load-into-jam')).toHaveCount(0)
  await expect(page.getByTestId('load-into-composition')).toHaveCount(0)
})
