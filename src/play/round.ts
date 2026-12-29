import type { Line, Slot } from "../drills/line"
import type { Answer } from "../learn/ear"
import { type Domain, DOMAINS } from "../learn/ladder"
import { type Degree, degreeFromSemitones, DEGREES } from "../theory/degree"
import { mod } from "../theory/pitch"
import { answerFor, type Draft, EMPTY, isComplete, touch } from "./draft"

export interface Place extends Slot {
  given: boolean
  tries: string[]
  done: boolean
  pencil?: { answer: string; at: number }
}

export interface Correction {
  place: number
  yours: string
}

export interface Round {
  line: Line
  check: boolean
  places: Place[]
  draft: Draft
  draftAt?: number
  readyAt: number
  first: Record<number, Answer>
  corrections: Correction[]
  strike?: { at: number; tone: number }
  finished: boolean
}

export type Move =
  | { type: "tap"; semitones: number; now: number; chord?: "starts" | "goes on" }
  | { type: "undo"; now: number }
  | { type: "write"; now: number }
  | { type: "tick"; now: number }
  | { type: "ready"; now: number }
  | { type: "goOn"; now: number }

export type Effect =
  | { type: "own"; place: number; answer: Degree }
  | { type: "ownChord"; place: number; draft: Draft }
  | { type: "hear"; place: number }
  | { type: "compare"; place: number; yours: string }
  | { type: "record"; answer: Answer }
  | { type: "slip"; answer: Answer }

export interface Outcome {
  round: Round
  effects: Effect[]
}

export const PAUSE = { note: 650, chord: 1100 }
const QUICKEST_MS = 200
const STRUCK_TOGETHER_MS = 120
const SLIP = { within: 1600, reach: 2 }

export function openRound(line: Line, now: number, { check = false, only, parts }: { check?: boolean; only?: number; parts?: readonly Domain[] } = {}): Round {
  const places = line.slots.map((slot, index): Place => {
    const given = only === undefined ? Boolean(parts && !parts.includes(slot.domain)) : index !== only
    return { ...slot, given, tries: [], done: given }
  })
  return { line, check, places, draft: EMPTY, readyAt: now, first: {}, corrections: [], finished: places.every(({ done }) => done) }
}

export const rowOf = ({ places }: Round): Domain | undefined => DOMAINS.find((domain) => places.some((place) => place.domain === domain && !place.done))

export function cursorOf(round: Round): number {
  const row = rowOf(round)
  return round.places.findIndex((place) => place.domain === row && !place.done && !place.pencil)
}

export function isRevealed(round: Round, { domain, given }: Place) {
  const row = rowOf(round)
  return !given || row === undefined || DOMAINS.indexOf(domain) <= DOMAINS.indexOf(row)
}

const bassUnder = ({ places }: Round, { bar }: Place) => places.find((place) => place.domain === "bass" && place.bar === bar)!.asked as Degree

function distance(domain: Domain, a: string, b: string) {
  if (domain === "chord") return 0
  const apart = mod(DEGREES[a as Degree].semitones - DEGREES[b as Degree].semitones, 12)
  return Math.min(apart, 12 - apart)
}

const change = (round: Round, index: number, news: Partial<Place>): Round => ({ ...round, places: round.places.map((place, other) => (other === index ? { ...place, ...news } : place)) })

function settle(round: Round, index: number, answer: string, at: number): Outcome {
  const place = round.places[index]!
  const first = place.tries[0]
  const right = answer === place.asked
  const written = { ...change(round, index, { pencil: undefined, tries: [...place.tries, answer], done: right || first !== undefined || round.check }), readyAt: at }
  if (first === undefined) {
    const given: Answer = { at, domain: place.domain, asked: place.asked, answered: answer, ms: Math.max(QUICKEST_MS, at - round.readyAt), check: round.check }
    const record: Effect = { type: "record", answer: given }
    return { round: { ...written, first: { ...round.first, [index]: given } }, effects: right || round.check ? [record] : [record, { type: "compare", place: index, yours: answer }] }
  }
  const slipped = right && at - round.first[index]!.at <= SLIP.within && place.domain !== "chord" && distance(place.domain, first, answer) <= SLIP.reach
  if (slipped) return { round: written, effects: [{ type: "slip", answer: { ...round.first[index]!, answered: answer } }] }
  return { round: { ...written, corrections: [...written.corrections, { place: index, yours: first }] }, effects: [] }
}

const isCompare = ({ type }: Effect) => type === "compare"

function afterwards(previous: number, { round, effects }: Outcome): Outcome {
  const kept = effects.filter((effect) => !isCompare(effect))
  if (round.places.every(({ done }) => done)) return { round: { ...round, finished: !round.corrections.length }, effects: kept }
  if (round.corrections.length || round.places.some(({ pencil }) => pencil)) return { round, effects: kept }
  const next = cursorOf(round)
  const first = round.places[next]!.tries[0]
  const fresh = next !== previous
  const news: Effect[] = first !== undefined ? [{ type: "compare", place: next, yours: first }] : fresh ? [{ type: "hear", place: next }] : []
  return { round: fresh ? { ...round, draft: EMPTY, draftAt: undefined } : round, effects: [...kept, ...news] }
}

function writeDue(round: Round, due: (at: number, pause: number) => boolean): Outcome {
  let outcome: Outcome = { round, effects: [] }
  const waiting = cursorOf({ ...round, places: round.places.map((place) => ({ ...place, pencil: undefined })) })
  const add = (next: Outcome) => (outcome = { round: next.round, effects: [...outcome.effects, ...next.effects] })
  const lastTap = Math.max(0, ...round.places.map(({ pencil }) => pencil?.at ?? 0))
  round.places.forEach(({ pencil }, index) => {
    if (pencil && due(lastTap, PAUSE.note)) add(settle(outcome.round, index, pencil.answer, pencil.at))
  })
  const index = cursorOf(outcome.round)
  const place = outcome.round.places[index]
  if (place?.domain === "chord" && round.draftAt !== undefined && isComplete(round.draft) && due(round.draftAt, PAUSE.chord)) {
    const settled = settle(outcome.round, index, answerFor(place.asked, round.draft), round.draftAt)
    add({ ...settled, round: { ...settled.round, draftAt: undefined } })
  }
  return outcome.round === round ? outcome : afterwards(waiting, outcome)
}

function tap(round: Round, { semitones, now, chord }: Extract<Move, { type: "tap" }>): Outcome {
  const index = cursorOf(round)
  const place = round.places[index]
  if (!place) return { round, effects: [] }
  if (place.domain === "chord") {
    const tone = semitones - DEGREES[bassUnder(round, place)].semitones
    const judged = place.tries.length > 0 && round.draftAt === undefined
    const together = chord === "goes on" && round.strike !== undefined && now - round.strike.at <= STRUCK_TOGETHER_MS
    const before = together ? touch(EMPTY, round.strike!.tone, true) : chord === "starts" && judged ? EMPTY : round.draft
    const draft = touch(before, tone, chord !== undefined)
    const strike = chord === "starts" ? { at: now, tone } : undefined
    return { round: { ...round, draft, strike, draftAt: isComplete(draft) ? now : undefined }, effects: [{ type: "ownChord", place: index, draft }] }
  }
  const answer = degreeFromSemitones(semitones)
  return { round: change(round, index, { pencil: { answer, at: now } }), effects: [{ type: "own", place: index, answer }] }
}

function undo(round: Round): Outcome {
  const last = round.places.reduce((latest, { pencil }, index) => (pencil && pencil.at >= (round.places[latest]?.pencil?.at ?? 0) ? index : latest), -1)
  if (last >= 0) return { round: change(round, last, { pencil: undefined }), effects: [] }
  return { round: { ...round, draft: EMPTY, draftAt: undefined }, effects: [] }
}

export function play(round: Round, move: Move): Outcome {
  if (move.type === "goOn") return round.corrections.length ? afterwards(-1, { round: { ...round, corrections: round.corrections.slice(1), readyAt: move.now }, effects: [] }) : { round, effects: [] }
  if (move.type === "ready") return { round: { ...round, readyAt: move.now }, effects: [] }
  if (round.corrections.length || round.finished) return { round, effects: [] }
  if (move.type === "tap") return tap(round, move)
  if (move.type === "undo") return undo(round)
  if (move.type === "write") return writeDue(round, () => true)
  return writeDue(round, (at, pause) => move.now - at >= pause)
}

