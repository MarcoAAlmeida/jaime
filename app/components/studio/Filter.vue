<script setup lang="ts">
import type { StudioFeedback, StudioState } from '~/utils/studioFilter'

// The review states as tabs, and whether there is feedback as a switch of
// its own. Each number counts what a click would show.
const props = defineProps<{ label: string, count: (state: StudioState, feedback: StudioFeedback) => number, small?: boolean }>()
const state = defineModel<StudioState>('state', { required: true })
const feedback = defineModel<StudioFeedback>('feedback', { default: 'any' })

const STATES = [
  { value: 'all', label: 'All', color: 'neutral' },
  { value: 'waiting', label: 'To mark', color: 'warning' },
  { value: 'accept', label: 'Accepted', color: 'success' },
  { value: 'reject', label: 'Rejected', color: 'error' },
] as const
const items = computed(() => STATES.map(({ value, label, color }) => {
  const n = props.count(value, feedback.value)
  return { value, label, badge: { label: String(n), color: n ? color : 'neutral' as const, variant: 'subtle' as const } }
}))
const color = computed(() => STATES.find(s => s.value === state.value)!.color)
const FEEDBACK = [
  { value: 'with', label: 'With feedback', icon: 'i-lucide-message-square-text' },
  { value: 'without', label: 'No feedback', icon: 'i-lucide-message-square-off' },
] as const
</script>

<template>
  <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
    <UTabs
      :model-value="state"
      :items="items"
      :content="false"
      :color="color"
      variant="link"
      :size="small ? 'xs' : 'sm'"
      :aria-label="label"
      class="max-w-full overflow-x-auto pb-px"
      @update:model-value="(v: string | number) => { state = v as StudioState }"
    />
    <div v-if="!small" role="group" aria-label="Feedback" class="flex gap-1">
      <UButton
        v-for="f in FEEDBACK"
        :key="f.value"
        :label="`${f.label} ${count(state, f.value)}`"
        :icon="f.icon"
        size="xs"
        color="neutral"
        :variant="feedback === f.value ? 'solid' : 'soft'"
        :aria-pressed="feedback === f.value"
        @click="() => { feedback = feedback === f.value ? 'any' : f.value }"
      />
    </div>
  </div>
</template>
