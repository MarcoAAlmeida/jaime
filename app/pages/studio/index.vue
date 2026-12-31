<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { StudioRunEntry, StudioRunSummary } from '#shared/studio'
import { isFilm, isSound, MAX_DETAILS } from '#shared/studio'

// The studio's review tool. Not-found for anyone but Marco, like /admin.
definePageMeta({ layout: 'landing', middleware: 'operator' })
useSeoMeta({ title: 'Studio — jaime', robots: 'noindex' })

const { data: runs, error, status, refresh } = await useFetch<StudioRunEntry[]>('/api/studio/runs')

/** A run, with its figures once they have been read. */
type Row = StudioRunEntry & Partial<StudioRunSummary>
const isRead = (r: Row): r is StudioRunSummary => r.bytes !== undefined

// ---- Details. They mean listing a run's files, so only the sessions on the page are read, unless a filter or an order needs all.
const details = ref<Record<string, StudioRunSummary>>({})
const failed = ref(false)
const asked = new Set<string>()
let round = 0
async function read(ids: string[]) {
  const now = round
  const queue = ids.filter(id => !asked.has(id))
  queue.forEach(id => asked.add(id))
  const next = async () => {
    for (let part = queue.splice(0, MAX_DETAILS); part.length && now === round; part = queue.splice(0, MAX_DETAILS)) {
      try {
        const got = await $fetch<StudioRunSummary[]>('/api/studio/details', { query: { runs: part.join(',') } })
        if (now !== round) return
        details.value = { ...details.value, ...Object.fromEntries(got.map(r => [r.run, r])) }
        // Deleted since the list was read.
        const gone = part.filter(id => !got.some(r => r.run === id))
        if (gone.length) runs.value = runs.value?.filter(r => !gone.includes(r.run))
      }
      catch {
        if (now !== round) return
        part.forEach(id => asked.delete(id))
        failed.value = true
      }
    }
  }
  await Promise.all([next(), next(), next()])
}
const rows = computed<Row[]>(() => (runs.value ?? []).map(r => details.value[r.run] ?? r))

const KINDS = { moves: 'Fighter frames', pictures: 'Pictures', sounds: 'Sounds' }
/** A run of sounds is stored as one of pictures; its preview tells them apart. */
const kindOf = (r: Row): keyof typeof KINDS => r.preview && isSound(r.preview) ? 'sounds' : r.kind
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
const TESTS: Record<typeof review.value, (r: Row) => boolean> = {
  all: () => true,
  waiting: r => isRead(r) && r.waiting > 0,
  done: r => isRead(r) && r.accepted + r.rejected > 0 && !r.waiting,
  rejected: r => isRead(r) && r.rejected > 0,
}
const sorting = ref([{ id: 'createdAt', desc: true }])
const VALUES: Record<string, (r: Row) => string | number> = {
  title: r => r.title.toLowerCase(),
  createdAt: r => r.createdAt,
  kind: kindOf,
  pictures: r => r.pictures ?? 0,
  waiting: r => r.waiting ?? 0,
  bytes: r => r.bytes ?? 0,
}
const order = computed(() => sorting.value[0] ?? { id: 'createdAt', desc: true })
// Sounds are told from pictures by their files.
const needsAll = computed(() => review.value !== 'all' || ['pictures', 'sounds'].includes(kind.value) || !['title', 'createdAt'].includes(order.value.id))
const allRead = computed(() => rows.value.every(isRead))
const reading = computed(() => needsAll.value && !allRead.value)
const shown = computed(() => {
  if (reading.value) return []
  const words = search.value.toLowerCase().split(/\s+/).filter(Boolean)
  const value = VALUES[order.value.id]!
  const compare = (a: Row, b: Row) => {
    const [x, y] = [value(a), value(b)]
    return typeof x === 'string' ? x.localeCompare(String(y)) : x - Number(y)
  }
  return rows.value.filter(r => (kind.value === 'all' || kindOf(r) === kind.value) && TESTS[review.value](r)
    && words.every(w => `${r.title} ${r.run}`.toLowerCase().includes(w)))
    .sort((a, b) => order.value.desc ? compare(b, a) : compare(a, b))
})

// ---- Pages. The number is in the address, so going back from a session returns to its page.
const PER_PAGE = 5
const route = useRoute()
const router = useRouter()
const pages = computed(() => Math.max(1, Math.ceil(shown.value.length / PER_PAGE)))
const page = computed({
  get: () => Math.min(pages.value, Math.max(1, Math.floor(Number(route.query.page)) || 1)),
  set: n => router.replace({ query: { ...route.query, page: n > 1 ? n : undefined } }),
})
watch([search, kind, review, sorting], () => { page.value = 1 })
const size = (list: Row[]) => fileSize(list.reduce((sum, r) => sum + (r.bytes ?? 0), 0))
const visible = computed(() => shown.value.slice((page.value - 1) * PER_PAGE, page.value * PER_PAGE))

const wanted = computed(() => (needsAll.value ? rows.value : visible.value).map(r => r.run))
onMounted(() => watch(wanted, ids => read(ids), { immediate: true }))
function retry() {
  failed.value = false
  read(wanted.value)
}
async function reload() {
  await refresh()
  round++
  asked.clear()
  failed.value = false
  // What is on the page stays until its new figures arrive; the rest is read again when needed.
  const keep = new Set(wanted.value)
  details.value = Object.fromEntries(Object.entries(details.value).filter(([run]) => keep.has(run)))
  await read(wanted.value)
}

// ---- Tabs: the sessions, or a search of single files in all of them.
const tabs = [{ value: 'sessions', label: 'Sessions', icon: 'i-lucide-layers' }, { value: 'files', label: 'Search files', icon: 'i-lucide-search' }]
const tab = computed({
  get: () => route.query.tab === 'files' ? 'files' : 'sessions',
  set: t => router.replace({ query: t === 'files' ? { tab: t } : {} }),
})

// ---- Clearing. Only rows on the page count as selected, so nothing out of sight is ever removed.
const selection = ref<Record<string, boolean>>({})
const selected = computed(() => visible.value.filter(r => selection.value[r.run]))
const clearing = ref(false)
const action = ref<StudioClearingAction>('rejected')
function clear(what: typeof action.value) {
  action.value = what
  clearing.value = true
}
async function cleared() {
  await reload()
  if (!clearing.value) selection.value = {}
}

// ---- Table
const columns: TableColumn<Row>[] = [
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
      <UTabs v-model="tab" :items="tabs" :content="false" size="sm" />
      <span v-if="tab === 'sessions'" class="text-muted text-sm" data-testid="studio-total">{{ reading ? 'Reading every session…' : `${shown.length} of ${rows.length} sessions${allRead ? `, ${size(shown)}` : ''}` }}</span>
      <UButton v-if="tab === 'sessions'" label="Refresh" icon="i-lucide-refresh-cw" color="neutral" variant="soft" size="sm" :loading="status === 'pending'" class="ms-auto" @click="() => reload()" />
    </header>
    <StudioSearch v-if="tab === 'files'" />
    <UAlert v-else-if="error" color="error" title="Couldn't load the sessions" :description="error.message" />
    <template v-else>
      <div class="mb-4 flex flex-wrap gap-2">
        <UInput v-model="search" icon="i-lucide-search" placeholder="Search sessions" aria-label="Search sessions" class="w-full sm:w-64" />
        <USelect v-model="kind" :items="kinds" aria-label="Kind" class="w-40" />
        <USelect v-model="review" :items="reviews" aria-label="Review state" class="w-48" />
      </div>
      <div v-if="selected.length" class="bg-elevated mb-4 flex flex-wrap items-center gap-2 rounded-md px-3 py-2" data-testid="studio-selected">
        <span class="mr-auto text-sm">{{ selected.length }} selected, {{ selected.every(isRead) ? size(selected) : 'reading their size…' }}</span>
        <UButton label="Clear rejected files" icon="i-lucide-eraser" color="neutral" variant="outline" size="sm" @click="clear('rejected')" />
        <UButton label="Clear unchosen tries" icon="i-lucide-copy-x" color="neutral" variant="outline" size="sm" @click="clear('unchosen')" />
        <UButton label="Delete sessions" icon="i-lucide-trash-2" color="error" variant="soft" size="sm" @click="clear('all')" />
      </div>
      <StudioClearing v-model:open="clearing" :runs="selected" :action="action" @done="cleared" />
      <UAlert v-if="failed" color="error" variant="subtle" class="mb-4" title="Couldn't read some sessions" :actions="[{ label: 'Try again', color: 'neutral', variant: 'outline', onClick: retry }]" />
      <UTable v-model:row-selection="selection" v-model:sorting="sorting" :data="visible" :loading="reading" :columns="columns" :sorting-options="{ enableSortingRemoval: false, manualSorting: true }" :get-row-id="r => r.run">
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
            aria-label="Select all sessions on this page"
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
            <USkeleton v-else-if="!isRead(r)" class="size-full" />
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
        <template #pictures-cell="{ row: { original: r } }">
          <USkeleton v-if="!isRead(r)" class="h-4 w-8" />
          <template v-else>
            {{ r.pictures }}
          </template>
        </template>
        <template #waiting-cell="{ row: { original: r } }">
          <USkeleton v-if="!isRead(r)" class="h-4 w-24" />
          <div v-else class="flex gap-1">
            <UBadge v-if="r.waiting" :label="`${r.waiting} to mark`" color="warning" variant="subtle" />
            <UBadge v-if="r.accepted" :label="`${r.accepted} accepted`" color="success" variant="subtle" />
            <UBadge v-if="r.rejected" :label="`${r.rejected} rejected`" color="error" variant="subtle" />
          </div>
        </template>
        <template #bytes-cell="{ row: { original: r } }">
          <USkeleton v-if="!isRead(r)" class="h-4 w-14" />
          <template v-else>
            {{ fileSize(r.bytes) }}
          </template>
        </template>
        <template #empty>
          {{ reading ? 'Reading every session…' : runs?.length ? 'No session matches these filters.' : 'No sessions yet.' }}
        </template>
      </UTable>
      <UPagination v-if="pages > 1" v-model:page="page" :total="shown.length" :items-per-page="PER_PAGE" show-edges class="mt-6 flex justify-center" />
    </template>
  </UContainer>
</template>
