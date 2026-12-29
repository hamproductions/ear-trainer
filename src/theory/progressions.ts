import { type Chord, parseChord, type Quality, QUALITIES, roman } from "./chord"

const WRITTEN = {
  oudou: [3, "IVM7 V7 iii7 vi7"],
  fourFiveThreeSixDominant: [3, "IVM7 V7 III7 vi7"],
  fourFourThreeSix: [2, "IVM7 V7/4 iii7 vi7"],
  fourFiveSix: [2, "IVM7 V7 vi7 IM7"],
  fourFiveSixThree: [2, "IV V vi iii"],
  intoFourFiveSix: [1, "I/3 IV V vi"],
  fourOneFiveSix: [2, "IV I V vi"],
  komuro: [2, "vi IV V I"],
  canon: [2, "I V vi iii IV I IV V"],
  fallingBass: [2, "I V/7 vi V"],
  canonEnd: [1, "IV I/3 ii V"],
  twoFiveOne: [2, "ii7 V7 IM7 IVM7"],
  twoFiveThreeSix: [2, "ii7 V7 iii7 vi7"],
  marusa: [2, "IVM7 III7 vi7 I7"],
  axis: [1, "I V vi IV"],
  axisMinor: [1, "vi IV I V"],
  oneFourFiveOne: [1, "I IV V I"],
  oneFiveFourOne: [1, "I V IV I"],
  sixFourFiveThree: [1, "vi IV V iii"],
  sixTwoFiveThree: [1, "vi7 ii7 V7 iii7"],
  sixThreeFourFive: [1, "vi iii IV V"],
  sixFiveFourThree: [1, "vi V IV iii"],
  sixFiveFourOne: [1, "vi V IV I"],
  sixFourTwoThree: [1, "vi7 IVM7 ii7 III7"],
  sixTwoFiveOne: [1, "vi7 ii7 V7 IM7"],
  twoFiveOneSix: [1, "ii7 V7 IM7 vi7"],
  fallingHome: [1, "IVM7 iii7 ii7 IM7"],
  climb: [1, "ii iii IV V"],
  turnaround: [1, "IM7 vi7 ii7 V7"],
  minorFour: [1, "IVM7 iv6 iii7 vi7"],
  flatSixSeven: [1, "IV ♭VI ♭VII I"],
  doubleDominant: [1, "II7 IVM7 iii7 vi7"],
  risingBass: [1, "IV V ♯v°7 vi"],
  susRelease: [1, "ii7 V7sus4 V7 I"],
} as const satisfies Record<string, readonly [often: number, chords: string]>

export type ProgressionId = keyof typeof WRITTEN
export const PROGRESSION_IDS = Object.keys(WRITTEN) as ProgressionId[]
export const PROGRESSIONS = Object.fromEntries(
  Object.entries(WRITTEN).map(([id, [, text]]) => [id, text.split(" ").map(parseChord)]),
) as Record<ProgressionId, Chord[]>

const PLAIN: Partial<Record<Quality, Quality>> = { M7: "maj", "7": "maj", m7: "m" }
const RICH: Record<string, Quality> = { "1": "M7", "4": "M7", "3": "7", "5": "7" }

function recolour(chord: Chord, colour: "plain" | "rich"): Chord {
  const { root, bass, quality } = chord
  if (colour === "plain") return { ...chord, quality: PLAIN[quality] ?? quality }
  if (bass !== root) return chord
  return { ...chord, quality: quality === "m" ? "m7" : quality === "maj" ? (RICH[root] ?? quality) : quality }
}

export interface Known {
  often: number
  chords: Chord[]
}

export const KNOWN: Known[] = PROGRESSION_IDS.flatMap((id) => {
  const chords = PROGRESSIONS[id].slice(0, 4)
  const colours = [chords, ...(["plain", "rich"] as const).map((colour) => chords.map((chord) => recolour(chord, colour)))]
  return [...new Map(colours.map((one) => [one.map(roman).join(" "), one])).values()].map((one) => ({ often: WRITTEN[id][0], chords: one }))
})

const plain = (chord: Chord) => `${chord.root}${QUALITIES[chord.quality].minor ? "m" : ""}/${chord.bass}`
const shape = (chords: readonly Chord[]) => chords.map(plain).join(" ")
const SHAPES = new Map([...PROGRESSION_IDS].reverse().map((id) => [shape(PROGRESSIONS[id].slice(0, 4)), id]))

export const nameOf = (chords: readonly Chord[]): ProgressionId | undefined => SHAPES.get(shape(chords.slice(0, 4)))
