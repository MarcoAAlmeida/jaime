<script setup lang="ts">
import type { SiteItem } from '#shared/items'

// One thing on the site. `compact` lays it on its side on a phone.
const props = defineProps<{ item: SiteItem, compact?: boolean }>()
const { t, titleOf, textOf, detailOf, flagsOf, videoOf } = useLanguage()
const playing = ref(false)
const flags = computed(() => flagsOf(props.item))
const detail = computed(() => detailOf(props.item))
</script>

<template>
  <article
    class="sticker bg-elevated flex overflow-hidden rounded-2xl transition-transform motion-safe:hover:-translate-0.5"
    :class="compact ? 'sm:flex-col' : 'flex-col'"
  >
    <div
      class="relative shrink-0 border-(--color-outline) bg-black"
      :class="compact ? 'max-sm:w-[38%] max-sm:border-r-2 sm:border-b-2' : 'border-b-2'"
    >
      <SiteYouTube v-if="playing && videoOf(item)" :id="videoOf(item)!" :title="titleOf(item)" class="aspect-video w-full" />
      <NoteVideo v-else-if="playing && item.film?.src" :src="item.film.src" autoplay loop muted class="aspect-video rounded-none object-cover" />
      <template v-else>
        <SitePicture :item="item" class="aspect-video w-full" :class="{ 'max-sm:aspect-auto max-sm:h-full': compact }" />
        <button
          v-if="item.film"
          type="button"
          class="sticker bg-cream absolute inset-0 m-auto flex size-16 cursor-pointer items-center justify-center rounded-full"
          :aria-label="`${t('Play film')}: ${titleOf(item)}`"
          data-testid="play-film"
          @click="playing = true"
        >
          <UIcon name="i-lucide-play" class="ml-1 size-7 text-(--color-bark-950)" />
        </button>
        <NuxtLink v-else :to="item.to" class="absolute inset-0" tabindex="-1" aria-hidden="true" />
        <span v-if="flags.length" class="pointer-events-none absolute top-2 left-2 flex flex-wrap gap-1.5">
          <span
            v-for="flag in flags"
            :key="flag"
            class="bg-cream rounded-full border-2 border-(--color-outline) px-2.5 text-sm font-bold text-(--color-bark-950)"
          >{{ flag }}</span>
        </span>
      </template>
    </div>
    <div class="flex grow flex-col gap-2 p-4" :class="{ 'max-sm:justify-center': compact }">
      <h3 class="text-highlighted text-xl leading-tight font-bold">
        <NuxtLink :to="item.to" class="hover:underline" :data-testid="`${item.kind}-card`">
          {{ titleOf(item) }}
        </NuxtLink>
      </h3>
      <p class="text-muted leading-normal" :class="{ 'max-sm:hidden': compact }">
        {{ textOf(item) }}
      </p>
      <p v-if="detail" class="text-muted text-sm">
        {{ detail }}
      </p>
      <div class="mt-auto flex flex-wrap gap-2 pt-1" :class="{ 'max-sm:hidden': compact }">
        <SiteTag v-for="tag in item.tags" :key="tag" :tag="tag" />
      </div>
    </div>
  </article>
</template>
