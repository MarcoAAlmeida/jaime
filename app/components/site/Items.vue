<script setup lang="ts">
import { newestFirst, type SiteItem } from '#shared/items'

// A list of items: vertical films on their shelf, patterns as a plain list
// of names, and everything else as cards, newest first.
const props = defineProps<{ items: SiteItem[] }>()
const { t } = useLanguage()
const tall = computed(() => props.items.filter(i => i.film?.vertical))
const patterns = computed(() => props.items.filter(i => i.kind === 'pattern'))
const cards = computed(() => newestFirst(props.items.filter(i => i.kind !== 'pattern' && !i.film?.vertical)))
</script>

<template>
  <div class="flex flex-col gap-8">
    <SiteShelf v-if="tall.length" :films="tall" />
    <div v-if="cards.length" class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <SiteCard v-for="item in cards" :key="item.id" :item="item" />
    </div>
    <div v-if="patterns.length">
      <h3 class="text-highlighted mb-3 text-2xl font-bold">
        {{ t('Patterns') }} <span class="text-muted text-base font-normal">{{ patterns.length }}</span>
      </h3>
      <ul class="gap-x-8 sm:columns-2 lg:columns-3">
        <li v-for="item in patterns" :key="item.id" class="border-default break-inside-avoid border-b">
          <NuxtLink :to="item.to" class="text-highlighted block py-2.5 font-bold hover:underline">
            {{ item.title }}
          </NuxtLink>
        </li>
      </ul>
    </div>
  </div>
</template>
