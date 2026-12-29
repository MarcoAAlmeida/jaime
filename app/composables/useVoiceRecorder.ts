// Records the voice from the microphone, for an exact time: a count of
// three, then the samples between "go" and the end, untouched (no noise or
// volume processing by the browser), as a 16-bit mono wav.

export type RecorderPhase = 'idle' | 'asking' | 'count' | 'recording'

const BEAT = 0.7
const WORKLET = `registerProcessor('take', class extends AudioWorkletProcessor {
  process([input]) {
    if (input[0]) this.port.postMessage({ at: currentFrame, samples: input[0].slice() })
    return true
  }
})`

export function toWav(samples: Float32Array, rate: number): Blob {
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2))
  const text = (at: number, s: string) => { for (let i = 0; i < s.length; i++) view.setUint8(at + i, s.charCodeAt(i)) }
  text(0, 'RIFF'); view.setUint32(4, 36 + samples.length * 2, true); text(8, 'WAVEfmt ')
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true)
  view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true)
  text(36, 'data'); view.setUint32(40, samples.length * 2, true)
  samples.forEach((x, i) => view.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, x)) * 32767), true))
  return new Blob([view], { type: 'audio/wav' })
}

export function useVoiceRecorder() {
  const phase = ref<RecorderPhase>('idle')
  /** 1, 2, 3 while counting. */
  const beat = ref(0)
  /** Seconds since "go". */
  const elapsed = ref(0)
  let cancel: (() => void) | undefined

  /** Resolves with the take, or null if it was cancelled. Throws if there is no microphone. */
  async function record(seconds: number, count: boolean): Promise<Blob | null> {
    if (phase.value !== 'idle') return null
    phase.value = 'asking'
    let stream: MediaStream | undefined
    let ctx: AudioContext | undefined
    let frame = 0
    let cancelled = false
    try {
      // Created in the click, or phones keep it silent.
      ctx = new AudioContext()
      stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
      await ctx.resume()
      const url = URL.createObjectURL(new Blob([WORKLET], { type: 'text/javascript' }))
      await ctx.audioWorklet.addModule(url).finally(() => URL.revokeObjectURL(url))
      const audio = ctx
      const node = new AudioWorkletNode(audio, 'take', { numberOfOutputs: 1, channelCount: 1, channelCountMode: 'explicit' })
      audio.createMediaStreamSource(stream).connect(node)
      node.connect(audio.destination) // it outputs silence; without this some browsers don't run it

      const rate = audio.sampleRate
      const wait = count ? BEAT * 3 : 0.15
      const begin = audio.currentTime + 0.1
      const go = begin + wait
      if (count) for (let i = 0; i < 3; i++) tick(audio, begin + i * BEAT)

      const first = Math.round(go * rate)
      const take = new Float32Array(Math.round(seconds * rate))
      const done = new Promise<boolean>((resolve) => {
        cancel = () => { cancelled = true; resolve(false) }
        // A call or a pulled-out headset ends the microphone.
        stream!.getTracks().forEach((t) => { t.onended = () => cancel?.() })
        node.port.onmessage = ({ data }: MessageEvent<{ at: number, samples: Float32Array }>) => {
          const from = data.at - first
          for (let i = Math.max(0, -from); i < data.samples.length && from + i < take.length; i++) take[from + i] = data.samples[i]!
          if (from + data.samples.length >= take.length) resolve(true)
        }
      })
      const show = () => {
        const now = audio.currentTime
        if (now < go) {
          phase.value = 'count'
          beat.value = count ? Math.min(3, Math.max(1, Math.floor((now - begin) / BEAT) + 1)) : 0
        }
        else {
          phase.value = 'recording'
          elapsed.value = Math.min(seconds, now - go)
        }
        frame = requestAnimationFrame(show)
      }
      show()
      return await done && !cancelled ? toWav(take, rate) : null
    }
    finally {
      cancelAnimationFrame(frame)
      // Off between takes: phones play quietly while the microphone is on.
      stream?.getTracks().forEach((t) => { t.onended = null; t.stop() })
      void ctx?.close()
      cancel = undefined
      phase.value = 'idle'
      beat.value = 0
      elapsed.value = 0
    }
  }
  onBeforeUnmount(() => cancel?.())
  return { phase, beat, elapsed, record, cancel: () => cancel?.() }
}

/** A soft click, over long before the microphone's part begins. */
function tick(ctx: AudioContext, at: number) {
  const tone = ctx.createOscillator()
  const gain = ctx.createGain()
  tone.frequency.value = 880
  gain.gain.setValueAtTime(0.15, at)
  gain.gain.exponentialRampToValueAtTime(0.001, at + 0.06)
  tone.connect(gain).connect(ctx.destination)
  tone.start(at)
  tone.stop(at + 0.07)
}
