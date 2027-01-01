<script setup lang="ts">
definePageMeta({ layout: 'landing' })

const route = useRoute()
const { t, titleOf, textOf, topicTitle, topicText } = useLanguage()
const topic = TOPICS.find(t => t.slug === route.params.topic)
if (!topic) throw createError({ statusCode: 404, statusMessage: 'Topic not found', fatal: true })

const { data: notes } = await useAsyncData(`topic-${topic.slug}`, () =>
  queryCollection('notes').where('path', 'LIKE', `/notes/${topic.slug}/%`).order('chapter', 'ASC').all(),
)

useSeoMeta({ title: () => `${topicTitle(topic)} — jaime`, description: () => topicText(topic) })

// A note's own words, by its id in shared/items.ts; a planned one has no address yet.
const words = (note: { path?: string, title: string, description: string }) => {
  const item = { id: note.path?.replace('/notes/', '') ?? `planned/${note.title}`, title: note.title, text: note.description }
  return { title: titleOf(item), text: textOf(item) }
}
const chapter = (n?: number | null) => n ? t('Chapter {n}', n) : t(chapterLabel(n))
</script>

<template>
  <UContainer class="max-w-4xl">
    <UPage>
      <UPageHeader :title="topicTitle(topic!)" :description="topicText(topic!)">
        <template #headline>
          <NuxtLink to="/notes" class="hover:underline">
            ← {{ t('All topics') }}
          </NuxtLink>
        </template>
      </UPageHeader>

      <UPageBody>
        <ol class="flex flex-col gap-5">
          <li v-for="note in notes" :key="note.path">
            <NuxtLink
              :to="note.path"
              class="bg-elevated sticker group flex flex-col overflow-hidden rounded-2xl sm:flex-row"
              data-testid="note-card"
            >
              <img v-if="note.coverImage" :src="note.coverImage" alt="" class="aspect-video w-full object-cover sm:w-56 sm:shrink-0">
              <span class="flex flex-col gap-1.5 p-5">
                <span class="text-(--mint-text) font-mono text-xs tracking-widest uppercase">{{ chapter(note.chapter) }}</span>
                <span class="font-display text-highlighted text-xl font-bold group-hover:underline">{{ words(note).title }}</span>
                <span class="text-muted leading-relaxed">{{ words(note).text }}</span>
                <UBadge v-if="note.authRequired" color="neutral" variant="subtle" icon="i-lucide-lock" class="self-start">
                  {{ t('Sign in to read') }}
                </UBadge>
              </span>
            </NuxtLink>
          </li>
          <li v-if="topic!.tryIt">
            <NuxtLink
              :to="topic!.tryIt.to"
              class="bg-elevated sticker group flex flex-col gap-1.5 rounded-2xl p-5"
              data-testid="try-it"
            >
              <span class="text-(--mint-text) font-mono text-xs tracking-widest uppercase">{{ t('Try it') }}</span>
              <span class="font-display text-highlighted text-xl font-bold group-hover:underline">{{ topic!.tryIt.title }}</span>
              <span class="text-muted leading-relaxed">{{ t(topic!.tryIt.description) }}</span>
            </NuxtLink>
          </li>
          <li
            v-for="note in topic!.planned"
            :key="note.title"
            class="border-default flex flex-col gap-1.5 rounded-2xl border-2 border-dashed p-5"
            data-testid="planned-note"
          >
            <span class="flex items-center justify-between gap-3">
              <span class="text-muted font-mono text-xs tracking-widest uppercase">{{ chapter(note.chapter) }}</span>
              <UBadge :label="t('Planned')" color="neutral" variant="outline" />
            </span>
            <span class="font-display text-highlighted text-xl font-bold">{{ words(note).title }}</span>
            <span class="text-muted leading-relaxed">{{ words(note).text }}</span>
          </li>
        </ol>
      </UPageBody>
    </UPage>
  </UContainer>
</template>
