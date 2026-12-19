<script setup lang="ts">
import type { GameStatus } from '~/utils/games'

definePageMeta({ layout: 'landing' })

useSeoMeta({
  title: "jaime.stream — what I build when nobody's asking for a feature",
  description: 'Side projects built with AI: small games, music experiments, and notes on how they came together.'
})

const { data: articles } = await useAsyncData('home-articles', () =>
  queryCollection('articles').order('publishedAt', 'DESC').all(),
)
const latestCover = computed(() => articles.value?.[0]?.coverImage)

// The work wall: every game that can be opened, newest first, as GAMES
// lists them. The first tile is the big one.
const work = computed(() => GAMES.filter(game => game.url && game.status !== 'retired').slice(0, 6))
const STATUS_LABEL: Record<GameStatus, string> = {
  'playable': 'Game',
  'in-progress': 'Game · in progress',
  'retired': 'Game · retired',
  'coming-soon': 'Game · coming soon'
}
// Grid spans for the six tiles: one large, two medium, three small.
const TILE_CLASS = [
  'md:col-span-7 md:row-span-2 min-h-80 md:min-h-[38rem]',
  'md:col-span-5 min-h-72',
  'md:col-span-5 min-h-72',
  'md:col-span-4 min-h-64',
  'md:col-span-4 min-h-64',
  'md:col-span-4 min-h-64'
]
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
            label="Start with the essays"
            to="/articles"
            size="xl"
            class="sticker rounded-full px-6"
            data-testid="hero-articles"
          />
          <UButton
            label="Play a game"
            to="/games"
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
        <NuxtLink to="/articles" class="bg-elevated sticker-lg group flex flex-col overflow-hidden rounded-2xl" data-testid="door-read">
          <img
            v-if="latestCover"
            :src="latestCover"
            alt=""
            class="aspect-[16/10] w-full border-b-2 border-(--color-outline) object-cover"
          >
          <span class="flex flex-col gap-2.5 p-6">
            <span class="text-(--mint-text) font-mono text-xs tracking-widest uppercase">Read · {{ articles?.length ?? 0 }} essays</span>
            <span class="font-display text-highlighted text-2xl font-bold group-hover:underline">Notes</span>
            <span class="text-muted leading-relaxed">Strudel's mental model, documentation done right, and why jaime uses no animation library.</span>
          </span>
        </NuxtLink>
        <NuxtLink to="/games" class="bg-elevated sticker-lg group flex flex-col overflow-hidden rounded-2xl" data-testid="door-play">
          <img src="/game-thumbs/hub.png" alt="" class="aspect-[16/10] w-full border-b-2 border-(--color-outline) object-cover">
          <span class="flex flex-col gap-2.5 p-6">
            <span class="text-(--accent-text) font-mono text-xs tracking-widest uppercase">Play · in the browser</span>
            <span class="font-display text-highlighted text-2xl font-bold group-hover:underline">Small games</span>
            <span class="text-muted leading-relaxed">A pixel town, platformers, a story — and two-player classics on games.jaime.stream.</span>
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

    <section v-if="articles?.length" class="mx-auto max-w-6xl px-4 pt-20 sm:px-6 lg:px-8" data-testid="latest-essays">
      <div class="mb-8 flex flex-wrap items-baseline justify-between gap-4">
        <h2 class="text-highlighted text-4xl font-extrabold tracking-[-0.03em]">
          Latest essays
        </h2>
        <NuxtLink to="/articles" class="text-(--accent-text) font-bold hover:underline">
          All essays →
        </NuxtLink>
      </div>
      <div class="grid gap-6 md:grid-cols-3">
        <UPageCard
          v-for="article in articles.slice(0, 3)"
          :key="article.path"
          :title="article.title"
          :description="article.description"
          :to="article.path"
          class="sticker rounded-2xl"
          data-testid="essay-card"
        >
          <template #header>
            <img
              :src="article.coverImage"
              :alt="article.title"
              class="aspect-video w-full rounded-md object-cover"
            >
          </template>
          <template v-if="article.authRequired" #footer>
            <UBadge color="neutral" variant="subtle" icon="i-lucide-lock">
              Sign in to read
            </UBadge>
          </template>
        </UPageCard>
      </div>
    </section>

    <section class="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8" data-testid="recent-work">
      <div class="mb-8 flex flex-wrap items-baseline justify-between gap-4">
        <h2 class="text-highlighted text-4xl font-extrabold tracking-[-0.03em]">
          Recent work
        </h2>
        <NuxtLink to="/games" class="text-(--accent-text) font-bold hover:underline">
          See everything →
        </NuxtLink>
      </div>
      <div class="grid gap-5 md:grid-cols-12">
        <a
          v-for="(game, i) in work"
          :key="game.id"
          :href="game.url"
          class="group relative block overflow-hidden rounded-2xl border-2 border-(--color-outline)"
          :class="TILE_CLASS[i]"
          data-testid="work-tile"
        >
          <img
            :src="game.thumbnail"
            :alt="game.title"
            class="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
          >
          <span class="absolute bottom-4 left-4 flex max-w-[85%] flex-col gap-0.5 rounded-lg bg-(--color-bark-950) px-3.5 py-2.5 text-(--color-bark-50)">
            <strong>{{ game.title }}</strong>
            <span class="font-mono text-xs text-(--color-bark-300)">{{ STATUS_LABEL[game.status] }}</span>
          </span>
        </a>
      </div>
    </section>
  </div>
</template>
