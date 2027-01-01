<script setup lang="ts">
import type { SiteItem } from '#shared/items'

// Vertical films, full screen, one under another: swipe, scroll, or use the
// arrow keys or buttons. Only the one on screen plays, with its sound.
const props = defineProps<{ films: SiteItem[] }>()
/** The id of the film to open on; undefined while closed. */
const shown = defineModel<string>()
const { t, titleOf, textOf } = useLanguage()
const open = computed({ get: () => shown.value !== undefined, set: (to) => { if (!to) shown.value = undefined } })

const feed = useTemplateRef<HTMLElement>('feed')
let seen: IntersectionObserver | undefined

watch(feed, (el) => {
  seen?.disconnect()
  if (!el) return
  el.children[props.films.findIndex(f => f.id === shown.value)]?.scrollIntoView({ behavior: 'instant' })
  el.focus()
  seen = new IntersectionObserver(entries => entries.forEach((entry) => {
    const video = entry.target.querySelector('video')
    if (!entry.isIntersecting) return video?.pause()
    // A browser that refuses sound here still plays it muted.
    video?.play().catch((error) => {
      if (error.name !== 'NotAllowedError') return
      video.muted = true
      video.play().catch(() => {})
    })
  }), { root: el, threshold: 0.6 })
  for (const film of el.children) seen.observe(film)
})
onBeforeUnmount(() => seen?.disconnect())

function step(by: 1 | -1) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  feed.value?.scrollBy({ top: by * feed.value.clientHeight, behavior: still ? 'instant' : 'smooth' })
}
function toggle(event: MouseEvent) {
  const video = (event.currentTarget as HTMLElement).querySelector('video')
  if (video?.paused) video.play()
  else video?.pause()
}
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
      <div class="text-cream relative h-dvh">
        <div
          ref="feed"
          tabindex="0"
          class="h-full snap-y snap-mandatory overflow-y-auto outline-none [scrollbar-width:none]"
          data-testid="film-player"
          @keydown.down.prevent="step(1)"
          @keydown.right.prevent="step(1)"
          @keydown.up.prevent="step(-1)"
          @keydown.left.prevent="step(-1)"
        >
          <section v-for="film in films" :key="film.id" class="flex h-full snap-start snap-always items-center justify-center sm:py-4">
            <div class="relative h-full overflow-hidden bg-black max-sm:w-full sm:aspect-[9/16] sm:max-w-full sm:rounded-2xl" @click="toggle">
              <video :src="film.film?.src" :poster="film.image" preload="none" loop playsinline class="size-full object-cover" />
              <div class="absolute inset-x-0 bottom-0 flex flex-col gap-1.5 bg-linear-to-t from-black/90 from-40% to-transparent px-5 pt-20 pb-6">
                <h3 class="text-2xl font-bold">
                  {{ titleOf(film) }}
                </h3>
                <p>{{ textOf(film) }}</p>
              </div>
            </div>
          </section>
        </div>
        <UButton icon="i-lucide-x" :aria-label="t('Close')" class="player-button top-4" @click="open = false" />
        <template v-if="films.length > 1">
          <UButton icon="i-lucide-arrow-up" :aria-label="t('Previous film')" class="player-button bottom-1/2 mb-1.5 max-sm:hidden" @click="step(-1)" />
          <UButton icon="i-lucide-arrow-down" :aria-label="t('Next film')" class="player-button top-1/2 mt-1.5 max-sm:hidden" @click="step(1)" />
        </template>
      </div>
    </template>
  </UModal>
</template>

<style scoped>
@reference "~/assets/css/main.css";

.player-button {
  @apply bg-cream absolute right-4 size-12 justify-center rounded-full border-2 border-(--color-outline) text-(--color-bark-950) hover:bg-white;
}
</style>
