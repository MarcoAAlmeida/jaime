// Gibberish for eight more languages, in their own scripts (Korean was dropped:
// Piper's only Korean voice is for non-commercial use). Only the demo's
// three lines (0, 3 and 5 of the six). Each word, or for Chinese each
// character, becomes the same made-up one every time it comes back.
function rng(word) {
  let h = 2166136261
  for (const c of word) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 2 ** 32 }
}
const pick = (r, a) => a[Math.floor(r() * a.length)]
const weighted = (r, t) => { const e = Object.entries(t), n = e.reduce((s, [, w]) => s + w, 0); let x = r() * n; for (const [k, w] of e) if ((x -= w) < 0) return k; return e[0][0] }
// try salts until the word passes the language's filter
function made(word, lang, build, banned) {
  for (let salt = 0; salt < 50; salt++) { const w = build(rng(`${lang}:${word}#${salt}`)); if (!banned || !banned.test(w)) return w }
  return build(rng(`${lang}:${word}#x`))
}

// ---------- Chinese: a common character for each character; the voice gives the tones ----------
const HANZI = [...'的一是在了有和人这中大为上个国我以要他时来用们生到作地于出就分对成会可主发年动同工也能下过子说产种面而方后多定行学法所民得经十三之进着等部度家电力里如水化高自二理起小物现实加量都两体制机当使点从业本去把性好应开它合还因由其些然前外天四日那社义事平形相全表间样与关各重新线内数正心反你明看原又么利比或但质气第向道命此变条只没结解问意建月公无系军很情者最立代想已通并提直题程展五果料象员革位入常文总次品式活设及管特件长求老头基资边流路级少图山统接知较将组见计别她手角期根论运农指几九区强放决西被干做必战先回则任取据处队南给色光门即保治北造百规热领七海口东导器压志世金增争济阶油思术极交受联什认六共权收证改清己美再采转更单风切打白教速花带安场身车例真务具万每目至达走积示议声报斗完类八离华名确才科张信马节话米整空元况今集温传土许步群广石记需段研界拉林律叫且究观越织装影算低持音众书布复容儿须际商非验连断深难近矿千周委素技备半办青省列习响约支般史感劳便团往酸历市克何除消构府称太准精值号率族维划选标写存候毛亲快效斯院查江型眼王按格养易置派层片始却专状育厂京识适属圆包火住调满县局照参红细引听该铁价严']
function zh(line, names) {
  let out = '', i = 0
  while (i < line.length) {
    const name = names.find(n => line.startsWith(n, i))
    if (name) { out += name; i += name.length; continue }
    const c = line[i++]
    out += /\p{Script=Han}/u.test(c) ? HANZI[Math.floor(rng('zh:' + c)() * HANZI.length)] : c
  }
  return out
}

// ---------- Japanese: written as kana words with spaces (the reading); morae made up, joined without spaces ----------
const MORA = { か: 4, き: 3, く: 3, け: 2, こ: 3, さ: 3, し: 4, す: 3, せ: 2, そ: 2, た: 4, ち: 2, つ: 2, て: 3, と: 4, な: 3, に: 3, ぬ: 1, ね: 2, の: 3, は: 2, ひ: 2, ふ: 1, へ: 1, ほ: 2, ま: 3, み: 2, む: 1, め: 2, も: 3, や: 2, ゆ: 1, よ: 2, ら: 2, り: 3, る: 2, れ: 2, ろ: 2, わ: 2, が: 2, ぎ: 1, ぐ: 1, げ: 1, ご: 1, ざ: 1, じ: 2, ず: 1, ぜ: 1, ぞ: 1, だ: 2, で: 2, ど: 1, ば: 1, び: 1, ぶ: 1, べ: 1, ぼ: 1, ぱ: 0.5, ぴ: 0.3, ぷ: 0.3, ぽ: 0.3, あ: 2, い: 3, う: 2, え: 1, お: 2, しゃ: 0.6, しょ: 0.8, きょ: 0.6, ちょ: 0.5, りょ: 0.4, じゅ: 0.4 }
const morae = w => (w.match(/[ぁ-ゖァ-ヺー][ゃゅょャュョァィゥェォ]?/g) || []).length
function jaWord(word) {
  return made(word, 'ja', (r) => {
    const n = morae(word)
    let w = ''
    for (let i = 0; i < n; i++) {
      const last = i === n - 1, x = r()
      if (i > 0 && !last && x < 0.07 && !/[んっ]$/.test(w)) w += 'っ'
      else if (i > 0 && x < 0.16 && !/[んっ]$/.test(w)) w += 'ん'
      else if (i > 0 && x < 0.22 && /[おこそとのほもよろごぞどぼぽょ]$/.test(w)) w += 'う' // a long o
      else w += weighted(r, MORA)
    }
    return w.replace(/っ$/, 'つ')
  }, /(ちんこ|まんこ|うんこ|くそ|しね|おっぱい|ばか|あほ|きちがい|ちんちん)/)
}
function ja(reading, names) {
  return reading.split(/(\s+|[、。！？])/).map(t => !t.trim() ? '' : /^[、。！？]$/.test(t) ? t : names.includes(t) ? t : jaWord(t)).join('')
}


// ---------- Arabic and Persian: letters with every vowel marked ----------
const FATHA = 'َ', KASRA = 'ِ', DAMMA = 'ُ', SUKUN = 'ْ'
const AR = { onset: { ب: 4, ت: 4, ج: 2, ح: 3, خ: 2, د: 3, ذ: 1, ر: 4, ز: 2, س: 4, ش: 2, ص: 2, ض: 1, ط: 2, ع: 3, غ: 1, ف: 3, ق: 3, ك: 3, ل: 5, م: 5, ن: 5, ه: 3, و: 2, ي: 2 }, longA: 'ا', longI: 'ي', longU: 'و', coda: ['ن', 'م', 'ل', 'ر', 'س', 'ب', 'ت', 'ق'] }
const FA = { onset: { ب: 4, پ: 1.5, ت: 4, ج: 2, چ: 1.5, خ: 2, د: 4, ر: 5, ز: 3, ژ: 0.5, س: 4, ش: 3, ف: 2, ق: 1.5, ک: 4, گ: 3, ل: 3, م: 5, ن: 5, ه: 2, و: 2, ی: 2 }, longA: 'ا', longI: 'ی', longU: 'و', coda: ['ن', 'م', 'ر', 'ش', 'د', 'ت', 'ز', 'ک'] }
function semitic(word, lang) {
  const c = lang === 'ar' ? AR : FA
  return made(word, lang, (r) => {
    const letters = (word.replace(/[ً-ْ‌]/g, '').match(/\p{L}/gu) || []).length
    const article = lang === 'ar' && /^ال/.test(word)
    const n = Math.max(1, Math.round((letters - (article ? 2 : 0)) / 2))
    let w = article ? 'ال' : ''
    for (let i = 0; i < n; i++) {
      w += weighted(r, c.onset)
      const v = r()
      w += v < 0.18 ? FATHA + c.longA : v < 0.28 ? KASRA + c.longI : v < 0.36 ? DAMMA + c.longU : pick(r, [FATHA, FATHA, KASRA, DAMMA])
      if (r() < (i === n - 1 ? 0.5 : 0.2) && !/[اوی]$/.test(w)) w += pick(r, c.coda) + SUKUN
    }
    if (lang === 'fa' && n > 1 && r() < 0.25) w += pick(r, ['ی', 'ها', 'ان'])
    return w
  }, lang === 'ar' ? /(كس|زب|طيز|شرموط|خرا|نيك|عرص)/ : /(کیر|کس|کون|جنده|گوه|ریدن)/)
}
const semiticLine = (line, lang, names) => line.split(/(\s+|[،.!؟:])/).map(t => !t.trim() ? t : /^[،.!؟:]$/.test(t) ? t : names.includes(t) ? t : semitic(t, lang)).join('')

// ---------- Russian and Armenian: their alphabets, clusters and endings ----------
const RU = {
  onset: { п: 4, б: 3, т: 5, д: 5, к: 5, г: 3, ф: 1, в: 5, с: 5, з: 3, ш: 2, ж: 1.5, ч: 1.5, щ: 0.5, х: 1.5, ц: 1, м: 4, н: 5, л: 4, р: 4, ст: 2, пр: 2, тр: 1, др: 1, кр: 1, гр: 1, бр: 1, вз: 0.5, зд: 0.5, ск: 1, пл: 1, мн: 0.5, '': 1 },
  vowel: ['а', 'о', 'е', 'и', 'у', 'ы', 'я', 'о', 'а', 'е'],
  end: ['а', 'о', 'е', 'и', 'ы', 'ов', 'ая', 'ое', 'ий', 'ость', 'ение', 'ать', 'ить', 'ок', 'ик', 'ец', 'ка', 'ня', 'ой', 'ем', 'ют'],
  vowels: /[аеёиоуыэюя]/gi,
  banned: /(хуй|хуе|хуя|пизд|бля|ебат|ебан|еба|ёб|жоп|сук|говн|сра|ссат|муд|пид|дроч|залуп|шлюх|член|писк|пись|кака)/i,
}
const HY = {
  onset: { բ: 3, գ: 3, դ: 3, զ: 2, թ: 2, ժ: 1, լ: 4, խ: 2, ծ: 1.5, կ: 4, հ: 3, ձ: 1, ղ: 1.5, ճ: 1, մ: 5, յ: 1, ն: 5, շ: 2, չ: 1.5, պ: 3, ջ: 1, ռ: 1.5, ս: 4, վ: 3, տ: 4, ր: 4, ց: 1.5, փ: 1, ք: 2, ֆ: 0.3 },
  vowel: ['ա', 'ա', 'ե', 'ի', 'ո', 'ու', 'ը', 'է', 'ա', 'ի'],
  end: ['ան', 'ել', 'ում', 'ներ', 'ը', 'ի', 'ով', 'ից', 'յան', 'ություն', 'ակ', 'իկ', 'ել', 'ում', 'ար', 'ոց'],
  vowels: /ու|[աեէըիոօ]/g,
  banned: /$^/, // no list: a native speaker should check
}
function cyr(word, lang) {
  const c = lang === 'ru' ? RU : HY
  return made(word, lang, (r) => {
    const n = Math.max(1, (word.toLowerCase().match(c.vowels) || []).length)
    let w = ''
    for (let i = 0; i < n - 1; i++) w += weighted(r, c.onset) + pick(r, c.vowel)
    w += weighted(r, c.onset) + pick(r, c.end)
    if (lang === 'hy' && /^[եո]/.test(w)) w = 'օ' + w.slice(1)
    return w
  }, c.banned)
}
function cyrLine(line, lang, names) {
  return line.split(/(\s+|[,.!?:;—։՝«»])/).map((t) => {
    if (!t.trim() || /^[,.!?:;—։՝«»]$/.test(t)) return t
    const marks = t.match(/[՞՜՛]/g)?.join('') || '' // Armenian puts ? and ! on the word
    const bare = t.replace(/[՞՜՛]/g, '')
    if (names.includes(bare)) return t
    const w = cyr(bare, lang)
    const out = lang === 'ru' && /^\p{Lu}/u.test(bare) ? w[0].toUpperCase() + w.slice(1) : w
    return marks ? out.slice(0, -1) + marks + out.slice(-1) : out
  }).join('')
}

// ---------- Greek: its alphabet, clusters and endings, one stressed vowel per word ----------
const EL = {
  onset: { π: 4, β: 3, τ: 5, δ: 3, κ: 5, γ: 3, φ: 2, θ: 2, χ: 2, σ: 4, ζ: 1, μ: 4, ν: 4, λ: 4, ρ: 3, στ: 2, πρ: 1.5, τρ: 1, κρ: 1, γρ: 1, σκ: 1, μπ: 1, ντ: 1, γκ: 0.5, τσ: 0.5, '': 1.5 },
  vowel: ['α', 'ε', 'ι', 'ο', 'ου', 'η', 'ω', 'α', 'ε', 'ο', 'αι', 'ει', 'οι'],
  end: ['ος', 'ας', 'ης', 'ι', 'α', 'ο', 'ες', 'ει', 'ουν', 'ση', 'μα', 'ικος', 'άκι', 'ούμε', 'ετε', 'ια', 'ων'],
  banned: /(μαλακ|γαμ|πουτ|μουν|σκατ|κωλ|πουστ|αρχιδ|καυλ|ψωλ)/,
}
const TONOS = { α: 'ά', ε: 'έ', ι: 'ί', ο: 'ό', υ: 'ύ', η: 'ή', ω: 'ώ' }
function elWord(word) {
  return made(word, 'el', (r) => {
    const n = Math.max(1, (word.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').match(/ου|αι|ει|οι|[αεηιουω]/g) || []).length)
    let w = ''
    for (let i = 0; i < n - 1; i++) w += weighted(r, EL.onset) + pick(r, EL.vowel)
    w += weighted(r, EL.onset) + pick(r, EL.end)
    if (n > 1 && !/[άέίόύήώ]/.test(w)) { // the stress: one of the last three vowels
      const at = [...w.matchAll(/[αεηιουω]/g)].map(m => m.index).filter(k => !('αεο'.includes(w[k]) && 'ιυ'.includes(w[k + 1] || ''))) // ου, αι, ει, οι: the accent goes on the second letter
      const k = at[Math.max(0, at.length - 1 - Math.floor(r() * Math.min(3, at.length)))]
      w = w.slice(0, k) + TONOS[w[k]] + w.slice(k + 1)
    }
    return w.replace(/σ(?=\P{L}|$)/gu, 'ς').replace(/ς(?=\p{L})/gu, 'σ')
  }, EL.banned)
}
function elLine(line, names) {
  return line.split(/(\s+|[,.!;·])/).map((t) => {
    if (!t.trim() || /^[,.!;·]$/.test(t) || names.includes(t)) return t
    const w = elWord(t)
    return /^\p{Lu}/u.test(t) ? w[0].toUpperCase() + w.slice(1) : w
  }).join('')
}

// ---------- Swahili (a Bantu language): open syllables, nasal + consonant onsets, every word ending in a vowel ----------
const SW = {
  onset: { k: 5, t: 4, m: 5, n: 4, w: 3, y: 2, l: 4, s: 3, h: 3, b: 2, ch: 2, j: 2, z: 2, f: 2, p: 2, g: 1, d: 2, v: 1, r: 2, mb: 1.5, nd: 1.5, ng: 1.5, nj: 0.8, sh: 1, ny: 1, '': 1.5 },
  prefix: ['wa', 'm', 'ki', 'vi', 'ma', 'u', 'ku', 'ni', 'ta', 'ali', 'ha'],
  banned: /(mavi|mkundu|kuma|mboo|msenge|malaya|tomb|matako|shoga|mkund)/,
}
function swWord(word) {
  return made(word, 'sw', (r) => {
    const n = Math.max(1, (word.toLowerCase().match(/[aeiou]/g) || []).length)
    let w = n > 2 && r() < 0.4 ? pick(r, SW.prefix) : ''
    while ((w.match(/[aeiou]/g) || []).length < n) w += weighted(r, SW.onset) + pick(r, ['a', 'a', 'i', 'u', 'e', 'o', 'i', 'a'])
    return w.replace(/^m(?=[aeiou])/, 'm')
  }, SW.banned)
}
const swLine = (line, names) => line.split(/(\s+|[,.!?])/).map((t) => {
  if (!t.trim() || /^[,.!?]$/.test(t) || names.includes(t)) return t
  const w = swWord(t)
  return /^\p{Lu}/u.test(t) ? w[0].toUpperCase() + w.slice(1) : w
}).join('')

// ---------- the lines (0, 3, 5), translated by me ----------
const T = {
  zh: {
    names: ['哈姆扎'],
    real: ['停火，长官。最便宜的炮弹，就是我们不发射的那一发。', '没有目标？那我们就等。比这更糟的，我等得更久。', '哈姆扎中士！欢迎你，新兵！大炮之前，先学地图。地图之前，先有热情！'],
  },
  ja: {
    names: ['ハムザ'],
    real: ['射撃中止です、閣下。一番安い砲弾は、撃たない砲弾です。', '目標なし？なら待とう。もっと悪い時を、もっと長く待ったことがある。', 'ハムザ軍曹だ！ようこそ、新兵！大砲の前に、地図。地図の前に、熱意だ！'],
    reading: ['しゃげき ちゅうし です、かっか。いちばん やすい ほうだんは、うたない ほうだん です。', 'もくひょう なし？なら まとう。もっと わるい ときを、もっと ながく まった ことが ある。', 'ハムザ ぐんそう だ！ようこそ、しんぺい！たいほうの まえに、ちず。ちずの まえに、ねついだ！'],
  },
  ar: {
    names: ['حمزة'],
    real: ['أوقفوا النار يا سيدي. أرخص قذيفة هي التي لا نطلقها.', 'لا هدف؟ إذن ننتظر. انتظرت أطول من أجل ما هو أسوأ.', 'الرقيب حمزة! أهلاً بك أيها المجند! قبل المدفع، الخريطة. قبل الخريطة، الحماس!'],
  },
  fa: {
    names: ['حمزه'],
    real: ['آتش را نگه دارید، قربان. ارزان‌ترین گلوله همانی است که شلیک نمی‌کنیم.', 'هدفی نیست؟ پس صبر می‌کنیم. برای بدتر از این، بیشتر صبر کرده‌ام.', 'گروهبان حمزه! خوش آمدی، سرباز تازه‌کار! قبل از توپ، نقشه. قبل از نقشه، شور و شوق!'],
  },
  ru: {
    names: ['Хамза'],
    real: ['Прекращаем огонь, господин. Самый дешёвый снаряд — тот, который мы не выпускаем.', 'Нет цели? Тогда ждём. Я ждал и дольше, и ради худшего.', 'Сержант Хамза! Добро пожаловать, новобранец! Прежде пушки — карта. Прежде карты — энтузиазм!'],
  },
  el: {
    names: ['Χαμζά'],
    real: ['Παύση πυρός, κύριε. Το φθηνότερο βλήμα είναι αυτό που δεν ρίχνουμε.', 'Κανένας στόχος; Τότε περιμένουμε. Έχω περιμένει περισσότερο για χειρότερα.', 'Λοχίας Χαμζά! Καλώς ήρθες, νεοσύλλεκτε! Πριν από το πυροβόλο, ο χάρτης. Πριν από τον χάρτη, ο ενθουσιασμός!'],
  },
  sw: {
    names: ['Hamza'],
    real: ['Acheni kufyatua risasi, bwana. Kombora rahisi zaidi ni lile tusilolifyatua.', 'Hakuna lengo? Basi tunasubiri. Nimesubiri muda mrefu zaidi kwa mabaya zaidi.', 'Sajenti Hamza! Karibu, askari mpya! Kabla ya mzinga, ramani. Kabla ya ramani, hamasa!'],
  },
  hy: {
    names: ['Համզա'],
    real: ['Կրակը դադարեցնե՛լ, պարոն։ Ամենաէժան արկը այն է, որը մենք չենք արձակում։', 'Թիրախ չկա՞։ Ուրեմն սպասում ենք։ Ավելի վատի համար ավելի երկար եմ սպասել։', 'Սերժանտ Համզա՜։ Բարի գալուստ, նորակոչիկ։ Թնդանոթից առաջ՝ քարտեզը։ Քարտեզից առաջ՝ եռանդը։'],
  },
}
const fake = {
  zh: (l, t) => zh(l, t.names),
  ja: (l, t, i) => ja(t.reading[i], t.names),
  ar: (l, t) => semiticLine(l, 'ar', t.names),
  fa: (l, t) => semiticLine(l, 'fa', t.names),
  ru: (l, t) => cyrLine(l, 'ru', t.names),
  hy: (l, t) => cyrLine(l, 'hy', t.names),
  el: (l, t) => elLine(l, t.names),
  sw: (l, t) => swLine(l, t.names),
}
const VOICES = { zh: ['chaowen'], ja: ['kokoro'], ar: ['clartts'], fa: ['amir'], ru: ['denis'], hy: ['gor'], el: ['rapunzelina'], sw: ['lanfrica'] }
const NAMES = { zh: '中文', ja: '日本語', ar: 'العربية', fa: 'فارسی', ru: 'Русский', hy: 'Հայերեն', el: 'Ελληνικά', sw: 'Kiswahili' }
export const LANGS2 = Object.entries(T).map(([id, t]) => {
  const lines = Array.from({ length: 6 }, () => ({ real: '', fake: '' }))
  t.real.forEach((real, k) => { lines[[0, 3, 5][k]] = { real, fake: fake[id](real, t, k) } })
  return { id, name: NAMES[id], voices: VOICES[id], lines }
})
if (process.argv[1]?.endsWith('scripts.mjs')) for (const l of LANGS2) { console.log(`\n## ${l.id}`); for (const i of [0, 3, 5]) console.log(`  ${l.lines[i].fake}`) }
