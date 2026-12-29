import { type Chord, QUALITIES } from "./chord"
import { degreePitchClass } from "./degree"
import { type KeyName, lowestFrom, type Midi, mod, nearest, pitchClass } from "./pitch"

export interface Voicing {
  bass: Midi
  upper: Midi[]
}

const BASS = { low: 33, high: 46, start: 40 }
const UPPER = { low: 55, high: 77, center: 65 }
const PERFECT_FIFTH = 7

function upperPitchClasses(key: KeyName, { root, quality, bass }: Chord) {
  const tones: readonly number[] = QUALITIES[quality].tones
  const rootless = tones.length > 3 && bass === root
  const withoutFifth = tones.length - (rootless ? 1 : 0) > 4
  return tones
    .filter((tone) => !(rootless && tone === 0) && !(withoutFifth && tone === PERFECT_FIFTH))
    .map((tone) => mod(degreePitchClass(key, root) + tone, 12))
}

function closedPositions(pitchClasses: number[]) {
  const positions = new Map<string, Midi[]>()
  for (let floor = UPPER.low; floor < UPPER.low + 12; floor++) {
    const notes = pitchClasses.map((pc) => lowestFrom(pc, floor)).sort((a, b) => a - b)
    if (notes.at(-1)! <= UPPER.high) positions.set(notes.join(), notes)
  }
  return [...positions.values()]
}

const mean = (notes: Midi[]) => notes.reduce((sum, note) => sum + note, 0) / notes.length

function movement(from: Midi[], to: Midi[]) {
  const nearestDistance = (note: Midi, others: Midi[]) => Math.min(...others.map((other) => Math.abs(other - note)))
  const total = to.reduce((sum, note) => sum + nearestDistance(note, from), 0) + from.reduce((sum, note) => sum + nearestDistance(note, to), 0)
  return total + Math.abs(mean(to) - UPPER.center) * 0.5
}

function bassNote(key: KeyName, chord: Chord, previous?: Midi): Midi {
  const note = nearest(degreePitchClass(key, chord.bass), previous ?? BASS.start)
  if (note < BASS.low) return note + 12
  return note > BASS.high ? note - 12 : note
}

export function voiceChord(key: KeyName, chord: Chord, previous?: Voicing): Voicing {
  const cost = (notes: Midi[]) => (previous ? movement(previous.upper, notes) : Math.abs(mean(notes) - UPPER.center))
  const upper = closedPositions(upperPitchClasses(key, chord)).reduce((best, notes) => (cost(notes) < cost(best) ? notes : best))
  return { bass: bassNote(key, chord, previous?.bass), upper }
}

export function voiceProgression(key: KeyName, chords: readonly Chord[]): Voicing[] {
  return chords.reduce<Voicing[]>((voiced, chord) => [...voiced, voiceChord(key, chord, voiced.at(-1))], [])
}

export const soundOf = ({ bass, upper }: Voicing) =>
  [...new Set([bass, ...upper].map((note) => mod(pitchClass(note) - pitchClass(bass), 12)))].sort((a, b) => a - b).join(" ")
