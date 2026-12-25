// Made-up words for Attrition's two nations, written in Latin letters and in
// Persian script (for a Persian TTS voice to read). Each English word always
// becomes the same fake word, with about as many syllables; names are kept.
const NATION = {
  // clipped and hard: short vowels, closed syllables
  qasr: { onset: ['k', 't', 'q', 'd', 'r', 's', 'z', 'b', 'k', 't', 'q'], vowel: ['a', 'a', 'i', 'u'], coda: ['t', 'k', 'r', 'd', 'q', 's'], close: 0.55 },
  // soft and throaty: long vowels, open syllables
  dunes: { onset: ['kh', 'h', 'm', 'n', 'l', 'sh', 'gh', 'y', 'w', 'kh', 'h'], vowel: ['aa', 'aa', 'oo', 'ee', 'a'], coda: ['n', 'm', 'l', 'h'], close: 0.2 },
}
const FA = { k: 'ک', t: 'ت', q: 'ق', d: 'د', r: 'ر', s: 'س', z: 'ز', b: 'ب', kh: 'خ', h: 'ه', m: 'م', n: 'ن', l: 'ل', sh: 'ش', gh: 'غ', y: 'ی', w: 'و', j: 'ج', f: 'ف', g: 'گ', p: 'پ', v: 'و', c: 'ک', x: 'کس' }
const FA_VOWEL = { a: 'َ', i: 'ِ', u: 'ُ', e: 'ِ', o: 'ُ', aa: 'ا', oo: 'و', ee: 'ی' } // short ones as diacritics
const FA_PUNCT = { '?': '؟', ',': '،', ';': '؛' }

// a tiny seeded random from the word (same word, same fake word)
function rng(word, salt) {
  let h = 2166136261 ^ salt
  for (const c of word) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 2 ** 32 }
}
const syllablesOf = w => Math.max(1, Math.min(4, (w.toLowerCase().replace(/e$/, '').match(/[aeiouy]+/g) || []).length))

function fake(word, nation) {
  const n = NATION[nation], r = rng(word.toLowerCase(), nation === 'qasr' ? 1 : 2), pick = a => a[Math.floor(r() * a.length)]
  const parts = []
  for (let i = 0, k = syllablesOf(word); i < k; i++) {
    const s = { onset: pick(n.onset), vowel: pick(n.vowel), coda: r() < n.close && i === k - 1 ? pick(n.coda) : '' }
    if (r() < n.close / 2 && i < k - 1) s.coda = pick(n.coda) // now and then a closed syllable mid-word
    parts.push(s)
  }
  return parts
}
const latin = parts => parts.map(s => s.onset + s.vowel + s.coda).join('')
const persian = parts => parts.map(s => (FA[s.onset] || '') + FA_VOWEL[s.vowel] + (FA[s.coda] || '')).join('')
// a name, as it is spelt, in Persian letters
const nameFa = w => w.toLowerCase().replace(/kh|sh|gh|aa|ee|oo|[a-z]/g, c => FA[c] ?? ({ a: 'ا', e: 'ی', i: 'ی', o: 'و', u: 'و', aa: 'ا', ee: 'ی', oo: 'و', y: 'ی' })[c] ?? '')

export function speak(line, nation, names = []) {
  const out = { latin: [], persian: [] }
  for (const tok of line.replace(/\*\*/g, '').match(/[A-Za-z']+|[.,!?;]/g) || []) {
    if (/^[.,!?;]$/.test(tok)) { out.latin.push(tok); out.persian.push(FA_PUNCT[tok] || tok); continue }
    if (names.includes(tok)) { out.latin.push(tok); out.persian.push(nameFa(tok)); continue }
    const p = fake(tok.replace(/'.*/, ''), nation)
    out.latin.push(latin(p)); out.persian.push(persian(p))
  }
  const join = a => a.join(' ').replace(/ ([.,!?;،؟؛])/g, '$1')
  const lat = join(out.latin)
  return { latin: lat.replace(/(^|[.!?] )([a-z])/g, (m, a, b) => a + b.toUpperCase()), persian: join(out.persian) }
}

const LINES = {
  qasr: [
    ['fire-control', 'Holding fire, sir. The cheapest shell is the one we don\'t fire.'],
    ['intel', 'No shot this round. The most economical round of the war.'],
    ['barracks', 'About eight rounds before a segment folds. Knock out one of theirs and we\'re even again.'],
    ['quartermaster', 'Lose a depot and the battery can\'t drive in that segment. Lose them all and it sits still, waiting to be found.'],
    ['drill', 'Drag the map with one finger to move around. Go on.'],
  ],
  dunes: [
    ['fire-control', 'No target? Then we wait. I\'ve waited longer for worse.'],
    ['intel', 'No shot this round. A strategic pause, to confuse them!'],
    ['barracks', 'About eight rounds and a segment folds. Smash one of theirs, comrade, and we\'re even again!'],
    ['quartermaster', 'Lose a depot and the battery can\'t drive in that segment. Lose them all and it sits there like a fat goat.'],
    ['drill', 'Sergeant Hamza! Welcome, recruit! Before the gun, the map. Before the map, enthusiasm!'],
  ],
}
export { LINES }
if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`) for (const [nation, lines] of Object.entries(LINES)) {
  console.log(`\n## ${nation}`)
  for (const [role, text] of lines) {
    const s = speak(text, nation, ['Hamza'])
    console.log(`\n${role}: ${text}\n  ${s.latin}\n  ${s.persian}`)
  }
}
