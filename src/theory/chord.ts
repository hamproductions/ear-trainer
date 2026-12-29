import { type Degree, DEGREES, degreeFromSemitones } from "./degree"
import { type KeyName, mod, spell } from "./pitch"

export const QUALITIES = {
  maj: { tones: [0, 4, 7], symbol: "", minor: false },
  m: { tones: [0, 3, 7], symbol: "m", minor: true },
  dim: { tones: [0, 3, 6], symbol: "dim", minor: true },
  aug: { tones: [0, 4, 8], symbol: "aug", minor: false },
  sus2: { tones: [0, 2, 7], symbol: "sus2", minor: false },
  sus4: { tones: [0, 5, 7], symbol: "sus4", minor: false },
  add9: { tones: [0, 4, 7, 14], symbol: "add9", minor: false },
  "6": { tones: [0, 4, 7, 9], symbol: "6", minor: false },
  m6: { tones: [0, 3, 7, 9], symbol: "m6", minor: true },
  M7: { tones: [0, 4, 7, 11], symbol: "M7", minor: false },
  m7: { tones: [0, 3, 7, 10], symbol: "m7", minor: true },
  "7": { tones: [0, 4, 7, 10], symbol: "7", minor: false },
  "7sus4": { tones: [0, 5, 7, 10], symbol: "7sus4", minor: false },
  "m7♭5": { tones: [0, 3, 6, 10], symbol: "m7♭5", minor: true },
  dim7: { tones: [0, 3, 6, 9], symbol: "dim7", minor: true },
  mM7: { tones: [0, 3, 7, 11], symbol: "mM7", minor: true },
  aug7: { tones: [0, 4, 8, 10], symbol: "aug7", minor: false },
  M9: { tones: [0, 4, 7, 11, 14], symbol: "M9", minor: false },
  m9: { tones: [0, 3, 7, 10, 14], symbol: "m9", minor: true },
  "9": { tones: [0, 4, 7, 10, 14], symbol: "9", minor: false },
  "7♭9": { tones: [0, 4, 7, 10, 13], symbol: "7♭9", minor: false },
  "7♯9": { tones: [0, 4, 7, 10, 15], symbol: "7♯9", minor: false },
  "13": { tones: [0, 4, 7, 10, 14, 21], symbol: "13", minor: false },
} as const

export type Quality = keyof typeof QUALITIES
export const QUALITY_IDS = Object.keys(QUALITIES) as Quality[]

export interface Chord {
  root: Degree
  quality: Quality
  bass: Degree
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"]
const SUFFIX: Partial<Record<Quality, string>> = { maj: "", m: "", dim: "°", dim7: "°7", aug: "+", m7: "7", m6: "6", m9: "9", "m7♭5": "ø7", mM7: "M7" }
const PATTERN = /^(♭|♯)?(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)(°7|°|ø7|\+|[^/]*)?(?:\/(.+))?$/

export function parseChord(text: string): Chord {
  const match = PATTERN.exec(text)
  if (!match) throw new Error(`not a chord: ${text}`)
  const [, accidental = "", numeral = "", suffix = "", bass] = match
  const minor = numeral === numeral.toLowerCase()
  const root = `${accidental}${ROMAN.indexOf(numeral.toUpperCase()) + 1}`
  const quality = QUALITY_IDS.find((id) => QUALITIES[id].minor === minor && (SUFFIX[id] ?? QUALITIES[id].symbol) === suffix)
  if (!(root in DEGREES) || !quality || (bass && !(bass in DEGREES))) throw new Error(`not a chord: ${text}`)
  return { root: root as Degree, quality, bass: (bass ?? root) as Degree }
}

export function roman({ root, quality, bass }: Chord) {
  const number = ROMAN[DEGREES[root].step]!
  const accidental = root.length > 1 ? root[0]! : ""
  const numeral = QUALITIES[quality].minor ? number.toLowerCase() : number
  return accidental + numeral + (SUFFIX[quality] ?? QUALITIES[quality].symbol) + (bass === root ? "" : `/${bass}`)
}

export function chordSymbol(key: KeyName, { root, quality, bass }: Chord) {
  const name = (degree: Degree) => spell(key, DEGREES[degree].step, DEGREES[degree].semitones)
  return name(root) + QUALITIES[quality].symbol + (bass === root ? "" : `/${name(bass)}`)
}

export const chordDegrees = ({ root, quality }: Chord) =>
  [...new Set(QUALITIES[quality].tones.map((tone) => degreeFromSemitones(DEGREES[root].semitones + tone)))]

export const soundOverBass = ({ root, quality, bass }: Chord) =>
  [...new Set(QUALITIES[quality].tones.map((tone) => mod(DEGREES[root].semitones + tone - DEGREES[bass].semitones, 12)))].sort((a, b) => a - b).join(" ")

const STEP_IN_CHORD: Record<number, number> = { 0: 0, 2: 1, 3: 2, 4: 2, 5: 3, 6: 4, 7: 4, 8: 4, 9: 6, 10: 6, 11: 6, 13: 1, 14: 1, 15: 1, 21: 5 }
const SIXTH_CHORDS: Quality[] = ["6", "m6"]

export function toneName(key: KeyName, { root, quality }: Chord, tone: number) {
  const step = tone === 9 && SIXTH_CHORDS.includes(quality) ? 5 : STEP_IN_CHORD[tone]!
  return spell(key, DEGREES[root].step + step, DEGREES[root].semitones + tone)
}

export const tonesFromHome = ({ root, quality }: Chord) => QUALITIES[quality].tones.map((tone) => ({ tone, semitones: mod(DEGREES[root].semitones + tone, 12) }))
