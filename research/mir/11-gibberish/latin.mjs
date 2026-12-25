// Gibberish in five more languages: each word of a translated line swapped
// for a made-up word with that language's own sounds and spelling, the same
// number of syllables, the same fake word every time the word comes back.
import { falar, LINHAS } from './portuguese.mjs'

function rng(word) {
  let h = 2166136261
  for (const c of word) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 2 ** 32 }
}
const weighted = (r, table) => { const all = Object.entries(table), total = all.reduce((n, [, w]) => n + w, 0); let x = r() * total; for (const [k, w] of all) if ((x -= w) < 0) return k; return all[0][0] }
const pick = (r, a) => a[Math.floor(r() * a.length)]

// each language: onsets with weights, vowels inside a word, word endings, short non-words,
// a spelling fix (c/g before e/i and so on), and what must never come out
const L = {
  es: {
    onset: { p: 5, b: 3, t: 6, d: 6, c: 6, g: 2, f: 3, v: 2, s: 7, ch: 1, j: 2, ll: 1, ñ: 0.5, m: 6, n: 5, l: 5, r: 3, qu: 2, pr: 2, br: 1, tr: 2, cr: 1, gr: 1, pl: 1, bl: 0.5, fl: 0.5, '': 3 },
    vowel: ['a', 'e', 'i', 'o', 'u', 'a', 'e', 'o', 'ie', 'ue', 'ai', 'ei', 'an', 'en', 'on', 'es', 'ar', 'or'],
    end: ['a', 'o', 'e', 'as', 'os', 'es', 'ar', 'er', 'ir', 'ón', 'ión', 'ado', 'ida', 'dad', 'mente', 'ito', 'illa', 'ero', 'ez', 'al', 'án', 'ía'],
    short: ['bo', 'jú', 'pi', 'du', 'ga', 'ri', 'ce', 'mu', 'zo', 'ñu', 'lú', 'gé', 'chi', 'fu', 'bri'],
    fix: w => w.replace(/c(?=[ei])/g, 'qu').replace(/g(?=[ei])/g, 'gu').replace(/qu(?=[aou])/g, 'c').replace(/z(?=[ei])/g, 'c'),
    banned: /(culo|puta|puto|coño|mierda|pene|caca|polla|joder|teta|pedo|cojón|verga|chocho|^ano$|^mear)/i,
  },
  fr: {
    onset: { p: 5, b: 3, t: 6, d: 6, c: 5, g: 2, f: 3, v: 4, s: 6, ch: 2, j: 2, m: 6, n: 4, gn: 0.5, l: 6, r: 5, pr: 2, br: 1, tr: 2, cr: 1, gr: 1, pl: 1, bl: 1, fl: 0.5, qu: 2, '': 2 },
    vowel: ['a', 'e', 'é', 'i', 'o', 'ou', 'oi', 'ai', 'au', 'eu', 'an', 'en', 'on', 'in', 'è', 'a', 'é'],
    end: ['e', 'es', 'ent', 'er', 'é', 'ée', 'eur', 'euse', 'tion', 'ment', 'ette', 'ois', 'ais', 'on', 'ain', 'eau', 'ard', 'ique', 'elle', 'oir', 'eux', 'ance', 'age'],
    short: ['bé', 'jo', 'pi', 'gué', 'ri', 'zo', 'chu', 'mé', 'lé', 'dô', 'frou', 'vé', 'ji', 'ço', 'blu'],
    fix: w => w.replace(/c(?=[eéèi])/g, 'qu').replace(/g(?=[eéèi])/g, 'gu').replace(/qu(?=[aou])/g, 'c').replace(/^(.)/, m => m),
    banned: /(^cul|merde|pute|^con$|^cons$|bite|caca|chier|couille|chatte|nichon|pet$|pisse|branl|enculé|salope|zizi|foutre|^nu$)/i,
  },
  it: {
    onset: { p: 5, b: 3, t: 6, d: 6, c: 6, g: 2, f: 3, v: 4, s: 6, z: 1, m: 6, n: 5, l: 6, r: 5, pr: 2, br: 1, tr: 2, st: 2, sp: 1, gr: 1, pi: 1, ch: 1, gh: 0.5, gl: 0.5, sc: 1, '': 2 },
    vowel: ['a', 'e', 'i', 'o', 'u', 'a', 'e', 'o', 'ie', 'uo', 'ia', 'io'],
    end: ['a', 'o', 'e', 'i', 'ino', 'ina', 'etto', 'ella', 'ione', 'ato', 'ata', 'ente', 'are', 'ere', 'ire', 'mente', 'ello', 'oni', 'ezza', 'ale', 'ità', 'erò'],
    short: ['bo', 'pu', 'du', 'ga', 'ri', 'zu', 'vu', 'mu', 'tè', 'lu', 'pi', 'nò', 'sbi', 'gnu', 'fiò'],
    // an Italian word: double a consonant now and then, c/g hard before e/i become ch/gh
    fix: (w, r) => w.replace(/([aeiou])(t|l|s|n|r|p|c|m|z)([aeiou])/g, (m, a, c, b) => a + (r() < 0.3 ? c + c : c) + b).replace(/c(?=[ei])/g, 'ch').replace(/g(?=[ei])/g, 'gh').replace(/chh/g, 'ch').replace(/ghh/g, 'gh'),
    banned: /(culo|cazzo|merda|figa|puttana|caca|palle|tette|scopa|minchia|stronz|cesso|pisci|^ano$|fica|troia|coglion)/i,
  },
  en: {
    onset: { p: 4, b: 4, t: 6, d: 5, k: 3, c: 2, g: 3, f: 4, v: 2, s: 6, z: 0.5, sh: 2, ch: 1.5, j: 1.5, th: 2, m: 5, n: 4, l: 5, r: 4, w: 3, y: 1, h: 4, st: 2, sp: 1, pl: 1, bl: 1, gr: 1, tr: 1.5, br: 1, cr: 1, fl: 1, sl: 0.5, '': 2 },
    vowel: ['a', 'e', 'i', 'o', 'u', 'a', 'i', 'ee', 'oo', 'ai', 'ou', 'ea', 'or', 'ar', 'er', 'an', 'en', 'in', 'ol', 'um'],
    end: ['er', 'ing', 'ly', 'tion', 'ness', 'ed', 'y', 'le', 'ock', 'ent', 'ist', 'and', 'ow', 'ay', 'ick', 'ell', 'ain', 'ort', 'ish', 'ems', 'oke', 'ate', 'ull', 'oy'],
    short: ['zub', 'fen', 'blo', 'mip', 'tav', 'grum', 'wob', 'snee', 'plim', 'dorv', 'yom', 'krin', 'hev', 'jup', 'thoz'],
    fix: w => w.replace(/^c(?=[eiy])/, 'k').replace(/([^s])c(?=[eiy])/g, '$1k'),
    banned: /(ass|shit|fuck|cunt|dick|cock|piss|tit|poo|fag|nig|neg|slut|whor|cum|porn|anal|anus|rape|kill|sex|jew|gay|crap|damn|hell|bum|turd|wank|twat|prick|spic|chink|kike|homo|boob|butt|dyke|semen|pube|nazi)/i,
  },
}

const REAL = {
  es: /^(fe|ti|vi|mi|tu|su|ya|no|si|ni|ve|da|va|ha|he|me|te|se|le|lo|la|el|un|en|de|es|mar|sol|pan|sal|mal|ver|ser|dar|ir|res|don|sin|con|por|mes|fin|paz|luz|voz|dos|tres|seis|diez|casa|mesa|toro|cara|cosa|pera|mano|rata|gato|pato|bala|rico|loco)$/i,
  fr: /^(tu|nu|bu|vu|pu|su|lu|vi|pou|de|le|la|les|un|une|et|est|en|ne|se|me|te|ce|ma|ta|sa|mon|son|ton|non|bon|mer|mère|noir|dent|mal|bal|vin|pain|main|bain|fin|faim|rire|dire|lire|cire|pire|mire|tire|vire|roi|loi|foi|moi|toi|soi|lent|vent|cent|sent|tente|porte|sortie|bonne|tard|lard|nard|gare|mare|rare|fée|blé|clé|thé|été|pied|lait)$/i,
  it: /^(fe|vo|pi|mi|ti|si|tu|lo|la|le|il|un|di|da|in|con|per|ma|se|ne|ci|va|ho|ha|so|sa|re|no|sole|mare|pane|cane|casa|rosa|vino|sale|male|bene|caro|nero|pare|sera|mela|pera|tana|gatto|matto|letto|tetto|petto|motto|palla|bella|sella|stella|tutto)$/i,
  en: /^(fish|tell|blow|ring|main|sent|ply|sell|bell|well|fell|hell|tall|ball|call|fall|wall|mall|hall|bin|pin|sin|tin|win|kin|fin|din|bed|red|led|fed|wed|ted|bad|dad|had|mad|pad|sad|lad|top|pop|hop|mop|cop|shop|stop|drop|bat|cat|fat|hat|mat|pat|rat|sat|vat|bit|fit|hit|kit|lit|pit|sit|wit|bet|get|jet|let|met|net|pet|set|vet|wet|yet|but|cut|gut|hut|nut|put|rut|dog|fog|hog|log|bog|cog|jog|bug|dug|hug|jug|mug|rug|tug|cash|dash|lash|mash|rash|wash|fist|list|mist|wrist|band|hand|land|sand|wand|bend|lend|mend|send|tend|vend|wind|kind|mind|find|bind|rind|show|slow|snow|stow|crow|grow|flow|glow|plow|row|bow|cow|how|now|vow|wow|day|way|say|pay|hay|lay|may|ray|bay|stay|play|clay|gray|tray|pray|fly|sly|cry|dry|fry|pry|try|why|spy|shy|sky|lake|make|take|wake|bake|cake|fake|rake|sake|rain|pain|gain|vain|chain|brain|drain|grain|train|stain|port|sort|fort|short|sport|wish|dish|lock|rock|sock|dock|mock|block|clock|flock|stock|kick|lick|pick|sick|tick|wick|brick|stick|thick|trick|quick|fun|gun|run|sun|bun|nun|pun|ten|hen|men|pen|den|then|when|cell|dell|yell|spell|shell|smell|swell|dwell|mint|hint|lint|tint|print|sprint|ant|pant|rant|want|chant|grant|plant|slant|seen|teen|keen|been|green|queen|screen|moon|noon|soon|spoon|boon|loon|room|boom|doom|zoom|broom|gloom|cool|pool|tool|fool|wool|stool|book|cook|hook|look|nook|took|brook|crook|shook|meal|deal|heal|real|seal|veal|zeal|steal|bean|dean|lean|mean|wean|clean|jean|ear|dear|fear|gear|hear|near|rear|tear|year|bear|pear|wear|swear|bout|out|pout|rout|shout|spout|stout|trout|sout|our|hour|sour|four|pour|your|tour|car|bar|far|jar|tar|star|scar|arm|farm|harm|warm|charm|her|fern|term|germ|perm|bird|third|word|world|worm|form|norm|storm|dorm|corn|horn|born|torn|worn|thorn|scorn|sworn|mint)$/i,
}
// syllables, roughly: vowel groups (French and English drop a final silent e)
const syllables = (w, lang) => Math.max(1, (w.toLowerCase().replace(lang === 'fr' || lang === 'en' ? /e(s|nt)?$/ : /$^/, '').match(/[aeiouyáéíóúàèìòùâêîôûãõäëïöüœæ]+/g) || []).length)

function fakeWord(word, lang) {
  const c = L[lang]
  for (let salt = 0; ; salt++) {
    const r = rng(lang + word.toLowerCase() + '#' + salt), n = syllables(word, lang)
    let w
    if (n === 1 && word.length <= 3) w = pick(r, c.short)
    else {
      w = ''
      for (let i = 0; i < n - 1; i++) w += weighted(r, c.onset) + pick(r, c.vowel)
      const end = pick(r, c.end)
      // an ending that starts with a consonant (-tion, -ly, -mente) follows a vowel, never a bare consonant
      w += /^[aeiouyáéíóúàèìòùâêîôûãõ]/i.test(end) ? weighted(r, c.onset) + end : (n > 1 ? end : weighted(r, c.onset) + pick(r, c.vowel) + end)
      w = c.fix(w, r).replace(/([^aeiouyáéíóúàèìòùâêîôûéè])\1\1/g, '$1$1')
    }
    if (lang === 'en' && !/[aeiouy]/.test(w)) continue // no word without a vowel
    if (!c.banned.test(w) && !(REAL[lang] || /$^/).test(w) && w.length > 1) return w
  }
}
export function gibberish(line, lang, names = ['Hamza']) {
  const out = []
  for (const tok of line.match(/[\p{L}']+|[.,!?;¡¿-]/gu) || []) {
    if (/^[.,!?;¡¿-]$/.test(tok)) out.push(tok)
    else if (names.includes(tok)) out.push(tok)
    else if ((lang === 'fr' || lang === 'it') && /^\p{L}{1,3}'\p{L}/u.test(tok)) { // l'obus, qu'on, dell'arte: elided short word
      const [a, b] = tok.split("'"), head = fakeWord(a, lang).replace(/[aeiouyéèêàòùì]+$/i, '').slice(0, 2) || 'l'
      out.push(head + "'" + fakeWord(b, lang))
    } else out.push(tok.split("'").filter(Boolean).map(p => fakeWord(p, lang)).join(''))
  }
  return out.join(' ').replace(/ ([.,!?;])/g, '$1').replace(/([¡¿]) /g, '$1').replace(/ - /g, '-')
    .replace(/(^|[.!?¡¿] ?)(\p{L})/gu, (m, a, b) => a + b.toUpperCase())
}

// the six lines, translated by me
const T = {
  es: [
    'Alto el fuego, señor. El proyectil más barato es el que no disparamos.',
    'Ningún disparo esta ronda. La ronda más económica de la guerra.',
    'Pierde un depósito y la batería no puede moverse en ese sector. Piérdelos todos y se queda quieta, esperando a que la encuentren.',
    '¿Sin blanco? Pues esperamos. He esperado más por cosas peores.',
    'Unas ocho rondas y el sector cae. Revienta uno de los suyos, camarada, ¡y volvemos a estar empatados!',
    '¡Sargento Hamza! ¡Bienvenido, recluta! Antes del cañón, el mapa. ¡Antes del mapa, entusiasmo!',
  ],
  fr: [
    "On retient le tir, mon commandant. L'obus le moins cher, c'est celui qu'on ne tire pas.",
    "Pas de tir ce tour-ci. Le tour le plus économique de la guerre.",
    "Perdez un dépôt et la batterie ne peut plus rouler dans ce secteur. Perdez-les tous et elle reste immobile, à attendre qu'on la trouve.",
    "Pas de cible ? Alors on attend. J'ai attendu plus longtemps pour pire.",
    "Environ huit tours et le secteur tombe. Écrasez-en un des leurs, camarade, et on est de nouveau à égalité !",
    "Sergent Hamza ! Bienvenue, recrue ! Avant le canon, la carte. Avant la carte, l'enthousiasme !",
  ],
  it: [
    'Cessate il fuoco, signore. Il proiettile più economico è quello che non spariamo.',
    'Nessun colpo questo turno. Il turno più economico della guerra.',
    "Perdi un deposito e la batteria non può muoversi in quel settore. Perdili tutti e resta ferma, ad aspettare di essere trovata.",
    'Nessun bersaglio? Allora aspettiamo. Ho aspettato di più per molto peggio.',
    "Circa otto turni e il settore crolla. Distruggine uno dei loro, compagno, e siamo di nuovo pari!",
    "Sergente Hamza! Benvenuta, recluta! Prima del cannone, la mappa. Prima della mappa, l'entusiasmo!",
  ],
}

export const LANGS = [
  { id: 'pt', name: 'Português', voices: ['cadu', 'jeff'], lines: LINHAS.map(([, , pt]) => ({ real: pt, fake: falar(pt, ['Hamza']) })) },
  { id: 'es', name: 'Español', voices: ['davefx', 'carlfm'], lines: T.es.map(real => ({ real, fake: gibberish(real, 'es') })) },
  { id: 'fr', name: 'Français', voices: ['gilles'], lines: T.fr.map(real => ({ real, fake: gibberish(real, 'fr') })) },
  { id: 'it', name: 'Italiano', voices: ['paola'], lines: T.it.map(real => ({ real, fake: gibberish(real, 'it') })) },
  { id: 'en', name: 'English (US)', voices: ['joe', 'mike'], lines: LINHAS.map(([, en]) => ({ real: en, fake: gibberish(en, 'en') })) },
  { id: 'gb', name: 'English (UK)', voices: ['cori'], lines: LINHAS.map(([, en]) => ({ real: en, fake: gibberish(en, 'en') })) },
]
export const WHO = LINHAS.map(([who, en]) => ({ who, en }))
