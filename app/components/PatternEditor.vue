<script setup lang="ts">
import { toStrudelUrl } from '~/lib/strudelShareLink'

// A library pattern in a real Strudel editor: change it, play it, and the
// playing notes light up. Edits stay in this editor; Reset brings back the
// library's version. Unmounting stops the sound.

const props = defineProps<{ code: string }>()

const editor = ref<{ evaluate: () => Promise<void>, stop: () => Promise<void> } | null>(null)
const draft = ref(props.code)
/** The code now playing, or null when stopped. */
const playing = ref<string | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

// Tall enough for a short pattern, scrolling inside for a long one.
const height = `clamp(12rem, ${props.code.split('\n').length * 1.5 + 2}rem, 60vh)`

// Nobody else to keep in time with, unlike in a room.
const startNow = async () => {}

// Arm the audio unlock before the click on Play that satisfies it.
onMounted(async () => (await import('~/lib/strudelEditor')).primeAudio())

async function play() {
  if (!editor.value || loading.value) return
  loading.value = true
  error.value = null
  const code = draft.value
  try {
    await editor.value.evaluate()
    if (!error.value) playing.value = code
  }
  catch (e) {
    error.value = (e as Error).message
  }
  finally {
    loading.value = false
  }
}

async function stop() {
  playing.value = null
  await editor.value?.stop()
}

const copied = ref(false)
let copiedTimer: ReturnType<typeof setTimeout> | undefined
async function copy() {
  await navigator.clipboard.writeText(draft.value)
  copied.value = true
  clearTimeout(copiedTimer)
  copiedTimer = setTimeout(() => { copied.value = false }, 1500)
}

// The same editor filling the window, so playback and edits carry over.
const full = ref(false)
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') full.value = false }
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  clearTimeout(copiedTimer)
})
</script>

<template>
  <div
    :class="full ? 'bg-default fixed inset-0 z-50 flex flex-col p-4' : 'min-w-0'"
    data-testid="pattern-editor"
  >
    <div class="mb-3 flex flex-wrap items-center gap-2">
      <UButton
        v-if="playing === null"
        label="Play"
        icon="i-lucide-play"
        size="sm"
        :loading="loading"
        :disabled="!editor"
        data-testid="pattern-play"
        @click="play"
      />
      <UButton
        v-else
        label="Stop"
        icon="i-lucide-square"
        size="sm"
        data-testid="pattern-stop"
        @click="stop"
      />
      <UButton
        v-if="playing !== null && playing !== draft"
        label="Update"
        icon="i-lucide-refresh-cw"
        size="sm"
        color="neutral"
        variant="outline"
        :loading="loading"
        data-testid="pattern-update"
        @click="play"
      />
      <UButton
        v-if="draft !== code"
        label="Reset"
        icon="i-lucide-undo-2"
        size="sm"
        color="neutral"
        variant="outline"
        data-testid="pattern-reset"
        @click="draft = code"
      />
      <UButton
        :label="copied ? 'Copied' : 'Copy code'"
        :icon="copied ? 'i-lucide-check' : 'i-lucide-copy'"
        size="sm"
        color="neutral"
        variant="outline"
        @click="copy"
      />
      <UButton
        label="Open in strudel.cc"
        icon="i-lucide-external-link"
        size="sm"
        color="neutral"
        variant="outline"
        :to="toStrudelUrl(draft)"
        target="_blank"
      />
      <UButton
        :label="full ? 'Exit full screen' : 'Full screen'"
        :icon="full ? 'i-lucide-minimize-2' : 'i-lucide-maximize-2'"
        size="sm"
        color="neutral"
        variant="outline"
        data-testid="pattern-full"
        @click="full = !full"
      />
      <slot name="actions" />
      <slot name="aside" />
    </div>

    <UAlert
      v-if="error"
      class="mb-3"
      color="error"
      variant="subtle"
      icon="i-lucide-alert-triangle"
      title="Pattern error"
      :description="error"
    />

    <ClientOnly>
      <!-- Lazy: Strudel is large, and can't be loaded on the server. -->
      <LazyTrackEditor
        ref="editor"
        :code="draft"
        editable
        :before-start="startNow"
        :style="full ? { flex: '1 1 0' } : { height }"
        @update:code="draft = $event"
        @update:error="error = $event"
        @request-play="play"
        @request-stop="stop"
      />
    </ClientOnly>
  </div>
</template>
