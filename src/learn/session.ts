import { chooseChain } from "../drills/chain"
import { buildLine, buildNote, type Line } from "../drills/line"
import { roman } from "../theory/chord"
import { type Degree, DEGREE_IDS, stepOf } from "../theory/degree"
import { KEYS, type KeyName } from "../theory/pitch"
import { pick, pickWeighted, type Random } from "../theory/random"
import type { Answer } from "./ear"
import { type Domain, DOMAINS, itemsOf } from "./ladder"
import { weigh, type Weighing } from "./next"
import { checkItem } from "./proof"

export interface Page {
  line: Line
  check: boolean
  only?: number
}

export const LINES_A_DAY = 3
const SEED_SPAN = 2 ** 31
const STAY_IN_KEY = 0.4
const MELODIES = 16
const NOT_YET = 0.1

const seedFrom = (random: Random) => Math.floor(random() * SEED_SPAN)

export function nextLine(random: Random, answers: readonly Answer[], now: number, previous?: KeyName): Page {
  const bass = weigh(answers, "bass", now)
  const chord = weigh(answers, "chord", now)
  const chords = chooseChain(random, { chords: chord.pool, basses: bass.pool, worth: (one) => bass.weight(stepOf(one.bass)) + chord.weight(roman(one)) })
  const key = previous && random() < STAY_IN_KEY ? previous : pick(random, KEYS)
  const lines = Array.from({ length: MELODIES }, () => buildLine({ key, chords, seed: seedFrom(random) }))
  return { line: pickWeighted(random, lines, melodyWorth(weigh(answers, "degree", now))), check: false }
}

function melodyWorth({ pool, weight }: Weighing) {
  return ({ slots }: Line) => {
    const notes = slots.filter(({ domain }) => domain === "degree")
    return (notes.reduce((sum, { asked }) => sum + (pool.includes(asked) ? weight(asked) : NOT_YET), 0) / notes.length) ** 2
  }
}

function checkPage(random: Random, domain: Domain, item: string): Page {
  const key = pick(random, KEYS)
  const seed = seedFrom(random)
  if (domain === "degree") return { line: buildNote(key, item as Degree, seed), check: true, only: 0 }
  const chords = chooseChain(random, {
    chords: itemsOf("chord"),
    basses: DEGREE_IDS,
    worth: () => 1,
    must: (chord) => (domain === "bass" ? stepOf(chord.bass) : roman(chord)) === item,
  })
  const line = buildLine({ key, chords, seed })
  return { line, check: true, only: line.slots.findIndex((slot) => slot.domain === domain && slot.asked === item) }
}

export const checksForToday = (random: Random, answers: readonly Answer[], personSeed: number): Page[] =>
  DOMAINS.map((domain) => checkPage(random, domain, checkItem(domain, answers.filter((answer) => answer.check && answer.domain === domain).length, personSeed)))
