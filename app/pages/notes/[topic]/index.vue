<script setup lang="ts">
definePageMeta({ layout: 'landing' })

const route = useRoute()
const topic = TOPICS.find(t => t.slug === route.params.topic)
if (!topic) throw createError({ statusCode: 404, statusMessage: 'Topic not found', fatal: true })

const { data: notes } = await useAsyncData(`topic-${topic.slug}`, () =>
  queryCollection('notes').where('path', 'LIKE', `/notes/${topic.slug}/%`).order('chapter', 'ASC').all(),
)

useSeoMeta({ title: `${topic.title} — jaime`, description: topic.description })
</script>

<template>
  <UContainer class="max-w-4xl">
    <UPage>
      <UPageHeader :title="topic!.title" :description="topic!.description">
        <template #headline>
          <NuxtLink to="/notes" class="hover:underline">
            ← All topics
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
              <img :src="note.coverImage" alt="" class="aspect-video w-full object-cover sm:w-56 sm:shrink-0">
              <span class="flex flex-col gap-1.5 p-5">
                <span class="text-(--mint-text) font-mono text-xs tracking-widest uppercase">{{ chapterLabel(note.chapter) }}</span>
                <span class="font-display text-highlighted text-xl font-bold group-hover:underline">{{ note.title }}</span>
                <span class="text-muted leading-relaxed">{{ note.description }}</span>
                <UBadge v-if="note.authRequired" color="neutral" variant="subtle" icon="i-lucide-lock" class="self-start">
                  Sign in to read
                </UBadge>
              </span>
            </NuxtLink>
          </li>
          <li
            v-for="note in topic!.planned"
            :key="note.title"
            class="border-default flex flex-col gap-1.5 rounded-2xl border-2 border-dashed p-5"
            data-testid="planned-note"
          >
            <span class="flex items-center justify-between gap-3">
              <span class="text-muted font-mono text-xs tracking-widest uppercase">{{ chapterLabel(note.chapter) }}</span>
              <UBadge label="Planned" color="neutral" variant="outline" />
            </span>
            <span class="font-display text-highlighted text-xl font-bold">{{ note.title }}</span>
            <span class="text-muted leading-relaxed">{{ note.description }}</span>
          </li>
        </ol>
      </UPageBody>
    </UPage>
  </UContainer>
</template>
