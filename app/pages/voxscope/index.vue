<script setup lang="ts">
// Voxscope is a series of demos about voices. While there is only one,
// its address opens it; with a second, this becomes the list.
definePageMeta({
  middleware: to => navigateTo({ path: '/voxscope/a-cappella', query: to.query }, { replace: true }),
})
</script>

<template>
  <div />
</template>
