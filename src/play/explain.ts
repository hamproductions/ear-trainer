import { type Chord, parseChord, QUALITIES, tonesFromHome, toneName } from "../theory/chord"
import { type Degree, DEGREES, degreeFromSemitones, degreeName } from "../theory/degree"
import { type KeyName, mod } from "../theory/pitch"

export interface Difference {
  missing: string[]
  extra: string[]
}

export const isNamed = (answer: string) => !answer.startsWith("?")

export function tonesOver(answer: string, bass: Degree): number[] {
  if (isNamed(answer)) return tonesFromHome(parseChord(answer)).map(({ semitones }) => semitones)
  return answer.slice(1).split(".").map((tone) => mod(DEGREES[bass].semitones + Number(tone), 12))
}

function nameTone(key: KeyName, answer: string, semitones: number) {
  const chord = isNamed(answer) ? parseChord(answer) : undefined
  const tone = chord && tonesFromHome(chord).find((one) => one.semitones === semitones)
  return chord && tone ? toneName(key, chord, tone.tone) : degreeName(key, degreeFromSemitones(semitones))
}

export function compareChords(key: KeyName, asked: string, yours: string): Difference {
  const { bass } = parseChord(asked)
  const song = tonesOver(asked, bass)
  const mine = tonesOver(yours, bass)
  return {
    missing: song.filter((tone) => !mine.includes(tone)).map((tone) => nameTone(key, asked, tone)),
    extra: mine.filter((tone) => !song.includes(tone)).map((tone) => nameTone(key, yours, tone)),
  }
}

export type Area = "away" | "home" | "pull" | "minor"

export interface Spot {
  id: string
  label: string
  x: number
  y: number
  area: Area
}

const SPOTS: Record<string, [label: string, x: number, y: number, area: Area]> = {
  "4": ["IV", 62, 222, "away"], "♯4o": ["♯ivø", 92, 296, "away"], "2m": ["ii", 50, 366, "away"],
  "1": ["I", 208, 300, "home"], "6m": ["vi", 172, 392, "home"], "3m": ["iii", 222, 200, "home"], "1/3": ["I/3", 152, 240, "home"],
  "5": ["V", 346, 220, "pull"], "5/4": ["V7/4", 288, 290, "pull"], "5/7": ["V/7", 336, 356, "pull"], "3": ["III", 236, 92, "pull"], "2": ["II", 336, 124, "pull"], "6": ["VI", 122, 126, "pull"], "1>4": ["I7", 46, 104, "pull"], "♯5o": ["♯v°", 146, 46, "pull"],
  "4m": ["iv", 44, 446, "minor"], "2o": ["iiø", 102, 502, "minor"], "♭6": ["♭VI", 182, 484, "minor"], "♭3": ["♭III", 326, 509, "minor"], "♭7": ["♭VII", 351, 434, "minor"],
}
const NOWHERE: [string, number, number, Area] = ["?", 260, 466, "minor"]

function spotId(chord: Chord) {
  const { root, quality, bass } = chord
  if (bass !== root) return `${root}/${bass}`
  if (quality.startsWith("dim") || quality === "m7♭5") return `${root}o`
  if (root === "1" && quality === "7") return "1>4"
  return root + (QUALITIES[quality].minor ? "m" : "")
}

const toSpot = (id: string, [label, x, y, area]: [string, number, number, Area]): Spot => ({ id, label, x, y, area })
export const ALL_SPOTS = Object.entries(SPOTS).map(([id, spot]) => toSpot(id, spot))

export function spotFor(answer: string): Spot {
  const id = isNamed(answer) ? spotId(parseChord(answer)) : ""
  return { ...toSpot(id || "?", SPOTS[id] ?? NOWHERE), label: isNamed(answer) ? answer : "?" }
}
