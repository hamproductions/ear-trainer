import type { Part, Sound } from "../drills/sound"
import type { Midi } from "../theory/pitch"
import { setSession } from "./session"

export interface Instrument {
  files: Record<Midi, string>
  level: number
  release: number
}

export type Band = Record<Part, Instrument>

export interface Playing {
  endsAt: number
  stop(): void
}

export type Output = "phone speaker" | "headphones"

const OVERTONES = { drive: 8, lean: 0.35, from: 250, mix: { "phone speaker": 0.9, headphones: 0.1 } satisfies Record<Output, number> }
const CURVE_POINTS = 2049

const overtoneCurve = Float32Array.from({ length: CURVE_POINTS }, (_, index) => {
  const input = (index / (CURVE_POINTS - 1)) * 2 - 1
  return Math.tanh(OVERTONES.drive * input + OVERTONES.lean) - Math.tanh(OVERTONES.lean)
})

const MASTER = 0.62
const SOON = 0.06
const STOP_FADE = 0.04

export class Player {
  readonly context: AudioContext
  private readonly out: DynamicsCompressorNode
  private readonly bass: GainNode
  private readonly overtones: GainNode
  private readonly loaded = new Map<string, Promise<AudioBuffer>>()
  private readonly ready = new Map<string, AudioBuffer>()

  constructor(private readonly band: Band) {
    this.context = new AudioContext({ latencyHint: "interactive" })
    this.out = new DynamicsCompressorNode(this.context, { threshold: -14, ratio: 4, attack: 0.004, release: 0.2 })
    this.out.connect(new GainNode(this.context, { gain: MASTER })).connect(this.context.destination)
    this.bass = new GainNode(this.context)
    this.overtones = new GainNode(this.context, { gain: OVERTONES.mix.headphones })
    this.bass.connect(this.out)
    this.bass
      .connect(new WaveShaperNode(this.context, { curve: overtoneCurve, oversample: "4x" }))
      .connect(new BiquadFilterNode(this.context, { type: "highpass", frequency: OVERTONES.from }))
      .connect(this.overtones)
      .connect(this.out)
  }

  playThrough(output: Output) {
    this.overtones.gain.setTargetAtTime(OVERTONES.mix[output], this.context.currentTime, 0.02)
  }

  wake() {
    setSession("playback")
    return this.context.state === "running" ? Promise.resolve() : this.context.resume()
  }

  async prepare(sounds: readonly Sound[]) {
    await Promise.all([...new Set(sounds.map(({ part, midi }) => this.nearest(part, midi).file))].map((file) => this.load(file)))
  }

  prepareAll() {
    for (const { files } of Object.values(this.band)) for (const file of Object.values(files)) this.load(file).catch(() => {})
  }

  play(sounds: readonly Sound[], tempo: number, startAt = this.context.currentTime + SOON): Playing {
    const beat = 60 / tempo
    const voices = sounds.map((sound) => this.strike(sound, startAt + sound.at * beat, sound.beats * beat))
    return {
      endsAt: startAt + Math.max(0, ...sounds.map(({ at, beats }) => (at + beats) * beat)),
      stop: () => voices.forEach((stop) => stop()),
    }
  }

  private nearest(part: Part, midi: Midi) {
    const { files } = this.band[part]
    const sampled = Object.keys(files).map(Number)
    const base = sampled.reduce((best, other) => (Math.abs(other - midi) < Math.abs(best - midi) ? other : best))
    return { base, file: files[base]! }
  }

  private load(file: string) {
    const known = this.loaded.get(file)
    if (known) return known
    const loading = fetch(file)
      .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(new Error(`${response.status} ${file}`))))
      .then((data) => this.context.decodeAudioData(data))
      .then((buffer) => {
        this.ready.set(file, buffer)
        return buffer
      })
    this.loaded.set(file, loading)
    loading.catch(() => this.loaded.delete(file))
    return loading
  }

  private strike({ part, midi, loud }: Sound, at: number, seconds: number) {
    const { base, file } = this.nearest(part, midi)
    const buffer = this.ready.get(file)
    if (!buffer) throw new Error(`not loaded: ${file}`)
    const { level, release } = this.band[part]
    const source = new AudioBufferSourceNode(this.context, { buffer, playbackRate: 2 ** ((midi - base) / 12) })
    const gain = new GainNode(this.context, { gain: level * loud })
    source.connect(gain).connect(part === "bass" ? this.bass : this.out)
    source.start(at)
    gain.gain.setTargetAtTime(0, at + seconds, release / 3)
    source.stop(at + seconds + release * 2)
    return () => {
      const now = this.context.currentTime
      gain.gain.cancelScheduledValues(now)
      gain.gain.setTargetAtTime(0, now, STOP_FADE / 3)
      source.stop(Math.max(now, at) + STOP_FADE * 2)
    }
  }
}
