<script setup lang="ts">
import type { StudioFound } from '#shared/studio'
import { pictureLink } from '#shared/studio'

// Finds single files of any session by name, tag, character or prompt. The
// search is in the address, so going back from a picture returns to it.
const route = useRoute()
const router = useRouter()
const PER_PAGE = 24

const param = (name: string) => computed({
  get: () => String(route.query[name] ?? ''),
  set: v => router.replace({ query: { ...route.query, [name]: v || undefined, files: undefined } }),
})
const q = param('q')
const kind = param('kind')
const state = param('state')
const page = computed({
  get: () => Math.max(1, Math.floor(Number(route.query.files)) || 1),
  set: n => router.replace({ query: { ...route.query, files: n > 1 ? n : undefined } }),
})

// Typing waits a moment before it searches.
const typed = ref(q.value)
let timer: ReturnType<typeof setTimeout> | undefined
watch(typed, (v) => {
  clearTimeout(timer)
  timer = setTimeout(() => (q.value = v.trim()), 300)
})
watch(q, (v) => { if (v !== typed.value.trim()) typed.value = v })
onBeforeUnmount(() => clearTimeout(timer))

const { data, error, status } = useFetch<{ total: number, files: StudioFound[] }>('/api/studio/search', {
  query: computed(() => ({ q: q.value, kind: kind.value || undefined, state: state.value || undefined, limit: PER_PAGE, offset: (page.value - 1) * PER_PAGE })),
  server: false, lazy: true,
})

const ANY = 'any'
const pick = (value: Ref<string>) => computed({ get: () => value.value || ANY, set: v => (value.value = v === ANY ? '' : v) })
const [kindPick, statePick] = [pick(kind), pick(state)]
const kinds = [{ value: ANY, label: 'All kinds' }, { value: 'picture', label: 'Pictures' }, { value: 'film', label: 'Films' }, { value: 'sound', label: 'Sounds' }]
const states = [{ value: ANY, label: 'Any verdict' }, { value: 'accepted', label: 'Accepted' }, { value: 'undecided', label: 'Undecided' }, { value: 'rejected', label: 'Rejected, for the bible' }]
const COLORS = { accepted: 'success', undecided: 'neutral', rejected: 'error' } as const
const src = (f: StudioFound) => `/api/studio/runs/${f.run}/files/${f.file}`
</script>

<template>
  <section>
    <div class="mb-2 flex flex-wrap gap-2">
      <UInput v-model="typed" icon="i-lucide-search" placeholder="ryo kick, pulp-fight, dock at night…" aria-label="Search files" class="w-full sm:w-80" />
      <USelect v-model="kindPick" :items="kinds" aria-label="Kind of file" class="w-36" />
      <USelect v-model="statePick" :items="states" aria-label="Verdict" class="w-52" />
    </div>
    <p class="text-muted mb-4 text-sm" data-testid="studio-found">
      {{ data ? `${data.total} ${data.total === 1 ? 'file' : 'files'}` : status === 'error' ? '' : 'Searching…' }}
    </p>
    <UAlert v-if="error" color="error" title="The search didn't work" :description="error.message" />
    <ul v-else class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4" :class="{ 'opacity-60': status === 'pending' }">
      <li v-for="f in data?.files" :key="`${f.run}/${f.file}`" class="min-w-0" data-testid="studio-found-file">
        <NuxtLink :to="pictureLink(f.run, f.file)" class="group block">
          <span class="bg-elevated mb-2 flex aspect-square items-center justify-center overflow-hidden rounded-md">
            <img v-if="f.kind === 'picture'" :src="src(f)" alt="" loading="lazy" decoding="async" class="size-full object-contain">
            <video v-else-if="f.kind === 'film'" :src="`${src(f)}#t=0.1`" muted playsinline preload="metadata" class="size-full object-contain" />
            <UIcon v-else name="i-lucide-audio-lines" class="size-12 text-(--accent-text)" />
          </span>
          <span class="text-highlighted block font-bold break-words group-hover:underline">{{ f.name }}</span>
          <span class="text-muted block text-xs break-words">{{ f.runTitle }}</span>
        </NuxtLink>
        <p v-if="f.prompt" class="text-muted mt-1 line-clamp-2 text-xs break-words">
          {{ f.prompt }}
        </p>
        <div class="mt-2 flex flex-wrap gap-1">
          <UBadge :label="f.state" :color="COLORS[f.state]" variant="subtle" size="sm" class="capitalize" />
          <UBadge v-if="f.bible" label="For the bible" color="neutral" variant="subtle" size="sm" />
          <UButton v-for="t in [...f.characters, ...f.tags]" :key="t" :label="t" :aria-label="`Search ${t}`" size="xs" color="neutral" variant="outline" @click="typed = t" />
        </div>
      </li>
    </ul>
    <UPagination v-if="data && data.total > PER_PAGE" v-model:page="page" :total="data.total" :items-per-page="PER_PAGE" show-edges class="mt-6 flex justify-center" />
  </section>
</template>
