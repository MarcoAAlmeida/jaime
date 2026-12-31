<script setup lang="ts">
import { pictureLink } from '#shared/studio'

// The small icons of a picture, film or sound: how it was made, a link to
// exactly this one, and taking the file out of the studio.
const props = defineProps<{ run: string, file: string, label: string }>()

const info = ref(false)
const route = useRoute()
watch(() => route.fullPath, () => (info.value = false))

const copied = ref<'yes' | 'no'>()
let timer: ReturnType<typeof setTimeout> | undefined
async function copy() {
  try {
    await navigator.clipboard.writeText(location.origin + pictureLink(props.run, props.file))
    copied.value = 'yes'
  }
  catch { copied.value = 'no' }
  clearTimeout(timer)
  timer = setTimeout(() => (copied.value = undefined), 2000)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <span class="inline-flex items-center gap-1">
    <UButton icon="i-lucide-info" :aria-label="`How ${label} was made`" title="How it was made" size="xs" color="neutral" variant="ghost" data-testid="studio-info" @click="info = true" />
    <UButton
      :icon="copied === 'yes' ? 'i-lucide-check' : copied === 'no' ? 'i-lucide-x' : 'i-lucide-link'"
      :aria-label="copied === 'yes' ? `Link to ${label} copied` : copied === 'no' ? `The link to ${label} couldn't be copied` : `Copy the link to ${label}`"
      :title="copied === 'yes' ? 'Copied' : copied === 'no' ? 'Not copied' : 'Copy link'"
      size="xs"
      :color="copied === 'yes' ? 'success' : copied === 'no' ? 'error' : 'neutral'"
      variant="ghost"
      data-testid="studio-link"
      @click="copy"
    />
    <StudioSave :run="run" :file="file" :label="label" />
    <LazyStudioInfo v-if="info" v-model:open="info" :run="run" :file="file" :label="label" />
  </span>
</template>
