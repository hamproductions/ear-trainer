import type { Heard } from "./pitch"

export interface Frame extends Partial<Heard> {
  at: number
}

const HOLD_MS = 350
const CLEAR = 0.86
const STEADY_SEMITONES = 0.6

const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]!

export function heldNote(frames: readonly Frame[]): number | undefined {
  const end = frames.at(-1)?.at ?? 0
  const held = frames.filter(({ at }) => at > end - HOLD_MS)
  if (held.length < 5 || end - frames[0]!.at < HOLD_MS) return undefined
  const clear = held.filter((frame) => frame.midi !== undefined && (frame.clear ?? 0) >= CLEAR).map(({ midi }) => midi!)
  if (clear.length < held.length * 0.8) return undefined
  const middle = median(clear)
  const near = clear.filter((midi) => Math.abs(midi - middle) <= STEADY_SEMITONES)
  return near.length >= clear.length * 0.85 ? near.reduce((sum, midi) => sum + midi, 0) / near.length : undefined
}
