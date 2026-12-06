<script setup lang="ts">
// add-games-gallery — every game, newest first; a record of how the games evolved.
import { GAMES, type GameStatus } from '~/utils/games'

definePageMeta({ layout: 'landing' })

useSeoMeta({
  title: 'Games — jaime',
  description: 'Small browser games made for jaime.stream, kept playable as a record of how they evolved.',
})

const STATUS: Record<GameStatus, { label: string, color: 'success' | 'warning' | 'neutral' | 'info' }> = {
  'playable': { label: 'Playable', color: 'success' },
  'in-progress': { label: 'In progress', color: 'warning' },
  'retired': { label: 'Retired', color: 'neutral' },
  'coming-soon': { label: 'Coming soon', color: 'info' },
}

const dateLabel = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' })
</script>

<template>
  <UPage>
    <UPageHeader
      title="Games"
      description="Small browser games made for jaime.stream, newest first. Older ones stay playable: together they record how the games evolved."
    />

    <UPageBody>
      <UPageGrid>
        <UPageCard
          v-for="game in GAMES"
          :key="game.id"
          :title="game.title"
          :description="game.description"
          data-testid="game-card"
        >
          <template #header>
            <img
              :src="game.thumbnail"
              :alt="game.title"
              class="aspect-video w-full rounded-md object-cover"
            >
          </template>
          <template #footer>
            <div class="flex flex-wrap items-center gap-2">
              <UBadge :color="STATUS[game.status].color" variant="subtle">
                {{ STATUS[game.status].label }}
              </UBadge>
              <span class="text-sm text-muted">{{ dateLabel(game.started) }} · {{ game.controls }}</span>
              <UButton
                v-if="game.url && game.status !== 'coming-soon'"
                :to="game.url"
                external
                label="Play"
                icon="i-lucide-play"
                size="sm"
                class="ms-auto"
                data-testid="game-play"
              />
            </div>
          </template>
        </UPageCard>
      </UPageGrid>
    </UPageBody>
  </UPage>
</template>
