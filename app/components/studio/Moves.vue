<script setup lang="ts">
import type { StudioDrawing, StudioMove, StudioPicture, StudioRun } from '#shared/studio'
import type { StudioMarks } from '~/composables/useStudioMarks'
import { drawingOf } from '#shared/studio'

// A fighter's run: every move plays beside the originals, and each drawing's
// tries are accepted or rejected.
const props = defineProps<{ run: StudioRun, marks: StudioMarks, tries: Map<string, string[]> }>()
const id = props.run.run
const { markOf, setMark, toggle } = props.marks
const manifest = computed(() => props.run.manifest)
const tries = computed(() => props.tries)
const drawings = computed(() => new Map(manifest.value.drawings.map(d => [d.id, d])))

// ---- Which move is open
const moveId = ref(manifest.value.moves[0]?.id ?? '')
const move = computed(() => manifest.value.moves.find(m => m.id === moveId.value))
const used = computed(() => [...new Set(move.value?.frames.map(f => f.drawing) ?? [])]
  .map(d => drawings.value.get(d)).filter((d): d is StudioDrawing => Boolean(d)))
const rowNames = computed(() => [...new Set(used.value.flatMap(d => Object.keys(d.refs)))])

/** The try to play: Marco's pick, or the first one. */
function chosen(d: StudioDrawing): StudioPicture | null {
  const file = markOf(`drawing/${d.id}`).pick ?? tries.value.get(d.id)?.[0]
  return file ? { file, axis: d.axis, scale: d.scale } : null
}
const asTry = (d: StudioDrawing, file: string): StudioPicture => ({ file, axis: d.axis, scale: d.scale })

// ---- Pictures of the open move, loaded once
const images = shallowReactive(new Map<string, HTMLImageElement>())
const wanted = new Set<string>()
const url = (file: string) => `/api/studio/runs/${id}/files/${file}`
function load(file: string) {
  if (wanted.has(file)) return
  wanted.add(file)
  const im = new Image()
  im.onload = () => images.set(file, im)
  im.onerror = () => wanted.delete(file)
  im.src = url(file)
}
if (import.meta.client) {
  watchEffect(() => {
    for (const d of used.value) {
      for (const p of Object.values(d.refs)) load(p.file)
      for (const f of tries.value.get(d.id) ?? []) load(f)
    }
  })
}

/** Room for every original of the move, with a margin for the redrawn ones. */
const box = computed(() => {
  let left = -40, right = 40, top = -80, low = 10
  for (const f of move.value?.frames ?? []) {
    const d = drawings.value.get(f.drawing)
    for (const p of Object.values(d?.refs ?? {})) {
      const im = images.get(p.file)
      if (!im) continue
      const a = -p.axis[0] / p.scale, b = a + im.naturalWidth / p.scale, t = -p.axis[1] / p.scale
      left = Math.min(left, (f.flip ? -b : a) + (f.x ?? 0))
      right = Math.max(right, (f.flip ? -a : b) + (f.x ?? 0))
      top = Math.min(top, t + (f.y ?? 0))
      low = Math.max(low, t + im.naturalHeight / p.scale + (f.y ?? 0))
    }
  }
  return { left: left - 20, top: top - 20, width: right - left + 40, height: low - top + 40 }
})

// ---- Playing, in the game's 60 ticks a second
const SPEEDS = [{ label: 'Game', value: 1 }, { label: 'Half', value: 0.5 }, { label: 'Slow', value: 0.2 }, { label: 'Pause', value: 0 }]
const speed = ref(0.5)
const frame = ref(0)
let clock = 0
let last = 0
let handle = 0
function tick(now: number) {
  const ticks = move.value?.frames.map(f => Math.max(1, f.ticks)) ?? []
  const total = ticks.reduce((a, b) => a + b, 0)
  if (total && speed.value) {
    clock = (clock + Math.min(100, now - last) * 0.06 * speed.value) % total
    let t = clock, i = 0
    while (i < ticks.length - 1 && t >= ticks[i]!) t -= ticks[i++]!
    frame.value = i
  }
  last = now
  handle = requestAnimationFrame(tick)
}
onMounted(() => (handle = requestAnimationFrame(tick)))
onBeforeUnmount(() => cancelAnimationFrame(handle))
watch(moveId, () => { clock = 0; frame.value = 0 })
function showFrame(i: number) {
  speed.value = 0
  frame.value = i
}
const now = computed(() => move.value?.frames[Math.min(frame.value, (move.value?.frames.length ?? 1) - 1)])
const nowDrawing = computed(() => now.value ? drawings.value.get(now.value.drawing) : undefined)
const lanes = computed(() => {
  const d = nowDrawing.value
  if (!d) return []
  return [
    ...rowNames.value.map(name => ({ name, picture: d.refs[name] ?? null })),
    { name: 'New', picture: chosen(d) },
  ]
})

// ---- The states of drawings and moves
const stateOf = (drawing: string) => markOf(`drawing/${drawing}`).verdict
const isRejected = (drawing: string) => stateOf(drawing) === 'reject'
const isAccepted = (m: StudioMove) => m.frames.every(f => stateOf(f.drawing) === 'accept')
const hasRejected = (m: StudioMove) => m.frames.some(f => isRejected(f.drawing))
/** Has a drawing that is ready and has no verdict yet. */
const isWaiting = (m: StudioMove) => m.frames.some(f => tries.value.has(f.drawing) && !stateOf(f.drawing))
const hasFeedback = (m: StudioMove) => Boolean(markOf(`move/${m.id}`).note.trim()) || m.frames.some(f => markOf(`drawing/${f.drawing}`).note.trim())

// ---- Filter of the list. A move with rejected drawings and others to mark
// is in both. The open move stays, so marking its last drawing doesn't make
// it vanish.
const state = ref<StudioState>('all')
const feedback = ref<StudioFeedback>('any')
const TESTS = { all: () => true, waiting: isWaiting, accept: isAccepted, reject: hasRejected }
const matches = (m: StudioMove, s = state.value, f = feedback.value) => TESTS[s](m) && fitsFeedback(f, hasFeedback(m))
const countMoves = (s: StudioState, f: StudioFeedback) => manifest.value.moves.filter(m => matches(m, s, f)).length
const listed = computed(() => manifest.value.moves.filter(m => m.id === moveId.value || matches(m)))
watch([state, feedback], () => {
  if (move.value && !matches(move.value)) moveId.value = manifest.value.moves.find(m => matches(m))?.id ?? moveId.value
})
/** The sign beside a move in the list. */
function signOf(m: StudioMove) {
  if (hasRejected(m)) return { trailingIcon: 'i-lucide-x', ui: { trailingIcon: 'text-error' } }
  return isAccepted(m) ? { trailingIcon: 'i-lucide-check', ui: { trailingIcon: 'text-success' } } : {}
}

// ---- Filter of the open move's drawings; the list's Rejected sets it too.
// A drawing marked while it is on stays until the filter or the move changes.
const only = ref<StudioState>('all')
const isKind = (d: StudioDrawing, s: StudioState) => s === 'all' || (stateOf(d.id) ?? 'waiting') === s
const countDrawings = (s: StudioState) => used.value.filter(d => isKind(d, s)).length
watch(state, s => (only.value = s === 'reject' ? 'reject' : 'all'))
const kept = ref(new Set<string>())
watch([only, moveId], () => (kept.value = new Set(used.value.filter(d => isKind(d, only.value)).map(d => d.id))))
const shown = computed(() => used.value.filter(d => kept.value.has(d.id) || isKind(d, only.value)))
// A link to one try: the first move that uses its drawing opens.
const linked = useShownFile((file) => {
  const m = manifest.value.moves.find(m => m.frames.some(f => f.drawing === drawingOf(file)))
  if (m) moveId.value = m.id
  state.value = 'all'
  feedback.value = 'any'
  only.value = 'all'
})
function acceptAll() {
  for (const d of used.value) {
    const p = chosen(d)
    if (p && !markOf(`drawing/${d.id}`).verdict) setMark(`drawing/${d.id}`, { verdict: 'accept', pick: p.file })
  }
}
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
    <StudioFilter v-model:state="state" v-model:feedback="feedback" label="Filter moves" :count="countMoves" class="lg:col-span-2" />
    <nav aria-label="Moves" class="border-default flex max-h-40 min-h-0 flex-col overflow-y-auto rounded border p-1 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-7rem)] lg:self-start">
      <UButton
        v-for="m in listed"
        :key="m.id"
        :label="m.title"
        v-bind="signOf(m)"
        :variant="m.id === moveId ? 'soft' : 'ghost'"
        :color="m.id === moveId ? 'primary' : 'neutral'"
        :aria-current="m.id === moveId"
        size="sm"
        class="shrink-0 justify-between text-left"
        data-testid="studio-move"
        @click="moveId = m.id"
      />
    </nav>

    <main v-if="move" class="flex min-w-0 flex-col gap-6">
      <section class="flex flex-col gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="text-highlighted mr-2 text-xl font-bold">
            {{ move.title }}
          </h2>
          <UButton
            v-for="s in SPEEDS"
            :key="s.label"
            :label="s.label"
            size="xs"
            :variant="speed === s.value ? 'solid' : 'soft'"
            color="neutral"
            :aria-pressed="speed === s.value"
            @click="speed = s.value"
          />
          <UButton label="Accept everything unmarked" size="xs" color="success" variant="soft" class="ml-auto" @click="acceptAll" />
        </div>
        <p v-if="move.note" class="text-muted text-sm">
          {{ move.note }}
        </p>
        <div class="grid gap-3" :style="{ gridTemplateColumns: `repeat(${lanes.length}, minmax(0, 1fr))` }">
          <figure v-for="l in lanes" :key="l.name">
            <figcaption class="mb-1 text-sm font-bold">
              {{ l.name }}
            </figcaption>
            <StudioSprite :picture="l.picture" :image="l.picture ? images.get(l.picture.file) : undefined" :box="box" :zoom="1.5" :x="now?.x" :y="now?.y" :flip="now?.flip" />
          </figure>
        </div>
        <div class="flex flex-wrap gap-1">
          <UButton
            v-for="(f, i) in move.frames"
            :key="i"
            :label="String(i + 1)"
            size="xs"
            color="neutral"
            :variant="i === frame ? 'solid' : 'soft'"
            :aria-label="`Show frame ${i + 1}`"
            @click="showFrame(i)"
          />
        </div>
        <UTextarea
          :key="move.id"
          :model-value="markOf(`move/${move.id}`).note"
          :rows="1"
          autoresize
          placeholder="Feedback on the whole move"
          :aria-label="`Feedback on ${move.title}`"
          @change="(e: Event) => setMark(`move/${moveId}`, { note: (e.target as HTMLTextAreaElement).value })"
        />
      </section>

      <div class="flex flex-wrap items-center gap-2">
        <span class="text-sm font-bold">Drawings</span>
        <StudioFilter v-model:state="only" label="Filter drawings" :count="countDrawings" small />
      </div>
      <p v-if="!shown.length" class="text-muted text-sm">
        No drawings here.
      </p>
      <section
        v-for="d in shown"
        :key="d.id"
        class="border-default rounded-lg border-2 p-3"
        :class="{ 'border-success': markOf(`drawing/${d.id}`).verdict === 'accept', 'border-error': markOf(`drawing/${d.id}`).verdict === 'reject' }"
        data-testid="studio-drawing"
      >
        <div class="mb-2 flex flex-wrap items-center gap-3">
          <h3 class="font-bold">
            Frame {{ move.frames.flatMap((f, i) => f.drawing === d.id ? [i + 1] : []).join(', ') }}
          </h3>
          <span class="text-muted text-sm">sprite {{ d.label }}</span>
          <UButton
            label="Reject all tries"
            size="xs"
            color="error"
            class="ml-auto"
            :variant="markOf(`drawing/${d.id}`).verdict === 'reject' ? 'solid' : 'soft'"
            @click="toggle(`drawing/${d.id}`, 'reject')"
          />
        </div>
        <div class="grid grid-cols-2 gap-3 md:grid-cols-4">
          <figure v-for="name in rowNames" :key="name">
            <StudioSprite :picture="d.refs[name] ?? null" :image="d.refs[name] ? images.get(d.refs[name].file) : undefined" :box="box" :zoom="1.5" />
            <figcaption class="text-muted mt-1 text-sm">
              {{ name }}
            </figcaption>
          </figure>
          <figure v-for="(file, i) in tries.get(d.id) ?? []" :key="file" :data-file="file" :aria-current="file === linked || undefined" class="rounded" :class="{ 'ring-inverted ring-3 ring-offset-2 ring-offset-(--ui-bg)': file === linked }">
            <StudioSprite :picture="asTry(d, file)" :image="images.get(file)" :box="box" :zoom="1.5" />
            <figcaption class="mt-1 flex flex-wrap items-center gap-1">
              <UButton
                :label="`Accept try ${i + 1}`"
                size="xs"
                color="success"
                :variant="markOf(`drawing/${d.id}`).pick === file ? 'solid' : 'soft'"
                data-testid="studio-accept"
                @click="toggle(`drawing/${d.id}`, 'accept', file)"
              />
              <StudioTools :run="id" :file="file" :label="`try ${i + 1} of sprite ${d.label}`" />
            </figcaption>
          </figure>
        </div>
        <p v-if="!tries.has(d.id)" class="text-muted mt-2 text-sm">
          {{ isRejected(d.id) ? 'Its rejected tries were cleared.' : 'Not drawn yet.' }}
        </p>
        <UInput
          :model-value="markOf(`drawing/${d.id}`).note"
          placeholder="Feedback"
          :aria-label="`Feedback on sprite ${d.label}`"
          class="mt-3 w-full"
          @change="(e: Event) => setMark(`drawing/${d.id}`, { note: (e.target as HTMLInputElement).value })"
        />
      </section>
    </main>
  </div>
</template>
