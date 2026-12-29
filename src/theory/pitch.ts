export type Midi = number

const LETTERS = ["C", "D", "E", "F", "G", "A", "B"] as const
const LETTER_SEMITONES = [0, 2, 4, 5, 7, 9, 11]
const ACCIDENTALS: Record<number, string> = { [-2]: "𝄫", [-1]: "♭", 0: "", 1: "♯", 2: "𝄪" }

export const KEYS = ["C", "D♭", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"] as const
export type KeyName = (typeof KEYS)[number]

export const mod = (value: number, size: number) => ((value % size) + size) % size
export const pitchClass = (midi: Midi) => mod(midi, 12)
export const frequency = (midi: Midi, a4 = 440) => a4 * 2 ** ((midi - 69) / 12)
export const midiFromFrequency = (hz: number, a4 = 440) => 69 + 12 * Math.log2(hz / a4)

export function spell(key: KeyName, step: number, semitones: number) {
  const tonicLetter = LETTERS.indexOf(key[0] as (typeof LETTERS)[number])
  const letter = mod(tonicLetter + step, 7)
  const wanted = mod(KEYS.indexOf(key) + semitones, 12)
  const accidental = mod(wanted - LETTER_SEMITONES[letter]! + 6, 12) - 6
  return LETTERS[letter]! + (ACCIDENTALS[accidental] ?? "")
}

export function nearest(pc: number, around: Midi): Midi {
  const below = around - mod(around - pc, 12)
  return around - below <= 6 ? below : below + 12
}

export function lowestFrom(pc: number, floor: Midi): Midi {
  return floor + mod(pc - floor, 12)
}

export function placeInKey(key: KeyName, name: string) {
  const letterOf = (note: string) => LETTERS.indexOf(note[0] as (typeof LETTERS)[number])
  const step = mod(letterOf(name) - letterOf(key), 7)
  const signs = Object.entries(ACCIDENTALS).find(([, sign]) => sign === name.slice(1))
  const sounding = LETTER_SEMITONES[letterOf(name)]! + Number(signs?.[0] ?? 0)
  return { step, away: mod(sounding - KEYS.indexOf(key) - LETTER_SEMITONES[step]! + 6, 12) - 6 }
}
