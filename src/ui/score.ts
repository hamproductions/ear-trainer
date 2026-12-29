import type { KeyName, Midi } from "../theory/pitch"

const LETTERS = "CDEFGAB"
const NATURAL = [0, 2, 4, 5, 7, 9, 11]
const SIGN = { "♯": 1, "♭": -1, "𝄪": 2, "𝄫": -2 } as const
type Sign = keyof typeof SIGN

const SHARPS: Partial<Record<KeyName, number>> = { G: 1, D: 2, A: 3, E: 4, B: 5, "F♯": 6 }
const FLATS: Partial<Record<KeyName, number>> = { F: 1, "B♭": 2, "E♭": 3, "A♭": 4, "D♭": 5 }
const SHARP_ORDER = "FCGDAEB"
const FLAT_ORDER = "BEADGCF"
const SHARP_LINES = [0, 1.5, -0.5, 1, 2.5, 0.5, 2]
const FLAT_LINES = [2, 0.5, 2.5, 1, 3, 1.5, 3.5]

export interface KeySign {
  sign: "♯" | "♭"
  letter: string
  line: number
}

export function keySigns(key: KeyName): KeySign[] {
  const sharps = SHARPS[key] ?? 0
  const count = sharps || (FLATS[key] ?? 0)
  const [order, lines, sign] = sharps ? [SHARP_ORDER, SHARP_LINES, "♯" as const] : [FLAT_ORDER, FLAT_LINES, "♭" as const]
  return Array.from({ length: count }, (_, index) => ({ sign, letter: order[index]!, line: lines[index]! }))
}

export type Clef = "treble" | "bass"
const TOP_LINE: Record<Clef, number> = { treble: 5 * 7 + LETTERS.indexOf("F"), bass: 3 * 7 + LETTERS.indexOf("A") }

const signOf = (name: string) => name.slice(1) as Sign | ""

export function lineOf(name: string, midi: Midi, clef: Clef) {
  const letter = LETTERS.indexOf(name[0]!)
  const sign = signOf(name)
  const octave = Math.round((midi - (sign ? SIGN[sign] : 0) - NATURAL[letter]!) / 12) - 1
  return (TOP_LINE[clef] - (octave * 7 + letter)) / 2
}

export function accidentalFor(key: KeyName, name: string) {
  const usual = keySigns(key).find(({ letter }) => letter === name[0])?.sign ?? ""
  const sign = signOf(name)
  if (sign === usual) return ""
  return sign || "♮"
}

export interface HeadShape {
  open: boolean
  stem: boolean
  flag: boolean
  dot: boolean
}

export const headFor = (beats: number): HeadShape => ({ open: beats >= 2, stem: beats < 4, flag: beats < 1, dot: beats === 3 || beats === 1.5 })
