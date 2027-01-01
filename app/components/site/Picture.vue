<script setup lang="ts">
import type { SiteItem } from '#shared/items'

// An item's picture, or its title on red when it has none.
defineProps<{ item: SiteItem, small?: boolean }>()
const { titleOf } = useLanguage()
</script>

<template>
  <span
    v-if="item.id === 'demo/gibberish'"
    class="bg-cream font-display flex flex-col justify-center gap-2 p-5 text-lg leading-tight font-bold text-(--color-bark-950) sm:text-xl"
  >
    <span>No target? Then we wait.</span>
    <span class="font-medium text-(--color-bark-600)">Mip stakick? Kule thoz laly.</span>
  </span>
  <img v-else-if="item.image" :src="item.image" alt="" loading="lazy" class="object-cover">
  <span
    v-else
    class="font-display text-cream flex items-center justify-center bg-(--color-mane-500) text-center leading-none font-extrabold"
    :class="small ? 'p-1.5 text-xs' : 'p-3 text-2xl'"
  >{{ titleOf(item) }}</span>
</template>
