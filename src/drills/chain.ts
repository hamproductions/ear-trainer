import { type Chord, parseChord, QUALITIES, roman } from "../theory/chord"
import { stepOf } from "../theory/degree"
import { KNOWN } from "../theory/progressions"
import { pick, pickWeighted, type Random } from "../theory/random"

type Job = "home" | "away" | "pull" | "to6" | "to5" | "to2" | "to4"

const NEXT: Record<Job, Partial<Record<Job, number>>> = {
  home: { home: 1, away: 3, pull: 2, to6: 1, to5: 0.7, to2: 0.8, to4: 1 },
  away: { home: 1.5, away: 1, pull: 3, to6: 1.5, to5: 0.7 },
  pull: { home: 4, away: 0.7, to6: 1.3 },
  to6: {}, to5: {}, to2: {}, to4: {},
}
const LEADS: Partial<Record<Job, string[]>> = { to6: ["6", "4"], to5: ["5", "4"], to2: ["2"], to4: ["4"] }
const LENGTH = 4
const TRIES = 60
const KNOWN_SHARE = 0.55

const isMinor = ({ quality }: Chord) => QUALITIES[quality].minor
export const isSeventh = ({ quality }: Chord) => QUALITIES[quality].tones.length > 3

export function jobOf(chord: Chord): Job {
  const { root, quality } = chord
  if (root === "3" && !isMinor(chord)) return "to6"
  if (quality === "dim7") return "to6"
  if (root === "2" && !isMinor(chord)) return "to5"
  if (root === "6" && !isMinor(chord)) return "to2"
  if (root === "1" && quality === "7") return "to4"
  if (["1", "3", "6"].includes(root)) return "home"
  return root === "5" || root === "♭7" ? "pull" : "away"
}

function follows(from: Chord, to: Chord) {
  if (from.root === to.root && from.bass === to.bass) return 0
  if (from.root === "5" && from.bass === "4") return to.bass === "3" ? 3 : 0
  const job = jobOf(from)
  const goals = LEADS[job]
  if (goals) return goals.includes(to.root) && jobOf(to) !== "to2" ? (to.root === goals[0] ? 3 : 1) : 0
  if (to.quality === "dim7") return from.root === "5" ? 1 : 0
  return NEXT[job][jobOf(to)] ?? 0
}

const isWhole = (chords: readonly Chord[]) => chords.every((chord, index) => index === 0 || follows(chords[index - 1]!, chord) > 0) && !LEADS[jobOf(chords.at(-1)!)]
const oneColour = (chords: readonly Chord[]) => {
  const bare = chords.filter((chord) => chord.bass === chord.root)
  return new Set(bare.map(isSeventh)).size <= 1
}

function walk(random: Random, pool: readonly Chord[], start: Chord, place: number): Chord[] {
  const chain = [start]
  while (chain.length <= place) chain.unshift(pickWeighted(random, pool, (chord) => follows(chord, chain[0]!)))
  while (chain.length < LENGTH) chain.push(pickWeighted(random, pool, (chord) => follows(chain.at(-1)!, chord)))
  return chain
}

export interface Wish {
  chords: readonly string[]
  basses: readonly string[]
  worth(chord: Chord): number
  must?: (chord: Chord) => boolean
}

export function chooseChain(random: Random, { chords, basses, worth, must }: Wish): string[] {
  const pool = chords.map(parseChord).filter(({ bass }) => basses.includes(stepOf(bass)))
  const inPool = new Set(pool.map(roman))
  const known = KNOWN.filter(({ chords: chain }) => chain.every((chord) => inPool.has(roman(chord))) && (!must || chain.some(must)))
  const value = (chain: readonly Chord[]) => chain.reduce((sum, chord) => sum + worth(chord), 0) ** 2
  if (!must && known.length && random() < KNOWN_SHARE) return pickWeighted(random, known, ({ often, chords: chain }) => often * value(chain)).chords.map(roman)
  const starts = pool.filter(must ?? ((chord) => jobOf(chord) !== "pull"))
  if (!starts.length) throw new Error(`no chord to build a line on: ${chords.join(" ")} over ${basses.join(" ")}`)
  const walked = Array.from({ length: TRIES }, () => walk(random, pool, pick(random, starts), must ? Math.floor(random() * LENGTH) : 0))
  const best = [...(must ? known.map(({ chords: chain }) => chain) : []), ...walked.filter((chain) => isWhole(chain) && oneColour(chain))]
  return pickWeighted(random, best.length ? best : walked, value).map(roman)
}
