<script setup lang="ts">
const { language, setLanguage, t } = useLanguage()
const LANGUAGES = [
  { id: 'en', label: 'EN', name: 'English', flag: 'i-circle-flags-us' },
  { id: 'pt', label: 'PT', name: 'Português', flag: 'i-circle-flags-br' }
] as const
</script>

<template>
  <div role="group" :aria-label="t('Language')" class="flex gap-0.5">
    <button
      v-for="l in LANGUAGES"
      :key="l.id"
      type="button"
      :title="l.name"
      :aria-pressed="language === l.id"
      class="text-muted aria-pressed:bg-accented aria-pressed:text-highlighted relative flex h-7 cursor-pointer items-center gap-1.5 rounded-full pr-2 pl-1.5 text-[13px] font-bold after:absolute after:-inset-y-2 after:inset-x-0"
      :data-testid="`language-${l.id}`"
      @click="setLanguage(l.id)"
    >
      <UIcon :name="l.flag" class="size-4" :class="{ 'opacity-60': language !== l.id }" />
      {{ l.label }}
    </button>
  </div>
</template>
