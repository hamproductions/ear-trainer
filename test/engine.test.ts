import { describe, expect, test } from "bun:test"
import { type Answer, DAY, readEar } from "../src/learn/ear"
import { type Domain, DOMAINS, itemsOf, openItems } from "../src/learn/ladder"
import { chooseItem, weigh } from "../src/learn/next"
import { CHECK_BLOCK, checkItem, checkRound, type Measured, prove } from "../src/learn/proof"
import { seeded } from "../src/theory/random"
import { listener, live } from "./learner"

const LISTENERS = 200
const share = <T>(items: readonly T[], test: (item: T) => boolean) => items.filter(test).length / items.length
const mean = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length
const runs = <T>(make: (seed: number) => T) => Array.from({ length: LISTENERS }, (_, index) => make(index + 1))

describe("what comes next", () => {
  test("finds the pair this ear mixes up, and asks it more often", () => {
    const found = runs((seed) => {
      const who = listener(0.96, { special: { "3": 0.45, "6": 0.55 }, confuses: { "3": "6", "6": "3" } })
      const { answers } = live({ random: seeded(seed), domain: "degree", who, days: 5, perDay: 24 })
      const ear = readEar(answers, "degree", answers.at(-1)!.at)
      const [first, second] = openItems("degree", 0).sort((a, b) => ear.chance(a) - ear.chance(b))
      return { pair: [first, second].sort().join(), asked: share(answers.slice(48), ({ asked }) => asked === "3" || asked === "6") }
    })
    expect(share(found, ({ pair }) => pair === "3,6")).toBeGreaterThanOrEqual(0.95)
    expect(mean(found.map(({ asked }) => asked))).toBeGreaterThan(0.5)
  })

  test("a mistake never gives the next answer away", () => {
    const after = [1, 2, 3, 4, 5, 6].map(() => ({ same: 0, total: 0 }))
    runs((seed) => {
      const { answers } = live({ random: seeded(seed), domain: "degree", who: listener(0.75), days: 6, perDay: 24 })
      answers.forEach((answer, index) => {
        if (answer.asked === answer.answered) return
        after.forEach((slot, lag) => {
          const later = answers[index + lag + 1]
          if (!later) return
          slot.total++
          if (later.asked === answer.asked) slot.same++
        })
      })
    })
    for (const { same, total } of after) expect(same / total).toBeLessThan(0.45)
  })

  test("the easy ones stay in the mix", () => {
    runs((seed) => {
      const who = listener(0.97, { special: { "3": 0.4 }, confuses: { "3": "6" } })
      const { answers } = live({ random: seeded(seed), domain: "degree", who, days: 8, perDay: 24 })
      expect(new Set(answers.slice(-96).map(({ asked }) => asked)).size).toBeGreaterThanOrEqual(4)
    })
  })

  test("days stay neither too easy nor too hard while the ear learns", () => {
    const right = runs((seed) => {
      const { answers } = live({ random: seeded(seed), domain: "degree", who: listener(0.55, { learns: 0.05 }), days: 30, perDay: 12 })
      return share(answers.slice(120), ({ asked, answered }) => asked === answered)
    })
    expect(Math.min(...right)).toBeGreaterThan(0.62)
    expect(Math.max(...right)).toBeLessThan(0.96)
  })

  test("a strong ear reaches the hard items quickly, a weak one does not", () => {
    const reach = (chance: number) => mean(runs((seed) => live({ random: seeded(seed), domain: "degree", who: listener(chance), days: 10, perDay: 20 }).pools.at(-1)!.length))
    expect(reach(0.98)).toBeGreaterThan(8)
    expect(reach(0.55)).toBeLessThan(6)
  })

  test("right but slow comes back more often than right and fast", () => {
    const shares = runs((seed) => {
      const { answers } = live({ random: seeded(seed), domain: "degree", who: listener(0.9, { slow: ["3"] }), days: 6, perDay: 24 })
      return [share(answers, ({ asked }) => asked === "3"), share(answers, ({ asked }) => asked === "2")] as const
    })
    expect(mean(shares.map(([slow]) => slow))).toBeGreaterThan(mean(shares.map(([, fast]) => fast)) * 1.1)
  })

  const allRight = (domain: Domain, items: readonly string[], rounds: number, everyDays: number): Answer[] =>
    Array.from({ length: rounds }, (_, round) => items.map((asked, index) => ({ at: DAY + round * everyDays * DAY + index * 5000, domain, asked, answered: asked, ms: 900, check: false }))).flat()

  test("a break takes nothing away that was reached, not even when the first answers after it are wrong", () => {
    for (const domain of DOMAINS) {
      const items = itemsOf(domain)
      const answers = allRight(domain, items, 25, 2)
      for (const pause of [0, 21, 42, 60, 200, 1000]) {
        const back = answers.at(-1)!.at + pause * DAY
        expect(weigh(answers, domain, back).pool).toEqual(items)
        const rusty = items.slice(0, 5).map((asked, index) => ({ at: back + index * 5000, domain, asked, answered: "?", ms: 900, check: false }))
        expect(weigh([...answers, ...rusty], domain, back + 60_000).pool).toEqual(items)
      }
    }
  })

  test("practising every ten days opens new items too", () => {
    for (const domain of DOMAINS) expect(weigh(allRight(domain, openItems(domain, 0), 8, 10), domain, 81 * DAY).rung).toBe(1)
  })

  test("the first question works without any history", () => {
    expect(chooseItem(seeded(1), [], "bass", 0).pool).toEqual(["1", "4", "5", "6", "3"])
  })
})

describe("proof", () => {
  test("every check round asks everything once", () => {
    const items = itemsOf("degree")
    for (let round = 0; round < 5; round++) expect(new Set(items.map((_, index) => checkItem("degree", round * items.length + index, 7))).size).toBe(items.length)
  })

  const YEARS = 1000
  const years = <T>(make: (seed: number) => T) => Array.from({ length: YEARS }, (_, index) => make(index + 1))
  const uneven = (seed: number, middle: number) => {
    const random = seeded(seed * 7919)
    const special = Object.fromEntries(DOMAINS.flatMap((domain) => itemsOf(domain).map((item) => [item, Math.min(0.97, Math.max(0.08, middle + (random() - 0.5) * 0.7))])))
    return listener(middle, { special })
  }
  const checksOnly = (seed: number, chances: (day: number) => number, days: number, domains: readonly Domain[]) => {
    const random = seeded(seed)
    const before = uneven(seed, chances(0))
    const after = uneven(seed, chances(days))
    const answers: Answer[] = []
    const plan = domains.map((domain) => ({ domain, items: Array.from({ length: Math.ceil(days / itemsOf(domain).length) }, (_, round) => checkRound(domain, round, seed)).flat() }))
    for (let day = 0; day < days; day++) {
      for (const { domain, items } of plan) {
        const asked = items[day]!
        const who = day < days / 2 ? before : after
        answers.push({ at: day * DAY, domain, asked, answered: random() < who.chance(asked) ? asked : "?", ms: 2000, check: true })
      }
    }
    return answers
  }
  const everClaims = (answers: Answer[], measured: Measured) => {
    const size = CHECK_BLOCK[measured === "all" ? "all" : "one"]
    return Array.from({ length: Math.floor(answers.length / size) }, (_, block) => prove(answers.slice(0, (block + 1) * size), measured).verdict).some((verdict) => verdict === "better" || verdict === "worse")
  }

  test("an ear that does not change is not told otherwise, in at least 95 of 100 years", () => {
    for (const middle of [0.4, 0.6, 0.8]) {
      expect(share(years((seed) => everClaims(checksOnly(seed, () => middle, 365, DOMAINS), "all")), Boolean)).toBeLessThanOrEqual(0.05)
      expect(share(years((seed) => everClaims(checksOnly(seed, () => middle, 365, ["bass"]), "bass")), Boolean)).toBeLessThanOrEqual(0.05)
    }
  })

  test("a gain from 45 to 80 percent is seen: overall after two blocks in 95 of 100 cases, for one kind in 75", () => {
    const seen = (domains: readonly Domain[], measured: Measured, days: number) =>
      share(years((seed) => prove(checksOnly(seed, (day) => (day === 0 ? 0.45 : 0.8), days, domains), measured).verdict), (verdict) => verdict === "better")
    expect(seen(DOMAINS, "all", 2 * CHECK_BLOCK.all / DOMAINS.length)).toBeGreaterThanOrEqual(0.95)
    expect(seen(["bass"], "bass", 2 * CHECK_BLOCK.one)).toBeGreaterThanOrEqual(0.75)
  })
})
