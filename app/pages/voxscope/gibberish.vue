<script setup lang="ts">
definePageMeta({ layout: 'landing' })

// The second demo of Voxscope: a language as a foreigner hears it. Three lines
// from Attrition's cast, then the same lines in made-up words with the
// language's own sounds, lined up so that switching keeps the place.
// The files are made by research/mir/playground/gibberish.py.
const LANGUAGES = [
  { value: 'pt', label: 'Português (Brasil)', icon: 'circle-flags:br', voice: 'cadu' },
  { value: 'es', label: 'Español', icon: 'circle-flags:es', voice: 'davefx' },
  { value: 'fr', label: 'Français', icon: 'circle-flags:fr', voice: 'gilles' },
  { value: 'it', label: 'Italiano', icon: 'circle-flags:it', voice: 'paola', licence: { label: 'CC BY 4.0 (its base model)', to: 'https://creativecommons.org/licenses/by/4.0/' } },
  { value: 'en-us', label: 'English (US)', icon: 'circle-flags:us', voice: 'joe' },
  { value: 'en-gb', label: 'English (UK)', icon: 'circle-flags:gb', voice: 'cori', licence: { label: 'CC BY 4.0', to: 'https://creativecommons.org/licenses/by/4.0/' } },
  { value: 'zh', label: '中文', icon: 'circle-flags:cn', voice: 'chaowen', licence: { label: 'CC BY 4.0 (its base model)', to: 'https://creativecommons.org/licenses/by/4.0/' } },
  { value: 'ja', label: '日本語', icon: 'circle-flags:jp', voice: 'kokoro' },
  { value: 'ar', label: 'العربية', icon: 'circle-flags:jo', voice: 'clartts', licence: { label: 'CC BY 4.0', to: 'https://creativecommons.org/licenses/by/4.0/' } },
  { value: 'fa', label: 'فارسی', icon: 'circle-flags:ir', voice: 'amir' },
  { value: 'ru', label: 'Русский', icon: 'circle-flags:ru', voice: 'denis' },
  { value: 'el', label: 'Ελληνικά', icon: 'circle-flags:gr', voice: 'rapunzelina', licence: { label: 'CC BY 4.0 (its base model)', to: 'https://creativecommons.org/licenses/by/4.0/' } },
  { value: 'sw', label: 'Kiswahili', icon: 'circle-flags:ke', voice: 'lanfrica', licence: { label: 'CC BY 4.0', to: 'https://creativecommons.org/licenses/by/4.0/' } },
  { value: 'hy', label: 'Հայերեն', icon: 'circle-flags:am', voice: 'gor', licence: { label: 'GPL 2.0', to: 'https://www.gnu.org/licenses/old-licenses/gpl-2.0.html' } },
]

const route = useRoute()
const language = computed(() => LANGUAGES.find(l => l.value === route.query.lang) ?? LANGUAGES[0]!)
const id = computed({
  get: () => language.value.value,
  set: value => navigateTo({ query: { lang: value } }, { replace: true }),
})
const credit = computed(() => `Read by Piper's ${language.value.voice} voice, synthetic.${language.value.licence ? '' : ' Voice in the public domain.'}`)

// The text of each line, real and made up.
const lines = ref<Record<string, { real: string, fake: string, en: string }[]>>({})
onMounted(async () => {
  try { lines.value = await $fetch('/voxscope/gibberish/lines.json') }
  catch { /* the player still works without them */ }
})
const WHO = ['Qasr, fire control', 'Dunes, fire control', 'Dunes, drill instructor']

// The whole screen, as in A cappella.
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
  title: 'Gibberish · Voxscope — jaime',
  description: 'How a language sounds to someone who doesn\'t speak it: real lines, then made-up words with the same sounds, side by side.',
})
</script>

<template>
  <div>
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
              Gibberish
            </h1>
            <p class="text-muted">
              A language as a foreigner hears it: the same sounds, no meaning.
            </p>
          </div>
          <div class="flex items-center gap-2">
            <label class="flex items-center gap-2 font-bold">
              Language
              <USelect
                v-model="id"
                :items="LANGUAGES"
                :icon="language.icon"
                size="lg"
                class="w-56"
                data-testid="voxscope-language"
              />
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
          <VoxscopePlayer :key="language.value" :src="`/voxscope/gibberish/${language.value}`" :credit="credit" :licence="language.licence" :full="full" alone radio />
        </ClientOnly>
      </div>

      <ol v-if="lines[language.value]" class="mt-6 grid max-w-5xl gap-4 sm:grid-cols-3" data-testid="voxscope-lines">
        <li v-for="(line, i) in lines[language.value]" :key="i" class="text-sm">
          <p class="text-highlighted font-bold">
            {{ WHO[i] }}
          </p>
          <p class="text-muted" dir="auto">
            {{ line.real }}
          </p>
          <p class="text-(--mint-text) mt-1 italic" dir="auto">
            {{ line.fake }}
          </p>
          <p v-if="!language.value.startsWith('en')" class="text-dimmed mt-1">
            {{ line.en }}
          </p>
        </li>
      </ol>

      <p class="text-muted mt-6 max-w-3xl text-sm">
        Each made-up word keeps the syllables of the word it replaces (in Chinese, each character becomes another), and the same word always becomes the same made-up one: listen for it coming back.
        The lines are from the cast of Attrition, translated by Claude. The voices are Piper's, made by a neural network.
        <ULink to="https://github.com/OHF-Voice/piper1-gpl" target="_blank" class="text-(--accent-text) underline">Piper</ULink>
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
