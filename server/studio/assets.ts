import type { StudioFound, StudioFoundState, StudioInfo, StudioKind, StudioManifest } from '#shared/studio'
import { drawingOf, kindOfFile } from '#shared/studio'
import { TAGS } from '#shared/tags'

// The studio's index in D1: a row per file and a row per group. R2 holds the
// files; see migrations/patterns/0017_studio_assets.sql.

/** "Óscar, kick-bar" becomes " oscar kick bar": a search matches the start of a word. */
export function searchWords(...texts: (string | undefined)[]): string {
  const words = texts.join(' ').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().match(/[\p{L}\p{N}]+/gu)
  return words ? ` ${words.join(' ')}` : ''
}

/**
 * What each word of a search may match. A tag is one thing, "#pulp-fight": so
 * "fight" alone doesn't find all of Pulp Fight, but "pulp fight" does.
 */
export function searchTerms(text: string): string[][] {
  let words = `${searchWords(text)} `
  const terms: string[][] = []
  for (const tag of Object.keys(TAGS)) {
    const phrase = searchWords(tag)
    if (!words.includes(`${phrase} `)) continue
    words = words.replaceAll(`${phrase} `, ' ')
    terms.push([`#${tag}`, phrase.trim()])
  }
  return [...terms, ...words.split(' ').filter(Boolean).map(w => [w])]
}

const recipeWords = (i: StudioInfo) => searchWords(i.prompt, i.workflow, ...(i.resources ?? []).map(r => r.name))

export interface NewAsset { file: string, uploaded: Date, recipe?: StudioInfo }

/** Adds rows for files that are in R2. A file that has one keeps it, with the new recipe if there is one. */
export async function indexAssets(db: D1Database, run: string, assets: NewAsset[]): Promise<void> {
  const add = db.prepare(`INSERT INTO studio_assets (run, file, grp, kind, created_at, recipe, file_words, recipe_words) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (run, file) DO UPDATE SET recipe = excluded.recipe, recipe_words = excluded.recipe_words WHERE excluded.recipe IS NOT NULL`)
  for (let i = 0; i < assets.length; i += 100) {
    await db.batch(assets.slice(i, i + 100).map(({ file, uploaded, recipe }) => add.bind(
      run, file, drawingOf(file), kindOfFile(file), uploaded.toISOString(),
      recipe ? JSON.stringify(recipe) : null, searchWords(file.replace(/^tries\/|\.\w+$/g, '')), recipe ? recipeWords(recipe) : '',
    )))
  }
}

export async function forgetAssets(db: D1Database, run: string, files: string[]): Promise<void> {
  await db.prepare('DELETE FROM studio_assets WHERE run = ? AND file IN (SELECT value FROM json_each(?))').bind(run, JSON.stringify(files)).run()
}

/** What the manifest says of each group. A fighter's drawing is called by the moves it is in. */
function groupsOf(m: StudioManifest) {
  if (m.kind === 'pictures') return m.groups ?? []
  return m.drawings.map(d => ({
    id: d.id, tags: undefined, characters: undefined, names: undefined,
    title: [...m.moves.filter(v => v.frames.some(f => f.drawing === d.id)).map(v => v.title), d.label].join(', '),
  }))
}

/** Replaces what is known of a run's groups by what its manifest says now. */
export async function indexGroups(db: D1Database, run: string, m: StudioManifest): Promise<void> {
  const rows = groupsOf(m).map((g) => {
    const tags = g.tags ?? m.tags ?? []
    const characters = g.characters ?? m.characters ?? []
    return {
      id: g.id, title: g.title, tags, characters,
      names: Object.fromEntries(Object.entries(g.names ?? {}).map(([file, name]) => [file, [name, searchWords(name)]])),
      words: searchWords(run, m.title, g.id, g.title, ...characters) + tags.map(t => ` #${t}`).join(''),
    }
  })
  const add = db.prepare('INSERT INTO studio_groups (run, id, run_title, title, tags, characters, names, words) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
  // One batch is one transaction, so a search never sees half of it.
  await db.batch([
    db.prepare('DELETE FROM studio_groups WHERE run = ?').bind(run),
    ...rows.map(g => add.bind(run, g.id, m.title, g.title, JSON.stringify(g.tags), JSON.stringify(g.characters), JSON.stringify(g.names), g.words)),
  ])
}

export interface StudioQuery { text: string, kind: StudioKind | null, state: StudioFoundState | null, limit: number, offset: number }
type Row = Omit<StudioFound, 'name' | 'tags' | 'characters' | 'bible'> & { name: string | null, title: string | null, tags: string | null, characters: string | null, bible: number, total: number }

/** Whether every term of the search is in a text, by one of its alternatives. */
const matches = (text: string) => `NOT EXISTS (SELECT 1 FROM json_each(?1) t WHERE NOT EXISTS (SELECT 1 FROM json_each(t.value) w WHERE instr(${text}, ' ' || w.value)))`

// The same rules as clearing (clearing.ts): a try that arrived after the
// verdict hasn't been judged. Rejected files and unchosen tries are left out,
// except pictures for the bible, which are never cleared.
const SEARCH = `
WITH named AS (
  SELECT a.*, g.run_title, g.title, g.tags, g.characters, p.bible AS bible,
    (SELECT value FROM json_each(g.names) WHERE key = substr(a.file, length('tries/' || a.grp || '/') + 1)) AS name,
    coalesce(g.words, '') AS group_words,
    CASE
      WHEN p.verdict = 'accept' OR (d.verdict = 'accept' AND d.pick = a.file) THEN 'accepted'
      WHEN p.verdict = 'reject' AND a.created_at <= p.updated_at THEN 'rejected'
      WHEN d.verdict = 'reject' AND a.created_at <= d.updated_at THEN 'rejected'
      WHEN d.verdict = 'accept' AND d.pick IS NOT NULL AND a.created_at <= d.updated_at THEN 'unchosen'
      ELSE 'undecided'
    END AS state
  FROM studio_assets a
  LEFT JOIN studio_groups g ON g.run = a.run AND g.id = a.grp
  LEFT JOIN studio_marks p ON p.run = a.run AND p.item = 'picture/' || substr(a.file, 7)
  LEFT JOIN studio_marks d ON d.run = a.run AND d.item = 'drawing/' || a.grp
), found AS (
  SELECT *, group_words || file_words || coalesce(name ->> 1, '') AS about FROM named
  WHERE (state IN ('accepted', 'undecided') OR bible = 1) AND (?2 IS NULL OR kind = ?2) AND (?3 IS NULL OR state = ?3)
)
SELECT run, coalesce(run_title, run) AS runTitle, file, kind, name ->> 0 AS name, title, tags, characters, state, bible,
  created_at AS createdAt, recipe ->> '$.prompt' AS prompt, count(*) OVER () AS total
FROM found
WHERE ${matches('about || recipe_words')}
ORDER BY ${matches('about')} DESC,
  CASE state WHEN 'accepted' THEN 0 WHEN 'undecided' THEN 1 ELSE 2 END, created_at DESC, run, file
LIMIT ?4 OFFSET ?5`

/** Files whose words all match. Those that match by name or tag come before those that only match by prompt. */
export async function searchAssets(db: D1Database, q: StudioQuery): Promise<{ total: number, files: StudioFound[] }> {
  const { results } = await db.prepare(SEARCH).bind(JSON.stringify(searchTerms(q.text)), q.kind, q.state, q.limit, q.offset).all<Row>()
  return {
    total: results[0]?.total ?? 0,
    files: results.map(({ total: _, title, ...r }) => ({
      ...r,
      name: r.name ?? [title, r.file.split('/').pop()].filter(Boolean).join(' · '),
      tags: JSON.parse(r.tags ?? '[]'), characters: JSON.parse(r.characters ?? '[]'), bible: Boolean(r.bible),
    })),
  }
}
