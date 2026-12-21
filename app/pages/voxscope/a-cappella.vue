<script setup lang="ts">
definePageMeta({ layout: 'landing' })

// The first demo of Voxscope.

// The files are made by research/mir/playground/prepare.py.
const SONGS = [
  {
    id: 'ya-sahir',
    title: 'Ya Sahir Al Aynayn (يا ساحر العينين)',
    credit: 'Sung by Fairuz, written by the Rahbani Brothers. The whole song.',
  },
  {
    id: 'azul',
    title: 'Azul',
    credit: 'Written by Djavan, sung by Gal Costa, from Minha Voz (1982). 30 seconds, from 0:10 to 0:40.',
  },
  {
    id: 'agua-de-beber-1',
    title: 'Água de Beber, 0:00–0:24',
    credit: 'Sung by Nara Leão, written by Antônio Carlos Jobim and Vinícius de Moraes. 24 seconds, from 0:00 to 0:24.',
  },
  {
    id: 'agua-de-beber-2',
    title: 'Água de Beber, 1:32–2:02',
    credit: 'Sung by Nara Leão, written by Antônio Carlos Jobim and Vinícius de Moraes. 30 seconds, from 1:32 to 2:02.',
  },
  {
    id: 'oslodum',
    title: 'Oslodum',
    credit: 'Gilberto Gil, from The WIRED CD: Rip. Sample. Mash. Share. (2004), via the Free Music Archive. The whole song. Changed: voices and music separated, and Gil separated from the chorus.',
    licence: { label: 'Sampling Plus 1.0', to: 'https://creativecommons.org/licenses/sampling+/1.0/' },
  },
]

const route = useRoute()
const song = computed(() => SONGS.find(s => s.id === route.query.song) ?? SONGS[0]!)
const id = computed({
  get: () => song.value.id,
  set: value => navigateTo({ query: { song: value } }, { replace: true }),
})

// The whole screen, for the song menu and the player. iPhones have no
// fullscreen for pages, so there it only covers the rest of the site.
const stage = ref<HTMLElement>()
const full = ref(false)
async function toggleFull() {
  full.value = !full.value
  try {
    if (full.value) await stage.value?.requestFullscreen?.()
    else if (document.fullscreenElement) await document.exitFullscreen()
  }
  catch { /* refused: it still covers the site */ }
}
const onFullscreen = () => { if (!document.fullscreenElement) full.value = false }
const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') full.value = false }
// Upright, only the note to turn the phone is shown.
let upright: MediaQueryList | undefined
const onTurn = () => { if (upright?.matches && full.value) void toggleFull() }
onMounted(() => {
  upright = window.matchMedia('(orientation: portrait) and (max-width: 1023px)')
  upright.addEventListener('change', onTurn)
  document.addEventListener('fullscreenchange', onFullscreen)
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  upright?.removeEventListener('change', onTurn)
  document.removeEventListener('fullscreenchange', onFullscreen)
  window.removeEventListener('keydown', onKey)
})
useHead({ htmlAttrs: { style: () => full.value ? 'overflow: hidden' : '' } })

useSeoMeta({
  title: 'A cappella · Voxscope — jaime',
  description: 'A song with the voice and the music apart: hear each one alone, and see the melody being sung.',
})
</script>

<template>
  <div>
    <!-- Phones and narrow windows held upright get only this note. -->
    <div class="turn min-h-[70dvh] flex-col items-center justify-center gap-4 p-8 text-center" data-testid="voxscope-turn">
      <UIcon name="i-lucide-rotate-cw-square" class="text-(--accent-text) size-16" />
      <h1 class="font-display text-highlighted text-3xl font-bold">
        Turn your phone sideways
      </h1>
      <p class="text-muted max-w-xs">
        Voxscope must be viewed in landscape. If nothing changes when you turn it, switch off the rotation lock.
      </p>
    </div>

    <UContainer class="wide py-4 sm:py-8" data-testid="voxscope">
      <div ref="stage" :class="full && 'stage'" data-testid="voxscope-stage">
        <header class="mb-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
          <div class="title">
            <p class="text-(--mint-text) font-mono text-xs tracking-widest uppercase">
              Voxscope
            </p>
            <h1 class="font-display text-highlighted text-3xl font-bold">
              A cappella
            </h1>
            <p class="text-muted">
              A song with the voice and the music apart.
            </p>
          </div>
          <div class="flex items-center gap-2">
            <label class="flex items-center gap-2 font-bold">
              Song
              <select v-model="id" class="bg-elevated border-accented h-10 max-w-sm rounded-lg border px-3" data-testid="voxscope-song">
                <option v-for="s in SONGS" :key="s.id" :value="s.id">{{ s.title }}</option>
              </select>
            </label>
            <UButton
              :icon="full ? 'i-lucide-minimize' : 'i-lucide-maximize'"
              :label="full ? 'Exit fullscreen' : 'Fullscreen'"
              :ui="{ label: 'max-lg:sr-only' }"
              size="lg"
              color="neutral"
              variant="outline"
              data-testid="voxscope-full"
              @click="toggleFull"
            />
          </div>
        </header>

        <ClientOnly>
          <VoxscopePlayer :key="song.id" :src="`/songs/${song.id}`" :credit="song.credit" :licence="song.licence" :full="full" />
        </ClientOnly>
      </div>

      <p class="text-muted mt-6 max-w-3xl text-sm">
        All the parts come from one ordinary recording. Demucs, an AI model, separated them, and librosa measured the pitch of the voice.
        <template v-if="song.id === 'oslodum'">
          A second model, Mel-Roformer Karaoke, then separated Gil from the chorus.
        </template>
        <ULink to="/notes/mir/6-separation" class="text-(--accent-text) underline">How the separation works</ULink>
        ·
        <ULink to="/copyright" class="text-(--accent-text) underline">Music and copyright</ULink>
      </p>
    </UContainer>
  </div>
</template>

<style scoped>
.turn { display: none; }
.stage {
  position: fixed;
  inset: 0;
  z-index: 60;
  overflow: auto;
  padding: 0.75rem 1.25rem;
  background: var(--bg);
}
@media (max-height: 500px) {
  .stage .title { display: none; }
  .stage header { margin-bottom: 0.5rem; }
}
@media (orientation: portrait) and (max-width: 1023px) {
  .turn { display: flex; }
  .wide { display: none; }
}
</style>
