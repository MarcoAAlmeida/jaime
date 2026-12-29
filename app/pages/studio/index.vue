<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { StudioRunSummary } from '#shared/studio'
import { isFilm, isSound } from '#shared/studio'

// The studio's review tool. Not-found for anyone but Marco, like /admin.
definePageMeta({ layout: 'landing', middleware: 'operator' })
useSeoMeta({ title: 'Studio — jaime', robots: 'noindex' })

const { data: runs, error, status, refresh } = await useFetch<StudioRunSummary[]>('/api/studio/runs')

const KINDS = { moves: 'Fighter frames', pictures: 'Pictures', sounds: 'Sounds' }
/** A run of sounds is stored as one of pictures; its preview tells them apart. */
const kindOf = (r: StudioRunSummary): keyof typeof KINDS => r.preview && isSound(r.preview) ? 'sounds' : r.kind
// The same on the server and in the browser, so the page doesn't jump.
const day = new Intl.DateTimeFormat('en-CA', { dateStyle: 'short', timeStyle: 'short', hour12: false, timeZone: 'America/Sao_Paulo' })
const when = (iso: string) => Number.isNaN(Date.parse(iso)) ? '' : day.format(new Date(iso)).replace(',', '')

// ---- Filters
const search = ref('')
const kind = ref<'all' | keyof typeof KINDS>('all')
const review = ref<'all' | 'waiting' | 'done' | 'rejected'>('all')
const kinds = [{ value: 'all', label: 'All kinds' }, { value: 'moves', label: KINDS.moves }, { value: 'pictures', label: KINDS.pictures }, { value: 'sounds', label: KINDS.sounds }]
const reviews = [
  { value: 'all', label: 'Any review state' },
  { value: 'waiting', label: 'Something to mark' },
  { value: 'done', label: 'Nothing to mark' },
  { value: 'rejected', label: 'With rejections' },
]
const TESTS: Record<typeof review.value, (r: StudioRunSummary) => boolean> = {
  all: () => true,
  waiting: r => r.waiting > 0,
  done: r => r.accepted + r.rejected > 0 && !r.waiting,
  rejected: r => r.rejected > 0,
}
const shown = computed(() => {
  const words = search.value.toLowerCase().split(/\s+/).filter(Boolean)
  return (runs.value ?? []).filter(r => (kind.value === 'all' || kindOf(r) === kind.value) && TESTS[review.value](r)
    && words.every(w => `${r.title} ${r.run}`.toLowerCase().includes(w)))
})
const total = computed(() => fileSize(shown.value.reduce((sum, r) => sum + r.bytes, 0)))

// ---- Clearing. Only rows that are shown count as selected, so a filter never hides one that would be removed.
const selection = ref<Record<string, boolean>>({})
const selected = computed(() => shown.value.filter(r => selection.value[r.run]))
const clearing = ref(false)
const action = ref<StudioClearingAction>('rejected')
function clear(what: typeof action.value) {
  action.value = what
  clearing.value = true
}
async function cleared() {
  await refresh()
  if (!clearing.value) selection.value = {}
}

// ---- Table
const sorting = ref([{ id: 'createdAt', desc: true }])
const columns: TableColumn<StudioRunSummary>[] = [
  { id: 'select', enableSorting: false },
  { id: 'preview', header: '', enableSorting: false },
  { accessorKey: 'title', header: 'Session' },
  { accessorKey: 'createdAt', header: 'Date', sortDescFirst: true },
  { id: 'kind', accessorFn: kindOf, header: 'Kind' },
  { accessorKey: 'pictures', header: 'Files', sortDescFirst: true },
  { accessorKey: 'waiting', header: 'Review', sortDescFirst: true },
  { accessorKey: 'bytes', header: 'Size', sortDescFirst: true },
]
const sortable = columns.flatMap(c => 'accessorKey' in c ? [String(c.accessorKey)] : 'accessorFn' in c ? [c.id!] : [])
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
      <div v-if="selected.length" class="bg-elevated mb-4 flex flex-wrap items-center gap-2 rounded-md px-3 py-2" data-testid="studio-selected">
        <span class="mr-auto text-sm">{{ selected.length }} selected, {{ fileSize(selected.reduce((sum, r) => sum + r.bytes, 0)) }}</span>
        <UButton label="Clear rejected files" icon="i-lucide-eraser" color="neutral" variant="outline" size="sm" @click="clear('rejected')" />
        <UButton label="Clear unchosen tries" icon="i-lucide-copy-x" color="neutral" variant="outline" size="sm" @click="clear('unchosen')" />
        <UButton label="Delete sessions" icon="i-lucide-trash-2" color="error" variant="soft" size="sm" @click="clear('all')" />
      </div>
      <StudioClearing v-model:open="clearing" :runs="selected" :action="action" @done="cleared" />
      <UTable v-model:row-selection="selection" v-model:sorting="sorting" :data="shown" :columns="columns" :sorting-options="{ enableSortingRemoval: false }" :get-row-id="r => r.run">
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
        <template #select-header="{ table }">
          <UCheckbox
            :model-value="table.getIsSomeRowsSelected() ? 'indeterminate' : table.getIsAllRowsSelected()"
            aria-label="Select all sessions"
            @update:model-value="(v: boolean | 'indeterminate') => table.toggleAllRowsSelected(Boolean(v))"
          />
        </template>
        <template #select-cell="{ row }">
          <UCheckbox :model-value="row.getIsSelected()" :aria-label="`Select ${row.original.title}`" @update:model-value="(v: boolean | 'indeterminate') => row.toggleSelected(Boolean(v))" />
        </template>
        <template #preview-cell="{ row: { original: r } }">
          <NuxtLink :to="`/studio/${r.run}`" tabindex="-1" aria-hidden="true" class="bg-elevated flex size-24 items-center justify-center overflow-hidden rounded-md">
            <video v-if="r.preview && isFilm(r.preview)" :src="`/api/studio/runs/${r.run}/files/${r.preview}#t=0.1`" muted playsinline preload="metadata" class="size-full object-contain" data-testid="studio-preview" />
            <UIcon v-else-if="r.preview && isSound(r.preview)" name="i-lucide-audio-lines" class="size-10 text-(--accent-text)" data-testid="studio-preview" />
            <img v-else-if="r.preview" :src="`/api/studio/runs/${r.run}/files/${r.preview}`" alt="" loading="lazy" decoding="async" class="size-full object-contain" data-testid="studio-preview">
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
          <UBadge :label="KINDS[kindOf(r)]" color="neutral" variant="subtle" />
        </template>
        <template #waiting-cell="{ row: { original: r } }">
          <div class="flex gap-1">
            <UBadge v-if="r.waiting" :label="`${r.waiting} to mark`" color="warning" variant="subtle" />
            <UBadge v-if="r.accepted" :label="`${r.accepted} accepted`" color="success" variant="subtle" />
            <UBadge v-if="r.rejected" :label="`${r.rejected} rejected`" color="error" variant="subtle" />
          </div>
        </template>
        <template #bytes-cell="{ row: { original: r } }">
          {{ fileSize(r.bytes) }}
        </template>
        <template #empty>
          {{ runs?.length ? 'No session matches these filters.' : 'No sessions yet.' }}
        </template>
      </UTable>
    </template>
  </UContainer>
</template>
