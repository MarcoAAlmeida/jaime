import { cpSync, existsSync, globSync, mkdirSync, readFileSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tagProblems } from '../../shared/tags'

// Notes are written where the research happens: one folder per topic,
// research/<topic>/<note>/README.md, next to its scripts, data and images.
// Only a README with `published: true` in its front matter reaches the
// site, at /notes/<topic>/<note>, and only the images, audio and video it uses.

const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const RESEARCH = join(ROOT, 'research')
const ASSETS = join(ROOT, 'node_modules/.cache/research-notes')
const ASSET_URL = '/research'
const ASSET = /(?:\.\/)?([\w-]+\.(?:png|jpe?g|webp|svg|mp3|ogg|wav|mp4))/

/** Published notes, as '<topic>/<note>'. Read when the config loads. */
export function publishedNotes(): string[] {
  return globSync('*/*/README.md', { cwd: RESEARCH })
    .map(file => file.replaceAll('\\', '/'))
    .filter((file) => {
      const frontMatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(join(RESEARCH, file), 'utf8'))?.[1]
      return /^published: true\s*$/m.test(frontMatter ?? '')
    })
    .map(file => dirname(file))
    .sort()
}

/** Stops the build when a published note has no tags, or one that isn't in shared/tags.ts. */
function checkTags(notes: string[]) {
  const problems = notes.flatMap((note) => {
    const text = readFileSync(join(RESEARCH, note, 'README.md'), 'utf8')
    const frontMatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? ''
    const list = /^tags: *\[([^\]]*)\]\s*(?:#.*)?$/m.exec(frontMatter)?.[1] ?? ''
    const tags = list.split(',').map(tag => tag.trim().replace(/^(["'])(.*)\1$/, '$2')).filter(Boolean)
    return tagProblems(tags).map(problem => `research/${note}/README.md: ${problem}`)
  })
  if (problems.length)
    throw new Error(`Bad tags. Write them as "tags: [rhythm, strudel]", from the list in shared/tags.ts:\n- ${problems.join('\n- ')}`)
}

/** Content sources: one per published note, so drafts are never bundled. */
export function noteSources() {
  const notes = publishedNotes()
  checkTags(notes)
  return notes.map(note => ({ cwd: RESEARCH, include: `${note}/README.md`, prefix: '/notes' }))
}

/** Copies the files the published notes use, and only those, for serving. */
export function noteAssets() {
  rmSync(ASSETS, { recursive: true, force: true })
  mkdirSync(ASSETS, { recursive: true })
  for (const note of publishedNotes()) {
    const text = readFileSync(join(RESEARCH, note, 'README.md'), 'utf8')
    for (const [, file] of text.matchAll(new RegExp(`(?:\\]\\(|src="|^coverImage: |\\bfile: )${ASSET.source}`, 'gm'))) {
      const from = join(RESEARCH, note, file!)
      if (!existsSync(from)) throw new Error(`research/${note}/README.md uses ${file}, which does not exist`)
      cpSync(from, join(ASSETS, note, file!))
    }
  }
  return { dir: ASSETS, baseURL: ASSET_URL, maxAge: 60 * 60 }
}

interface NoteContent {
  id: string
  path?: string
  coverImage?: string
  body?: { value?: unknown[] }
}

/** Gives a parsed README its address, and points its files at their copies. */
export function toNote(content: NoteContent) {
  const note = /([^/]+\/[^/]+)\/README\.md$/.exec(content.id)?.[1]
  if (!note) return
  const served = (file: string) => {
    const name = new RegExp(`^${ASSET.source}$`).exec(file)?.[1]
    return name ? `${ASSET_URL}/${note}/${name}` : file
  }

  content.path = `/notes/${note}`
  if (content.coverImage) content.coverImage = served(content.coverImage)

  // Body nodes are [tag, props, ...children].
  const visit = (node: unknown) => {
    if (!Array.isArray(node)) return
    const props = node[1] as Record<string, unknown> | undefined
    // GitHub draws ```mermaid blocks itself; here our component does.
    if (props && node[0] === 'pre' && props.language === 'mermaid')
      node.splice(0, node.length, 'mermaid-diagram', { code: props.code })
    if (props && typeof props.src === 'string') props.src = served(props.src)
    if (props && node[0] === 'video') node[0] = 'note-video'
    // The files listed for a component, such as the stem player's parts.
    if (props && typeof props[':parts'] === 'string')
      props[':parts'] = JSON.stringify((JSON.parse(props[':parts']) as { file: string }[]).map(part => ({ ...part, file: served(part.file) })))
    // Links to other sites open in a new tab, so the reader keeps their place.
    if (props && node[0] === 'a' && /^https?:/.test(String(props.href))) props.target = '_blank'
    for (let i = 2; i < node.length; i++) {
      const child = node[i]
      // Markdown's [1] is a citation here; the parser reads it as a span.
      // A span with attributes is not one: KaTeX writes digits as
      // <span class="mord">3072</span>.
      if (Array.isArray(child) && child[0] === 'span' && child.length === 3 && /^\d+$/.test(String(child[2]))
        && Object.keys(child[1] ?? {}).length === 0)
        node[i] = `[${child[2]}]`
      else visit(child)
    }
  }
  const nodes = content.body?.value
  nodes?.forEach(visit)
  // The page header already shows the title.
  if (Array.isArray(nodes?.[0]) && nodes[0][0] === 'h1') nodes.shift()
}
