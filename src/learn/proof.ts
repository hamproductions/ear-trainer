import type { Answer } from "./ear"
import { type Domain, itemsOf } from "./ladder"

export type Measured = Domain | "all"

export const CHECK_BLOCK = { one: 52, all: 96 }
const STRICT = { one: 2.76, all: 2.92 }

export interface Block {
  right: number
  total: number
  from: number
  to: number
}

export interface Proof {
  first?: Block
  latest?: Block
  waiting: number
  verdict: "not yet" | "same" | "better" | "worse"
  between: [number, number]
}

function wilson({ right, total }: Block, z: number): [number, number] {
  const share = right / total
  const middle = (share + (z * z) / (2 * total)) / (1 + (z * z) / total)
  const half = (z / (1 + (z * z) / total)) * Math.sqrt((share * (1 - share)) / total + (z * z) / (4 * total * total))
  return [middle - half, middle + half]
}

function difference(before: Block, after: Block, z: number): [number, number] {
  const [beforeLow, beforeHigh] = wilson(before, z)
  const [afterLow, afterHigh] = wilson(after, z)
  const was = before.right / before.total
  const is = after.right / after.total
  return [is - was - Math.hypot(is - afterLow, beforeHigh - was), is - was + Math.hypot(afterHigh - is, was - beforeLow)]
}

const block = (answers: readonly Answer[]): Block => ({
  right: answers.filter(({ asked, answered }) => asked === answered).length,
  total: answers.length,
  from: answers[0]!.at,
  to: answers.at(-1)!.at,
})

export function prove(answers: readonly Answer[], measured: Measured): Proof {
  const kind = measured === "all" ? "all" : "one"
  const size = CHECK_BLOCK[kind]
  const checks = answers.filter((answer) => answer.check && (measured === "all" || answer.domain === measured))
  const full = Math.floor(checks.length / size)
  const waiting = size - (checks.length % size)
  const blockAt = (index: number) => block(checks.slice(index * size, (index + 1) * size))
  if (full < 2) return { first: full ? blockAt(0) : undefined, waiting, verdict: "not yet", between: [-1, 1] }
  const first = blockAt(0)
  const latest = blockAt(full - 1)
  const between = difference(first, latest, STRICT[kind])
  return { first, latest, waiting, between, verdict: between[0] > 0 ? "better" : between[1] < 0 ? "worse" : "same" }
}

export function checkRound(domain: Domain, round: number, seed: number): string[] {
  return itemsOf(domain)
    .map((item, index) => ({ item, rank: Math.imul((index + 1) * 2654435761 + round * 40503 + seed, 1597334677) >>> 0 }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ item }) => item)
}

export function checkItem(domain: Domain, asked: number, seed: number): string {
  const { length } = itemsOf(domain)
  return checkRound(domain, Math.floor(asked / length), seed)[asked % length]!
}
