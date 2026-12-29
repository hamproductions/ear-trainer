import { midiFromFrequency } from "../theory/pitch"

export interface Heard {
  midi: number
  clear: number
}

const VOICE = { lowest: 65, highest: 1100 }
const PEAK_SHARE = 0.9
const QUIET = 0.004

function likeness(wave: Float32Array, lag: number) {
  let same = 0
  let energy = 0
  for (let i = 0; i + lag < wave.length; i++) {
    const a = wave[i]!
    const b = wave[i + lag]!
    same += a * b
    energy += a * a + b * b
  }
  return energy ? (2 * same) / energy : 0
}

function peaks(curve: Float32Array, from: number) {
  const found: number[] = []
  let best = -1
  let started = false
  for (let lag = 1; lag < curve.length - 1; lag++) {
    const value = curve[lag]!
    if (value <= 0) {
      if (best > 0) found.push(best)
      best = -1
      started = true
    } else if (started && lag >= from && value >= curve[lag - 1]! && value > curve[lag + 1]! && (best < 0 || value > curve[best]!)) best = lag
  }
  return best > 0 ? [...found, best] : found
}

function summit(curve: Float32Array, lag: number) {
  const [left, middle, right] = [curve[lag - 1]!, curve[lag]!, curve[lag + 1]!]
  const bend = left - 2 * middle + right
  const shift = bend ? (left - right) / (2 * bend) : 0
  return { lag: lag + shift, height: middle - ((left - right) * shift) / 4 }
}

export function hearPitch(wave: Float32Array, sampleRate: number): Heard | undefined {
  const power = wave.reduce((sum, value) => sum + value * value, 0) / wave.length
  if (Math.sqrt(power) < QUIET) return undefined
  const longest = Math.min(Math.floor(wave.length / 2), Math.ceil(sampleRate / VOICE.lowest) + 2)
  const curve = Float32Array.from({ length: longest }, (_, lag) => likeness(wave, lag))
  const summits = peaks(curve, Math.floor(sampleRate / VOICE.highest)).map((lag) => summit(curve, lag))
  const tallest = Math.max(...summits.map(({ height }) => height))
  const first = summits.find(({ height }) => height >= tallest * PEAK_SHARE)
  return first && { midi: midiFromFrequency(sampleRate / first.lag), clear: Math.min(1, first.height) }
}
