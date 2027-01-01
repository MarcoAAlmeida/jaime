import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { getIcons } from '@iconify/utils'
import { noteAssets, toNote } from './scripts/lib/research-notes'

const require = createRequire(import.meta.url)

// game-icons.net icons in use anywhere in jaime, by bare name (no
// `game-icons:` prefix). This one list feeds BOTH bundles below: it is
// the only thing that puts a game-icons icon into the Worker's server
// render (the collection itself is ~6.4 MB — 2.8 MB gzipped, more than
// the whole rest of the Worker — so it is never bundled whole), and it
// is added to the client bundle explicitly so an icon named only in a
// .ts file is still covered.
//
// Using a new icon takes TWO edits, both required: add its name here,
// and add its icon → author line to content/credits/game-icons.md (CC BY
// 3.0 needs per-icon attribution). A name
// missing from this list renders nothing, in dev as well as production.
const GAME_ICONS_IN_USE: string[] = []

const gameIconsSubset = GAME_ICONS_IN_USE.length > 0
  ? getIcons(
      JSON.parse(readFileSync(require.resolve('@iconify-json/game-icons/icons.json'), 'utf8')),
      GAME_ICONS_IN_USE
    )
  : null

// The logos on the studio's markers. Only these: the whole set is ~10 MB.
const LOGOS_IN_USE = ['youtube', 'tiktok-light', 'tiktok-dark', 'canva']
const logosSubset = getIcons(
  JSON.parse(readFileSync(require.resolve('@iconify-json/thesvg-color/icons.json'), 'utf8')),
  LOGOS_IN_USE
)!

// The header's two language flags, drawn by the server too.
const flagsSubset = getIcons(
  JSON.parse(readFileSync(require.resolve('@iconify-json/circle-flags/icons.json'), 'utf8')),
  ['us', 'br']
)!

// Folders the site never serves, kept out of dev file watching.
// A regular expression, because chokidar 4 takes no glob patterns.
const WATCH_IGNORED = /[\\/](?:refers_to|research[\\/]mir[\\/](?:audio|listen|clips)|research[\\/]loras|tmp)(?:[\\/]|$)/

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  app: {
    head: {
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16x16.png' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
        { rel: 'icon', type: 'image/png', sizes: '192x192', href: '/icon-192.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/manifest.json' }
      ],
      meta: [
        // `interactive-widget=resizes-content` makes the visual viewport
        // (and CSS `dvh`) actually shrink when the on-screen keyboard
        // opens on supporting browsers (Chrome 108+, Safari 17.4+) —
        // without it, a fixed bottom bar and the chat input can end up
        // hidden underneath the keyboard (reported on the Composition
        // Room's mobile chat tab, 2026-09-27).
        { name: 'viewport', content: 'width=device-width, initial-scale=1, interactive-widget=resizes-content' },
        // Match the page color in each theme (design/tokens/tokens.json)
        // so a PWA launch doesn't flash white.
        { name: 'theme-color', media: '(prefers-color-scheme: light)', content: '#faf4ea' },
        { name: 'theme-color', media: '(prefers-color-scheme: dark)', content: '#16110f' }
      ]
    }
  },
  // @nuxt/content MUST come after @nuxt/ui or the prose components the
  // notes render with won't be registered. nuxt-auth-utils is used
  // only for its `defineOAuth*EventHandler` helpers (the GitHub OAuth
  // handshake); its own session/`useUserSession` is not used — jaime's
  // D1 `sessions` table + `jaime_session` cookie stay authoritative.
  modules: ['@nuxt/ui', '@nuxt/content', 'nuxt-auth-utils'],
  // KaTeX's stylesheet draws the math the notes are built with (below).
  css: ['~/assets/css/main.css', 'katex/dist/katex.min.css'],
  // Notes write math as $…$ inline and $$…$$ on its own lines, as GitHub
  // does. It becomes HTML when the site is built: no math script ships.
  content: {
    build: {
      markdown: {
        remarkPlugins: { 'remark-math': {} },
        rehypePlugins: { 'rehype-katex': { output: 'htmlAndMathml' } }
      }
    }
  },
  // Dark first: a visitor's system setting is not followed until they
  // pick a theme with the color mode button.
  runtimeConfig: {
    public: {
      // The chat rooms and @jah are off until refactored; see shared/rooms.ts.
      roomsEnabled: process.env.NUXT_PUBLIC_ROOMS_ENABLED === 'true',
    },
  },
  colorMode: {
    preference: 'dark',
    fallback: 'dark'
  },
  // Bundle only the icons we actually use, into both the client JS and
  // the server render, so nothing is fetched from the Iconify API at
  // runtime (it isn't reachable from the Cloudflare Worker). `scan`
  // catches icons named literally in templates; `icons` adds any
  // game-icons in use, which may be named only in a .ts file.
  //
  // The server bundle embeds each listed collection WHOLE as a chunk in
  // the Worker (lucide: ~0.5 MB, accepted). `serverBundle: 'local'`
  // would embed every installed @iconify-json set automatically —
  // measured with game-icons installed: the Worker grew 6.5 → 12.8 MB
  // (≈ +2.8 MB gzipped) for zero icons in use — so collections are
  // listed explicitly instead, and game-icons goes in as a subset (see
  // GAME_ICONS_IN_USE above). Installing another @iconify-json set does
  // NOT bundle it until it is listed here.
  icon: {
    serverBundle: {
      collections: ['lucide', logosSubset, flagsSubset, ...(gameIconsSubset ? [gameIconsSubset] : [])]
    },
    clientBundle: {
      scan: true,
      // the flags of Voxscope's Gibberish languages: 14 icons, not the whole set
      icons: [...LOGOS_IN_USE.map(name => `thesvg-color:${name}`), ...GAME_ICONS_IN_USE.map(name => `game-icons:${name}`), ...['br', 'es', 'fr', 'it', 'us', 'gb', 'cn', 'jp', 'jo', 'ir', 'ru', 'am', 'gr', 'ke'].map(flag => `circle-flags:${flag}`)],
      includeCustomCollections: true
    },
    fallbackToApi: false
  },
  routeRules: {
    // the note was taken off the site; Voxscope shows what it was about
    '/notes/mir/11-gibberish': { redirect: '/voxscope/gibberish' },
    // JAM's active room and the Composition Room are both browser-only
    // (WebSocket, Web Audio, Strudel/CodeMirror) — and both transitively
    // import @kabelsalat/web via @strudel/core, whose broken "main"
    // field (see the alias below) only gets resolved correctly through
    // Vite's client bundling, not Nitro's dev-SSR vite-node runner.
    '/app/jam/room/**': { ssr: false },
    '/app/composition/**': { ssr: false },
    // The dashboard root lands on the pattern library; JAM moved under
    // the dashboard shell, so older /room links follow it.
    '/app': { redirect: '/app/patterns' },
    // The games have their own site (the jaime-games repo).
    '/games': { redirect: 'https://games.jaime.stream' },
    '/room/**': { redirect: '/app/jam/room/**' }
  },
  nitro: {
    preset: 'cloudflare-durable',
    // Images and audio of the published notes (research/).
    publicAssets: [noteAssets()],
    experimental: {
      websocket: true
    },
    typescript: {
      tsConfig: {
        // wrangler types' generated ambient types (DurableObjectState,
        // DurableObjectStorage, ...) aren't under server/ or shared/, so
        // Nitro's generated tsconfig doesn't pick them up by default.
        include: ['../worker-configuration.d.ts']
      }
    }
  },
  vite: {
    optimizeDeps: {
      // Dev only. These load when a Strudel editor or a stem player first
      // opens; found that late, Vite rebuilds them mid-load and it fails.
      include: [
        '@codemirror/state',
        '@codemirror/view',
        '@strudel/codemirror',
        '@strudel/core',
        '@strudel/draw',
        '@strudel/mini',
        '@strudel/soundfonts',
        '@strudel/tonal',
        '@strudel/transpiler',
        '@strudel/webaudio',
        'audiomotion-analyzer', 'mermaid',
        'wavesurfer.js',
        ...['regions', 'timeline', 'minimap', 'hover', 'zoom', 'spectrogram', 'envelope'].map(p => `wavesurfer.js/plugins/${p}`)
      ]
    },
    server: {
      // Dev only. The local container polls every watched file over a
      // slow Windows mount; thousands of research recordings and the
      // reference clones it never serves slowed it to minutes a compile.
      watch: { ignored: WATCH_IGNORED }
    }
  },
  watchers: {
    chokidar: { ignored: WATCH_IGNORED }
  },
  hooks: {
    'content:file:afterParse': ({ content }) => toNote(content)
  },
  alias: {
    // @kabelsalat/web (a @strudel/core dependency) has no "exports" map,
    // so its "main" field resolves to a broken UMD build missing a static
    // SalatRepl export. Force resolution to its working ESM build instead.
    '@kabelsalat/web': fileURLToPath(new URL('./node_modules/@kabelsalat/web/dist/index.mjs', import.meta.url))
  }
})