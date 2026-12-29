import { describe, expect, test } from "bun:test"
import { hearPitch } from "../src/audio/pitch"
import { type Frame, heldNote } from "../src/audio/sing"
import { readMessage } from "../src/input/midi"
import { frequency } from "../src/theory/pitch"
import { seeded } from "../src/theory/random"

const SIZE = 2048

interface Shape {
  noise?: number
  overtones?: number[]
}

function voice(midi: number, sampleRate: number, { noise = 0, overtones = [1, 0.7, 0.5, 0.35, 0.2] }: Shape = {}) {
  const random = seeded(Math.round(midi * 100))
  const hz = frequency(midi)
  return Float32Array.from({ length: SIZE }, (_, i) => 0.12 * overtones.reduce((sum, loud, n) => sum + loud * Math.sin((2 * Math.PI * hz * (n + 1) * i) / sampleRate + n), 0) + noise * (random() - 0.5))
}

describe("hearing a voice", () => {
  const ranges: [string, Shape][] = [["clean", {}], ["noisy", { noise: 0.08 }], ["weak fundamental", { overtones: [0.25, 1, 0.8, 0.4, 0.2] }], ["pure", { overtones: [1] }]]

  test.each(ranges)("%s: within 15 cents from A2 to C6, never an octave off", (_, shape) => {
    for (const sampleRate of [44_100, 48_000]) {
      for (let midi = 45; midi <= 84; midi += 0.37) {
        const heard = hearPitch(voice(midi, sampleRate, shape), sampleRate)
        expect(Math.abs((heard?.midi ?? 0) - midi)).toBeLessThan(0.15)
      }
    }
  })

  test("silence and noise are not a note", () => {
    const random = seeded(9)
    expect(hearPitch(new Float32Array(SIZE), 48_000)).toBeUndefined()
    const noise = Float32Array.from({ length: SIZE }, () => random() - 0.5)
    expect(hearPitch(noise, 48_000)?.clear ?? 0).toBeLessThan(0.86)
  })
})

describe("judging the voice", () => {
  const sing = (midi: (ms: number) => number | undefined, ms = 600): Frame[] => Array.from({ length: ms / 25 }, (_, i) => ({ at: i * 25, midi: midi(i * 25), clear: midi(i * 25) === undefined ? 0 : 0.97 }))

  test("a held note with vibrato counts, a slide or a breath does not", () => {
    expect(heldNote(sing((ms) => 62 + 0.3 * Math.sin(ms / 30)))).toBeCloseTo(62, 0)
    expect(heldNote(sing((ms) => 58 + ms / 100))).toBeUndefined()
    expect(heldNote(sing((ms) => (ms % 100 < 50 ? 62 : undefined)))).toBeUndefined()
    expect(heldNote(sing(() => 62, 200))).toBeUndefined()
  })
})

describe("keyboards", () => {
  test("MIDI: a press without force is a release", () => {
    expect(readMessage(new Uint8Array([0x93, 60, 100]))).toMatchObject({ kind: "down", midi: 60 })
    expect(readMessage(new Uint8Array([0x90, 60, 0]))).toMatchObject({ kind: "up", midi: 60 })
    expect(readMessage(new Uint8Array([0x80, 60, 64]))).toMatchObject({ kind: "up", midi: 60 })
    expect(readMessage(new Uint8Array([0xf8]))).toBeUndefined()
  })
})
