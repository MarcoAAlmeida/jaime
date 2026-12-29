<script setup lang="ts">
import type WaveSurfer from 'wavesurfer.js'
import type RegionsPlugin from 'wavesurfer.js/plugins/regions'

// A sound as a waveform to play and click through. `large` is the enlarged
// view: zoom, speed, a spectrogram, and a part marked by dragging that repeats.
// `autoplay` is for a take that was just recorded.
const props = defineProps<{ src: string, label: string, large?: boolean, autoplay?: boolean }>()
const emit = defineEmits<{ play: [at: number], pause: [ended: boolean] }>()

const root = ref<HTMLElement>()
const box = ref<HTMLElement>()
const state = ref<'waiting' | 'ready' | 'failed'>('waiting')
const playing = ref(false)
const time = ref(0)
const duration = ref(0)
const peak = ref('')
const loop = ref(false)
const speed = ref(1)
const zoom = ref(0)
const spectrogramOn = ref(false)
const marked = ref(false)

let wave: WaveSurfer | undefined
let regions: InstanceType<typeof RegionsPlugin> | undefined
let spectrogram: { destroy: () => void } | undefined
let near: IntersectionObserver | undefined
let gone = false

const { claim, release } = useOneSound()
const stop = () => wave?.pause()
/** Effects last a fraction of a second; songs take minutes. */
const clock = (s: number) => s < 60 ? `${s.toFixed(2)} s` : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

function look() {
  const css = getComputedStyle(document.documentElement)
  const value = (name: string) => css.getPropertyValue(name).trim()
  const full = value('--accent-text')
  return { waveColor: `color-mix(in srgb, ${full} 45%, ${value('--surface')})`, progressColor: full, cursorColor: value('--ink') }
}
const mode = useColorMode()
watch(() => mode.value, () => nextTick(() => wave?.setOptions(look())))

async function load() {
  state.value = 'waiting'
  wave?.destroy()
  try {
    const [{ default: Wave }, { default: Regions }, { default: Timeline }] = await Promise.all([
      import('wavesurfer.js'), import('wavesurfer.js/plugins/regions'), import('wavesurfer.js/plugins/timeline'),
    ])
    if (gone || !box.value) return
    const made = wave = Wave.create({
      container: box.value,
      height: props.large ? 180 : 72,
      barWidth: 2, barGap: 1, barRadius: 2,
      cursorWidth: 2,
      // Not stretched to full height: how loud sounds are beside each other matters.
      normalize: false,
      sampleRate: props.large ? 44100 : 16000,
      ...look(),
    })
    made.on('play', () => { playing.value = true; claim(stop); emit('play', made.getCurrentTime()) })
    made.on('pause', () => { playing.value = false; emit('pause', made.getCurrentTime() >= made.getDuration() - 0.02) })
    made.on('timeupdate', (t) => { time.value = t })
    made.on('finish', () => { if (loop.value) void made.play() })
    if (props.large) {
      made.registerPlugin(Timeline.create({ style: { fontSize: '11px' } }))
      regions = made.registerPlugin(Regions.create())
      regions.enableDragSelection({ color: '#4ed8af33' })
      regions.on('region-created', (region) => { // one part at a time
        regions!.getRegions().forEach((r) => { if (r !== region) r.remove() })
        marked.value = true
      })
      regions.on('region-out', (region) => { if (playing.value && regions!.getRegions().includes(region)) region.play() })
    }
    await made.load(props.src)
    if (gone || wave !== made) return
    duration.value = made.getDuration()
    const data = made.getDecodedData()
    let top = 0
    for (let c = 0; data && c < data.numberOfChannels; c++)
      for (const x of data.getChannelData(c)) top = Math.max(top, Math.abs(x))
    peak.value = top ? `peak ${(20 * Math.log10(top)).toFixed(1)} dB` : 'silent'
    state.value = 'ready'
    if (props.autoplay) made.play().catch(() => {}) // a phone may refuse; the button still works
  }
  catch (e) {
    console.error('[Studio sound]', e)
    if (!gone) state.value = 'failed'
  }
}

async function toggle() {
  if (!wave || state.value !== 'ready') return
  const part = regions?.getRegions()[0]
  if (playing.value) wave.pause()
  else if (part && (time.value < part.start || time.value >= part.end)) part.play()
  else await wave.play()
}
function unmark() {
  regions?.clearRegions()
  marked.value = false
}
watch(speed, v => wave?.setPlaybackRate(v, true))
watch(zoom, v => wave?.zoom(v))
watch(spectrogramOn, async (on) => {
  spectrogram?.destroy()
  spectrogram = undefined
  if (!on) return
  const { default: Spectrogram } = await import('wavesurfer.js/plugins/spectrogram')
  if (gone || !spectrogramOn.value || spectrogram || !wave) return
  spectrogram = wave.registerPlugin(Spectrogram.create({ labels: true, labelsBackground: '#000a', height: 160, frequencyMax: 12000, scale: 'mel', fftSamples: 1024, colorMap: 'roseus' }))
})

function onKey(event: KeyboardEvent) {
  if (event.code !== 'Space' || /^(?:BUTTON|SELECT|INPUT|TEXTAREA|A)$/.test((event.target as HTMLElement).tagName)) return
  event.preventDefault()
  void toggle()
}

onMounted(() => {
  if (props.large) {
    window.addEventListener('keydown', onKey)
    void load()
    return
  }
  // A run can have a hundred sounds: each is fetched when it comes near the screen.
  near = new IntersectionObserver((entries) => {
    if (!entries.some(e => e.isIntersecting)) return
    near?.disconnect()
    void load()
  }, { rootMargin: '300px' })
  near.observe(root.value!)
})
onBeforeUnmount(() => {
  gone = true
  near?.disconnect()
  window.removeEventListener('keydown', onKey)
  release(stop)
  wave?.destroy()
})
</script>

<template>
  <div ref="root" class="bg-elevated flex w-full min-w-0 flex-col gap-2 rounded p-2" role="group" :aria-label="label" data-testid="studio-sound" :data-state="state">
    <div ref="box" class="w-full" :style="{ minHeight: large ? '200px' : '72px' }" />
    <div class="flex flex-wrap items-center gap-2">
      <UButton
        :icon="playing ? 'i-lucide-pause' : 'i-lucide-play'"
        :aria-label="`${playing ? 'Pause' : 'Play'} ${label}`"
        :loading="state === 'waiting'"
        :disabled="state !== 'ready'"
        :size="large ? 'lg' : 'sm'"
        class="rounded-full"
        @click="toggle"
      />
      <UButton v-if="state === 'failed'" label="Couldn't load it. Try again" color="error" variant="soft" size="xs" @click="load" />
      <span v-else class="text-muted font-mono text-xs tabular-nums" data-testid="studio-sound-info">{{ clock(time) }} / {{ clock(duration) }}<template v-if="peak"> · {{ peak }}</template></span>
      <UButton icon="i-lucide-repeat" :aria-label="`Repeat ${label}`" title="Repeat" size="xs" color="neutral" :variant="loop ? 'solid' : 'ghost'" :aria-pressed="loop" class="ml-auto" @click="() => { loop = !loop }" />
    </div>
    <div v-if="large" class="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
      <label class="flex items-center gap-2">Speed
        <select v-model.number="speed" class="bg-elevated border-accented h-8 rounded-md border px-2">
          <option :value="0.25">quarter</option>
          <option :value="0.5">half</option>
          <option :value="1">normal</option>
        </select>
      </label>
      <label class="flex items-center gap-2">Zoom
        <input v-model.number="zoom" type="range" min="0" max="2000" class="w-32 accent-(--accent-text)">
      </label>
      <UButton label="Spectrogram" size="sm" color="neutral" :variant="spectrogramOn ? 'solid' : 'outline'" :aria-pressed="spectrogramOn" :disabled="state !== 'ready'" @click="() => { spectrogramOn = !spectrogramOn }" />
      <UButton v-if="marked" label="Play it all again" icon="i-lucide-x" size="sm" color="neutral" variant="outline" @click="unmark" />
      <span v-else class="text-muted text-xs">Drag over the waveform to repeat a part.</span>
    </div>
  </div>
</template>
