<script setup lang="ts">
import type { SiteItem } from '#shared/items'

// The vertical films: tall covers side by side, sliding sideways on a phone.
// One opens in the full-screen player.
defineProps<{ films: SiteItem[] }>()
const { titleOf, flagsOf, seconds } = useLanguage()
const shown = ref<string>()
</script>

<template>
  <div>
    <div class="flex snap-x gap-3.5 overflow-x-auto px-0.5 pb-2.5 max-sm:-mx-4 max-sm:scroll-pl-4 max-sm:px-4 sm:gap-5">
      <button
        v-for="film in films"
        :key="film.id"
        type="button"
        class="group sticker text-cream relative aspect-[9/16] max-w-80 shrink-0 cursor-pointer snap-start overflow-hidden rounded-2xl bg-black text-left max-sm:w-[62vw] sm:flex-[1_0_clamp(190px,21vw,270px)]"
        data-testid="tall-film"
        @click="shown = film.id"
      >
        <img :src="film.image" alt="" loading="lazy" class="absolute inset-0 size-full object-cover">
        <span v-if="flagsOf(film).length" class="absolute top-2 left-2 flex gap-1.5">
          <span
            v-for="flag in flagsOf(film)"
            :key="flag"
            class="bg-cream rounded-full border-2 border-(--color-outline) px-2.5 text-sm font-bold text-(--color-bark-950)"
          >{{ flag }}</span>
        </span>
        <span class="absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-linear-to-t from-black/90 from-45% to-transparent px-4 pt-18 pb-4">
          <span class="font-display text-xl leading-tight font-bold group-hover:underline">{{ titleOf(film) }}</span>
          <span v-if="film.film" class="text-sm">{{ seconds(film.film.seconds) }}</span>
        </span>
      </button>
    </div>
    <SitePlayer v-model="shown" :films="films" />
  </div>
</template>
