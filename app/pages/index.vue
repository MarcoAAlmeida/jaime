<script setup lang="ts">
import { newestNotes, SECTION_NAMES, SECTIONS, type SiteItem } from '#shared/items'
import { TAG_GROUPS, TAGS, type TagGroup, type TagName } from '#shared/tags'

// The front page: one lead story, what is new, and a few picks from each
// section. The picks are editorial, so they are written here, by item id
// (shared/items.ts); one that no longer exists is left out.
const PICKS = {
  play: ['game/pulp-fight', 'game/attrition', 'game/two-dots-drop', 'game/last-fare'],
  listen: ['demo/a-cappella', 'demo/gibberish'],
  read: ['ikemen/10-how-the-computer-decides', 'mir/1-hits', 'local-models/1-four-gigabytes']
}
const WORK = [
  {
    title: 'Can a program hear a song and write it as code?',
    text: 'Taking recordings apart: the beat, the bass, the voice, and then playing them back in Strudel.',
    image: '/research/mir/6-separation/cover.png',
    items: ['mir/6-separation', 'mir/7-from-sound-to-notes', 'mir/5-sounding-alike']
  },
  {
    title: 'What does it take to build a strategy game with AI?',
    text: 'Attrition: two invented nations, one desert front, and a 3D world made in code.',
    image: '/home/work-attrition.webp',
    items: ['game/attrition', 'attrition/introduction', 'attrition/2-miniature-world']
  },
  {
    title: 'How do you teach a model to draw one lion?',
    text: 'jah, the house lion, from one old drawing to a model trained on a rented GPU.',
    image: '/research/loras/1-one-jah/sheet-poses.webp',
    items: ['loras/introduction', 'loras/3-training', 'loras/4-does-it-hold']
  }
]
const LEAD = [
  { image: '/home/lead-1.webp', label: 'A story', alt: 'Dalva beside her taxi under a street lamp, painted' },
  { image: '/home/lead-2.webp', label: 'A film', alt: 'Dalva on a pier at night, a frame of a film' },
  { image: '/home/lead-3.webp', label: 'A game', alt: 'Dalva fighting King in the game' }
]
const LEAD_NOTE = '/notes/ikemen/4-a-fighter-in-one-night'

definePageMeta({ layout: 'landing' })
const { t, titleOf, day } = useLanguage()
useSeoMeta({
  title: 'jaime.stream',
  description: () => `${t('How one character goes from a story to a film to a fighting game')}. ${t(SECTIONS.play.text)}`
})

const { data: items } = await useFetch('/api/items', { key: 'items', default: () => [] as SiteItem[] })
const pick = (ids: string[]) => ids.map(id => items.value.find(i => i.id === id)).filter(i => i !== undefined)
const count = (kind: SiteItem['kind']) => items.value.filter(i => i.kind === kind).length

const fresh = computed(() => newestNotes(items.value, 5))
const tall = computed(() => items.value.filter(i => i.film?.vertical))
const wide = computed(() => items.value.filter(i => i.film && !i.film.vertical).slice(0, 3))
const tagCounts = computed(() => (Object.keys(TAGS) as TagName[])
  .map(tag => ({ tag, group: TAGS[tag].group, count: items.value.filter(i => i.tags.includes(tag)).length }))
  .filter(tag => tag.count))
const GROUP_COLORS: Record<TagGroup, string> = { subject: 'text-(--mint-text)', world: 'text-(--accent-text)', craft: 'text-(--denim-text)' }
</script>

<template>
  <div>
    <div class="mx-auto grid max-w-7xl gap-8 px-4 pt-5 pb-10 sm:px-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-12 lg:px-8 lg:pt-10 lg:pb-16">
      <div>
        <NuxtLink :to="LEAD_NOTE" class="sticker grid grid-cols-3 gap-0.5 overflow-hidden rounded-2xl bg-(--color-outline)" data-testid="lead">
          <span v-for="part in LEAD" :key="part.image" class="relative">
            <img :src="part.image" :alt="t(part.alt)" width="480" height="720" class="aspect-[4/5] w-full object-cover">
            <span class="bg-cream absolute bottom-1.5 left-1.5 rounded-full border-2 border-(--color-outline) px-2 text-xs font-bold text-(--color-bark-950) sm:bottom-2.5 sm:left-2.5 sm:px-3 sm:text-base">{{ t(part.label) }}</span>
          </span>
        </NuxtLink>
        <h1 class="text-highlighted mt-6 text-4xl leading-[1.08] font-extrabold tracking-[-0.035em] text-balance lg:text-5xl">
          {{ t('How one character goes from a story to a film to a fighting game') }}
        </h1>
        <p class="text-muted mt-3.5 max-w-2xl text-lg">
          {{ t('Dalva began as a drawing. Getting her to look like herself in hundreds of poses took image editing, video models, and throwing a lot away.') }}
        </p>
        <div class="mt-4 flex flex-wrap gap-3">
          <UButton :label="t('Read how it was done')" :to="LEAD_NOTE" size="xl" class="sticker rounded-full px-6 font-bold" data-testid="lead-read" />
          <UButton
            :label="t('Play Pulp Fight')"
            to="https://games.jaime.stream/pulp-fight/"
            target="_self"
            size="xl"
            color="neutral"
            variant="outline"
            class="rounded-full px-6 font-bold"
          />
        </div>
      </div>
      <aside v-if="fresh.length" class="border-t-4 border-(--ui-primary) pt-3.5" data-testid="new">
        <h2 class="text-highlighted text-2xl font-extrabold">
          {{ t('New') }}
        </h2>
        <NuxtLink
          v-for="item in fresh"
          :key="item.id"
          :to="item.to"
          class="group border-default grid grid-cols-[92px_1fr] items-start gap-3.5 border-b py-3 max-lg:nth-[n+5]:hidden"
        >
          <SitePicture :item="item" small class="aspect-[4/3] w-full rounded-lg" />
          <span>
            <span class="font-display text-highlighted block text-lg leading-tight font-bold group-hover:underline">{{ titleOf(item) }}</span>
            <span class="text-muted text-sm">{{ t(SECTIONS[item.section].title) }}, {{ day(item.date!) }}</span>
          </span>
        </NuxtLink>
      </aside>
    </div>

    <SiteBand v-if="tall.length || wide.length" alt :title="t('Watch')" :text="t(SECTIONS.watch.text)" :more="t('All films')" to="/watch" data-testid="watch">
      <SiteShelf v-if="tall.length" :films="tall" class="mb-6" />
      <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <SiteCard v-for="item in wide" :key="item.id" :item="item" class="sm:max-lg:nth-3:hidden" />
      </div>
    </SiteBand>

    <SiteBand :title="t('What I\'m working out')" :text="t('Three questions, each with its own series of notes.')">
      <div class="grid gap-6 lg:grid-cols-3">
        <article v-for="work in WORK" :key="work.title" class="sticker bg-elevated flex flex-col overflow-hidden rounded-2xl sm:max-lg:flex-row">
          <img :src="work.image" alt="" loading="lazy" class="aspect-video w-full border-(--color-outline) object-cover max-sm:border-b-2 sm:max-lg:aspect-auto sm:max-lg:w-2/5 sm:max-lg:border-r-2 lg:border-b-2">
          <div class="flex flex-col gap-2 p-4">
            <h3 class="text-highlighted text-xl leading-tight font-bold">
              {{ t(work.title) }}
            </h3>
            <p class="text-muted">
              {{ t(work.text) }}
            </p>
            <ul class="mt-1">
              <li v-for="item in pick(work.items)" :key="item.id" class="border-default border-t">
                <NuxtLink :to="item.to" class="text-highlighted block py-2.5 leading-snug font-bold hover:underline">
                  {{ item.kind === 'game' ? `${t('Play')}: ` : '' }}{{ titleOf(item) }}
                </NuxtLink>
              </li>
            </ul>
          </div>
        </article>
      </div>
    </SiteBand>

    <SiteBand
      alt
      :title="t('Play')"
      :text="t(SECTIONS.play.text)"
      :more="count('game') ? t('All {n} games', count('game')) : undefined"
      to="/play"
      data-testid="games"
    >
      <div v-if="count('game')" class="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
        <SiteCard v-for="item in pick(PICKS.play)" :key="item.id" :item="item" compact />
      </div>
      <SiteNoGames v-else />
    </SiteBand>

    <SiteBand :title="t('Listen')" :text="t(SECTIONS.listen.text)" :more="t('All of it')" to="/listen">
      <div class="grid gap-6 sm:grid-cols-2">
        <SiteCard v-for="item in pick(PICKS.listen)" :key="item.id" :item="item" />
      </div>
      <SiteLibrary :count="count('pattern')" class="mt-6" />
    </SiteBand>

    <SiteBand alt :title="t('Read')" :text="t(SECTIONS.read.text)" :more="t('All {n} notes', count('note'))" to="/notes">
      <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <SiteCard v-for="item in pick(PICKS.read)" :key="item.id" :item="item" class="sm:max-lg:nth-3:hidden" />
      </div>
    </SiteBand>

    <SiteBand :title="t('Find it by tag')" data-testid="tags">
      <div class="grid gap-7 lg:grid-cols-3">
        <div v-for="(about, group) in TAG_GROUPS" :key="group">
          <h3 class="mb-3 text-xl font-bold" :class="GROUP_COLORS[group]">
            {{ t(about) }}
          </h3>
          <div class="flex flex-wrap gap-2.5">
            <SiteTag v-for="tag in tagCounts.filter(c => c.group === group)" :key="tag.tag" :tag="tag.tag" :count="tag.count" />
          </div>
        </div>
      </div>
    </SiteBand>
  </div>
</template>
