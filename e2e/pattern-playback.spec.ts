import { writeFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

// frontend-editor spec — "Every curated library pattern plays": each
// curated pattern must evaluate on the engine without a pattern error,
// AND every sound it asks for must exist. A missing sound is NOT an eval
// error — the engine just logs `sound X not found! Is it loaded?` for each
// event and plays silence — which is how three `s("amen")` patterns sat in
// the library making no sound. (Dirt-Samples has `amencutup`, not `amen`;
// `amen` lives in yaxu/clean-breaks, which those patterns must load.)
// Driven through the library's real editor (same engine + sample
// bank a JAM track uses). Each pattern is summoned with the search box
// so this stays correct as the catalog outgrows one page.
//
// Also the playback gate of the `add-patterns` skill (scripts/patterns/
// check.mjs runs this spec). Two environment knobs:
//   PATTERN_IDS      comma-separated ids to check; without it the test is skipped
//   PLAYBACK_REPORT  path — write a JSON report of every pattern checked
// It only runs for a pattern being added: `npm run pattern:check -- <id>`.
test.skip(!process.env.PATTERN_IDS, 'only runs through npm run pattern:check')

test.use({
  launchOptions: { args: ['--autoplay-policy=no-user-gesture-required'] },
})

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

interface CatalogPattern { id: string, title: string, code: string }

interface PlaybackResult {
  id: string
  title: string
  status: 'pass' | 'error' | 'missing-sounds'
  error?: string
  missingSounds?: string[]
}

// The sample banks the app loads on first use (app/lib/prebake.ts); the
// drum-machine aliases come last in that chain.
const BANK_FILES = ['strudel.json', 'tidal-drum-machines-alias.json', 'piano.json', 'EmuSP12.json', 'vcsl.json', 'mridangam.json']

// ~2 s per pattern plus the first-load wait; never below the old flat cap.
function timeoutFor(count: number) {
  return Math.max(300_000, 60_000 + count * 6_000)
}

test('the given patterns evaluate without a pattern error or a missing sound', async ({ page }) => {
  test.setTimeout(300_000)

  let current = ''
  const missingByTitle = new Map<string, Set<string>>()
  page.on('console', (msg) => {
    const m = msg.text().match(/sound (\S+) not found/)
    if (!m || !current) return
    if (!missingByTitle.has(current)) missingByTitle.set(current, new Set())
    missingByTitle.get(current)!.add(m[1]!)
  })

  // The page opens on the starters only; show every pattern.
  async function openLibrary() {
    await page.goto('/app/patterns', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Clear' }).click()
  }
  await openLibrary()

  // The API caps a page at 60, so walk every page — a single request
  // would silently stop checking anything past the first 60 patterns.
  const all: CatalogPattern[] = await page.evaluate(async () => {
    const out: { id: string, title: string, code: string }[] = []
    for (let p = 1; ; p++) {
      const res = await fetch(`/api/patterns?limit=60&page=${p}`)
      const body = await res.json() as { patterns: { id: string, title: string, code: string }[], total: number }
      out.push(...body.patterns.map(x => ({ id: x.id, title: x.title, code: x.code })))
      if (body.patterns.length === 0 || out.length >= body.total) break
    }
    return out
  })
  expect(all.length).toBeGreaterThan(0)

  const wanted = (process.env.PATTERN_IDS ?? '').split(',').map(s => s.trim()).filter(Boolean)
  const patterns = wanted.length ? all.filter(p => wanted.includes(p.id)) : all
  if (wanted.length) {
    const unknown = wanted.filter(id => !all.some(p => p.id === id))
    expect(unknown, `PATTERN_IDS not found in the library (is the local database synced?): ${unknown.join(', ')}`).toEqual([])
  }
  test.setTimeout(timeoutFor(patterns.length))

  const search = page.getByPlaceholder('Search patterns…')

  // `samples()` in a pattern registers its pack for the rest of the page's
  // life, so a LATER pattern that forgot to load the same pack would find
  // it there and pass — a silent pattern slipping through. After any
  // pattern that calls samples() the next check starts on a fresh page.
  let dirty = false
  // A page is "cold" until its first editor has run prebake() and the sample
  // banks have arrived (see the warm-up in checkOne).
  let cold = true
  async function freshPage() {
    await openLibrary()
    dirty = false
    cold = true
  }

  async function checkOne({ id, title, code }: CatalogPattern, settleMs: number): Promise<PlaybackResult> {
    if (dirty) await freshPage()
    dirty = /\bsamples\s*\(/.test(code)
    missingByTitle.delete(title)
    await search.fill(title)

    // The row's accessible name is "<title> <tag1> <tag2> …" — match the
    // title followed by whitespace or end-of-string, not `\b`: a title
    // ending in punctuation (e.g. "Birds of a Feather (remake)") has no
    // word-boundary before the following space, since neither side is a
    // word character.
    const row = page
      .getByRole('button', { name: new RegExp(`^${escapeRegExp(title)}(?:\\s|$)`) })
      .first()
    // The banks start downloading when the first editor opens, so listen first.
    const banks = cold ? BANK_FILES.map(f => page.waitForResponse(r => r.url().endsWith(f), { timeout: 30_000 }).catch(() => null)) : []
    await row.click() // expand — the first one lazy-loads the engine
    if (cold) {
      // The background banks (drum machines…) are not awaited, so the first
      // Play can fire before they land. Warm up with a throwaway Play
      // (`current` is empty, so what it logs is ignored), wait for the banks
      // themselves, then check for real.
      await page.getByTestId('pattern-play').click()
      await Promise.all(banks)
      await page.waitForTimeout(1500) // …and the banks finish registering
      const warmStop = page.getByTestId('pattern-stop')
      if (await warmStop.isVisible().catch(() => false)) await warmStop.click()
      cold = false
    }
    else {
      await page.waitForTimeout(settleMs)
    }

    current = title
    await page.getByTestId('pattern-play').click()
    // The eval error, if any, renders within ~1s of the engine being ready.
    await page.waitForTimeout(1500)

    let error: string | undefined
    if (await page.getByText('Pattern error').isVisible().catch(() => false)) {
      const msg = await page
        .locator('text=Pattern error')
        .locator('xpath=ancestor::*[1]')
        .innerText()
        .catch(() => '')
      error = msg.replace(/\s+/g, ' ').trim()
    }

    const stop = page.getByTestId('pattern-stop')
    if (await stop.isVisible().catch(() => false)) await stop.click()

    const missing = [...(missingByTitle.get(title) ?? [])]
    current = ''
    await search.clear()
    return {
      id,
      title,
      status: error ? 'error' : missing.length ? 'missing-sounds' : 'pass',
      ...(error ? { error } : {}),
      ...(missing.length ? { missingSounds: missing } : {}),
    }
  }

  const results: PlaybackResult[] = []
  for (const p of patterns) results.push(await checkOne(p, 400))

  // A sound reported missing may only have been slow to arrive: the app
  // loads its drum-machine banks in the background and does not wait, so
  // the first pattern to use one can fire before it lands. Give the banks
  // time, then check those patterns once more. A sound that is really
  // missing is still missing the second time.
  const suspects = results.filter(r => r.status === 'missing-sounds')
  if (suspects.length) {
    await freshPage()
    for (const r of suspects) {
      const again = await checkOne(patterns.find(p => p.id === r.id)!, 400)
      if (again.status !== 'missing-sounds') results[results.indexOf(r)] = again
    }
  }

  if (process.env.PLAYBACK_REPORT) {
    writeFileSync(process.env.PLAYBACK_REPORT, `${JSON.stringify({ results }, null, 2)}\n`)
  }

  const failures = results.filter(r => r.status === 'error').map(r => `${r.title} — ${r.error}`)
  const silent = results.filter(r => r.missingSounds).map(r => `${r.title} — ${r.missingSounds!.map(s => `sound "${s}" not found`).join(', ')}`)
  expect(failures, `patterns with an eval error:\n${failures.join('\n')}`).toEqual([])
  expect(
    silent,
    `patterns that ask for a sound that isn't loaded (they play silence):\n${silent.join('\n')}`,
  ).toEqual([])
})
