// Writes lines.json: every line, real and made up, in every language, with the
// voices that read them. render.py then reads them aloud.
//   node research/mir/11-gibberish/make.mjs
import { writeFileSync } from 'node:fs'
import { LANGS, WHO } from './latin.mjs'
import { LANGS2 } from './scripts.mjs'
const out = new URL('./lines.json', import.meta.url)
writeFileSync(out, JSON.stringify({ who: WHO, langs: [...LANGS, ...LANGS2] }, null, 1))
console.log([...LANGS, ...LANGS2].map(l => l.id).join(' '))
