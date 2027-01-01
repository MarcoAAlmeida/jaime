<script setup lang="ts">
// YouTube's own player, from its address that sets no cookies until a film
// plays. Put it on the page only after a tap: it is heavy to load.
const props = defineProps<{ id: string, title: string }>()
const { language } = useLanguage()
const src = computed(() => `https://www.youtube-nocookie.com/embed/${props.id}?autoplay=1&playsinline=1&rel=0&hl=${language.value}`)
</script>

<template>
  <iframe
    :src="src"
    :title="title"
    allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
    allowfullscreen
    referrerpolicy="strict-origin-when-cross-origin"
    class="block border-0 bg-black"
  />
</template>
