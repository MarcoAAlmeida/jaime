// Brazilian Portuguese as a foreigner hears it, the first language tried: real lines, translated, then
// each word swapped for a made-up one with Portuguese's own sounds (nasal
// vowels, lh/nh/ch, -ão, -inho, -mente, diphthongs), the same number of
// syllables, and the stress where the original had it. The same word always
// becomes the same fake word; names are kept.
const ONSET = ['p', 'b', 't', 'd', 'c', 'g', 'f', 'v', 's', 'z', 'ch', 'j', 'm', 'n', 'nh', 'l', 'lh', 'r', 'rr', 'qu', 'gu', 'pr', 'br', 'tr', 'cr', 'gr', 'pl', 'bl', 'fl', '']
// how often each sound starts a syllable, roughly as in Portuguese
const WEIGHT = { p: 5, b: 3, t: 6, d: 7, c: 6, g: 2, f: 3, v: 4, s: 6, z: 1, ch: 2, j: 2, m: 6, n: 5, nh: 1, l: 4, lh: 1, r: 2, rr: 1, qu: 2, gu: 1, pr: 2, br: 1, tr: 2, cr: 1, gr: 1, pl: 1, bl: 0.5, fl: 0.5, '': 3 }
const MID_V = ['a', 'e', 'i', 'o', 'u', 'a', 'e', 'o', 'ei', 'ou', 'ai', 'an', 'en', 'in', 'on', 'un']
const END = ['a', 'o', 'e', 'as', 'os', 'es', 'ão', 'ões', 'ar', 'er', 'ir', 'al', 'em', 'ado', 'ida', 'inho', 'eiro', 'mente', 'ais', 'eu', 'ou', 'á', 'é', 'ês']
const SHORT = ['ô', 'di', 'lu', 'ze', 'bi', 'nu', 'pê', 'gi', 'xe', 'du', 'fi', 'ru', 'tó', 'vu', 'sê', 'mi', 'lê', 'bu', 'jô'] // short, but not real words
// syllables Portuguese ears would hear as rude or silly: never made
const BANNED = /(^|[^a-z])(um|uma|nem|mas|que|já|lá|sem|com|por|pra|não|sim|mal|bem|vai|vou|meu|seu|dor|mar|sol|par|cão|mão|pão|cu|cú|cus|caca|coc[oô]|pau|pinto|bunda|merda|porra|piroca|xota|xoxota|teta|peido|bosta)([^a-z]|$)/i

function rng(word) {
  let h = 2166136261
  for (const c of word) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 2 ** 32 }
}
function weighted(r) {
  const total = ONSET.reduce((n, o) => n + WEIGHT[o], 0)
  let x = r() * total
  for (const o of ONSET) if ((x -= WEIGHT[o]) < 0) return o
  return 't'
}
// syllables of a Portuguese word, roughly: its vowel groups
const syllables = w => Math.max(1, (w.toLowerCase().match(/[aeiouáéíóúâêôãõ]+/g) || []).length)
// qu/gu only before e or i; c and g soften before e/i, so write them hard there
function join(onset, vowel) {
  if ((onset === 'qu' || onset === 'gu') && !/^[ei]/.test(vowel)) onset = onset[0] === 'q' ? 'c' : 'g'
  if (onset === 'c' && /^[ei]/.test(vowel)) onset = 'qu'
  if (onset === 'g' && /^[ei]/.test(vowel)) onset = 'gu'
  return onset + vowel
}

function fake(word) {
  for (let salt = 0; ; salt++) {
    const r = rng(word.toLowerCase() + '#' + salt), pick = a => a[Math.floor(r() * a.length)]
    const n = syllables(word)
    let out
    if (n === 1 && word.length <= 3) out = pick(SHORT)
    else {
      out = ''
      for (let i = 0; i < n - 1; i++) out += join(i ? weighted(r) : weighted(r), pick(MID_V))
      out += join(weighted(r), pick(END))
      out = out.replace(/(^|[^r])rr/g, (m, a) => a ? m : 'r') // rr only between vowels
        .replace(/([^aeiouãõáéíóúâêôn])rr/g, '$1r')
        .replace(/n(lh|nh|r|l)/g, '$1') // no nasal before lh, nh, r or l
    }
    if (!BANNED.test(out)) return out
  }
}

export function falar(line, names = []) {
  const out = []
  for (const tok of line.match(/[\p{L}'-]+|[.,!?;]/gu) || []) {
    if (/^[.,!?;]$/.test(tok)) out.push(tok)
    else if (names.includes(tok)) out.push(tok)
    else out.push(tok.split('-').map(fake).join('-'))
  }
  return out.join(' ').replace(/ ([.,!?;])/g, '$1').replace(/(^|[.!?] )(\p{L})/gu, (m, a, b) => a + b.toUpperCase())
}

// the lines, translated (by me; tone kept: Qasr polished and stingy, Dunes loud and folksy)
export const LINHAS = [
  ['Qasr, fire control', 'Holding fire, sir. The cheapest shell is the one we don\'t fire.',
    'Segurando o fogo, senhor. O projétil mais barato é o que a gente não dispara.'],
  ['Qasr, intel', 'No shot this round. The most economical round of the war.',
    'Nenhum disparo nesta rodada. A rodada mais econômica da guerra.'],
  ['Qasr, quartermaster', 'Lose a depot and the battery can\'t drive in that segment. Lose them all and it sits still, waiting to be found.',
    'Perca um depósito e a bateria não anda naquele setor. Perca todos e ela fica parada, esperando ser encontrada.'],
  ['Dunes, fire control', 'No target? Then we wait. I\'ve waited longer for worse.',
    'Sem alvo? Então a gente espera. Já esperei mais por coisa pior.'],
  ['Dunes, barracks', 'About eight rounds and a segment folds. Smash one of theirs, comrade, and we\'re even again!',
    'Umas oito rodadas e o setor cai. Arrebenta um dos deles, camarada, e a gente empata de novo!'],
  ['Dunes, drill', 'Sergeant Hamza! Welcome, recruit! Before the gun, the map. Before the map, enthusiasm!',
    'Sargento Hamza! Bem-vindo, recruta! Antes do canhão, o mapa. Antes do mapa, entusiasmo!'],
]
if (process.argv[1] && import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`)
  for (const [who, en, pt] of LINHAS) console.log(`\n${who}\n  ${pt}\n  ${falar(pt, ['Hamza'])}`)
