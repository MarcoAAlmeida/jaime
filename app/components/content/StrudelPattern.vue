<script setup lang="ts">
// A playable Strudel pattern inside a research note:
//
//   ::strudel-pattern
//   ---
//   code: |
//     note("c e g")
//   ---
//   ::
defineProps<{ code: string }>()
</script>

<template>
  <div class="sticker bg-elevated not-prose my-8 rounded-2xl p-4 sm:p-5">
    <PatternEditor :code="code.trim()" />
  </div>
</template>
