import { parseChord } from "../theory/chord"
import type { MelodyNote } from "../theory/melody"
import type { KeyName } from "../theory/pitch"
import { type Voicing, voiceProgression } from "../theory/voicing"
import type { Sound } from "./sound"

const CADENCE = ["I", "IV", "V7", "I"].map(parseChord)
const LOUD = { keys: 0.55, bass: 0.8, voice: 0.9 }

export const soundChords = (voicings: readonly Voicing[], beats: number): Sound[] =>
  voicings.flatMap(({ bass, upper }, index) => {
    const at = index * beats
    return [{ part: "bass" as const, midi: bass, at, beats, loud: LOUD.bass }, ...upper.map((midi) => ({ part: "keys" as const, midi, at, beats, loud: LOUD.keys }))]
  })

export const soundCadence = (key: KeyName) => soundChords(voiceProgression(key, CADENCE), 1)
export const soundMelody = (notes: readonly MelodyNote[]): Sound[] => notes.map(({ midi, at, beats }) => ({ part: "voice", midi, at, beats, loud: LOUD.voice }))
