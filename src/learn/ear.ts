import { type Domain, itemsOf } from "./ladder"

export interface Answer {
  at: number
  domain: Domain
  asked: string
  answered: string
  ms: number
  check: boolean
}

export interface Hearing {
  asked: number
  provenRight: number
  provenTotal: number
  right: number
  total: number
  lastAt: number
  steadyDays: number
  slowness: number
}

export type Heard = ReadonlyMap<string, Hearing>

export interface Ear {
  hearing(item: string): Hearing
  chance(item: string): number
}

export const DAY = 86_400_000
const HALF_LIFE_DAYS = 21
const PRIOR = { right: 1.2, total: 2 }
const STEADY = { start: 0.5, grow: 2.2, shrink: 0.35, longest: 90 }

const KEPT_PER_ANSWER = 0.85
const SLOW = { usual: 2500, share: 0.35, most: 1 }

const fresh = (): Hearing => ({ asked: 0, provenRight: 0, provenTotal: 0, right: 0, total: 0, lastAt: 0, steadyDays: STEADY.start, slowness: 0 })

function nextSteadyDays({ steadyDays, lastAt }: Hearing, at: number, right: boolean) {
  if (!right) return Math.max(STEADY.start, steadyDays * STEADY.shrink)
  const waited = lastAt ? (at - lastAt) / DAY / steadyDays : 1
  return Math.min(STEADY.longest, steadyDays * (1 + (STEADY.grow - 1) * Math.min(1, waited)))
}

const fade = (from: number, to: number) => 0.5 ** ((to - from) / DAY / HALF_LIFE_DAYS)
export const shareOf = (right: number, total: number) => (right + PRIOR.right) / (total + PRIOR.total)

function hear(before: Hearing, { at, asked, answered, ms }: Answer): Hearing {
  const right = asked === answered
  const one = right ? 1 : 0
  const left = before.asked ? fade(before.lastAt, at) : 0
  const kept = Math.max(KEPT_PER_ANSWER, left)
  return {
    asked: before.asked + 1,
    provenRight: before.provenRight * kept + one,
    provenTotal: before.provenTotal * kept + 1,
    right: before.right * left + one,
    total: before.total * left + 1,
    lastAt: at,
    steadyDays: nextSteadyDays(before, at, right),
    slowness: right ? before.slowness + SLOW.share * (Math.min(SLOW.most, Math.max(0, Math.log(ms / SLOW.usual))) - before.slowness) : before.slowness,
  }
}

export function readEar(answers: readonly Answer[], domain: Domain, now: number, afterEach?: (heard: Heard) => void): Ear {
  const heard = new Map(itemsOf(domain).map((item) => [item, fresh()]))
  for (const answer of answers) {
    const before = heard.get(answer.asked)
    if (answer.domain !== domain || !before) continue
    heard.set(answer.asked, hear(before, answer))
    afterEach?.(heard)
  }
  const hearing = (item: string) => {
    const one = heard.get(item) ?? fresh()
    const left = fade(one.lastAt, now)
    return { ...one, right: one.right * left, total: one.total * left }
  }
  const chance = (item: string) => {
    const { right, total } = hearing(item)
    return shareOf(right, total)
  }
  return { hearing, chance }
}
