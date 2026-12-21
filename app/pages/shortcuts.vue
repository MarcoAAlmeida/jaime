<script setup lang="ts">
import type { Shortcut } from '#shared/shortcuts'

// Marco's shortcuts to the sites used during development. Not-found for
// anyone else, like /admin; the links come from an operator-only API.
definePageMeta({ layout: 'landing', middleware: 'operator' })
useSeoMeta({ title: 'Shortcuts — jaime', robots: 'noindex' })

const { data: shortcuts } = await useFetch<Shortcut[]>('/api/admin/shortcuts')
</script>

<template>
  <UContainer class="py-10" data-testid="shortcuts">
    <h1 class="font-display text-highlighted mb-6 text-3xl font-bold">
      Shortcuts
    </h1>
    <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="s in shortcuts" :key="s.url">
        <a
          :href="s.url"
          target="_blank"
          rel="noopener"
          class="sticker bg-elevated hover:bg-accented/40 flex items-center gap-4 rounded-2xl p-5 transition-colors"
          data-testid="shortcut"
        >
          <span class="bg-default grid size-14 shrink-0 place-items-center rounded-xl">
            <ShortcutsLogo :name="s.logo" class="size-8" />
          </span>
          <span class="min-w-0">
            <span class="text-highlighted block text-lg font-bold">{{ s.label }}</span>
            <span class="text-muted block truncate text-sm">{{ s.description }}</span>
          </span>
          <UIcon name="i-lucide-arrow-up-right" class="text-muted ml-auto size-5 shrink-0" />
        </a>
      </li>
    </ul>
  </UContainer>
</template>
