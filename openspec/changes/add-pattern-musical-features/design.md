## Context

Phase 3, change 2 of 3. The roadmap (decision 9) gives a pattern three
layers: its code, deterministic musical features, and later a
description written by `@jah`. This change builds the second layer.
Change 3 (`add-pattern-similarity-search`) will embed the feature line
and search over it.

Open Decision 3 was resolved by the developer on 2026-11-08: features
are **computed by the deploy, incrementally where possible**.

What exists:
- **`strudel-code-analysis`** (`shared/strudel/`): `analyzeStrudel`
  gives the names used and the call sites with argument ranges. It can
  be imported from Node scripts directly.
- **Headless evaluator** (`scripts/patterns/lib/triage.mjs`): loads the
  real `@strudel/core`/`mini`/`tonal`/`transpiler` in Node (with the
  `@kabelsalat/web` resolve hack), no-ops visual widgets and the
  `setcps` family, and evaluates with `core.evaluate(code,
  transpiler)`. It **no-ops `.p()`**, so a script with several `$:`
  blocks evaluates to its last block only. Its `samples()` stub fetches
  sample maps over the network to learn sound names.
- **Deploy** (`scripts/deploy.mjs`): build → D1 migrations →
  `sync-patterns.mjs` → `sync-knowledge.mjs` → `wrangler deploy`.
  `npm run db:migrate:local` runs the same syncs with `--local`.
- **Incremental precedent**: `sync-knowledge.mjs` reads
  `knowledge_chunk_embeddings(chunk_id, text_hash)` with `wrangler d1
  execute --json`, embeds only chunks whose hash changed, then writes
  the new hashes. This change follows the same shape.
- A probe on 2026-11-08 confirmed that evaluated events carry `note`
  (names such as `"Eb3"` after `.scale()`, or numbers), `freq`, `s` and
  `bank`. Pattern-level `.cpm()`/`.fast()` already show up in the
  queried events. Collecting `.p(id)` calls, skipping ids that start
  with `_`, captures exactly the active `$:` blocks.

## Goals / Non-Goals

**Goals:**
- Deterministic features plus a feature line for every curated pattern,
  stored in `PATTERNS_DB`.
- Incremental: a deploy evaluates only new or changed patterns, or all
  of them when the extractor version is bumped.
- Failures are marked and never block the deploy.

**Non-Goals:**
- Reading the features anywhere (API, UI, `@jah`). That is change 3.
- Embeddings and a vector index (change 3).
- Descriptions written by `@jah` (Phase 4).
- Features for non-curated patterns. None exist today, and the deploy
  only knows the manifest. Revisit when user-authored patterns exist.
- Audio analysis such as timbre or loudness. Features come from the
  events only.

## Decisions

### 1. The extractor is Node-only, in `scripts/lib/pattern-features/`

Evaluating needs the real Strudel packages and the Node resolve hack,
and it only runs at deploy or in local setup, so it doesn't belong in
`shared/`. It is split so that most of it is testable without the
engine:
- `events.mjs`: **pure**. Takes the events (`{ begin, value }` with
  exact fractional begins) plus the static analysis, and returns the
  features. Unit-tested with hand-built events.
- `line.mjs`: **pure**. Builds the feature line from the features.
- `evaluate.mjs`: a thin wrapper that evaluates the code with the
  shared engine, queries the cycles, and turns the haps into events.
- `sync.mjs`: **pure**. `planFeatureSync(entries, storedRows,
  version)` returns `{ compute, unchanged, remove }`, plus the SQL
  builder. Unit-tested.

### 2. One engine setup shared with triage, which now keeps every `$:` block

`initEngine()` moves out of `triage.mjs` into
`scripts/patterns/lib/engine.mjs`, and both triage and the feature
extractor use it. The engine gets one behaviour change: `.p(id)`
records the pattern (unless `id` starts with `_`, the muted
convention), and `evaluatePattern(code)` returns `stack(...recorded)`
when any blocks were recorded, otherwise the evaluated pattern. The
record list is reset before each evaluation, because the engine is
process-wide.

This also fixes triage, which today checks only the last `$:` block
for missing sounds. Its existing tests must still pass.

Feature extraction installs a **no-op `samples()`**: it never needs
sound names to exist, only the names the events ask for, so there is
no network access. Triage keeps its own fetching stub for its sound
checks.

### 3. What is computed (constants live in `events.mjs`)

Query **8 cycles** (`CYCLES = 8`), which covers `<…>` alternations of up
to 8 steps. Only events with an onset count.

- **Functions used:** the distinct `analyzeStrudel(code).names`, in
  order of first use. This works even when evaluation fails.
- **Rhythm:** union of distinct onset times across all layers.
  - `onsetsPerCycle` = distinct onsets ÷ 8, to one decimal place.
  - `grid` = the LCM of the denominators of the onset positions within
    the cycle (exact fractions), labelled 4 → "quarter-note",
    8 → "8th-note", 16 → "16th-note", 3/6/12/24 → "triplet", 1 or 2 →
    "whole/half-note", otherwise `1/n`. Above 48 it is "irregular".
    The cycle is read as one 4/4 bar, as in Strudel's own docs.
  - `syncopation`: an onset at a position weaker than the quarter-note
    beat is syncopated when nothing sounds at the next position on the
    next stronger metrical level (16th → 8th → quarter → half → bar),
    in absolute time, so it wraps across cycles. The score is
    syncopated onsets ÷ onsets, labelled none (0), light (< 0.15),
    moderate (< 0.35) or heavy. Steady 16th hats score 0, because every
    weak onset is followed by a sounding stronger one.
- **Pitch** comes from `note` (name → MIDI via `noteToMidi`; a number
  is already MIDI) or `freq` (→ MIDI, rounded). `n` alone is not pitch:
  on a sample it is an index, and `.scale()` already turns it into
  `note`.
  - `pitchClasses`: weighted by event duration, sorted by weight.
  - `range`: lowest and highest note, as note names.
  - `motion`: on the top line (the highest pitch at each onset time),
    the share of intervals that are repeats (0), steps (1–2 semitones)
    and leaps (> 2).
  - `key`: Krumhansl–Kessler major and minor profiles correlated with
    the duration-weighted pitch-class histogram. Reported only when
    the best correlation is ≥ `KEY_MIN_R` and beats the runner-up by ≥
    `KEY_MIN_MARGIN`, with at least 4 distinct pitch classes. The
    thresholds start at 0.75 and 0.05 and are tuned against the fixtures
    (the C major scale must pass, a chromatic run must not), with the
    final values recorded in `tasks.md`.
  - A pattern with no pitched events gets `pitch: null`.
- **Sounds:** distinct `bank ? \`${bank}_${s}\` : s`, most frequent
  first, capped at 8. A pitched event without `s` counts as
  `triangle`, Strudel's default synth.
- **Layers:** the number of recorded active `$:` blocks when there are
  two or more. Otherwise, the argument count of a top-level `stack(...)`:
  one that sits in no other call's arguments, found from the analysis's
  call sites. Otherwise 1.
- **Tempo:** found statically from `setcps`/`setCps(x)` (cps) or
  `setcpm`/`setCpm(x)` (cpm ÷ 60) when `x` is a number or plain
  arithmetic (`120/4`). The argument text must match
  `/^[\d\s.+\-*/()]+$/` before it is computed, so no other code runs.
  Otherwise Strudel's default, 0.5 cps. It is reported as cps and as
  bpm (cps × 240, four beats per cycle), with `source: 'set' |
  'default'`.

The features JSON carries `extractorVersion` (`FEATURES_VERSION`,
starting at 1). Changing any computation or threshold means bumping it,
and a test pins the version together with a snapshot of the fixture
features, so a change can't slip through without the bump.

### 4. Feature line: fixed order, fixed wording, no adjectives of mood

`<key or "unpitched"> · range <lo>–<hi>, mostly <steps|leaps|repeats> ·
<grid> grid, <n> onsets/cycle, <syncopation> syncopation · <bpm> bpm ·
<sounds, comma-separated> · <n> layer(s) · uses <first 8 functions>`

Segments that don't apply are dropped; for example, there's no range
when the pattern is unpitched. A failed pattern gets no line.

### 5. Storage: one table, keyed by pattern

```sql
CREATE TABLE pattern_features (
  pattern_id        TEXT PRIMARY KEY REFERENCES patterns(id) ON DELETE CASCADE,
  code_hash         TEXT NOT NULL,     -- sha256 of the stored code
  extractor_version INTEGER NOT NULL,
  status            TEXT NOT NULL CHECK (status IN ('ok', 'no-events', 'error')),
  error             TEXT,              -- short reason when status = 'error'
  features          TEXT NOT NULL,     -- JSON; functionsUsed always present
  feature_line      TEXT,              -- null unless status = 'ok'
  computed_at       TEXT NOT NULL
);
```

There's a separate table rather than columns on `patterns`, so the
pattern reconcile (`toReconcileSql`) stays exactly as it is. With D1's
foreign keys on, `ON DELETE CASCADE` removes features when the
reconcile prunes a pattern. The sync also prunes orphans explicitly,
in case foreign keys are off locally.

### 6. Incremental sync, mirroring `sync-knowledge`

`scripts/sync-pattern-features.mjs [--remote]` runs after
`sync-patterns` in `deploy.mjs` and in `db:migrate:local`:
1. `readManifest()` → entries; hash each entry's code.
2. Read the stored `(pattern_id, code_hash, extractor_version)` with
   `wrangler d1 execute --json`.
3. `planFeatureSync` → compute the rows that are missing, have a
   different hash, or have a different version. `remove` covers
   stored ids no longer in the manifest.
4. Start the engine **only if** `compute` is non-empty, so an
   unchanged deploy never loads Strudel. Evaluate each pattern in
   turn, catching per-pattern errors into `status: 'error'`.
5. Write one SQL file of upserts plus deletes and run it. Log
   `computed / unchanged / failed / removed`, and the feature line of
   each computed pattern.

The step exits non-zero only on infrastructure failures (D1
unreachable, the engine can't load), just as the other sync steps do.
A pattern's own failure is data, not a deploy failure.

## Risks / Trade-offs

- **[A pattern that loops forever would hang the deploy]** → Curated
  patterns pass triage and the real-engine check when they are
  ingested, and the query covers a bounded number of cycles. Accepted.
  If it ever happens, add a worker-thread timeout.
- **[Features are a heuristic view of the music]** → They are labelled
  as derived numbers, not judgements, and the key is reported only
  with confidence. The Phase 3 eval decides whether they're good
  enough for search.
- **[Top-line motion mixes layers]** → A bass line under a melody can
  turn steps into leaps. Accepted for v1; per-layer motion can come
  later under a version bump.
- **[Changing the shared engine's `.p()` alters triage results]** → It
  is the correct behaviour, and the triage tests guard it. Patterns
  that once passed may now show a missing sound from an earlier block,
  which is a real finding.
- **[CI deploy time]** → Loading the engine takes a few seconds, plus
  milliseconds per pattern, and only when something changed.

## Migration Plan

Migration `0013_pattern_features.sql` is applied by the deploy's
existing migration step. The first deploy afterwards computes all 76
patterns. To roll back, revert the commit; the table is inert without
the sync, and a later migration can drop it if wanted.

## Open Questions

None blocking. The key thresholds are settled by the fixtures during
implementation.
