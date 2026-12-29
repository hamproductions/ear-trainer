import { KEYS, type KeyName, mod, placeInKey, spell } from "./pitch"

export const DEGREES = {
  "1": { step: 0, semitones: 0 },
  "♭2": { step: 1, semitones: 1 },
  "2": { step: 1, semitones: 2 },
  "♭3": { step: 2, semitones: 3 },
  "3": { step: 2, semitones: 4 },
  "4": { step: 3, semitones: 5 },
  "♯4": { step: 3, semitones: 6 },
  "5": { step: 4, semitones: 7 },
  "♯5": { step: 4, semitones: 8 },
  "♭6": { step: 5, semitones: 8 },
  "6": { step: 5, semitones: 9 },
  "♭7": { step: 6, semitones: 10 },
  "7": { step: 6, semitones: 11 },
} as const

export type Degree = keyof typeof DEGREES
export const DEGREE_IDS: Degree[] = ["1", "♭2", "2", "♭3", "3", "4", "♯4", "5", "♭6", "6", "♭7", "7"]
export const MAJOR: Degree[] = ["1", "2", "3", "4", "5", "6", "7"]
export const MINOR: Degree[] = ["1", "2", "♭3", "4", "5", "♭6", "♭7"]

export const degreePitchClass = (key: KeyName, degree: Degree) => mod(KEYS.indexOf(key) + DEGREES[degree].semitones, 12)
export const degreeName = (key: KeyName, degree: Degree) => spell(key, DEGREES[degree].step, DEGREES[degree].semitones)
export const degreeFromSemitones = (semitones: number) => DEGREE_IDS[mod(semitones, 12)]!
export const stepOf = (degree: Degree) => degreeFromSemitones(DEGREES[degree].semitones)

export function shiftBetween(from: Degree, to: Degree) {
  const up = mod(DEGREES[to].semitones - DEGREES[from].semitones, 12)
  return up > 6 ? up - 12 : up
}

export function stepLabel(key: KeyName, name: string) {
  const { step, away } = placeInKey(key, name)
  return `${away > 0 ? "♯" : "♭"}`.repeat(Math.abs(away)) + (step + 1)
}
