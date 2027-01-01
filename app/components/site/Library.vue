<script setup lang="ts">
defineProps<{ count: number }>()
const { t } = useLanguage()
</script>

<template>
  <div class="sticker bg-elevated flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-2xl px-6 py-5">
    <h3 class="text-highlighted text-xl font-bold">
      {{ t('The pattern library') }}
    </h3>
    <p v-if="count" class="text-muted flex-[1_1_300px]">
      {{ t('{n} pieces of music written as Strudel code. They play right in the page, and each one links to where it came from.', count) }}
    </p>
    <UButton :label="t('Open the library')" to="/app/patterns" size="xl" color="neutral" variant="outline" class="rounded-full px-6 font-bold" />
  </div>
</template>
