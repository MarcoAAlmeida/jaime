<script setup lang="ts">
import type { StudioRun } from '#shared/studio'
import { drawingOf, pictureItem, shownFile, wordFor } from '#shared/studio'

definePageMeta({ layout: 'landing', middleware: 'operator' })

const route = useRoute()
const id = route.params.run as string
const { data, error, refresh } = await useFetch<StudioRun>(`/api/studio/runs/${id}`)
if (error.value) throw createError({ statusCode: error.value.statusCode ?? 500, fatal: true })
useSeoMeta({ title: () => `${data.value?.manifest.title ?? 'Run'} — Studio`, robots: 'noindex' })

const manifest = computed(() => data.value!.manifest)
const word = computed(() => wordFor(data.value!.tries))
const tries = computed(() => {
  const by = new Map<string, string[]>()
  for (const f of data.value!.tries) by.set(drawingOf(f), [...(by.get(drawingOf(f)) ?? []), f])
  return by
})
/** A link to something that has been cleared, or hasn't arrived. */
const isGone = computed(() => {
  const file = shownFile(route.query.show)
  return Boolean(file) && !data.value!.tries.includes(file!)
})
const marks = useStudioMarks(id, data.value!.marks)
const { markOf, failed, saving, retry } = marks

// ---- Progress
const progress = computed(() => {
  if (manifest.value.kind === 'pictures') {
    const files = data.value!.tries
    return `${files.length} ${word.value}s, ${files.filter(f => !markOf(pictureItem(f)).verdict).length} to mark`
  }
  const all = manifest.value.drawings
  return `${all.filter(d => tries.value.has(d.id)).length} of ${all.length} drawn, ${all.filter(d => tries.value.has(d.id) && !markOf(`drawing/${d.id}`).verdict).length} to mark`
})
</script>

<template>
  <UContainer class="py-6">
    <header class="mb-4 flex flex-wrap items-center gap-3">
      <h1 class="font-display text-highlighted text-2xl font-bold">
        {{ manifest.title }}
      </h1>
      <span class="text-muted text-sm" data-testid="studio-progress">
        {{ progress }}
      </span>
      <UButton :label="manifest.kind === 'pictures' ? `Check for new ${word}s` : 'Check for new drawings'" icon="i-lucide-refresh-cw" color="neutral" variant="soft" size="sm" @click="() => refresh()" />
      <span class="text-muted text-sm" data-testid="studio-saved">{{ saving ? 'Saving…' : failed.size ? '' : 'Saved' }}</span>
    </header>
    <UAlert
      v-if="failed.size"
      color="error"
      :title="`${failed.size} marks weren't saved`"
      :actions="[{ label: 'Try again', onClick: retry }]"
      class="mb-4"
    />

    <UAlert v-if="isGone" color="warning" title="The file in this link isn't here" description="It may have been cleared, or not sent yet." class="mb-4" />

    <StudioPictures v-if="manifest.kind === 'pictures'" :run="data!" :marks="marks" :tries="tries" />
    <StudioMoves v-else :run="data!" :marks="marks" :tries="tries" />
  </UContainer>
</template>
