<script setup lang="ts">
// The dashboard root has no view of its own, so /app lands on the
// pattern library. (Also covered by a routeRules redirect for
// server-side hits; this handles client-side navigation to /app.)
definePageMeta({ layout: false })
await navigateTo('/app/patterns', { redirectCode: 302, replace: true })
</script>

<template>
  <div />
</template>
