import type { SiteItem } from '#shared/items'
import { HOW_WORDS, ITEM_WORDS, TAG_WORDS, TOPIC_WORDS, WORDS } from '#shared/portuguese'
import { TAGS, type TagName } from '#shared/tags'

export type Language = 'en' | 'pt'

// The visitor's language: what they chose, or else their browser's. Menus,
// titles and summaries follow it; the notes themselves are in English.
export function useLanguage() {
  const chosen = useCookie<Language | undefined>('jaime_lang', { maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const language = useState<Language>('language', () => {
    if (chosen.value === 'en' || chosen.value === 'pt') return chosen.value
    return useRequestHeaders(['accept-language'])['accept-language']?.toLowerCase().startsWith('pt') ? 'pt' : 'en'
  })
  const portuguese = computed(() => language.value === 'pt')

  function setLanguage(to: Language) {
    language.value = to
    chosen.value = to
  }

  /** The site's own words; {n} becomes the number. */
  function t(english: string, n?: number) {
    const text = (portuguese.value && WORDS[english]) || english
    return n === undefined ? text : text.replace('{n}', String(n))
  }

  const pick = (words: [string, string] | undefined, at: 0 | 1, english: string) =>
    (portuguese.value && words?.[at]) || english
  const titleOf = (item: Pick<SiteItem, 'id' | 'title'>) => pick(ITEM_WORDS[item.id], 0, item.title)
  const textOf = (item: Pick<SiteItem, 'id' | 'text'>) => pick(ITEM_WORDS[item.id], 1, item.text)
  const topicTitle = (topic: { slug: string, title: string }) => pick(TOPIC_WORDS[topic.slug], 0, topic.title)
  const topicText = (topic: { slug: string, description: string }) => pick(TOPIC_WORDS[topic.slug], 1, topic.description)
  const tagName = (tag: TagName) => pick(TAG_WORDS[tag], 0, tag.replaceAll('-', ' '))
  const tagAbout = (tag: TagName) => pick(TAG_WORDS[tag], 1, TAGS[tag].about)

  const day = (date: string) => new Date(`${date}T12:00:00Z`)
    .toLocaleDateString(portuguese.value ? 'pt-BR' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })
  const seconds = (n: number) => `${n} ${portuguese.value ? 'segundos' : 'seconds'}`

  /** The small line under an item: how a game is played, or a length and a date. */
  function detailOf(item: SiteItem) {
    if (item.how) return portuguese.value ? HOW_WORDS.reduce((text, [en, pt]) => text.replace(en, pt), item.how) : item.how
    return [item.film?.seconds && seconds(item.film.seconds), item.date && day(item.date)].filter(Boolean).join(', ')
  }

  /** The YouTube video to play: the Portuguese version, if there is one. */
  const videoOf = (item: SiteItem) => (portuguese.value && item.film?.youtubePt) || item.film?.youtube

  /** What a visitor should know before opening it. */
  function flagsOf(item: SiteItem) {
    return [
      item.status === 'in-progress' && 'In progress',
      item.status === 'preview' && 'Preview',
      item.locked && 'Sign in to read',
      item.kind === 'note' && portuguese.value && 'In English',
      item.portuguese && !portuguese.value && 'In Portuguese'
    ].filter(flag => flag !== false && flag !== undefined).map(flag => t(flag))
  }

  return { language, portuguese, setLanguage, t, titleOf, textOf, topicTitle, topicText, tagName, tagAbout, day, seconds, detailOf, flagsOf, videoOf }
}
