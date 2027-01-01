<script setup lang="ts">
definePageMeta({ layout: 'landing' })

const route = useRoute()
const { user } = useAuth()
const { topicTitle } = useLanguage()

const { data: page } = await useAsyncData(`note-${route.path}`, async () => {
  const note = await queryCollection('notes').path(route.path).first()
  if (note?.authRequired && !user.value) {
    // Serve metadata only — the prose must not reach an anonymous
    // request (only its title and teaser).
    return { ...note, body: { type: 'minimal', value: [] }, locked: true }
  }
  return note ? { ...note, locked: false } : note
})

if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Note not found', fatal: true })
}

useSeoMeta({
  title: () => `${page.value?.title} — jaime`,
  description: () => page.value?.description,
})

const topic = TOPICS.find(t => route.path.startsWith(`/notes/${t.slug}/`))

// The notes before and after this one in the topic's reading order.
const { data: surround } = await useAsyncData(`surround-${route.path}`, async () => {
  if (!topic) return []
  const notes = await queryCollection('notes')
    .where('path', 'LIKE', `/notes/${topic.slug}/%`)
    .order('chapter', 'ASC')
    .select('path', 'title', 'description', 'chapter')
    .all()
  const at = notes.findIndex(n => n.path === route.path)
  return [notes[at - 1], notes[at + 1]].map(n => n && { ...n, title: `${chapterLabel(n.chapter)}: ${n.title}` })
})

const tocLinks = computed(() => {
  if (page.value?.locked) return []
  return (page.value?.body as { toc?: { links?: unknown[] } } | undefined)?.toc?.links ?? []
})
</script>

<template>
  <UContainer>
    <!-- the notes are in English, whatever the menus are in -->
    <UPage v-if="page" lang="en">
      <UPageHeader :title="page.title" :description="page.description">
        <template v-if="topic" #headline>
          <NuxtLink :to="`/notes/${topic.slug}`" class="hover:underline" data-testid="note-topic">
            ← {{ topicTitle(topic) }}
          </NuxtLink>
        </template>
      </UPageHeader>

      <UPageBody>
        <div
          v-if="page.locked"
          class="border-default rounded-lg border p-8 text-center"
          data-testid="note-locked"
        >
          <UIcon name="i-lucide-lock" class="text-dimmed mx-auto mb-3 size-6" />
          <p class="text-highlighted font-medium">
            Sign in to read this
          </p>
          <p class="text-muted mx-auto mt-1 max-w-sm text-sm">
            This note is for people with a jaime account. Signing in
            takes a minute and no password.
          </p>
          <UButton
            class="mt-4"
            label="Sign in"
            icon="i-lucide-log-in"
            :to="`/signup?next=${encodeURIComponent(route.path)}`"
            data-testid="note-locked-signin"
          />
        </div>

        <ContentRenderer v-else :value="page" />

        <UContentSurround v-if="surround?.some(Boolean)" :surround="(surround as any)" data-testid="note-surround" />
      </UPageBody>

      <template #right>
        <UContentToc v-if="tocLinks.length" :links="(tocLinks as any)" />
      </template>
    </UPage>
  </UContainer>
</template>
