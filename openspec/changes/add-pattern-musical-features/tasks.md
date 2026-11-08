## 1. Shared headless engine

- [ ] 1.1 Move `initEngine()` from `scripts/patterns/lib/triage.mjs` to
      `scripts/patterns/lib/engine.mjs`. `.p(id)` records the pattern
      unless `id` starts with `_`; `evaluatePattern(code)` resets the
      record, evaluates, and returns `stack(...recorded)` when any were
      recorded, else the evaluated pattern. Triage uses it. Test: three
      `$:` blocks, one muted, give the events of the two active blocks;
      the existing `triage.test.mjs` passes unchanged.
- [ ] 1.2 Feature evaluation installs a no-op `samples()` (no network).
      Test: a pattern with `samples('github:…')` evaluates with fetch
      throwing.

## 2. Pure feature extraction (`scripts/lib/pattern-features/events.mjs`)

- [ ] 2.1 Rhythm: distinct onsets, `onsetsPerCycle`, `grid` (LCM of
      onset denominators, labels per design Decision 3), and
      `syncopation` (next-stronger-level rule, absolute time). Tests
      with hand-built events: `bd*4` → quarter-note grid, 4/cycle,
      none; steady 16th hats → none; an anticipated beat with a silent
      downbeat → syncopated; triplets → "triplet".
- [ ] 2.2 Pitch: MIDI from `note` (name/number) or `freq`; duration-weighted
      pitch classes; range as note names; top-line motion shares
      (repeat/step/leap); `pitch: null` when unpitched. Tests per case.
- [ ] 2.3 Key: Krumhansl–Kessler major/minor correlation with
      `KEY_MIN_R`/`KEY_MIN_MARGIN` and ≥ 4 pitch classes. Tests: C
      major scale → C major; an A natural-minor line → A minor; a
      chromatic run → no key. Record the final thresholds below.
- [ ] 2.4 Sounds (bank-prefixed, default `triangle` for pitched events
      without `s`, most frequent first, cap 8), layers (recorded `$:`
      count ≥ 2, else the args of a top-level `stack`, else 1), tempo
      (`setcps`/`setcpm` families, arithmetic-only argument guard,
      default 0.5 cps; bpm = cps × 240) and functions used (from
      `analyzeStrudel`). Tests for each, incl. `setcpm(120/4)` and a
      non-arithmetic argument falling back to the default.
- [ ] 2.5 `FEATURES_VERSION = 1`; a test pins it together with a
      snapshot of the fixture features, so changing a computation
      without bumping it fails.

## 3. Feature line and per-pattern analysis

- [ ] 3.1 `line.mjs`: the fixed-order line (design Decision 4), dropping
      segments that don't apply; no line for failed patterns. Tests:
      pitched + layered pattern; unpitched drums; snapshot of wording.
- [ ] 3.2 `evaluate.mjs`: `analyzePattern(code, engine)` →
      `{ status: 'ok' | 'no-events' | 'error', error?, features,
      featureLine }`. Functions used are always present. Tests (real
      engine): a C major scale pattern, a pattern that throws, a
      pattern that produces nothing, identical output on a second run.

## 4. Storage and incremental sync

- [ ] 4.1 Migration `migrations/patterns/0013_pattern_features.sql`
      (design Decision 5).
- [ ] 4.2 `sync.mjs`: `planFeatureSync(entries, storedRows, version)` →
      `{ compute, unchanged, remove }` and the SQL builder (upserts +
      explicit orphan prune). Tests: new, changed code, unchanged,
      bumped version, removed pattern, empty store.
- [ ] 4.3 `scripts/sync-pattern-features.mjs [--remote]`: hash →
      read stored rows (`wrangler d1 execute --json`) → plan → load the
      engine only if anything needs computing → evaluate each,
      catching per-pattern errors → write one SQL file → log
      computed/unchanged/failed/removed and each computed line. Exits
      non-zero only on infrastructure failures.
- [ ] 4.4 Wire it after `sync-patterns` in `scripts/deploy.mjs` and in
      the `db:migrate:local` script.

## 5. Verify

- [ ] 5.1 `npm test` green (script tests, build, vitest) and `npm run
      typecheck` clean.
- [ ] 5.2 Local run: `npm run db:migrate:local` computes all 76; a
      second run computes 0; editing one pattern's code locally
      recomputes only that one (then revert). Record counts, failures,
      and a handful of feature lines here; sanity-check them against
      the patterns (a house pattern has a quarter-note kick, a
      minor-key cover reports its key) and fix extractor bugs found.
- [ ] 5.3 After the developer's review: sync `pattern-analysis` (new)
      and `pattern-library` (modified) into `openspec/specs/`; archive;
      push (CI deploys, computing features remotely for the first
      time); confirm in the CI log that all patterns were computed,
      and in remote D1 that `pattern_features` holds 76 rows.
