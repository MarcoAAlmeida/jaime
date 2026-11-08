## Why

To find "something dubby and slow" or "a pattern like this one",
`@jah` needs to know what each library pattern sounds like. A text
embedding of the code can't hear music. Each pattern's music should be
described first, as deterministic numbers and a plain-language feature
line, and similarity search (the next change) can then work on that.

This is change 2 of 3 in Phase 3 of the `@jah` intelligence roadmap
(`docs/04-roadmap/jah-intelligence/phase-3-knows-the-patterns.md`). It
builds on `strudel-code-analysis` (just shipped). It also resolves the
roadmap's Open Decision 3 as the developer chose on 2026-11-08: features
are computed **by the deploy, incrementally**, so only patterns whose
code changed are recomputed.

## What Changes

- For every curated library pattern, deterministically derive:
  - **functions used**, via `strudel-code-analysis`;
  - **musical features** from the events the pattern produces over a
    fixed number of cycles, evaluated headlessly without audio or
    network:
    - pitch content: pitch classes, range, melodic motion (steps vs.
      leaps), and key and mode when they can be inferred;
    - rhythm: onset density, the finest grid in use, and syncopation;
    - tempo;
    - the sounds used;
    - the number of layers;
  - a **short feature line** built from those numbers, for example
    "C minor · range C2–G4, mostly stepwise · 16th-note grid, light
    syncopation · 120 bpm · bd, hh, sawtooth · 3 layers · uses stack,
    lpf, off". A text embedding handles this well.
- A pattern that fails to evaluate, or produces no events, is
  **marked** with that status. It is never silently skipped, and it
  never fails the deploy.
- The deploy computes and stores features **incrementally**. A
  pattern's features are recomputed only when its code changed, when
  it is new, or when the feature extractor's version was bumped.
  Features of patterns removed from the catalog are removed with them.
  Local setup (`npm run db:migrate:local`) does the same against the
  local database.
- The headless evaluator in `scripts/patterns/lib/triage.mjs` gains a
  shared engine setup that the feature extractor reuses, and that
  setup keeps every active `$:` block. The current setup no-ops
  `.p()`, so only the last block is seen.
- Nothing user-visible changes. No API, UI or `@jah` change; the first
  reader is `add-pattern-similarity-search`.

## Capabilities

### New Capabilities
- `pattern-analysis`: the deterministic musical and functional
  features derived for each library pattern, their feature line, and
  how failures are marked.

### Modified Capabilities
- `pattern-library`: deploying keeps each curated pattern's derived
  features in step with its code, recomputing only what changed.

## Impact

- **New code**: a feature extractor under `scripts/lib/`, built from a
  pure function over events (unit-tested with fixtures) plus a thin
  evaluation wrapper; a new deploy step,
  `scripts/sync-pattern-features.mjs`, which reads the stored hashes,
  computes only what changed, and writes rows.
- **Changed code**: `scripts/patterns/lib/triage.mjs` (shared engine
  setup, `$:` handling); `scripts/deploy.mjs` and the
  `db:migrate:local` script gain the new step after the pattern sync.
- **Database**: migration `0013_pattern_features.sql` adds one
  `pattern_features` table in `PATTERNS_DB`, keyed by pattern id and
  holding the code hash, extractor version, status, features (JSON)
  and feature line.
- **Deploy time**: the first deploy evaluates all 76 patterns (a few
  seconds); later deploys evaluate only the patterns that changed.
- **No** network access during feature computation (`samples()` is
  stubbed), and no change to `content/patterns/*.md`.
