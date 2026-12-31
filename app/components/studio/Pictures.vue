<script setup lang="ts">
import type { StudioChannel, StudioRun } from '#shared/studio'
import type { StudioMarks } from '~/composables/useStudioMarks'
import { drawingOf, isFilm, isSound, pictureItem, variantOf, wordFor } from '#shared/studio'

// A run of pictures, films or sounds (faces, covers, voices): each one is
// accepted or rejected on its own, beside the group's references.
const props = defineProps<{ run: StudioRun, marks: StudioMarks, tries: Map<string, string[]> }>()
const { markOf, setMark, toggle } = props.marks
const url = (file: string) => `/api/studio/runs/${props.run.run}/files/${file}`

interface Picture { file: string, item: string, label: string }

const word = computed(() => wordFor(props.run.tries))

// ---- Which group is open
const groups = computed(() => props.run.manifest.groups ?? [])
const groupId = ref(groups.value[0]?.id ?? '')
const group = computed(() => groups.value.find(g => g.id === groupId.value))
const verdictOf = (p: { item: string }) => markOf(p.item).verdict
const isMarked = (file: string) => Boolean(markOf(pictureItem(file)).verdict)
const countOf = (id: string) => {
  const files = props.tries.get(id) ?? []
  return `${files.filter(isMarked).length}/${files.length}`
}

/** The open group's pictures, numbered within the variant that made them. */
const sections = computed(() => {
  const variants = group.value?.variants ?? []
  const by = new Map<string, string[]>()
  for (const f of props.tries.get(groupId.value) ?? []) {
    const id = variantOf(f, variants)?.id ?? ''
    by.set(id, [...(by.get(id) ?? []), f])
  }
  const known = [...variants, { id: '', label: variants.length ? 'Other' : '' }]
  return known.filter(v => v.id || by.has('')).map(v => ({
    ...v,
    pictures: [...(by.get(v.id) ?? [])].sort().map((file, i): Picture =>
      ({ file, item: pictureItem(file), label: group.value?.names?.[file.split('/').pop()!] ?? (v.label ? `${v.label} · ${i + 1}` : String(i + 1)) })),
  }))
})
const pictures = computed(() => sections.value.flatMap(s => s.pictures))

// ---- Filter. A picture marked or commented while the filter is on stays until the
// filter or the group changes, so nothing jumps while marking.
const state = ref<StudioState>('all')
const feedback = ref<StudioFeedback>('any')
const kept = ref(new Set<string>())
watch([state, feedback, groupId], () => (kept.value = new Set()))
const matches = (p: Picture, s: StudioState, f: StudioFeedback) =>
  (s === 'all' || (verdictOf(p) ?? 'waiting') === s) && fitsFeedback(f, Boolean(markOf(p.item).note.trim()))
const count = (s: StudioState, f: StudioFeedback) => pictures.value.filter(p => matches(p, s, f)).length
const isShown = (p: Picture) => kept.value.has(p.file) || matches(p, state.value, feedback.value)
const shownSections = computed(() => sections.value.map(s => ({ ...s, shown: s.pictures.filter(isShown) })))
const shown = computed(() => shownSections.value.flatMap(s => s.shown))

function mark(p: Picture, verdict: 'accept' | 'reject') {
  kept.value.add(p.file)
  toggle(p.item, verdict)
}
const CHANNELS: StudioChannel[] = ['youtube', 'tiktok']
function want(p: Picture, channel: StudioChannel) {
  setMark(p.item, { [channel]: !markOf(p.item)[channel] })
}
function saveNote(item: string, note: string) {
  const p = pictures.value.find(x => x.item === item)
  if (p) kept.value.add(p.file)
  setMark(item, { note })
}

// ---- The large view
const open = ref(false)
// A link to one of them: its group opens, with nothing filtered out.
const linked = useShownFile((file) => {
  open.value = false
  state.value = 'all'
  feedback.value = 'any'
  if (groups.value.some(g => g.id === drawingOf(file))) groupId.value = drawingOf(file)
})
const file = ref('')
const withRefs = ref(true)
const at = computed(() => shown.value.findIndex(p => p.file === file.value))
const large = computed(() => shown.value[at.value])
const refLarge = ref<{ label: string, file: string }>()
function enlarge(p: Picture) {
  refLarge.value = undefined
  file.value = p.file
  open.value = true
}
function enlargeRef(r: { label: string, file: string }) {
  refLarge.value = r
  open.value = true
}
function step(by: number) {
  const n = shown.value.length
  if (open.value && !refLarge.value && n) file.value = shown.value[(at.value + by + n) % n]!.file
}
const markLarge = (verdict: 'accept' | 'reject') => {
  if (open.value && !refLarge.value && large.value) mark(large.value, verdict)
}
// These do nothing while a note is being written.
defineShortcuts({
  arrowright: () => step(1),
  arrowleft: () => step(-1),
  a: () => markLarge('accept'),
  r: () => markLarge('reject'),
})
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
    <div class="flex min-w-0 flex-col gap-3 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto">
      <nav aria-label="Groups" class="border-default flex max-h-40 shrink-0 flex-col overflow-y-auto rounded border p-1 lg:max-h-none">
        <UButton
          v-for="g in groups"
          :key="g.id"
          :variant="g.id === groupId ? 'soft' : 'ghost'"
          :color="g.id === groupId ? 'primary' : 'neutral'"
          :aria-current="g.id === groupId"
          size="sm"
          class="shrink-0 justify-between text-left"
          data-testid="studio-group"
          @click="groupId = g.id"
        >
          {{ g.title }} <span class="text-muted">{{ countOf(g.id) }}</span>
        </UButton>
      </nav>
      <div v-if="group?.refs?.length" class="flex gap-3 overflow-x-auto lg:flex-col">
        <figure v-for="r in group.refs" :key="r.file" class="w-32 shrink-0 lg:w-full">
          <StudioSound v-if="isSound(r.file)" :src="url(r.file)" :label="r.label" />
          <button v-else type="button" class="block w-full cursor-zoom-in" :aria-label="`Enlarge ${r.label}`" @click="enlargeRef(r)">
            <img :src="url(r.file)" :alt="r.label" class="w-full rounded" data-testid="studio-reference">
          </button>
          <figcaption class="text-muted mt-1 text-sm">
            {{ r.label }}
          </figcaption>
        </figure>
      </div>
    </div>

    <main v-if="group" class="flex min-w-0 flex-col gap-6">
      <section class="flex flex-col gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="text-highlighted mr-2 text-xl font-bold">
            {{ group.title }}
          </h2>
        </div>
        <StudioFilter v-model:state="state" v-model:feedback="feedback" :label="`Filter ${word}s`" :count="count" />
        <p v-if="group.note" class="text-muted text-sm">
          {{ group.note }}
        </p>
        <StudioNote
          :key="group.id"
          :item="`group/${group.id}`"
          :value="markOf(`group/${group.id}`).note"
          :label="`Feedback on ${group.title}`"
          placeholder="Feedback on the whole group"
          @save="saveNote"
        />
      </section>

      <section v-for="s in shownSections" :key="s.id" data-testid="studio-variant">
        <h3 v-if="s.label" class="mb-2 font-bold">
          {{ s.label }} <span class="text-muted text-sm font-normal">{{ s.pictures.length ? `${s.shown.length} of ${s.pictures.length}` : word === 'sound' ? 'Not made yet.' : 'Not drawn yet.' }}</span>
        </h3>
        <div class="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          <article
            v-for="p in s.shown"
            :key="p.file"
            class="border-default flex flex-col gap-2 rounded-lg border-2 p-2"
            :class="{ 'border-success': verdictOf(p) === 'accept', 'border-error': verdictOf(p) === 'reject', 'ring-inverted ring-3 ring-offset-2 ring-offset-(--ui-bg)': p.file === linked }"
            :data-file="p.file"
            :aria-current="p.file === linked || undefined"
            data-testid="studio-picture"
          >
            <video v-if="isFilm(p.file)" :src="url(p.file)" :aria-label="p.label" controls loop playsinline preload="metadata" class="w-full rounded" data-testid="studio-film" />
            <StudioSound v-else-if="isSound(p.file)" :src="url(p.file)" :label="p.label" />
            <button v-else type="button" class="block w-full cursor-zoom-in" :aria-label="`Enlarge ${p.label}`" @click="enlarge(p)">
              <img :src="url(p.file)" :alt="p.label" loading="lazy" decoding="async" class="min-h-40 w-full rounded object-contain">
            </button>
            <div class="flex flex-wrap items-center gap-2">
              <span class="mr-auto text-sm font-bold">{{ p.label }}</span>
              <span class="inline-flex flex-wrap items-center gap-1">
                <StudioTools :run="run.run" :file="p.file" :label="p.label" />
                <UButton v-if="isFilm(p.file) || isSound(p.file)" icon="i-lucide-maximize-2" :aria-label="`Enlarge ${p.label}`" title="Enlarge" size="xs" color="neutral" variant="ghost" @click="enlarge(p)" />
                <template v-if="isFilm(p.file)">
                  <StudioChannel v-for="c in CHANNELS" :key="c" :channel="c" :on="Boolean(markOf(p.item)[c])" :label="p.label" @toggle="want(p, c)" />
                </template>
              </span>
            </div>
            <div class="flex items-center gap-2">
              <UButton label="Accept" size="xs" color="success" :variant="verdictOf(p) === 'accept' ? 'solid' : 'soft'" :aria-pressed="verdictOf(p) === 'accept'" @click="mark(p, 'accept')" />
              <UButton label="Reject" size="xs" color="error" :variant="verdictOf(p) === 'reject' ? 'solid' : 'soft'" :aria-pressed="verdictOf(p) === 'reject'" @click="mark(p, 'reject')" />
            </div>
            <StudioNote :item="p.item" :value="markOf(p.item).note" :label="`Feedback on ${p.label}`" placeholder="Feedback" @save="saveNote" />
          </article>
        </div>
      </section>
      <p v-if="!shown.length" class="text-muted">
        No {{ word }}s here.
      </p>
    </main>

    <UModal v-model:open="open" fullscreen :title="refLarge?.label ?? large?.label ?? 'Enlarged'" :ui="{ body: 'flex min-h-0 flex-1 flex-col gap-3 p-3 sm:p-3' }">
      <template #body>
        <img v-if="refLarge" :src="url(refLarge.file)" :alt="refLarge.label" class="min-h-0 flex-1 object-contain">
        <template v-else-if="large">
          <div v-if="isSound(large.file)" class="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto" data-testid="studio-large">
            <template v-if="withRefs">
              <div v-for="r in group?.refs?.filter(x => isSound(x.file))" :key="r.file">
                <p class="text-muted mb-1 text-sm">
                  {{ r.label }}
                </p>
                <StudioSound :src="url(r.file)" :label="r.label" />
              </div>
            </template>
            <StudioSound :key="large.file" :src="url(large.file)" :label="`${large.label}, enlarged`" large />
          </div>
          <div v-else class="flex min-h-0 flex-1 gap-3">
            <img v-if="withRefs && group?.refs?.[0] && !isSound(group.refs[0].file)" :src="url(group.refs[0].file)" :alt="group.refs[0].label" class="hidden min-w-0 max-w-[28%] object-contain md:block">
            <video v-if="isFilm(large.file)" :key="large.file" :src="url(large.file)" :aria-label="large.label" controls autoplay loop playsinline class="min-w-0 flex-1 object-contain" data-testid="studio-large" />
            <img v-else :key="large.file" :src="url(large.file)" :alt="large.label" class="min-w-0 flex-1 object-contain" data-testid="studio-large">
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <UButton icon="i-lucide-chevron-left" :aria-label="`Previous ${word}`" color="neutral" variant="soft" @click="step(-1)" />
            <span class="text-muted text-sm">{{ at + 1 }} of {{ shown.length }}</span>
            <UButton icon="i-lucide-chevron-right" :aria-label="`Next ${word}`" color="neutral" variant="soft" @click="step(1)" />
            <UButton label="Accept (A)" color="success" :variant="verdictOf(large) === 'accept' ? 'solid' : 'soft'" @click="markLarge('accept')" />
            <UButton label="Reject (R)" color="error" :variant="verdictOf(large) === 'reject' ? 'solid' : 'soft'" @click="markLarge('reject')" />
            <StudioTools :run="run.run" :file="large.file" :label="`${large.label}, enlarged`" />
            <template v-if="isFilm(large.file)">
              <StudioChannel v-for="c in CHANNELS" :key="c" :channel="c" :on="Boolean(markOf(large.item)[c])" :label="`${large.label}, enlarged`" @toggle="want(large, c)" />
            </template>
            <UButton v-if="group?.refs?.length" class="hidden md:inline-flex" :label="withRefs ? 'Hide reference' : 'Show reference'" color="neutral" variant="ghost" @click="withRefs = !withRefs" />
          </div>
          <StudioNote :key="large.item" :item="large.item" :value="markOf(large.item).note" :label="`Feedback on ${large.label}, enlarged`" placeholder="Feedback" @save="saveNote" />
        </template>
      </template>
    </UModal>
  </div>
</template>
