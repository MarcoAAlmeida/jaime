<script setup lang="ts">
// A note's <video>. Cloudflare serves our files whole and ignores requests
// for part of one, which Safari needs before it will play a video. When a
// video fails to load, this fetches the whole file and plays it from memory.
defineOptions({ inheritAttrs: false })
const props = defineProps<{ src: string }>()

const video = useTemplateRef<HTMLVideoElement>('video')
const url = ref(props.src)

async function loadWhole() {
  if (url.value !== props.src) return
  const response = await fetch(props.src).catch(() => null)
  if (response?.ok) url.value = URL.createObjectURL(await response.blob())
}

onMounted(() => {
  // It may have failed before the page became interactive.
  if (video.value?.error) loadWhole()
})
onBeforeUnmount(() => {
  if (url.value !== props.src) URL.revokeObjectURL(url.value)
})
</script>

<template>
  <video
    v-bind="$attrs"
    ref="video"
    :src="url"
    controls
    playsinline
    preload="metadata"
    class="w-full rounded-md"
    @error="loadWhole"
  />
</template>
