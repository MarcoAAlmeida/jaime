<script setup lang="ts">
import { STATUS_LABELS } from '#shared/games'

definePageMeta({ layout: 'landing' })

useSeoMeta({
  title: "jaime.stream — what I build when nobody's asking for a feature",
  description: 'Side projects built with AI: small games, music experiments, and notes on how they came together.'
})

const { data: notes } = await useAsyncData('home-notes', () =>
  queryCollection('notes').order('publishedAt', 'DESC').order('chapter', 'ASC').all(),
)
const latestCover = computed(() => notes.value?.[0]?.coverImage)

// games.jaime.stream's catalog (server/api/games.get.ts); empty if it can't be reached
const { data: games } = await useFetch('/api/games', { key: 'home-games', default: () => [] })
</script>

<template>
  <div>
    <section class="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-12 pb-20 sm:px-6 md:grid-cols-12 lg:px-8 lg:pt-16">
      <div class="flex flex-col gap-7 md:col-span-7">
        <p class="text-(--mint-text) font-mono text-xs tracking-[0.12em] uppercase">
          Side projects · built with AI
        </p>
        <h1 class="text-highlighted text-5xl leading-[0.95] font-extrabold tracking-[-0.035em] sm:text-6xl lg:text-7xl">
          What I build when nobody's asking <span class="text-(--brand-text)">for a feature.</span>
        </h1>
        <p class="text-muted max-w-xl text-lg leading-relaxed sm:text-xl">
          Small games, music experiments, and notes on how they came together.
        </p>
        <div class="flex flex-wrap gap-4">
          <UButton
            label="Start with the notes"
            to="/notes"
            size="xl"
            class="sticker rounded-full px-6"
            data-testid="hero-notes"
          />
          <UButton
            label="Play a game"
            to="https://games.jaime.stream"
            size="xl"
            color="neutral"
            variant="outline"
            class="rounded-full px-6"
          />
        </div>
      </div>
      <div class="relative mx-auto aspect-square w-full max-w-md md:col-span-5">
        <div class="bg-cream sticker-lg absolute inset-[6%] rounded-full" aria-hidden="true" />
        <img
          src="/jah/jah-thumbs-up.webp"
          alt="jah, the studio's lion, in a denim jacket, giving a thumbs up"
          class="absolute inset-0 size-full object-contain"
          width="640"
          height="871"
          data-testid="jah-hero"
        >
      </div>
    </section>

    <section class="bg-muted border-default border-y">
      <div class="mx-auto grid max-w-6xl gap-7 px-4 py-20 sm:px-6 md:grid-cols-3 lg:px-8">
        <NuxtLink to="/notes" class="bg-elevated sticker-lg group flex flex-col overflow-hidden rounded-2xl" data-testid="door-read">
          <img
            v-if="latestCover"
            :src="latestCover"
            alt=""
            class="aspect-[16/10] w-full border-b-2 border-(--color-outline) object-cover"
          >
          <span v-else class="flex aspect-[16/10] w-full items-center justify-center border-b-2 border-(--color-outline) bg-(--color-mane-500)">
            <span class="bg-cream flex size-24 items-center justify-center rounded-full border-2 border-(--color-outline)">
              <UIcon name="i-lucide-notebook-pen" class="size-9 text-(--color-mane-950)" />
            </span>
          </span>
          <span class="flex flex-col gap-2.5 p-6">
            <span class="text-(--mint-text) font-mono text-xs tracking-widest uppercase">{{ notes?.length ? `Read · ${notes.length} ${notes.length === 1 ? 'note' : 'notes'}` : 'Read · coming soon' }}</span>
            <span class="font-display text-highlighted text-2xl font-bold group-hover:underline">Notes</span>
            <span class="text-muted leading-relaxed">What I tried, what worked and what didn't.</span>
          </span>
        </NuxtLink>
        <NuxtLink to="https://games.jaime.stream" class="bg-elevated sticker-lg group flex flex-col overflow-hidden rounded-2xl" data-testid="door-play">
          <img src="https://games.jaime.stream/thumbs/dotrioska.png" alt="" class="aspect-[16/10] w-full border-b-2 border-(--color-outline) object-cover">
          <span class="flex flex-col gap-2.5 p-6">
            <span class="text-(--accent-text) font-mono text-xs tracking-widest uppercase">Play · in the browser</span>
            <span class="font-display text-highlighted text-2xl font-bold group-hover:underline">Small games</span>
            <span class="text-muted leading-relaxed">Alone or with a friend on another phone, at games.jaime.stream.</span>
          </span>
        </NuxtLink>
        <NuxtLink to="/app/patterns" class="bg-elevated sticker-lg group flex flex-col overflow-hidden rounded-2xl" data-testid="door-listen">
          <span class="flex aspect-[16/10] w-full items-center justify-center border-b-2 border-(--color-outline) bg-(--color-mane-500)">
            <span class="bg-cream flex size-24 items-center justify-center rounded-full border-2 border-(--color-outline)">
              <UIcon name="i-lucide-play" class="size-9 text-(--color-mane-950)" />
            </span>
          </span>
          <span class="flex flex-col gap-2.5 p-6">
            <span class="text-(--denim-text) font-mono text-xs tracking-widest uppercase">Listen · live code</span>
            <span class="font-display text-highlighted text-2xl font-bold group-hover:underline">The pattern library</span>
            <span class="text-muted leading-relaxed">Strudel patterns that play right in the page, each one linked to where it came from.</span>
          </span>
        </NuxtLink>
      </div>
    </section>

    <section v-if="notes?.length" class="mx-auto max-w-6xl px-4 pt-20 sm:px-6 lg:px-8" data-testid="latest-notes">
      <div class="mb-8 flex flex-wrap items-baseline justify-between gap-4">
        <h2 class="text-highlighted text-4xl font-extrabold tracking-[-0.03em]">
          Latest notes
        </h2>
        <NuxtLink to="/notes" class="text-(--accent-text) font-bold hover:underline">
          All notes →
        </NuxtLink>
      </div>
      <div class="grid gap-6 md:grid-cols-3">
        <UPageCard
          v-for="note in notes.slice(0, 3)"
          :key="note.path"
          :title="note.title"
          :description="note.description"
          :to="note.path"
          class="sticker rounded-2xl"
          data-testid="note-card"
        >
          <template #header>
            <img
              :src="note.coverImage"
              :alt="note.title"
              class="aspect-video w-full rounded-md object-cover"
            >
          </template>
          <template v-if="note.authRequired" #footer>
            <UBadge color="neutral" variant="subtle" icon="i-lucide-lock">
              Sign in to read
            </UBadge>
          </template>
        </UPageCard>
      </div>
    </section>

    <section class="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8" data-testid="games">
      <div class="mb-8 flex flex-wrap items-baseline justify-between gap-4">
        <h2 class="text-highlighted text-4xl font-extrabold tracking-[-0.03em]">
          Games
        </h2>
        <NuxtLink to="https://games.jaime.stream" class="text-(--accent-text) font-bold hover:underline">
          games.jaime.stream →
        </NuxtLink>
      </div>
      <ul v-if="games.length" class="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
        <li v-for="game in games" :key="game.id">
          <a
            :href="game.url"
            class="bg-elevated sticker group flex h-full flex-col overflow-hidden rounded-2xl"
            data-testid="game-card"
          >
            <img
              :src="game.thumbnail"
              alt=""
              loading="lazy"
              class="aspect-video w-full border-b-2 border-(--color-outline) object-cover"
            >
            <span class="flex grow flex-col gap-1.5 p-5">
              <span class="flex items-start justify-between gap-2">
                <span class="font-display text-highlighted text-lg font-bold group-hover:underline">{{ game.title }}</span>
                <span class="mt-0.5 flex shrink-0 gap-1.5">
                  <UBadge v-if="game.version" :label="`v${game.version}`" color="neutral" variant="soft" />
                  <UBadge v-if="STATUS_LABELS[game.status]" :label="STATUS_LABELS[game.status]" color="neutral" variant="outline" />
                </span>
              </span>
              <span class="text-muted text-sm leading-relaxed">{{ game.about }}</span>
              <span class="text-muted mt-auto pt-2 font-mono text-xs">{{ game.how }}</span>
            </span>
          </a>
        </li>
      </ul>
      <p v-else class="text-muted" data-testid="games-unavailable">
        The list of games couldn't be loaded just now. They're all at
        <a href="https://games.jaime.stream" class="text-(--accent-text) font-bold hover:underline">games.jaime.stream</a>.
      </p>
    </section>
  </div>
</template>
