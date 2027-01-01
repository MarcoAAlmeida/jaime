<script setup lang="ts">
const { t } = useLanguage()
</script>

<template>
  <p class="text-muted" data-testid="games-unavailable">
    {{ t("The games couldn't be loaded just now. They're all at") }}
    <a href="https://games.jaime.stream" class="text-(--accent-text) font-bold hover:underline">games.jaime.stream</a>.
  </p>
</template>
