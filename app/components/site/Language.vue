<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'

// The current language's flag, opening a menu of all of them. A new language
// is a line here, with its flag listed in nuxt.config.ts.
const { language, setLanguage, t } = useLanguage()
const LANGUAGES = [
  { id: 'en', name: 'English', flag: 'i-circle-flags-us' },
  { id: 'pt', name: 'Português', flag: 'i-circle-flags-br' }
] as const
const current = computed(() => LANGUAGES.find(l => l.id === language.value) ?? LANGUAGES[0])

const items = computed<DropdownMenuItem[]>(() => LANGUAGES.map(l => ({
  label: l.name,
  icon: l.flag,
  type: 'checkbox',
  checked: language.value === l.id,
  onSelect: () => setLanguage(l.id)
})))
</script>

<template>
  <UDropdownMenu :items="items" :content="{ align: 'end' }">
    <button
      type="button"
      :aria-label="`${t('Language')}: ${current.name}`"
      data-testid="language"
      class="text-muted hover:text-highlighted flex h-10 cursor-pointer items-center gap-0.5 rounded-full px-1.5"
    >
      <UIcon :name="current.flag" class="size-5" />
      <UIcon name="i-lucide-chevron-down" class="size-3.5" />
    </button>
  </UDropdownMenu>
</template>
