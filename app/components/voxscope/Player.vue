<script setup lang="ts">
import type WaveSurfer from 'wavesurfer.js'
import type RegionsPlugin from 'wavesurfer.js/plugins/regions'
import type { Region } from 'wavesurfer.js/plugins/regions'

// A song with its voice and its music apart, one waveform each. `src` plus
// .webm is one file of two channels per part (music in 1-2, voice in 3-4,
// and so on): one media element plays them all, so they can't drift apart,
// and a slower speed keeps the pitch. `src` plus .json names the parts, and
// has the sung passages and the pitch of the voice (the second part),
// measured beforehand, and can name the passages ("labels").
// `alone`: one part heard at a time (two takes of the same thing, not layers of one song).
// `radio`: a switch to hear it over a field radio, a narrow band with a little grit.
const props = defineProps<{ src: string, credit: string, licence?: { label: string, to: string }, full?: boolean, alone?: boolean, radio?: boolean }>()

interface Measured { parts?: string[], passages: [number, number][], labels?: string[], step: number, midi: (number | null)[] }
interface Passage { id: string, label: string, start: number, end: number }
type Look = 'bars' | 'line' | 'gradient'

const CSS = ['--brand-text', '--accent-text', '--mint-text'] as const
const NOTES = 'C C# D Eb E F F# G Ab A Bb B'.split(' ')
const capital = (word: string) => word[0]!.toUpperCase() + word.slice(1)

const root = ref<HTMLElement>()
// Most songs have two parts; the names come with the song.
const parts = ref(['music', 'voice'])
const partEls: HTMLElement[] = []
const mixes = computed(() => [
  ...parts.value.map((name, i) => ({ label: `${capital(name)} only`, to: parts.value.map((_, j) => Number(i === j)) })),
  ...(props.alone ? [] : [{ label: parts.value.length > 2 ? 'All' : 'Both', to: parts.value.map(() => 1) }]),
])
const ready = ref(false)
const error = ref(false)
const playing = ref(false)
const time = ref(0)
const duration = ref(0)
const note = ref('')
const volumes = ref([1, 1])
const speed = ref(1)
const zoom = ref(0)
const look = ref<Look>('bars')
const pitchOn = ref(false)
const spectrogramOn = ref(false)
const drawOn = ref(false)
const passages = ref<Passage[]>([])
const active = ref<string>()
const repeat = ref(false)
const radioOn = ref(false)

let measured: Measured
let media: HTMLAudioElement | undefined
let address = ''
let ctx: AudioContext | undefined
let gains: GainNode[] = []
let out: GainNode | undefined // every part goes through here, then straight out or over the radio
let radioIn: AudioNode | undefined
let drawn = 1 // the volume from the line drawn over the voice
let waves: WaveSurfer[] = []
let regions: InstanceType<typeof RegionsPlugin> | undefined
let line: { destroy: () => void } | undefined
let spectrogram: { destroy: () => void } | undefined
let pitchLine: SVGSVGElement | undefined
let frame = 0
let mine = 0
let gone = false

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
// Phones held sideways have little height.
const SMALL = window.matchMedia('(max-height: 500px)').matches
const usual = SMALL ? 64 : 110
// A thin strip that still shows where the song is; phones start with it.
const THIN = 24
const waveformsOn = ref(!SMALL)
const height = ref(waveformsOn.value ? usual : THIN)

async function load() {
  error.value = false
  try {
    const get = async (file: string) => {
      const response = await fetch(file)
      if (!response.ok) throw new Error(`${file}: ${response.status}`)
      return response
    }
    const [{ default: WaveSurfer }, { default: Regions }, { default: Timeline }, { default: Minimap }, { default: Hover }, { default: Zoom }, json, blob] = await Promise.all([
      import('wavesurfer.js'),
      import('wavesurfer.js/plugins/regions'),
      import('wavesurfer.js/plugins/timeline'),
      import('wavesurfer.js/plugins/minimap'),
      import('wavesurfer.js/plugins/hover'),
      import('wavesurfer.js/plugins/zoom'),
      get(`${props.src}.json`).then(r => r.json() as Promise<Measured>),
      get(`${props.src}.webm`).then(r => r.blob()),
    ])
    // 16 kHz is enough to draw the waveforms and the spectrogram.
    const raw = await new OfflineAudioContext(2, 1, 16000).decodeAudioData(await blob.arrayBuffer())
    if (gone) return
    const names = json.parts ?? ['music', 'voice']
    if (raw.numberOfChannels !== names.length * 2) throw new Error(`expected ${names.length * 2} channels, got ${raw.numberOfChannels}`)
    parts.value = names
    volumes.value = names.map((_, i) => props.alone ? Number(i === 0) : 1)
    await nextTick() // one waveform container per part
    if (gone) return
    measured = json
    duration.value = raw.duration

    address = URL.createObjectURL(blob)
    media = new Audio(address)
    media.onplay = media.onpause = () => { playing.value = !media!.paused }

    waves = partEls.slice(0, names.length).map((container, part) => WaveSurfer.create({
      container,
      media,
      peaks: [mono(raw, part * 2)],
      duration: raw.duration,
      height: height.value,
      normalize: true,
      cursorWidth: 2,
      ...style(part),
    }))
    // Before this, a waveform has no length, and passages would come out empty.
    await Promise.all(waves.map(wave => new Promise<void>(resolve => wave.once('ready', () => resolve()))))
    if (gone) return
    const music = waves[0]!
    waves.forEach((wave, i) => {
      const others = waves.filter((_, j) => j !== i)
      wave.registerPlugin(Hover.create({ formatTimeCallback: clock }))
      wave.registerPlugin(Zoom.create({ maxZoom: 300 }))
      wave.on('zoom', (value) => {
        others.forEach((other) => { if (Math.abs(value - (other.options.minPxPerSec || 0)) > 0.5) other.zoom(value) })
        zoom.value = value
      })
      wave.on('scroll', (_start, _end, left) => {
        others.forEach((other) => { if (Math.abs(other.getScroll() - left) > 1) other.setScroll(left) })
      })
      wave.on('interaction', () => { active.value = undefined })
    })
    music.registerPlugin(Timeline.create({ formatTimeCallback: clock, secondaryLabelOpacity: 0.7, style: { fontSize: '11px' } }))
    if (!SMALL) music.registerPlugin(Minimap.create({ height: 20, waveColor: '#8c7a6c', progressColor: '#c2b3a3' }))

    regions = music.registerPlugin(Regions.create())
    regions.on('region-created', (region) => {
      if (region.end - region.start < 0.3) return region.remove()
      listPassages()
    })
    regions.on('region-updated', listPassages)
    regions.on('region-removed', listPassages)
    json.passages.forEach(([start, end], i) => {
      const region = regions!.addRegion({ id: `sung-${i + 1}`, start, end, color: '#feb16826', drag: false, resize: false })
      // So that a new passage can be marked inside it.
      if (region.element) region.element.style.pointerEvents = 'none'
    })
    regions.enableDragSelection({ color: '#4ed8af33' })

    ready.value = true
    refit()
    tick()
  }
  catch (e) {
    console.error('[Voxscope]', e)
    if (!gone) error.value = true
  }
}

function mono(buffer: AudioBuffer, from: number) {
  const left = buffer.getChannelData(from)
  const right = buffer.getChannelData(from + 1)
  return left.map((x, i) => (x + right[i]!) / 2)
}

// Looks, following the theme
function style(part: number) {
  const css = getComputedStyle(document.documentElement)
  const value = (name: string) => css.getPropertyValue(name).trim()
  const full = value(CSS[part % CSS.length]!)
  const rest = `color-mix(in srgb, ${full} 40%, ${value('--surface')})`
  const cursorColor = value('--ink')
  if (look.value === 'line') return { barWidth: 0, barGap: 0, barRadius: 0, waveColor: rest, progressColor: full, cursorColor }
  if (look.value === 'bars') return { barWidth: 2, barGap: 1, barRadius: 2, waveColor: rest, progressColor: full, cursorColor }
  const gradient = (edge: string, middle: string) => {
    const shade = document.createElement('canvas').getContext('2d')!.createLinearGradient(0, 0, 0, height.value * devicePixelRatio)
    shade.addColorStop(0, edge)
    shade.addColorStop(0.5, middle)
    shade.addColorStop(1, edge)
    return shade
  }
  return { barWidth: 3, barGap: 2, barRadius: 3, waveColor: gradient(full, '#8c7a6c'), progressColor: gradient(value('--mint-text'), full), cursorColor }
}
const mode = useColorMode()
const restyle = () => nextTick(() => waves.forEach((wave, i) => wave.setOptions(style(i))))
watch([look, () => mode.value], restyle)

// On the full screen, the waveforms share the height left over.
async function fit() {
  await nextTick()
  const stage = root.value?.parentElement
  if (!stage) return
  if (!waveformsOn.value) height.value = THIN
  else if (!props.full) height.value = usual
  else {
    const count = parts.value.length
    const others = [...stage.children].reduce((sum, el) => sum + (el as HTMLElement).offsetHeight, 0) - count * height.value
    height.value = Math.max(64, Math.min(400, Math.floor((window.innerHeight - others - 48) / count)))
  }
}
watch(height, (value) => {
  waves.forEach((wave, i) => wave.setOptions({ height: value, ...style(i) }))
  if (pitchLine) pitchLine.style.height = `${value}px`
})
// After the browser has changed size, and with the spectrogram in place.
const refit = () => setTimeout(fit, 100)

// Sound
function wire() {
  if (ctx || !media) return
  ctx = new AudioContext()
  const source = ctx.createMediaElementSource(media)
  const channels = parts.value.length * 2
  source.channelCount = channels
  source.channelCountMode = 'explicit'
  source.channelInterpretation = 'discrete'
  const split = ctx.createChannelSplitter(channels)
  source.connect(split)
  out = ctx.createGain()
  gains = parts.value.map((_, part) => {
    const stereo = ctx!.createChannelMerger(2)
    split.connect(stereo, part * 2, 0)
    split.connect(stereo, part * 2 + 1, 1)
    const gain = ctx!.createGain()
    stereo.connect(gain).connect(out!)
    return gain
  })
  // the radio: cut the lows and highs, then clip a little
  const low = ctx.createBiquadFilter()
  low.type = 'highpass'
  low.frequency.value = 450
  const high = ctx.createBiquadFilter()
  high.type = 'lowpass'
  high.frequency.value = 2800
  const grit = ctx.createWaveShaper()
  grit.curve = Float32Array.from({ length: 256 }, (_, i) => Math.tanh(2.2 * (i / 128 - 1)))
  low.connect(high).connect(grit).connect(ctx.destination)
  radioIn = low
  route()
  mix()
}
function mix() {
  // A short ramp: switching at once would click.
  gains.forEach((gain, part) => gain.gain.setTargetAtTime(volumes.value[part]! * (part === 1 ? drawn : 1), ctx!.currentTime, 0.02))
}
watch(volumes, mix, { deep: true })
function route() {
  if (!out || !ctx) return
  out.disconnect()
  out.connect(radioOn.value ? radioIn! : ctx.destination)
}
watch(radioOn, route)
watch(speed, (value) => { if (media) media.playbackRate = value })

async function play() {
  if (!ready.value) return
  wire()
  await ctx!.resume()
  await media!.play()
}
const toggle = () => playing.value ? media!.pause() : play()

// Passages
function listPassages() {
  passages.value = regions!.getRegions().map((region: Region) => {
    const sung = region.id.startsWith('sung-')
    const given = sung ? measured.labels?.[Number(region.id.slice(5)) - 1] : undefined
    names[region.id] ??= given ?? (sung ? `Sung ${region.id.slice(5)}` : `Mine ${++mine}`)
    return { id: region.id, label: given ?? `${names[region.id]} ${clock(region.start)}–${clock(region.end)}`, start: region.start, end: region.end }
  })
}
const names: Record<string, string> = {}
async function go(passage: Passage) {
  active.value = passage.id
  media!.currentTime = passage.start
  await play()
}
const remove = (id: string) => regions!.getRegions().find(r => r.id === id)?.remove()
watch(repeat, (on) => {
  if (on) active.value ??= passages.value.find(p => time.value >= p.start && time.value < p.end)?.id
})

// Tools
function setZoom(value: number) {
  waves[0]?.zoom(value)
}
/** Pitch and spectrogram need some room to be read. */
const closer = () => { if (zoom.value < 60) setZoom(60) }

watch(pitchOn, (on) => {
  pitchLine?.remove()
  if (!on) return
  const known = measured.midi.filter(m => m !== null).sort((a, b) => a - b)
  const low = known[Math.floor(known.length * 0.005)]! - 2
  const high = known[Math.floor(known.length * 0.995)]! + 2
  let path = ''
  let pen = false
  measured.midi.forEach((m, i) => {
    const inside = m !== null && m >= low && m <= high
    if (inside) path += `${pen ? 'L' : 'M'}${i} ${((high - m) / (high - low) * 100).toFixed(1)}`
    pen = inside
  })
  const name = 'http://www.w3.org/2000/svg'
  pitchLine = document.createElementNS(name, 'svg')
  pitchLine.setAttribute('viewBox', `0 0 ${duration.value / measured.step} 100`)
  pitchLine.setAttribute('preserveAspectRatio', 'none')
  pitchLine.style.cssText = `position:absolute;left:0;top:0;width:100%;height:${height.value}px;z-index:5;pointer-events:none`
  const stroke = document.createElementNS(name, 'path')
  stroke.setAttribute('d', path)
  stroke.setAttribute('vector-effect', 'non-scaling-stroke')
  stroke.style.cssText = 'fill:none;stroke:var(--mint-text);stroke-width:2.5'
  pitchLine.appendChild(stroke)
  waves[1]!.getWrapper().appendChild(pitchLine)
  closer()
})

watch(spectrogramOn, async (on) => {
  if (!on) {
    spectrogram?.destroy()
    spectrogram = undefined
    refit()
    return
  }
  const { default: Spectrogram } = await import('wavesurfer.js/plugins/spectrogram')
  if (gone || !spectrogramOn.value || spectrogram) return
  closer()
  // The plugin draws 16 ms after the last movement. A playing song moves
  // more often than that, so it would wait forever: tell it less often.
  const voice = waves[1]!
  const listen = voice.on
  let waiting = false
  const rarely = (listener: () => void) => () => {
    if (waiting) return
    waiting = true
    setTimeout(() => {
      waiting = false
      if (spectrogram) listener()
    }, 100)
  }
  voice.on = ((event: string, listener: () => void) =>
    listen.call(voice, event as 'scroll', /^(timeupdate|scroll)$/.test(event) ? rarely(listener) : listener)) as typeof voice.on
  spectrogram = voice.registerPlugin(Spectrogram.create({
    rendering: 'windowed',
    labels: true,
    labelsBackground: '#000a',
    height: SMALL ? 130 : 220,
    frequencyMin: 0,
    frequencyMax: 6000,
    scale: 'mel',
    fftSamples: 1024,
    colorMap: 'roseus',
  }))
  voice.on = listen
  refit()
})

watch(drawOn, async (on) => {
  if (!on) {
    line?.destroy()
    line = undefined
    drawn = 1
    return mix()
  }
  const { default: Envelope } = await import('wavesurfer.js/plugins/envelope')
  if (gone || !drawOn.value || line) return
  // The line sets the volume of its waveform's sound, which here is both
  // parts; let it move only the voice.
  const voice = waves[1]!
  voice.setVolume = (value) => { drawn = value; mix() }
  voice.getVolume = () => 1
  const ink = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim()
  line = voice.registerPlugin(Envelope.create({
    lineColor: ink,
    lineWidth: '3',
    dragPointSize: 14,
    dragPointStroke: ink,
    points: [{ time: 0, volume: 0.99 }, { time: duration.value, volume: 0.99 }],
  }))
})

function tick() {
  const now = media!.currentTime
  time.value = now
  const passage = repeat.value && playing.value ? passages.value.find(p => p.id === active.value) : undefined
  if (passage && (now >= passage.end || now < passage.start - 0.5)) media!.currentTime = passage.start
  const midi = measured.midi[Math.round(now / measured.step)]
  if (midi == null) note.value = ''
  else {
    const nearest = Math.round(midi)
    const cents = Math.round((midi - nearest) * 100)
    note.value = `${NOTES[nearest % 12]}${Math.floor(nearest / 12) - 1} ${cents > 0 ? '+' : ''}${cents} cents`
  }
  frame = requestAnimationFrame(tick)
}

function onKey(event: KeyboardEvent) {
  if (event.code !== 'Space' || /^(BUTTON|SELECT|INPUT|A)$/.test((event.target as HTMLElement).tagName)) return
  event.preventDefault()
  void toggle()
}
// Held upright, the page shows only a note, with nothing to stop the sound.
const upright = window.matchMedia('(orientation: portrait) and (max-width: 1023px)')
const onTurn = () => {
  if (upright.matches) media?.pause()
  else if (!waves.length && !error.value) void load()
}

watch(() => props.full, refit)
watch(waveformsOn, fit)

onMounted(() => {
  window.addEventListener('keydown', onKey)
  window.addEventListener('resize', refit)
  upright.addEventListener('change', onTurn)
  if (!upright.matches) void load()
})
onBeforeUnmount(() => {
  gone = true
  cancelAnimationFrame(frame)
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', refit)
  upright.removeEventListener('change', onTurn)
  media?.pause()
  waves.forEach(wave => wave.destroy())
  void ctx?.close()
  if (address) URL.revokeObjectURL(address)
})
</script>

<template>
  <section ref="root" class="sticker bg-elevated overflow-hidden rounded-2xl" data-testid="voxscope-player">
    <header class="flex flex-wrap items-center gap-x-5 gap-y-2 p-3 sm:px-5">
      <UButton
        :icon="playing ? 'i-lucide-pause' : 'i-lucide-play'"
        :aria-label="playing ? 'Pause' : 'Play'"
        size="xl"
        class="size-12 shrink-0 justify-center rounded-full"
        :loading="!ready && !error"
        :disabled="!ready"
        data-testid="voxscope-play"
        @click="toggle"
      />
      <span class="text-muted font-mono text-sm tabular-nums">{{ clock(time) }} / {{ clock(duration) }}</span>
      <div class="flex gap-2">
        <UButton
          v-for="m in mixes"
          :key="m.label"
          :label="m.label"
          color="neutral"
          :variant="volumes.join() === m.to.join() ? 'solid' : 'outline'"
          :aria-pressed="volumes.join() === m.to.join()"
          @click="volumes = [...m.to]"
        />
      </div>
      <p class="text-muted min-w-40 flex-1 text-sm" data-testid="voxscope-credit">
        {{ credit }}
        <template v-if="licence">
          Licence: <ULink :to="licence.to" target="_blank" class="text-(--accent-text) underline">{{ licence.label }}</ULink>.
        </template>
      </p>
    </header>

    <UAlert v-if="error" class="mx-4 mb-4 w-auto" color="error" variant="subtle" title="The song could not be loaded." :actions="[{ label: 'Try again', onClick: () => { load() } }]" />

    <div class="border-default flex flex-wrap items-center gap-2 border-t p-3 sm:px-5">
      <span v-for="p in passages" :key="p.id" class="inline-flex" data-testid="voxscope-passage">
        <UButton :label="p.label" size="sm" color="neutral" :variant="active === p.id ? 'solid' : 'outline'" class="rounded-r-none" @click="go(p)" />
        <UButton icon="i-lucide-x" size="sm" color="neutral" variant="outline" class="rounded-l-none" :aria-label="`Remove ${p.label}`" @click="remove(p.id)" />
      </span>
      <UButton label="Repeat the passage" icon="i-lucide-repeat" size="sm" color="neutral" :variant="repeat ? 'solid' : 'ghost'" :aria-pressed="repeat" @click="repeat = !repeat" />
    </div>

    <div class="border-default border-t px-3 py-2 sm:px-5">
      <div v-for="(part, i) in parts" :key="part" class="py-1">
        <div class="mb-1 flex items-center gap-4 text-sm" :style="{ color: `var(${CSS[i % CSS.length]})` }">
          <span class="w-14 font-bold capitalize">{{ part }}</span>
          <input v-if="!alone" v-model.number="volumes[i]" type="range" min="0" max="1" step="0.01" class="w-32 accent-current" :aria-label="`Volume of the ${part}`">
          <span v-if="i === 1" class="font-mono text-(--mint-text)" data-testid="voxscope-note">{{ note }}</span>
        </div>
        <div :ref="(el) => { if (el) partEls[i] = el as HTMLElement }" :style="{ minHeight: `${height}px` }" :data-testid="`voxscope-${part.toLowerCase()}`" />
      </div>
      <p class="text-muted mt-1 text-xs">
        {{ drawOn
          ? 'Double-click on the voice to add a point, then drag it. Low means quiet. Drag a point off the waveform to remove it.'
          : `Click to jump. Drag on the ${parts[0]} to mark a passage. Scroll the mouse wheel over a waveform to zoom.` }}
      </p>
    </div>

    <div class="border-default flex flex-wrap items-center gap-x-5 gap-y-2 border-t p-3 text-sm sm:px-5">
      <div class="flex flex-wrap gap-2">
        <UButton label="Waveforms" size="sm" color="neutral" :variant="waveformsOn ? 'solid' : 'outline'" :aria-pressed="waveformsOn" data-testid="voxscope-waveforms" @click="waveformsOn = !waveformsOn" />
        <UButton label="Pitch of the voice" size="sm" color="neutral" :variant="pitchOn ? 'solid' : 'outline'" :aria-pressed="pitchOn" :disabled="!ready" @click="pitchOn = !pitchOn" />
        <UButton label="Spectrogram" size="sm" color="neutral" :variant="spectrogramOn ? 'solid' : 'outline'" :aria-pressed="spectrogramOn" :disabled="!ready" @click="spectrogramOn = !spectrogramOn" />
        <UButton v-if="radio" label="Over the radio" icon="i-lucide-radio" size="sm" color="neutral" :variant="radioOn ? 'solid' : 'outline'" :aria-pressed="radioOn" data-testid="voxscope-radio" @click="radioOn = !radioOn" />
        <UButton label="Draw the voice's volume" size="sm" color="neutral" :variant="drawOn ? 'solid' : 'outline'" :aria-pressed="drawOn" :disabled="!ready" @click="drawOn = !drawOn" />
      </div>
      <label class="flex items-center gap-2">Speed
        <select v-model.number="speed" class="bg-elevated border-accented h-8 rounded-md border px-2">
          <option :value="0.5">half</option>
          <option :value="0.75">three quarters</option>
          <option :value="1">normal</option>
          <option :value="1.25">a bit faster</option>
        </select>
      </label>
      <label class="flex items-center gap-2">Zoom
        <input type="range" min="0" max="300" :value="zoom" class="w-32 accent-(--accent-text)" @input="setZoom(Number(($event.target as HTMLInputElement).value))">
      </label>
      <label class="flex items-center gap-2">Look
        <select v-model="look" class="bg-elevated border-accented h-8 rounded-md border px-2">
          <option value="bars">bars</option>
          <option value="line">line</option>
          <option value="gradient">gradient</option>
        </select>
      </label>
    </div>
  </section>
</template>
