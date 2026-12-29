import { type Chord, parseChord, QUALITIES } from "./chord"

const WRITTEN = {
  oudou: "IVM7 V7 iii7 vi7",
  komuro: "vi IV V I",
  marusa: "IVM7 III7 vi7 I7",
  canon: "I V vi iii IV I IV V",
  axis: "I V vi IV",
  axisMinor: "vi IV I V",
  fourFiveSix: "IVM7 V7 vi7 IM7",
  fourFiveThreeSixDominant: "IVM7 V7 III7 vi7",
  twoFiveOne: "ii7 V7 IM7 IVM7",
  turnaround: "IM7 vi7 ii7 V7",
  minorFour: "IVM7 iv6 iii7 vi7",
  flatSixSeven: "IV ♭VI ♭VII I",
  doubleDominant: "II7 IVM7 iii7 vi7",
  risingBass: "IV V ♯v°7 vi",
  fallingBass: "I V/7 vi iii/5",
  susRelease: "ii7 V7sus4 V7 I",
} as const

export type ProgressionId = keyof typeof WRITTEN
export const PROGRESSION_IDS = Object.keys(WRITTEN) as ProgressionId[]
export const PROGRESSIONS = Object.fromEntries(
  Object.entries(WRITTEN).map(([id, text]) => [id, text.split(" ").map(parseChord)]),
) as Record<ProgressionId, Chord[]>

const plain = (chord: Chord) => `${chord.root}${QUALITIES[chord.quality].minor ? "m" : ""}/${chord.bass}`
const shape = (chords: readonly Chord[]) => chords.map(plain).join(" ")
const SHAPES = new Map([...PROGRESSION_IDS].reverse().map((id) => [shape(PROGRESSIONS[id].slice(0, 4)), id]))

export const nameOf = (chords: readonly Chord[]): ProgressionId | undefined => SHAPES.get(shape(chords.slice(0, 4)))
