import { type Chord, chordDegrees } from "./chord"
import { type Degree, DEGREES, degreeFromSemitones, degreePitchClass } from "./degree"
import { type KeyName, KEYS, type Midi, mod, nearest } from "./pitch"
import { pick, pickWeighted, type Random } from "./random"

export interface MelodyNote {
  at: number
  beats: number
  midi: Midi
  degree: Degree
}

export interface MelodyShape {
  notesPerBar: number
  widestLeap: number
}

const RHYTHMS: Record<number, number[][]> = {
  1: [[4]],
  2: [[2, 2], [3, 1], [1, 3]],
  3: [[1, 1, 2], [2, 1, 1], [1.5, 1.5, 1], [1.5, 0.5, 2]],
  4: [[1, 1, 1, 1], [1.5, 0.5, 1, 1], [0.5, 0.5, 1, 2], [1.5, 1.5, 0.5, 0.5]],
  5: [[0.5, 0.5, 1, 1, 1], [1, 0.5, 0.5, 1, 1], [1.5, 0.5, 0.5, 0.5, 1]],
  6: [[0.5, 0.5, 0.5, 0.5, 1, 1], [0.5, 1, 0.5, 0.5, 0.5, 1], [1, 0.5, 0.5, 0.5, 0.5, 1]],
}

const RANGE = { low: 60, high: 77 }
const SMALLEST_LEAP = 5
const LAST_RESORT = 0.001
const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11]
const HOME: Degree[] = ["1", "3", "5"]

function scaleOver(tones: number[]) {
  const outside = tones.filter((tone) => !MAJOR_SCALE.includes(tone))
  const clashes = (tone: number) => outside.some((other) => [1, 11].includes(mod(other - tone, 12)))
  return [...tones, ...MAJOR_SCALE.filter((tone) => !tones.includes(tone) && !clashes(tone))]
}

const degreeOf = (key: KeyName, midi: Midi) => degreeFromSemitones(midi - KEYS.indexOf(key))
const STRONG_EVERY = 2
const needsChordTone = (beat: number, beats: number) => Number.isInteger(beat / STRONG_EVERY) || beats >= STRONG_EVERY || Math.ceil(beat / STRONG_EVERY) * STRONG_EVERY < beat + beats

function weightOf(midi: Midi, before: Midi[], chordTone: boolean, strong: boolean, widestLeap: number) {
  const last = before.at(-1)
  if (last === undefined) return chordTone ? 1 : 0
  const step = midi - last
  const size = Math.abs(step)
  if (size > widestLeap || (strong && !chordTone)) return 0
  const lastStep = last - (before.at(-2) ?? last)
  const afterLeap = Math.abs(lastStep) > 4
  const turnsBack = Math.sign(step) === -Math.sign(lastStep)
  if (!chordTone && size > 2) return 0
  if (afterLeap && !turnsBack) return 0.1
  if (size === 0) return before.at(-2) === last ? LAST_RESORT : 0.5
  return size <= 2 ? 3 : 1.4 - size * 0.08
}

export function writeMelody(random: Random, key: KeyName, chords: readonly Chord[], shape: MelodyShape): MelodyNote[] {
  const notes: MelodyNote[] = []
  const widestLeap = Math.max(SMALLEST_LEAP, shape.widestLeap)
  const centre = nearest(degreePitchClass(key, pick(random, HOME)), 67)
  for (const [bar, chord] of chords.entries()) {
    const tones: number[] = chordDegrees(chord).map((degree) => DEGREES[degree].semitones)
    const scale = scaleOver(tones)
    let beat = 0
    for (const beats of pick(random, RHYTHMS[shape.notesPerBar]!)) {
      const strong = needsChordTone(beat, beats)
      const candidates = Array.from({ length: RANGE.high - RANGE.low + 1 }, (_, index) => RANGE.low + index).filter((midi) => scale.includes(mod(midi - KEYS.indexOf(key), 12)))
      const before = notes.map((note) => note.midi)
      const isTone = (midi: Midi) => tones.includes(mod(midi - KEYS.indexOf(key), 12))
      const midi = notes.length
        ? pickWeighted(random, candidates, (note) => weightOf(note, before, isTone(note), strong, widestLeap))
        : candidates.filter(isTone).reduce((best, note) => (Math.abs(note - centre) < Math.abs(best - centre) ? note : best))
      notes.push({ at: bar * 4 + beat, beats, midi, degree: degreeOf(key, midi) })
      beat += beats
    }
  }
  return notes
}
