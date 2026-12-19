<script setup lang="ts">
definePageMeta({ layout: 'landing' })

const { data: notes } = await useAsyncData('notes-index', () =>
  queryCollection('notes').order('publishedAt', 'DESC').all(),
)

useSeoMeta({
  title: 'Notes — jaime',
  description: "What I tried, what worked and what didn't.",
})
</script>

<template>
  <UContainer>
    <UPage>
      <UPageHeader
        title="Notes"
        description="What I tried, what worked and what didn't."
      />

      <UPageBody>
        <p v-if="!notes?.length" class="text-muted" data-testid="notes-empty">
          The first notes are being written.
        </p>
        <UPageGrid v-else>
          <UPageCard
            v-for="note in notes"
            :key="note.path"
            :title="note.title"
            :description="note.description"
            :to="note.path"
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
        </UPageGrid>
      </UPageBody>
    </UPage>
  </UContainer>
</template>
