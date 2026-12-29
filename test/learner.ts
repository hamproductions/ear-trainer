import { type Answer, DAY } from "../src/learn/ear"
import { type Domain, itemsOf } from "../src/learn/ladder"
import { chooseItem } from "../src/learn/next"
import { checkItem } from "../src/learn/proof"
import { pick, type Random } from "../src/theory/random"

const HEARD_AT_ONCE = 1800
const HAD_TO_THINK = 6000

export interface Listener {
  msFor(item: string): number
  chance(item: string): number
  mistakeFor(item: string, pool: readonly string[], random: Random): string
  practise(item: string, daysSince: number): void
}

interface Traits {
  special?: Record<string, number>
  confuses?: Record<string, string>
  learns?: number
  slow?: string[]
}

export function listener(base: number, { special = {}, confuses = {}, learns = 0, slow = [] }: Traits = {}): Listener {
  const skill = new Map<string, number>()
  const chance = (item: string) => skill.get(item) ?? special[item] ?? base
  return {
    chance,
    msFor: (item) => (slow.includes(item) ? HAD_TO_THINK : HEARD_AT_ONCE),
    mistakeFor: (item, pool, random) => {
      const usual = confuses[item]
      return usual && pool.includes(usual) && random() < 0.85 ? usual : pick(random, pool.filter((other) => other !== item))
    },
    practise: (item, daysSince) => skill.set(item, chance(item) + (0.98 - chance(item)) * learns * Math.min(1, 0.4 + daysSince)),
  }
}

export interface Life {
  random: Random
  domain: Domain
  who: Listener
  days: number
  perDay: number
  checksPerDay?: number
}

export function live({ random, domain, who, days, perDay, checksPerDay = 0 }: Life) {
  const answers: Answer[] = []
  const pools: string[][] = []
  const lastSeen = new Map<string, number>()
  const seed = Math.floor(random() * 1e9)
  let checks = 0
  const reply = (asked: string, pool: readonly string[]) => (random() < who.chance(asked) ? asked : who.mistakeFor(asked, pool, random))
  for (let day = 1; day <= days; day++) {
    for (let count = 0; count < perDay; count++) {
      const at = day * DAY + count * 12_000
      const { item, pool } = chooseItem(random, answers, domain, at)
      answers.push({ at, domain, asked: item, answered: reply(item, pool), ms: who.msFor(item), check: false })
      pools.push(pool)
      who.practise(item, lastSeen.has(item) ? (at - lastSeen.get(item)!) / DAY : 1)
      lastSeen.set(item, at)
    }
    for (let count = 0; count < checksPerDay; count++) {
      const asked = checkItem(domain, checks++, seed)
      answers.push({ at: day * DAY + 5e6 + count, domain, asked, answered: reply(asked, itemsOf(domain)), ms: who.msFor(asked), check: true })
      pools.push([])
    }
  }
  return { answers, pools }
}
