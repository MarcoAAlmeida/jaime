<script setup lang="ts">
definePageMeta({ layout: 'landing' })

const { data: notes } = await useAsyncData('notes-index', () =>
  queryCollection('notes').select('path').all(),
)

useSeoMeta({
  title: 'Notes — jaime',
  description: "What I tried, what worked and what didn't.",
})

function status(topic: Topic) {
  const count = notes.value?.filter(n => n.path.startsWith(`/notes/${topic.slug}/`)).length ?? 0
  return count ? `${count} ${count === 1 ? 'note' : 'notes'}` : 'Coming soon'
}
</script>

<template>
  <UContainer>
    <UPage>
      <UPageHeader
        title="Notes"
        description="What I tried, what worked and what didn't."
      />

      <UPageBody>
        <UPageGrid class="lg:grid-cols-2">
          <UPageCard
            v-for="topic in TOPICS"
            :key="topic.slug"
            :title="topic.title"
            :description="topic.description"
            :to="`/notes/${topic.slug}`"
            data-testid="topic-card"
          >
            <template #header>
              <img
                :src="topic.image"
                alt=""
                class="aspect-video w-full rounded-md"
                :class="topic.contain ? 'bg-cream object-contain' : 'object-cover'"
              >
            </template>
            <template #footer>
              <span class="text-(--mint-text) font-mono text-xs tracking-widest uppercase">{{ status(topic) }}</span>
            </template>
          </UPageCard>
        </UPageGrid>
      </UPageBody>
    </UPage>
  </UContainer>
</template>
