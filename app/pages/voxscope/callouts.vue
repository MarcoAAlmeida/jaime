<script setup lang="ts">
import type { Callouts, CalloutTake } from '#shared/callouts'
import { EXTRA_SECONDS } from '#shared/callouts'

// Not listed for everybody: somebody signed in without access gets told so.
definePageMeta({ layout: 'landing', middleware: 'auth' })
useSeoMeta({ title: 'Callouts — Voxscope', robots: 'noindex' })

const { user } = useAuth()
const { data, error } = await useFetch<Callouts>('/api/voxscope/callouts')
if (error.value && error.value.statusCode !== 404) throw createError({ statusCode: error.value.statusCode ?? 500, fatal: true })

const takes = ref<Record<string, CalloutTake>>({ ...data.value?.takes })
const voiceOf = (id: string) => data.value!.voices.find(v => v.id === id)!
const progress = computed(() => (data.value?.voices ?? []).map((voice) => {
  const sounds = data.value!.sounds.filter(s => s.slots.includes(voice.id))
  return { voice, all: sounds.length, done: sounds.filter(s => takes.value[`${s.id}/${voice.id}`]).length }
}).filter(p => p.all))

const only = ref('')
const sounds = computed(() => (data.value?.sounds ?? []).filter(s => !only.value || s.slots.includes(only.value)))
const slotsOf = (slots: string[]) => slots.filter(v => !only.value || v === only.value)

// One microphone: while a slot records, the others wait.
const busy = ref(false)
const count = ref(true)
onMounted(() => { count.value = localStorage.getItem('callouts-count') !== 'off' })
watch(count, on => localStorage.setItem('callouts-count', on ? 'on' : 'off'))
</script>

<template>
  <UContainer class="py-6">
    <h1 class="font-display text-highlighted text-3xl font-bold">
      Callouts
    </h1>
    <UAlert v-if="!data" class="mt-4" color="neutral" variant="subtle" title="This page is by invitation" :description="`You're signed in as ${user?.email}. Ask Marco to let this account in.`" data-testid="callouts-closed" />
    <p v-else-if="!data.sounds.length" class="text-muted mt-4">
      Nothing to record right now.
    </p>
    <template v-else>
      <p class="text-muted mt-1 max-w-2xl">
        Play the original, then record your own. Say anything you like, as long as it fits: the clock turns red when the original would be over, and you get {{ EXTRA_SECONDS }} s more. Recording again replaces the last take.
      </p>

      <div class="bg-default/90 sticky top-16 z-10 -mx-2 mt-4 flex flex-wrap items-center gap-2 px-2 py-3 backdrop-blur">
        <UButton label="Everyone" color="neutral" :variant="only ? 'outline' : 'solid'" :aria-pressed="!only" :disabled="busy" @click="() => { only = '' }" />
        <UButton v-for="p in progress" :key="p.voice.id" color="neutral" :variant="only === p.voice.id ? 'solid' : 'outline'" :aria-pressed="only === p.voice.id" :disabled="busy" data-testid="callouts-voice" @click="() => { only = p.voice.id }">
          <img :src="`/api/voxscope/callouts/files/${p.voice.face}`" alt="" class="size-6 rounded object-cover object-top">
          {{ p.voice.name }} {{ p.done }}/{{ p.all }}
        </UButton>
        <USwitch v-model="count" label="Count 1, 2, 3" class="ml-auto" :disabled="busy" data-testid="callouts-count" />
      </div>

      <ol class="mt-2 grid gap-6">
        <li v-for="s in sounds" :key="s.id" class="sticker bg-elevated/50 rounded-2xl p-4" data-testid="callout">
          <div class="flex items-start gap-4">
            <img :src="`/api/voxscope/callouts/files/${voiceOf(s.from).face}`" :alt="voiceOf(s.from).name" class="size-16 shrink-0 rounded-lg object-cover object-top sm:size-24">
            <div class="min-w-0 grow">
              <h2 class="text-highlighted font-bold">
                {{ s.title }}
              </h2>
              <p class="text-muted text-sm">
                The original, {{ voiceOf(s.from).name }}: {{ s.seconds.toFixed(1) }} s
              </p>
              <StudioSound :src="`/api/voxscope/callouts/files/${s.ref}`" :label="`the original: ${s.title}`" class="mt-2 max-w-md" />
            </div>
          </div>
          <div class="mt-4 grid gap-4" :class="{ 'md:grid-cols-2 lg:grid-cols-3': !only }">
            <VoxscopeCalloutTake
              v-for="v in slotsOf(s.slots)" :key="v"
              :sound="s" :voice="voiceOf(v)" :take="takes[`${s.id}/${v}`]" :count="count" :busy="busy"
              @saved="(take) => { takes[`${s.id}/${v}`] = take }"
              @busy="(on) => { busy = on }"
            />
          </div>
        </li>
      </ol>
    </template>
  </UContainer>
</template>
