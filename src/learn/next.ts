import { pickWeighted, type Random } from "../theory/random"
import { type Answer, DAY, type Ear, type Heard, readEar, shareOf } from "./ear"
import { type Domain, DOMAINS, LADDER, openItems, topRung } from "./ladder"

const AIM = 0.82
const STEER = 5
const LOOK_BACK = 10
const SLOW_WEIGHT = 0.25
const REMATCH = { soonest: 2, latest: 6, weight: 6 }
const OPENS = { each: 0.72, mean: 0.85, asked: 4 }

const OPEN = Object.fromEntries(DOMAINS.map((domain) => [domain, LADDER[domain].map((_, rung) => openItems(domain, rung))])) as Record<Domain, string[][]>

function opensNext(heard: Heard, domain: Domain, rung: number) {
  let sum = 0
  for (const item of OPEN[domain][rung]!) {
    const { asked, right, total, provenRight, provenTotal } = heard.get(item)!
    const share = Math.max(shareOf(right, total), shareOf(provenRight, provenTotal))
    if (asked < OPENS.asked || share < OPENS.each) return false
    sum += share
  }
  return sum / OPEN[domain][rung]!.length >= OPENS.mean
}

function pressure(recent: readonly Answer[]) {
  if (recent.length < 4) return 0
  const share = recent.filter(({ asked, answered }) => asked === answered).length / recent.length
  return share - AIM
}

function overdue(ear: Ear, item: string, now: number) {
  const { lastAt, steadyDays } = ear.hearing(item)
  if (!lastAt) return 2.5
  return Math.min(2.5, 0.4 + (now - lastAt) / DAY / steadyDays)
}

function rematch(recent: readonly Answer[], item: string) {
  return recent.some(({ asked, answered }, index) => {
    const ago = recent.length - index
    return asked !== answered && ago >= REMATCH.soonest && ago <= REMATCH.latest && (item === asked || item === answered) && !recent.slice(index + 1).some((later) => later.asked === item)
  })
}

export interface Weighing {
  pool: string[]
  rung: number
  weight(item: string): number
}

export function weigh(answers: readonly Answer[], domain: Domain, now: number): Weighing {
  const training = answers.filter((answer) => answer.domain === domain && !answer.check)
  let rung = 0
  const ear = readEar(training, domain, now, (heard) => {
    while (rung < topRung(domain) && opensNext(heard, domain, rung)) rung++
  })
  const pool = OPEN[domain][rung]!
  const recent = training.slice(-LOOK_BACK)
  const last = recent.at(-1)?.asked
  const push = pressure(recent)
  const weight = (item: string) => {
    if (item === last && pool.length > 2) return 0.15
    const chance = ear.chance(item)
    const need = 0.12 + (1 - chance) + SLOW_WEIGHT * ear.hearing(item).slowness
    const steer = Math.exp(-push * STEER * (chance - AIM) * 4)
    const newest = LADDER[domain][rung]!.includes(item) && ear.hearing(item).asked < OPENS.asked ? 1.6 : 1
    return need * overdue(ear, item, now) * steer * newest * (rematch(recent, item) ? REMATCH.weight : 1)
  }
  return { pool, rung, weight }
}

export function chooseItem(random: Random, answers: readonly Answer[], domain: Domain, now: number) {
  const { pool, rung, weight } = weigh(answers, domain, now)
  return { item: pickWeighted(random, pool, weight), pool, rung }
}
