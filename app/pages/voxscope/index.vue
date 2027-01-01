<script setup lang="ts">
// Voxscope is a series of demos about voices, one page each. Old links to a
// song (?song=) were to A cappella, when it was the only one.
import { canRecord } from '#shared/callouts'
import { DEMOS } from '#shared/demos'

definePageMeta({
  layout: 'landing',
  middleware: to => to.query.song ? navigateTo({ path: '/voxscope/a-cappella', query: to.query }, { replace: true }) : undefined,
})
// Only for those who record.
const { user } = useAuth()
const demos = computed(() => canRecord(user.value)
  ? [...DEMOS, { to: '/voxscope/callouts', title: 'Callouts', text: 'New voices for the fighters of Pulp Fight: listen to the original, then record yours.', icon: 'i-lucide-megaphone' }]
  : DEMOS)

useSeoMeta({
  title: 'Voxscope — jaime',
  description: 'A series of demos about voices.',
})
</script>

<template>
  <UContainer class="py-8 sm:py-12" data-testid="voxscope-list">
    <p class="text-(--mint-text) font-mono text-xs tracking-widest uppercase">
      Voxscope
    </p>
    <h1 class="font-display text-highlighted text-3xl font-bold">
      Demos about voices
    </h1>
    <ul class="mt-6 grid gap-4 sm:grid-cols-2">
      <li v-for="d in demos" :key="d.to">
        <ULink :to="d.to" class="sticker bg-elevated hover:bg-accented/40 flex h-full gap-4 rounded-2xl p-5 transition-colors">
          <UIcon :name="d.icon" class="text-(--accent-text) size-8 shrink-0" />
          <span>
            <span class="font-display text-highlighted block text-xl font-bold">{{ d.title }}</span>
            <span class="text-muted">{{ d.text }}</span>
          </span>
        </ULink>
      </li>
    </ul>
  </UContainer>
</template>
