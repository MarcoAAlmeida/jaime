<script setup lang="ts">
import type WaveSurfer from 'wavesurfer.js'
import type AudioMotionAnalyzer from 'audiomotion-analyzer'

// The separated parts of one song, playing in sync: each can be switched
// off or heard alone while the song goes on. Used in research notes as
//
//   ::stem-player
//   ---
//   title: ...
//   parts:
//     - { name: Vocals, file: vocals.mp3 }
//   ---
//   Comments, in markdown.
//   ::
//
// The parts are decoded to buffers and started on one clock, because
// separate <audio> elements drift apart. wavesurfer.js only draws.

const props = defineProps<{
  title: string
  credit?: string
  /** Where to hear the original. */
  link?: string
  linkLabel?: string
  /** `on: false` starts a part switched off. */
  parts: { name: string, file: string, on?: boolean }[]
}>()

// Waveforms follow the theme; the spectrum panel is always dark.
const COLORS = [
  { css: '--brand-text', dark: '#ff8a8a' },
  { css: '--accent-text', dark: '#feb168' },
  { css: '--mint-text', dark: '#4ed8af' },
  { css: '--denim-text', dark: '#9cc3d9' },
]
const color = (i: number) => COLORS[i % COLORS.length]!

const root = ref<HTMLElement>()
const waveEls = ref<HTMLElement[]>([])
const spectrumEl = ref<HTMLElement>()

const ready = ref(false)
const error = ref(false)
const playing = ref(false)
const time = ref(0)
const duration = ref(0)
const on = ref(props.parts.map(part => part.on !== false))
const solo = computed(() => on.value.filter(Boolean).length === 1 ? on.value.indexOf(true) : -1)

let buffers: AudioBuffer[] = []
let waves: WaveSurfer[] = []
let spectrum: AudioMotionAnalyzer | undefined
let ctx: AudioContext | undefined
let gains: GainNode[] = []
let sources: AudioBufferSourceNode[] = []
let startedAt = 0
let frame = 0
let gone = false

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

async function load() {
  error.value = false
  try {
    const [{ default: WaveSurfer }, ...files] = await Promise.all([
      import('wavesurfer.js'),
      ...props.parts.map(async ({ file }) => {
        const response = await fetch(file)
        if (!response.ok) throw new Error(`${file}: ${response.status}`)
        return response.arrayBuffer()
      }),
    ])
    // Decoding needs no permission to play, unlike a real AudioContext.
    const decoder = new OfflineAudioContext(1, 1, 44100)
    const decoded = await Promise.all(files.map(f => decoder.decodeAudioData(f)))
    if (gone) return
    buffers = decoded
    duration.value = Math.min(...buffers.map(b => b.duration))
    // One scale for all, so a quiet part looks quiet.
    const peaks = buffers.map(b => outline(b))
    const loudest = Math.max(...peaks.flat())
    waves = buffers.map((_, i) => {
      const wave = WaveSurfer.create({
        container: waveEls.value[i]!,
        peaks: [peaks[i]!.map(p => p / loudest)],
        duration: duration.value,
        height: 52,
        barWidth: 2,
        barGap: 1,
        barRadius: 2,
        cursorWidth: 2,
        dragToSeek: true,
        ...shades(i),
      })
      wave.on('interaction', seek)
      return wave
    })
    ready.value = true
  }
  catch (e) {
    console.error('[StemPlayer]', e)
    error.value = true
  }
}

function outline(buffer: AudioBuffer, points = 900) {
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, c) => buffer.getChannelData(c))
  const size = Math.floor(buffer.length / points)
  return Array.from({ length: points }, (_, p) => {
    let top = 0
    for (const samples of channels)
      for (let i = p * size; i < (p + 1) * size; i++) top = Math.max(top, Math.abs(samples[i]!))
    return top
  })
}

function shades(i: number) {
  const style = getComputedStyle(document.documentElement)
  const full = style.getPropertyValue(color(i).css).trim()
  // Opaque: wavesurfer keeps this colour's transparency in the played half too.
  const rest = `color-mix(in srgb, ${full} 35%, ${style.getPropertyValue('--surface').trim()})`
  return { waveColor: rest, progressColor: full, cursorColor: style.getPropertyValue('--ink').trim() }
}

async function play() {
  if (!ready.value || playing.value) return
  stopOthers(pause)
  if (!ctx) {
    ctx = new AudioContext()
    const out = ctx.createGain()
    out.connect(ctx.destination)
    gains = buffers.map((_, i) => {
      const gain = ctx!.createGain()
      gain.gain.value = on.value[i] ? 1 : 0
      gain.connect(out)
      return gain
    })
    void showSpectrum(out)
  }
  await ctx.resume()
  spectrum?.start()
  start(time.value)
  playing.value = true
  tick()
}

function start(from: number) {
  for (const s of sources) s.stop()
  const at = ctx!.currentTime + 0.03
  sources = buffers.map((buffer, i) => {
    const source = ctx!.createBufferSource()
    source.buffer = buffer
    source.loop = true
    source.loopEnd = duration.value
    source.connect(gains[i]!)
    source.start(at, from)
    return source
  })
  startedAt = at - from
}

function pause() {
  cancelAnimationFrame(frame)
  for (const s of sources) s.stop()
  sources = []
  playing.value = false
  spectrum?.stop() // freezes the bars, and spares the processor
}

function tick() {
  time.value = Math.max(0, ctx!.currentTime - startedAt) % duration.value
  for (const wave of waves) wave.setTime(time.value)
  frame = requestAnimationFrame(tick)
}

function seek(to: number) {
  time.value = Math.min(Math.max(0, to), duration.value - 0.01)
  for (const wave of waves) wave.setTime(time.value)
  if (playing.value) start(time.value)
}

function toggle(i: number) {
  on.value[i] = !on.value[i]
}
function only(i: number) {
  on.value = on.value.map((_, j) => solo.value === i || j === i)
}
watch(on, (now) => {
  // A short ramp: switching at once would click.
  gains.forEach((gain, i) => gain.gain.setTargetAtTime(now[i] ? 1 : 0, ctx!.currentTime, 0.015))
  paintSpectrum()
}, { deep: true })

async function showSpectrum(out: AudioNode) {
  try {
    const { default: AudioMotion } = await import('audiomotion-analyzer')
    if (gone || !spectrumEl.value) return
    spectrum = new AudioMotion(spectrumEl.value, {
      audioCtx: ctx,
      connectSpeakers: false,
      mode: 5,
      minFreq: 30,
      maxFreq: 16000,
      minDecibels: -80,
      maxDecibels: -20,
      smoothing: 0.75,
      barSpace: 0.3,
      roundBars: true,
      overlay: true,
      showBgColor: false,
      showPeaks: true,
      showScaleX: true,
      reflexRatio: 0,
    })
    spectrum.connectInput(out)
    paintSpectrum()
  }
  catch (e) {
    console.error('[StemPlayer] spectrum', e) // the parts still play without it
  }
}

/** The colour of the part heard alone, or cream for a mix. */
function paintSpectrum() {
  if (!spectrum) return
  const shade = solo.value >= 0 ? color(solo.value).dark : '#fff4c5'
  spectrum.registerGradient('stems', { bgColor: '#16110f', colorStops: [shade, shade] })
  spectrum.gradient = 'stems'
}

const mode = useColorMode()
watch(() => mode.value, () => nextTick(() => waves.forEach((wave, i) => wave.setOptions(shades(i)))))

let seen: IntersectionObserver | undefined
onMounted(() => {
  seen = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return
    seen?.disconnect()
    void load()
  }, { rootMargin: '300px' })
  seen.observe(root.value!)
})
onBeforeUnmount(() => {
  gone = true
  seen?.disconnect()
  pause()
  spectrum?.destroy()
  waves.forEach(wave => wave.destroy())
  void ctx?.close()
})
</script>

<script lang="ts">
// Only one player sounds at a time.
let current: (() => void) | undefined
function stopOthers(mine: () => void) {
  if (current && current !== mine) current()
  current = mine
}
</script>

<template>
  <section ref="root" class="sticker bg-elevated not-prose my-8 overflow-hidden rounded-2xl" data-testid="stem-player">
    <header class="flex items-center gap-4 p-4 sm:p-5">
      <UButton
        :icon="playing ? 'i-lucide-pause' : 'i-lucide-play'"
        :aria-label="playing ? 'Pause' : 'Play'"
        size="xl"
        class="size-13 shrink-0 justify-center rounded-full"
        :loading="!ready && !error"
        :disabled="!ready"
        data-testid="stem-play"
        @click="playing ? pause() : play()"
      />
      <div class="min-w-0 flex-1">
        <p class="font-display text-highlighted text-xl font-bold">
          {{ title }}
        </p>
        <p class="text-muted text-sm">
          {{ credit }}
          <a v-if="link" :href="link" target="_blank" rel="noopener" class="text-(--brand-text) hover:underline">{{ linkLabel ?? 'Original' }}</a>
        </p>
      </div>
      <span class="text-muted shrink-0 font-mono text-sm tabular-nums">{{ clock(time) }} / {{ clock(duration) }}</span>
    </header>

    <UAlert v-if="error" class="mx-4 mb-4 w-auto" color="error" variant="subtle" title="The sounds could not be loaded." :actions="[{ label: 'Try again', onClick: () => { load() } }]" />

    <ul class="border-default border-t">
      <li
        v-for="(part, i) in parts"
        :key="part.name"
        class="border-default grid grid-cols-[1fr_auto] items-center gap-x-4 border-b px-4 py-2 sm:grid-cols-[14rem_1fr] sm:px-5"
        data-testid="stem-part"
      >
        <span class="col-span-2 flex items-center gap-2 sm:col-span-1" :style="{ color: `var(${color(i).css})` }">
          <button
            type="button"
            role="switch"
            :aria-checked="on[i]"
            :aria-label="part.name"
            class="flex min-h-9 min-w-0 flex-1 cursor-pointer items-center gap-2 text-left font-bold"
            :class="!on[i] && 'opacity-50'"
            @click="toggle(i)"
          >
            <UIcon :name="on[i] ? 'i-lucide-volume-2' : 'i-lucide-volume-x'" class="size-5 shrink-0" />
            <span class="truncate">{{ part.name }}</span>
          </button>
          <UButton
            label="Solo"
            size="xs"
            color="neutral"
            :variant="solo === i ? 'solid' : 'outline'"
            :aria-pressed="solo === i"
            :aria-label="`Only ${part.name}`"
            @click="only(i)"
          />
        </span>
        <div
          ref="waveEls"
          aria-hidden="true"
          class="col-span-2 h-13 cursor-pointer transition-opacity sm:col-span-1 sm:col-start-2"
          :class="!on[i] && 'opacity-25'"
        />
      </li>
    </ul>
    <input
      type="range"
      class="sr-only"
      min="0"
      :max="duration"
      step="1"
      :value="time"
      aria-label="Position in the song"
      @input="seek(Number(($event.target as HTMLInputElement).value))"
    >

    <div class="relative bg-[#16110f]">
      <div ref="spectrumEl" class="h-40" aria-hidden="true" data-testid="stem-spectrum" />
      <p v-if="!playing && !time" class="absolute inset-0 grid place-items-center text-sm text-[#c2b3a3]">
        Press play to see the frequencies you are hearing
      </p>
    </div>

    <div v-if="$slots.default" class="border-default border-t p-4 sm:p-5 [&_p]:my-2 [&_ul]:my-2" data-testid="stem-comments">
      <slot />
    </div>
  </section>
</template>
