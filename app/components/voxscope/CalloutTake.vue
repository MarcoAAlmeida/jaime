<script setup lang="ts">
import type { CalloutMove, CalloutSound, CalloutTake, CalloutVoice } from '#shared/callouts'
import { EXTRA_SECONDS } from '#shared/callouts'

// One voice's slot for one sound: record, listen, undo, download. The count
// and the clock fill the slot while recording.
const props = defineProps<{ sound: CalloutSound, voice: CalloutVoice, take?: CalloutTake, move?: CalloutMove, count: boolean, busy: boolean }>()
const emit = defineEmits<{ saved: [take: CalloutTake], busy: [on: boolean] }>()

const path = computed(() => `/api/voxscope/callouts/takes/${props.sound.id}/${props.voice.id}`)
const length = computed(() => props.sound.seconds + EXTRA_SECONDS)
const { phase, beat, elapsed, record, cancel } = useVoiceRecorder()
const problem = ref('')
const saving = ref(false)
/** The take just recorded here; it plays from memory, so saving doesn't interrupt it. */
const local = shallowRef<{ blob: Blob, url: string }>()
/** False while that take isn't on the server. */
const kept = ref(true)
const fresh = ref(false)
const undone = ref(false)
const src = computed(() => local.value?.url ?? (props.take ? `${path.value}?v=${props.take.version}` : ''))
const left = computed(() => Math.max(0, length.value - elapsed.value))
const ending = computed(() => phase.value === 'recording' && left.value <= EXTRA_SECONDS)
const active = computed(() => phase.value !== 'idle')
watch(active, on => emit('busy', on))

// The fighter does the move from the moment the game starts this sound.
const figure = useTemplateRef('figure')
const cue = computed(() => props.sound.acts?.[props.voice.id]?.cue ?? 0)
watch(phase, now => now === 'recording' ? figure.value?.play(cue.value) : figure.value?.reset())

const { claim } = useOneSound()
async function start() {
  problem.value = ''
  claim(() => {}) // stops whatever is playing, or the microphone would hear it
  let blob: Blob | null
  try {
    blob = await record(length.value, props.count)
  }
  catch (e) {
    console.error('[Callouts]', e)
    problem.value = (e as Error).name === 'NotAllowedError'
      ? 'The microphone is blocked. Allow it for this site in the browser, then try again.'
      : 'The microphone didn\'t work. Check that no other app is using it, then try again.'
    return
  }
  if (!blob) return
  drop()
  local.value = { blob, url: URL.createObjectURL(blob) }
  kept.value = false
  fresh.value = true
  await save()
}
async function save() {
  if (!local.value) return
  const mine = local.value
  saving.value = true
  problem.value = ''
  try {
    const take = await $fetch<CalloutTake>(path.value, { method: 'PUT', body: mine.blob, headers: { 'content-type': 'audio/wav' } })
    undone.value = false
    kept.value = true
    emit('saved', take)
  }
  catch {
    problem.value = 'It isn\'t saved yet.'
  }
  saving.value = false
}
async function undo() {
  problem.value = ''
  saving.value = true
  try {
    const take = await $fetch<CalloutTake>(`${path.value}/undo`, { method: 'POST' })
    drop()
    fresh.value = true
    undone.value = !undone.value
    emit('saved', take)
  }
  catch {
    problem.value = 'That didn\'t work. Try again.'
  }
  saving.value = false
}
function drop() {
  if (local.value) URL.revokeObjectURL(local.value.url)
  local.value = undefined
}
onBeforeUnmount(drop)
</script>

<template>
  <section class="border-accented relative flex min-w-0 flex-col gap-2 rounded-xl border-2 p-3" :aria-label="`${voice.name}: ${sound.title}`" data-testid="callout-take" :data-voice="voice.id" :data-phase="phase">
    <header class="flex items-center gap-3">
      <img :src="`/api/voxscope/callouts/files/${voice.face}`" :alt="voice.name" class="size-14 shrink-0 rounded-lg object-cover object-top">
      <h3 class="text-highlighted mr-auto font-bold">
        {{ voice.name }}
      </h3>
      <span v-if="take && kept" class="text-success flex" role="img" aria-label="Recorded"><UIcon name="i-lucide-circle-check" class="size-6" /></span>
    </header>
    <VoxscopeCalloutMove v-if="move" ref="figure" :move="move" :label="`${voice.name}: ${sound.title}`" />

    <div v-if="active" class="flex min-h-32 flex-col items-center justify-center gap-3" aria-live="assertive">
      <p v-if="phase === 'asking'" class="text-muted">
        Waiting for the microphone…
      </p>
      <p v-else-if="phase === 'count'" class="font-display text-highlighted text-7xl font-bold tabular-nums" data-testid="callout-count">
        {{ beat || 'Go' }}
      </p>
      <template v-else>
        <p class="font-display text-5xl font-bold tabular-nums" :class="ending ? 'text-error' : 'text-highlighted'" data-testid="callout-clock" :data-ending="ending">
          {{ left.toFixed(1) }}
        </p>
        <div class="bg-accented h-4 w-full overflow-hidden rounded-full">
          <div class="h-full rounded-full" :class="ending ? 'bg-error' : 'bg-success'" :style="{ width: `${elapsed / length * 100}%` }" />
        </div>
      </template>
      <UButton v-if="phase !== 'recording'" label="Cancel" color="neutral" variant="ghost" size="sm" @click="cancel" />
    </div>
    <template v-else>
      <StudioSound v-if="src" :key="src" :src="src" :label="`${voice.name}: ${sound.title}`" :autoplay="fresh" @play="(at) => figure?.play(cue + at)" @pause="(ended) => ended ? figure?.finish() : figure?.stop()" />
      <p v-else class="text-muted flex min-h-32 items-center justify-center text-sm">
        Nothing recorded yet
      </p>
      <p v-if="problem" class="text-error text-sm" role="alert">
        {{ problem }}
        <UButton v-if="!kept && !saving" label="Save it again" size="xs" color="error" variant="soft" @click="save" />
      </p>
      <div class="flex flex-wrap items-center gap-2">
        <UButton :label="src ? 'Record again' : 'Record'" icon="i-lucide-mic" size="lg" color="error" :disabled="busy || saving" @click="start" />
        <UButton v-if="take?.before" :label="undone ? 'Redo' : 'Undo'" :icon="undone ? 'i-lucide-redo-2' : 'i-lucide-undo-2'" color="neutral" variant="outline" :disabled="busy || saving || !kept" @click="undo" />
        <span v-if="saving" class="text-muted text-sm">Saving…</span>
        <UButton v-if="src" :to="src" external :download="`${voice.id}-${sound.id}.wav`" icon="i-lucide-download" :aria-label="`Download ${voice.name}: ${sound.title}`" title="Download" color="neutral" variant="ghost" class="ml-auto" />
      </div>
    </template>
  </section>
</template>
