<script setup lang="ts">
import { pictureName } from '#shared/studio'

// Takes a picture, film or sound out of the studio: a download, or the device's own
// share menu, which sends the file itself, so nothing here becomes public.
const props = defineProps<{ run: string, file: string, label: string }>()
const url = computed(() => `/api/studio/runs/${props.run}/files/${props.file}`)
const name = computed(() => pictureName(props.run, props.file))

const canShare = ref(false)
onMounted(() => {
  canShare.value = Boolean(navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] }))
})

const state = ref<'idle' | 'loading' | 'ready' | 'failed'>('idle')
const TEXT = { idle: 'Share', loading: 'Getting the file…', ready: 'Ready: share', failed: 'Try again' }
let got: File | undefined
watch(() => props.file, () => {
  got = undefined
  state.value = 'idle'
})

async function share() {
  const { file } = props
  try {
    if (!got) {
      state.value = 'loading'
      const blob = await $fetch<Blob>(url.value, { responseType: 'blob' })
      if (props.file !== file) return
      got = new File([blob], name.value, { type: blob.type })
    }
    await navigator.share({ files: [got] })
    state.value = 'idle'
  }
  catch (e) {
    if (props.file !== file) return
    const why = (e as Error).name
    // A film can take longer to arrive than a click counts for: then the next click shares it.
    state.value = why === 'AbortError' ? 'idle' : why === 'NotAllowedError' && got ? 'ready' : 'failed'
  }
}
</script>

<template>
  <span class="inline-flex items-center gap-1">
    <UButton :to="url" external :download="name" icon="i-lucide-download" :aria-label="`Download ${label}`" title="Download" size="xs" color="neutral" variant="ghost" />
    <UButton
      v-if="canShare"
      icon="i-lucide-share-2"
      :label="state === 'idle' ? undefined : TEXT[state]"
      :aria-label="state === 'idle' ? `Share ${label}` : `${TEXT[state]} ${label}`"
      title="Share"
      :loading="state === 'loading'"
      size="xs"
      :color="state === 'ready' ? 'primary' : state === 'failed' ? 'error' : 'neutral'"
      :variant="state === 'ready' ? 'solid' : 'ghost'"
      @click="share"
    />
  </span>
</template>
