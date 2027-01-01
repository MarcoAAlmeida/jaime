<script setup lang="ts">
import type { SiteItem } from '#shared/items'

// A vertical film in YouTube's player, over the page, with buttons to the one
// before and after. YouTube's player keeps swipes and key presses to itself,
// and nothing may cover it, so the title and buttons are underneath.
const props = defineProps<{ films: SiteItem[] }>()
/** The id of the film shown; undefined while closed. */
const shown = defineModel<string>()
const { t, titleOf, textOf, videoOf } = useLanguage()
const open = computed({ get: () => shown.value !== undefined, set: (to) => { if (!to) shown.value = undefined } })

const at = computed(() => props.films.findIndex(f => f.id === shown.value))
const film = computed(() => props.films[at.value])
const BUTTON = 'bg-cream size-12 shrink-0 justify-center rounded-full border-2 border-(--color-outline) text-(--color-bark-950) hover:bg-white disabled:bg-cream'
</script>

<template>
  <UModal
    v-model:open="open"
    fullscreen
    :title="t('Films')"
    :description="t(`Short films with the studio's characters.`)"
    :ui="{ content: 'bg-black/95 divide-y-0' }"
  >
    <template #content>
      <div v-if="film" class="text-cream flex h-dvh flex-col items-center gap-3 p-3 sm:p-4" data-testid="film-player">
        <div class="flex min-h-0 w-full flex-1 items-center justify-center">
          <SiteYouTube
            v-if="videoOf(film)"
            :id="videoOf(film)!"
            :key="film.id"
            :title="titleOf(film)"
            class="aspect-[9/16] h-full max-w-full rounded-xl"
          />
        </div>
        <div class="flex w-full max-w-xl items-center gap-3">
          <div class="min-w-0 grow">
            <h3 class="text-lg leading-tight font-bold sm:text-xl">
              {{ titleOf(film) }}
            </h3>
            <p class="line-clamp-2 text-sm">
              {{ textOf(film) }}
            </p>
          </div>
          <template v-if="films.length > 1">
            <UButton icon="i-lucide-arrow-left" :aria-label="t('Previous film')" :class="BUTTON" :disabled="at === 0" @click="shown = films[at - 1]?.id" />
            <UButton icon="i-lucide-arrow-right" :aria-label="t('Next film')" :class="BUTTON" :disabled="at === films.length - 1" @click="shown = films[at + 1]?.id" />
          </template>
          <UButton icon="i-lucide-x" :aria-label="t('Close')" :class="BUTTON" @click="open = false" />
        </div>
      </div>
    </template>
  </UModal>
</template>
