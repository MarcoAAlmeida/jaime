<script setup lang="ts">
import type { Callouts, CalloutSound, CalloutTake } from '#shared/callouts'
import { EXTRA_SECONDS } from '#shared/callouts'
import { isOperator } from '#shared/operator'

// For accounts let in, and whoever opened the link Marco shares; others get told so.
definePageMeta({ layout: 'landing' })
useSeoMeta({ title: 'Callouts — Voxscope', robots: 'noindex' })

const { user } = useAuth()
const { data, error } = await useFetch<Callouts>('/api/voxscope/callouts')
if (error.value && error.value.statusCode !== 404) throw createError({ statusCode: error.value.statusCode ?? 500, fatal: true })

const takes = ref<Record<string, CalloutTake>>({ ...data.value?.takes })
const voiceOf = (id: string) => data.value!.voices.find(v => v.id === id)!
const moveOf = (s: CalloutSound, voice: string) => data.value!.moves?.[s.acts?.[voice]?.move ?? '']
// The original's figure, by sound.
const figures: Record<string, { play: (at: number) => void, stop: () => void, finish: () => void } | null> = {}
const progress = computed(() => (data.value?.voices ?? []).map((voice) => {
  const sounds = data.value!.sounds.filter(s => s.slots.includes(voice.id))
  return { voice, all: sounds.length, done: sounds.filter(s => takes.value[`${s.id}/${voice.id}`]).length }
}).filter(p => p.all))

const only = ref('')
type Show = 'all' | 'todo' | 'done'
const show = ref<Show>('all')
// What was recorded when the filter was last tapped: a line just recorded stays
// where it is, to listen to, redo or undo.
const recorded = ref(new Set<string>())
function choose(voice: string, state: Show) {
  only.value = voice
  show.value = state
  recorded.value = new Set(Object.keys(takes.value))
}
const shown = computed(() => (data.value?.sounds ?? []).map(s => ({
  ...s,
  slots: s.slots.filter(v => (!only.value || v === only.value) && (show.value === 'all' || recorded.value.has(`${s.id}/${v}`) === (show.value === 'done'))),
})).filter(s => s.slots.length))
const states = computed(() => {
  const mine = progress.value.filter(p => !only.value || p.voice.id === only.value)
  const all = mine.reduce((n, p) => n + p.all, 0)
  const done = mine.reduce((n, p) => n + p.done, 0)
  return [{ id: 'all', label: `All ${all}` }, { id: 'todo', label: `To record ${all - done}` }, { id: 'done', label: `Recorded ${done}` }] as { id: Show, label: string }[]
})

// One microphone: while a slot records, the others wait.
const busy = ref(false)
const count = ref(true)
onMounted(() => { count.value = localStorage.getItem('callouts-count') !== 'off' })
watch(count, on => localStorage.setItem('callouts-count', on ? 'on' : 'off'))
</script>

<template>
  <UContainer class="py-6">
    <div class="flex items-center justify-between gap-4">
      <h1 class="font-display text-highlighted text-3xl font-bold">
        Callouts
      </h1>
      <VoxscopeCalloutShare v-if="isOperator(user)" />
    </div>
    <UAlert v-if="!data" class="mt-4" color="neutral" variant="subtle" title="This page is by invitation" :description="user ? `You're signed in as ${user.email}. Ask Marco for the link.` : 'The link may have been replaced. Ask Marco for the new one.'" :actions="user ? [] : [{ label: 'Sign in', to: '/signup?next=/voxscope/callouts', color: 'neutral' }]" data-testid="callouts-closed" />
    <p v-else-if="!data.sounds.length" class="text-muted mt-4">
      Nothing to record right now.
    </p>
    <template v-else>
      <p class="text-muted mt-1 max-w-2xl">
        Play the original, then record your own. Say anything you like, as long as it fits: the clock turns red when the original would be over, and you get {{ EXTRA_SECONDS }} s more. Recording again replaces the last take.
      </p>

      <div class="bg-default/90 sticky top-16 z-10 -mx-2 mt-4 flex flex-wrap items-center gap-2 px-2 py-3 backdrop-blur">
        <UButton label="Everyone" color="neutral" :variant="only ? 'outline' : 'solid'" :aria-pressed="!only" :disabled="busy" @click="choose('', show)" />
        <UButton v-for="p in progress" :key="p.voice.id" color="neutral" :variant="only === p.voice.id ? 'solid' : 'outline'" :aria-pressed="only === p.voice.id" :disabled="busy" data-testid="callouts-voice" @click="choose(p.voice.id, show)">
          <img :src="`/api/voxscope/callouts/files/${p.voice.face}`" alt="" class="size-6 rounded object-cover object-top">
          {{ p.voice.name }} {{ p.done }}/{{ p.all }}
        </UButton>
        <div class="flex w-full flex-wrap items-center gap-2">
          <UButton v-for="s in states" :key="s.id" :label="s.label" size="sm" color="neutral" :variant="show === s.id ? 'soft' : 'ghost'" :aria-pressed="show === s.id" :disabled="busy" :data-testid="`callouts-${s.id}`" @click="choose(only, s.id)" />
          <USwitch v-model="count" label="Count 1, 2, 3" class="ml-auto" :disabled="busy" data-testid="callouts-count" />
        </div>
      </div>

      <p v-if="!shown.length" class="text-muted mt-4" data-testid="callouts-none">
        {{ show === 'todo' ? 'Everything here is recorded.' : 'Nothing recorded here yet.' }}
      </p>
      <ol class="mt-2 grid gap-6">
        <li v-for="s in shown" :key="s.id" class="sticker bg-elevated/50 rounded-2xl p-4" data-testid="callout">
          <div class="flex flex-wrap items-start gap-4 sm:flex-nowrap">
            <img :src="`/api/voxscope/callouts/files/${voiceOf(s.from).face}`" :alt="voiceOf(s.from).name" class="size-16 shrink-0 rounded-lg object-cover object-top sm:size-24">
            <div class="min-w-0 flex-1">
              <h2 class="text-highlighted font-bold">
                {{ s.title }}
              </h2>
              <p class="text-muted text-sm">
                The original, {{ voiceOf(s.from).name }}: {{ s.seconds.toFixed(1) }} s
              </p>
              <StudioSound :src="`/api/voxscope/callouts/files/${s.ref}`" :label="`the original: ${s.title}`" class="mt-2 max-w-md" @play="(at) => figures[s.id]?.play((s.acts?.[s.from]?.cue ?? 0) + at)" @pause="(ended) => ended ? figures[s.id]?.finish() : figures[s.id]?.stop()" />
            </div>
            <VoxscopeCalloutMove v-if="moveOf(s, s.from)" :ref="(el) => { figures[s.id] = el as never }" :move="moveOf(s, s.from)!" :label="`${voiceOf(s.from).name}: ${s.title}`" class="w-full sm:w-64" />
          </div>
          <div class="mt-4 grid gap-4" :class="{ 'md:grid-cols-2 lg:grid-cols-3': !only }">
            <VoxscopeCalloutTake
              v-for="v in s.slots" :key="v"
              :sound="s" :voice="voiceOf(v)" :take="takes[`${s.id}/${v}`]" :move="moveOf(s, v)" :count="count" :busy="busy"
              @saved="(take) => { takes[`${s.id}/${v}`] = take }"
              @busy="(on) => { busy = on }"
            />
          </div>
        </li>
      </ol>
    </template>
  </UContainer>
</template>
