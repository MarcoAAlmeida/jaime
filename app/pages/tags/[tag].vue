<script setup lang="ts">
import { SECTION_NAMES, SECTIONS, type SiteItem } from '#shared/items'
import { isTag, TAGS, type TagName } from '#shared/tags'

// Everything with one tag, by section.
definePageMeta({ layout: 'landing', validate: to => isTag(String(to.params.tag)) })
const tag = useRoute().params.tag as TagName
const { t, tagName, tagAbout } = useLanguage()
useSeoMeta({ title: () => `${tagName(tag)} — jaime`, description: () => tagAbout(tag) })

const { data: items } = await useFetch('/api/items', { key: 'items', default: () => [] as SiteItem[] })
const tagged = computed(() => items.value.filter(i => i.tags.includes(tag)))
const groups = computed(() => SECTION_NAMES
  .map(name => ({ name, items: tagged.value.filter(i => i.section === name) }))
  .filter(group => group.items.length))
const COLORS = { subject: 'text-(--mint-text)', world: 'text-(--accent-text)', craft: 'text-(--denim-text)' }
</script>

<template>
  <div class="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-10 sm:px-6 lg:px-8">
    <div>
      <h1 class="text-4xl font-extrabold tracking-[-0.035em] first-letter:uppercase lg:text-5xl" :class="COLORS[TAGS[tag].group]">
        {{ tagName(tag) }}
      </h1>
      <p class="text-muted mt-3 text-lg">
        {{ tagAbout(tag) }}. {{ tagged.length === 1 ? t('1 thing') : t('{n} things', tagged.length) }}.
      </p>
    </div>
    <section v-for="group in groups" :key="group.name">
      <h2 class="text-highlighted mb-5 text-3xl font-extrabold tracking-[-0.03em]">
        {{ t(SECTIONS[group.name].title) }}
      </h2>
      <SiteItems :items="group.items" />
    </section>
  </div>
</template>
