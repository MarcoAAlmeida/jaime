<script setup lang="ts">
import type { CalloutMove } from '#shared/callouts'

// A fighter doing a move, with the game's drawings and timing. It stands on
// the first drawing until told to play. It goes back once both the move and its
// sound are over (`finish`), holding the last drawing if the sound is longer.
const props = defineProps<{ move: CalloutMove, label: string }>()

const HOLD = 700
const drawing = ref(0)
const rows = computed(() => Math.ceil(props.move.ends.length / props.move.columns))
const shift = computed(() => {
  const { columns } = props.move
  return `translate(${-(drawing.value % columns) / columns * 100}%, ${-Math.floor(drawing.value / columns) / rows.value * 100}%)`
})

let frame = 0
let silent = false // the sound is over
let done = true // the move is over
let back: ReturnType<typeof setTimeout> | undefined
function stop() {
  cancelAnimationFrame(frame)
  clearTimeout(back)
}
function reset() {
  stop()
  drawing.value = 0
}
/** Plays from a moment of the move, in seconds. */
function play(at: number) {
  stop()
  silent = done = false
  const began = performance.now() - at * 1000
  const step = () => {
    const now = (performance.now() - began) / 1000
    const i = props.move.ends.findIndex(end => now < end)
    drawing.value = i < 0 ? props.move.ends.length - 1 : i
    if (i >= 0) frame = requestAnimationFrame(step)
    else {
      done = true
      if (silent) back = setTimeout(reset, HOLD)
    }
  }
  step()
}
/** The sound is over: let the move end, then go back. */
function finish() {
  silent = true
  clearTimeout(back)
  if (done) back = setTimeout(reset, HOLD)
}
onBeforeUnmount(stop)
defineExpose({ play, stop, reset, finish })
</script>

<template>
  <div class="flex h-44 items-end justify-center overflow-hidden rounded-lg bg-[#2b2f3a]" data-testid="callout-move" :data-drawing="drawing">
    <div class="relative h-full max-w-full overflow-hidden" :style="{ aspectRatio: `${move.width} / ${move.height}` }">
      <img
        :src="`/api/voxscope/callouts/files/${move.file}`" :alt="label" loading="lazy" draggable="false"
        class="absolute top-0 left-0 max-w-none" :style="{ width: `${move.columns * 100}%`, height: `${rows * 100}%`, transform: shift }"
      >
    </div>
  </div>
</template>
