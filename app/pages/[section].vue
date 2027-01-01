<script setup lang="ts">
import { SECTIONS, type Section, type SiteItem } from '#shared/items'

// /play, /watch and /listen: everything in one section. Reading has its own
// page, /notes, by topic.
definePageMeta({
  layout: 'landing',
  validate: to => ['play', 'watch', 'listen'].includes(String(to.params.section))
})
const name = useRoute().params.section as Section
const section = SECTIONS[name]
const { t } = useLanguage()
useSeoMeta({ title: () => `${t(section.title)} — jaime`, description: () => t(section.text) })

const { data: items } = await useFetch('/api/items', { key: 'items', default: () => [] as SiteItem[] })
const shown = computed(() => items.value.filter(i => i.section === name))
</script>

<template>
  <div class="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
    <div>
      <h1 class="text-highlighted text-4xl font-extrabold tracking-[-0.035em] lg:text-5xl">
        {{ t(section.title) }}
      </h1>
      <p class="text-muted mt-3 text-lg">
        {{ t(section.text) }}
      </p>
    </div>
    <SiteNoGames v-if="name === 'play' && !shown.length" />
    <SiteItems :items="shown" />
    <SiteLibrary v-if="name === 'listen'" :count="shown.filter(i => i.kind === 'pattern').length" />
  </div>
</template>
