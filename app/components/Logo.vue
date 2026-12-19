<script setup lang="ts">
// jaime.stream's mark — jah's head on a cream disc (design/assets/jah-logo-disc.png),
// with the type wordmark beside it where there is room. The favicons are
// cropped from the same art.
withDefaults(defineProps<{ size?: 'sm' | 'md', wordmark?: boolean }>(), { size: 'md', wordmark: false })
</script>

<template>
  <span class="inline-flex shrink-0 items-center gap-2.5 select-none">
    <img
      src="/jah/logo-disc.png"
      alt="jaime.stream"
      draggable="false"
      :class="size === 'sm' ? 'size-7' : 'size-9'"
      width="36"
      height="36"
    >
    <span
      v-if="wordmark"
      class="font-display text-highlighted text-xl font-extrabold tracking-tight"
      aria-hidden="true"
    >jaime.stream</span>
  </span>
</template>
