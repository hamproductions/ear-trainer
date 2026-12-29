import type { Domain } from "../learn/ladder"
import { type Chord, parseChord, roman, tonesFromHome, toneName } from "../theory/chord"
import { type Degree, degreeName, degreePitchClass, DEGREES, stepOf } from "../theory/degree"
import { type MelodyNote, writeMelody } from "../theory/melody"
import { type KeyName, nearest } from "../theory/pitch"
import { pick, seeded } from "../theory/random"
import { type Voicing, voiceProgression } from "../theory/voicing"
import { soundCadence, soundChords, soundMelody } from "./play"
import { later, type Sound } from "./sound"

export interface LinePlan {
  key: KeyName
  chords: string[]
  seed: number
}

export interface Slot {
  domain: Domain
  bar: number
  asked: string
  from: number
  to: number
}

export interface Line extends LinePlan {
  tempo: number
  parsed: Chord[]
  voicings: Voicing[]
  melody: MelodyNote[]
  home: Sound[]
  band: Sound[]
  voice: Sound[]
  slots: Slot[]
}

export const BAR = 4
const TEMPOS = [118, 126, 132, 140]
const SHAPES = [
  { notesPerBar: 2, widestLeap: 5 },
  { notesPerBar: 3, widestLeap: 7 },
  { notesPerBar: 4, widestLeap: 9 },
]

export function buildLine({ key, chords, seed }: LinePlan): Line {
  const random = seeded(seed)
  const tempo = pick(random, TEMPOS)
  const parsed = chords.map(parseChord)
  const voicings = voiceProgression(key, parsed)
  const melody = writeMelody(random, key, parsed, pick(random, SHAPES))
  const sungFrom = pick(random, [0, 2]) * BAR
  const sung = melody.filter(({ at }) => at >= sungFrom && at < sungFrom + 2 * BAR)
  return {
    key,
    chords,
    seed,
    tempo,
    parsed,
    voicings,
    melody,
    home: soundCadence(key),
    band: soundChords(voicings, BAR),
    voice: soundMelody(melody),
    slots: [
      ...parsed.map(({ bass }, bar): Slot => ({ domain: "bass", bar, asked: stepOf(bass), from: bar * BAR, to: (bar + 1) * BAR })),
      ...parsed.map((chord, bar): Slot => ({ domain: "chord", bar, asked: roman(chord), from: bar * BAR, to: (bar + 1) * BAR })),
      ...sung.map(({ degree, at, beats }): Slot => ({ domain: "degree", bar: Math.floor(at / BAR), asked: degree, from: at, to: at + beats })),
    ],
  }
}

export function buildNote(key: KeyName, degree: Degree, seed: number): Line {
  const midi = nearest(degreePitchClass(key, degree), pick(seeded(seed), [62, 66, 70]))
  const melody: MelodyNote[] = [{ at: 0, beats: BAR, midi, degree }]
  return { key, chords: [], seed, tempo: 100, parsed: [], voicings: [], melody, home: soundCadence(key), band: [], voice: soundMelody(melody), slots: [{ domain: "degree", bar: 0, asked: degree, from: 0, to: BAR }] }
}

export const wholeSong = ({ home, band, voice }: Line, withVoice: boolean) => [...home, ...later([...band, ...(withVoice ? voice : [])], home.length ? BAR + 1 : 0)]

export function noteName({ key, parsed }: Pick<Line, "key" | "parsed">, { bar, domain }: Pick<Slot, "bar" | "domain">, degree: Degree) {
  const chord = parsed[bar]
  if (!chord) return degreeName(key, degree)
  if (domain === "bass" && stepOf(chord.bass) === degree) return degreeName(key, chord.bass)
  const tone = domain === "degree" ? tonesFromHome(chord).find(({ semitones }) => semitones === DEGREES[degree].semitones) : undefined
  return tone ? toneName(key, chord, tone.tone) : degreeName(key, degree)
}
