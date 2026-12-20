<script setup lang="ts">
definePageMeta({ layout: 'landing' })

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
]

const route = useRoute()
const song = computed(() => SONGS.find(s => s.id === route.query.song) ?? SONGS[0]!)
const id = computed({
  get: () => song.value.id,
  set: value => navigateTo({ query: { song: value } }, { replace: true }),
})

useSeoMeta({
  title: 'Voxscope — jaime',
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
      <header class="mb-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <div>
          <h1 class="font-display text-highlighted text-3xl font-bold">
            Voxscope
          </h1>
          <p class="text-muted">
            A song with the voice and the music apart.
          </p>
        </div>
        <label class="flex items-center gap-2 font-bold">
          Song
          <select v-model="id" class="bg-elevated border-accented h-10 max-w-sm rounded-lg border px-3" data-testid="voxscope-song">
            <option v-for="s in SONGS" :key="s.id" :value="s.id">{{ s.title }}</option>
          </select>
        </label>
      </header>

      <ClientOnly>
        <VoxscopePlayer :key="song.id" :src="`/songs/${song.id}`" :credit="song.credit" />
      </ClientOnly>

      <p class="text-muted mt-6 max-w-3xl text-sm">
        Both parts come from one ordinary recording. Demucs, an AI model, separated them, and librosa measured the pitch of the voice.
        <ULink to="/notes/mir/6-separation" class="text-(--accent-text) underline">How the separation works</ULink>
        ·
        <ULink to="/copyright" class="text-(--accent-text) underline">Music and copyright</ULink>
      </p>
    </UContainer>
  </div>
</template>

<style scoped>
.turn { display: none; }
@media (orientation: portrait) and (max-width: 1023px) {
  .turn { display: flex; }
  .wide { display: none; }
}
</style>
