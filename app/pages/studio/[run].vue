<script setup lang="ts">
import type { StudioDrawing, StudioMark, StudioMove, StudioPicture, StudioRun } from '#shared/studio'
import { drawingOf } from '#shared/studio'

definePageMeta({ layout: 'landing', middleware: 'operator' })

const id = useRoute().params.run as string
const { data, error, refresh } = await useFetch<StudioRun>(`/api/studio/runs/${id}`)
if (error.value) throw createError({ statusCode: error.value.statusCode ?? 500, fatal: true })
useSeoMeta({ title: () => `${data.value?.manifest.title ?? 'Run'} — Studio`, robots: 'noindex' })

const manifest = computed(() => data.value!.manifest)
const drawings = computed(() => new Map(manifest.value.drawings.map(d => [d.id, d])))
const tries = computed(() => {
  const by = new Map<string, string[]>()
  for (const f of data.value!.tries) by.set(drawingOf(f), [...(by.get(drawingOf(f)) ?? []), f])
  return by
})

// ---- Marks: shown at once, saved in the background, one at a time per item.
const marks = reactive<Record<string, StudioMark>>(Object.fromEntries(data.value!.marks.map(m => [m.item, { ...m }])))
const failed = ref(new Set<string>())
const saving = ref(0)
const queue = new Map<string, Promise<void>>()
const markOf = (item: string): StudioMark => marks[item] ?? { item, verdict: null, pick: null, note: '' }

function setMark(item: string, change: Partial<StudioMark>) {
  marks[item] = { ...markOf(item), ...change }
  const next = (queue.get(item) ?? Promise.resolve()).then(async () => {
    saving.value++
    try {
      await $fetch(`/api/studio/runs/${id}/marks`, { method: 'PUT', body: marks[item] })
      failed.value.delete(item)
    }
    catch { failed.value.add(item) }
    finally { saving.value-- }
  })
  queue.set(item, next)
}
const retry = () => [...failed.value].forEach(item => setMark(item, {}))
const toggle = (item: string, verdict: 'accept' | 'reject', pick: string | null = null) => {
  const now = markOf(item)
  const same = now.verdict === verdict && now.pick === pick
  setMark(item, same ? { verdict: null, pick: null } : { verdict, pick })
}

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

// ---- Progress
const drawn = computed(() => manifest.value.drawings.filter(d => tries.value.has(d.id)).length)
const decided = computed(() => manifest.value.drawings.filter(d => markOf(`drawing/${d.id}`).verdict).length)
const isMarked = (drawing: string) => Boolean(markOf(`drawing/${drawing}`).verdict)
const isDone = (m: StudioMove) => m.frames.every(f => isMarked(f.drawing))
/** Has a drawing that is ready and not marked yet. */
const isWaiting = (m: StudioMove) => m.frames.some(f => tries.value.has(f.drawing) && !isMarked(f.drawing))

// ---- Filter of the list. The open move stays in it, so marking its last
// drawing doesn't make it vanish.
const filter = ref<'all' | 'waiting' | 'done'>('all')
const filters = computed(() => {
  const all = manifest.value.moves
  return [
    { value: 'all' as const, label: 'All', count: all.length },
    { value: 'waiting' as const, label: 'To mark', count: all.filter(isWaiting).length },
    { value: 'done' as const, label: 'Marked', count: all.filter(isDone).length },
  ]
})
const matches = (m: StudioMove) => filter.value === 'all' || (filter.value === 'waiting' ? isWaiting(m) : isDone(m))
const listed = computed(() => manifest.value.moves.filter(m => m.id === moveId.value || matches(m)))
function setFilter(value: typeof filter.value) {
  filter.value = value
  if (move.value && !matches(move.value)) moveId.value = manifest.value.moves.find(matches)?.id ?? moveId.value
}
function acceptAll() {
  for (const d of used.value) {
    const p = chosen(d)
    if (p && !markOf(`drawing/${d.id}`).verdict) setMark(`drawing/${d.id}`, { verdict: 'accept', pick: p.file })
  }
}
</script>

<template>
  <UContainer class="py-6">
    <header class="mb-4 flex flex-wrap items-center gap-3">
      <h1 class="font-display text-highlighted text-2xl font-bold">
        {{ manifest.title }}
      </h1>
      <span class="text-muted text-sm" data-testid="studio-progress">
        {{ drawn }} of {{ manifest.drawings.length }} drawn, {{ decided }} marked
      </span>
      <UButton label="Check for new drawings" icon="i-lucide-refresh-cw" color="neutral" variant="soft" size="sm" @click="() => refresh()" />
      <span class="text-muted text-sm" data-testid="studio-saved">{{ saving ? 'Saving…' : failed.size ? '' : 'Saved' }}</span>
    </header>
    <UAlert
      v-if="failed.size"
      color="error"
      :title="`${failed.size} marks weren't saved`"
      :actions="[{ label: 'Try again', onClick: retry }]"
      class="mb-4"
    />

    <div class="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
      <div class="flex flex-col gap-2 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-7rem)] lg:self-start">
      <div role="group" aria-label="Filter moves" class="flex flex-wrap gap-1">
        <UButton
          v-for="f in filters"
          :key="f.value"
          :label="`${f.label} ${f.count}`"
          size="xs"
          color="neutral"
          :variant="filter === f.value ? 'solid' : 'soft'"
          :aria-pressed="filter === f.value"
          @click="setFilter(f.value)"
        />
      </div>
      <nav aria-label="Moves" class="border-default flex max-h-40 min-h-0 flex-col overflow-y-auto rounded border p-1 lg:max-h-none">
        <UButton
          v-for="m in listed"
          :key="m.id"
          :label="m.title"
          :trailing-icon="isDone(m) ? 'i-lucide-check' : undefined"
          :variant="m.id === moveId ? 'soft' : 'ghost'"
          :color="m.id === moveId ? 'primary' : 'neutral'"
          :aria-current="m.id === moveId"
          size="sm"
          class="shrink-0 justify-between text-left"
          data-testid="studio-move"
          @click="moveId = m.id"
        />
      </nav>
      </div>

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

        <section
          v-for="d in used"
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
            <figure v-for="(file, i) in tries.get(d.id) ?? []" :key="file">
              <StudioSprite :picture="asTry(d, file)" :image="images.get(file)" :box="box" :zoom="1.5" />
              <figcaption class="mt-1">
                <UButton
                  :label="`Accept try ${i + 1}`"
                  size="xs"
                  color="success"
                  :variant="markOf(`drawing/${d.id}`).pick === file ? 'solid' : 'soft'"
                  data-testid="studio-accept"
                  @click="toggle(`drawing/${d.id}`, 'accept', file)"
                />
              </figcaption>
            </figure>
          </div>
          <p v-if="!tries.has(d.id)" class="text-muted mt-2 text-sm">
            Not drawn yet.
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
  </UContainer>
</template>
