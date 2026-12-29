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
  right: number
  total: number
  lastAt: number
  steadyDays: number
  slowness: number
}

export interface Ear {
  hearing(item: string): Hearing
  chance(item: string): number
}

export const DAY = 86_400_000
const HALF_LIFE_DAYS = 21
const PRIOR = { right: 1.2, total: 2 }
const STEADY = { start: 0.5, grow: 2.2, shrink: 0.35, longest: 90 }

const SLOW = { usual: 2500, share: 0.35, most: 1 }

const fresh = (): Hearing => ({ right: 0, total: 0, lastAt: 0, steadyDays: STEADY.start, slowness: 0 })

function nextSteadyDays({ steadyDays, lastAt }: Hearing, at: number, right: boolean) {
  if (!right) return Math.max(STEADY.start, steadyDays * STEADY.shrink)
  const waited = lastAt ? (at - lastAt) / DAY / steadyDays : 1
  return Math.min(STEADY.longest, steadyDays * (1 + (STEADY.grow - 1) * Math.min(1, waited)))
}

export function readEar(answers: readonly Answer[], domain: Domain, now: number): Ear {
  const heard = new Map(itemsOf(domain).map((item) => [item, fresh()]))
  for (const { at, domain: of, asked, answered, ms } of answers) {
    const hearing = heard.get(asked)
    if (of !== domain || !hearing) continue
    const right = asked === answered
    const weight = 0.5 ** ((now - at) / DAY / HALF_LIFE_DAYS)
    heard.set(asked, {
      right: hearing.right + (right ? weight : 0),
      total: hearing.total + weight,
      lastAt: at,
      steadyDays: nextSteadyDays(hearing, at, right),
      slowness: right ? hearing.slowness + SLOW.share * (Math.min(SLOW.most, Math.max(0, Math.log(ms / SLOW.usual))) - hearing.slowness) : hearing.slowness,
    })
  }
  const hearing = (item: string) => heard.get(item) ?? fresh()
  return {
    hearing,
    chance: (item) => (hearing(item).right + PRIOR.right) / (hearing(item).total + PRIOR.total),
  }
}
