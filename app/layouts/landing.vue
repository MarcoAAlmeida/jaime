<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'
import { isOperator } from '#shared/operator'

// Public shell (site root, notes, copyright, signup): the jah logo with
// the wordmark, the site's sections, and a quiet footer.
const sections: NavigationMenuItem[] = [
  { label: 'Notes', to: '/notes' },
  { label: 'Voxscope', to: '/voxscope' },
  { label: 'Games', to: 'https://games.jaime.stream' },
  { label: 'Patterns', to: '/app/patterns' },
  { label: 'Copyright', to: '/copyright' }
]
// Studio and Shortcuts are Marco's alone, so only Marco sees them in the menu.
const { user } = useAuth()
const items = computed(() => isOperator(user.value)
  ? [...sections.flatMap(s => s.label === 'Voxscope' ? [s, { label: 'Studio', to: '/studio' }] : [s]), { label: 'Shortcuts', to: '/shortcuts' }]
  : sections)
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <UHeader :ui="{ center: 'hidden' }">
      <template #title>
        <Logo wordmark />
      </template>

      <UNavigationMenu :items="items" color="neutral" variant="link" />

      <template #right>
        <UColorModeButton />
        <AuthLink />
      </template>

      <template #body>
        <UNavigationMenu :items="items" color="neutral" orientation="vertical" class="-mx-2.5" />
      </template>
    </UHeader>

    <UMain class="flex-1">
      <slot />
    </UMain>

    <UFooter>
      <template #left>
        <p class="text-muted text-sm">
          A studio by Marco Almeida. jah is the house lion. © {{ new Date().getFullYear() }}
        </p>
      </template>
      <template #right>
        <UButton
          label="games.jaime.stream"
          to="https://games.jaime.stream"
          target="_blank"
          color="neutral"
          variant="link"
          size="xs"
          class="text-muted font-mono"
        />
        <UButton
          label="Strudel"
          icon="i-lucide-external-link"
          color="neutral"
          variant="ghost"
          size="xs"
          to="https://strudel.cc"
          target="_blank"
        />
      </template>
    </UFooter>
  </div>
</template>
