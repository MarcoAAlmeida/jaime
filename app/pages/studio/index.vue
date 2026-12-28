<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { StudioRunSummary } from '#shared/studio'

// The studio's review tool. Not-found for anyone but Marco, like /admin.
definePageMeta({ layout: 'landing', middleware: 'operator' })
useSeoMeta({ title: 'Studio — jaime', robots: 'noindex' })

const { data: runs, error, status, refresh } = await useFetch<StudioRunSummary[]>('/api/studio/runs')

const waiting = (r: StudioRunSummary) => Math.max(0, r.items - r.accepted - r.rejected)
const KINDS = { moves: 'Fighter frames', pictures: 'Pictures' }
const size = (bytes: number) => bytes < 1e6 ? `${Math.ceil(bytes / 1e3)} KB` : bytes < 1e9 ? `${(bytes / 1e6).toFixed(0)} MB` : `${(bytes / 1e9).toFixed(1)} GB`
// The same on the server and in the browser, so the page doesn't jump.
const day = new Intl.DateTimeFormat('en-CA', { dateStyle: 'short', timeStyle: 'short', hour12: false, timeZone: 'America/Sao_Paulo' })
const when = (iso: string) => Number.isNaN(Date.parse(iso)) ? '' : day.format(new Date(iso)).replace(',', '')

// ---- Filters
const search = ref('')
const kind = ref<'all' | StudioRunSummary['kind']>('all')
const review = ref<'all' | 'waiting' | 'done' | 'rejected'>('all')
const kinds = [{ value: 'all', label: 'All kinds' }, { value: 'moves', label: KINDS.moves }, { value: 'pictures', label: KINDS.pictures }]
const reviews = [
  { value: 'all', label: 'Any review state' },
  { value: 'waiting', label: 'Something to mark' },
  { value: 'done', label: 'All marked' },
  { value: 'rejected', label: 'With rejections' },
]
const TESTS: Record<typeof review.value, (r: StudioRunSummary) => boolean> = {
  all: () => true,
  waiting: r => waiting(r) > 0,
  done: r => r.items > 0 && waiting(r) === 0,
  rejected: r => r.rejected > 0,
}
const shown = computed(() => {
  const words = search.value.toLowerCase().split(/\s+/).filter(Boolean)
  return (runs.value ?? []).filter(r => (kind.value === 'all' || r.kind === kind.value) && TESTS[review.value](r)
    && words.every(w => `${r.title} ${r.run}`.toLowerCase().includes(w)))
})
const total = computed(() => size(shown.value.reduce((sum, r) => sum + r.bytes, 0)))

// ---- Table
const sorting = ref([{ id: 'createdAt', desc: true }])
const columns: TableColumn<StudioRunSummary>[] = [
  { id: 'preview', header: '', enableSorting: false },
  { accessorKey: 'title', header: 'Session' },
  { accessorKey: 'createdAt', header: 'Date', sortDescFirst: true },
  { accessorKey: 'kind', header: 'Kind' },
  { accessorKey: 'pictures', header: 'Pictures', sortDescFirst: true },
  { id: 'waiting', accessorFn: waiting, header: 'Review', sortDescFirst: true },
  { accessorKey: 'bytes', header: 'Size', sortDescFirst: true },
]
const sortable = columns.flatMap(c => 'accessorKey' in c ? [String(c.accessorKey)] : c.id === 'waiting' ? ['waiting'] : [])
const arrow = (sorted: false | 'asc' | 'desc') => sorted === 'asc' ? 'i-lucide-arrow-up' : sorted === 'desc' ? 'i-lucide-arrow-down' : 'i-lucide-arrow-up-down'
</script>

<template>
  <UContainer class="py-10">
    <header class="mb-6 flex flex-wrap items-center gap-3">
      <h1 class="font-display text-highlighted text-3xl font-bold">
        Studio
      </h1>
      <span class="text-muted text-sm" data-testid="studio-total">{{ shown.length }} of {{ runs?.length ?? 0 }} sessions, {{ total }}</span>
      <UButton label="Refresh" icon="i-lucide-refresh-cw" color="neutral" variant="soft" size="sm" :loading="status === 'pending'" class="ms-auto" @click="() => refresh()" />
    </header>
    <UAlert v-if="error" color="error" title="Couldn't load the sessions" :description="error.message" />
    <template v-else>
      <div class="mb-4 flex flex-wrap gap-2">
        <UInput v-model="search" icon="i-lucide-search" placeholder="Search sessions" aria-label="Search sessions" class="w-full sm:w-64" />
        <USelect v-model="kind" :items="kinds" aria-label="Kind" class="w-40" />
        <USelect v-model="review" :items="reviews" aria-label="Review state" class="w-48" />
      </div>
      <UTable v-model:sorting="sorting" :data="shown" :columns="columns" :sorting-options="{ enableSortingRemoval: false }" :get-row-id="r => r.run">
        <template v-for="id in sortable" :key="id" #[`${id}-header`]="{ column }">
          <UButton
            :label="String(column.columnDef.header)"
            :trailing-icon="arrow(column.getIsSorted())"
            color="neutral"
            variant="ghost"
            size="sm"
            class="-mx-2.5"
            @click="() => column.toggleSorting()"
          />
        </template>
        <template #preview-cell="{ row: { original: r } }">
          <NuxtLink :to="`/studio/${r.run}`" tabindex="-1" aria-hidden="true" class="bg-elevated flex size-24 items-center justify-center overflow-hidden rounded-md">
            <img v-if="r.preview" :src="`/api/studio/runs/${r.run}/files/${r.preview}`" alt="" loading="lazy" decoding="async" class="size-full object-contain" data-testid="studio-preview">
            <UIcon v-else name="i-lucide-image" class="text-dimmed size-6" />
          </NuxtLink>
        </template>
        <template #title-cell="{ row: { original: r } }">
          <NuxtLink :to="`/studio/${r.run}`" class="group block min-w-40 whitespace-normal" data-testid="studio-run">
            <span class="text-highlighted font-bold group-hover:underline">{{ r.title }}</span>
            <span class="text-muted block text-xs">{{ r.run }}</span>
          </NuxtLink>
        </template>
        <template #createdAt-cell="{ row: { original: r } }">
          {{ when(r.createdAt) }}
        </template>
        <template #kind-cell="{ row: { original: r } }">
          <UBadge :label="KINDS[r.kind]" color="neutral" variant="subtle" />
        </template>
        <template #waiting-cell="{ row: { original: r } }">
          <div class="flex gap-1">
            <UBadge v-if="waiting(r)" :label="`${waiting(r)} to mark`" color="warning" variant="subtle" />
            <UBadge v-if="r.accepted" :label="`${r.accepted} accepted`" color="success" variant="subtle" />
            <UBadge v-if="r.rejected" :label="`${r.rejected} rejected`" color="error" variant="subtle" />
          </div>
        </template>
        <template #bytes-cell="{ row: { original: r } }">
          {{ size(r.bytes) }}
        </template>
        <template #empty>
          {{ runs?.length ? 'No session matches these filters.' : 'No sessions yet.' }}
        </template>
      </UTable>
    </template>
  </UContainer>
</template>
