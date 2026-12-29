import { type KeyName, KEYS, mod, spell } from "../theory/pitch"
import { DEGREES, degreeFromSemitones } from "../theory/degree"

export interface PianoKey {
  semitones: number
  white: boolean
  centre: number
  code: string
}

const WHITE = [0, 2, 4, 5, 7, 9, 11]
export const WHITES = 7
const WHITE_CODES = ["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ"]
const BLACK_CODES = ["KeyW", "KeyE", "KeyR", "KeyT", "KeyY", "KeyU", "KeyI"]
export const BLACK_WIDTH = 0.6
export const BLACK_HEIGHT = 0.6
const BLACK_REACH = 0.42

export function pianoFor(key: KeyName): PianoKey[] {
  const home = KEYS.indexOf(key)
  const lowest = WHITE.includes(home) ? home : home - 1
  const whites = Array.from({ length: 24 }, (_, index) => lowest + index).filter((note) => WHITE.includes(mod(note, 12))).slice(0, WHITES)
  const step = (note: number) => mod(note - home, 12)
  return [
    ...whites.map((note, index): PianoKey => ({ semitones: step(note), white: true, centre: index + 0.5, code: WHITE_CODES[index]! })),
    ...whites.flatMap((note, index): PianoKey[] => (WHITE.includes(mod(note + 1, 12)) ? [] : [{ semitones: step(note + 1), white: false, centre: Math.min(index + 1, WHITES - BLACK_WIDTH / 2), code: BLACK_CODES[index]! }])),
  ]
}

export function keyAt(piano: readonly PianoKey[], x: number, y: number): PianoKey {
  const place = x * WHITES
  const away = ({ centre }: PianoKey) => Math.abs(centre - place)
  const [black] = y <= BLACK_HEIGHT ? piano.filter((key) => !key.white && away(key) <= BLACK_REACH).sort((a, b) => away(a) - away(b)) : []
  return black ?? piano[Math.min(WHITES - 1, Math.max(0, Math.floor(place)))]!
}

export function letterOf(key: KeyName, semitones: number) {
  const degree = degreeFromSemitones(semitones)
  return spell(key, DEGREES[degree].step, DEGREES[degree].semitones)
}
