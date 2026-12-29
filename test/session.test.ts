import { describe, expect, test } from "bun:test"
import { type Answer, DAY } from "../src/learn/ear"
import { type Domain, DOMAINS, itemsOf } from "../src/learn/ladder"
import { checksForToday, LINES_A_DAY, nextLine, type Page } from "../src/learn/session"
import { seeded } from "../src/theory/random"

function weeks(seed: number, days: number, chance: (domain: Domain, asked: string) => number, linesADay = LINES_A_DAY) {
  const random = seeded(seed)
  const answers: Answer[] = []
  const lines: Page[] = []
  const checks: Page[] = []
  const reply = ({ line, check, only }: Page, at: number) =>
    line.slots.forEach(({ domain, asked }, index) => {
      if (only !== undefined && only !== index) return
      answers.push({ at: at + index * 4000, domain, asked, answered: random() < chance(domain, asked) ? asked : itemsOf(domain).find((other) => other !== asked)!, ms: 2000, check })
    })
  for (let day = 1; day <= days; day++) {
    for (let count = 0; count < linesADay; count++) {
      const page = nextLine(random, answers, day * DAY + count * 9e4, lines.at(-1)?.line.key)
      lines.push(page)
      reply(page, day * DAY + count * 9e4)
    }
    for (const [index, page] of checksForToday(random, answers, seed).entries()) {
      checks.push(page)
      reply(page, day * DAY + 1e6 + index * 1e4)
    }
  }
  return { answers, lines, checks }
}

describe("days", () => {
  test("what this ear mixes up comes more often, the rest stays", () => {
    const share = (weak: string) => {
      const { answers } = weeks(3, 21, (domain, asked) => (domain === "chord" && asked === weak ? 0.4 : 0.93))
      const late = answers.filter(({ domain, check }) => domain === "chord" && !check).slice(60)
      return late.filter(({ asked }) => asked === "III").length / late.length
    }
    expect(share("III")).toBeGreaterThan(share("none") * 1.5)
    const { answers } = weeks(5, 21, () => 0.93)
    expect(new Set(answers.filter(({ domain, check }) => domain === "chord" && !check).slice(-40).map(({ asked }) => asked)).size).toBeGreaterThan(6)
  })

  test("a good ear moves on to seventh chords within three weeks, a struggling one does not", () => {
    const late = (chance: number) => weeks(8, 21, () => chance).lines.slice(-12).flatMap(({ line }) => line.chords)
    expect(late(0.96).some((chord) => chord.endsWith("7"))).toBe(true)
    expect(late(0.5).some((chord) => chord.endsWith("7"))).toBe(false)
  })

  test("a melody note that is mixed up comes more often too", () => {
    const share = (weak: string) => {
      const late = weeks(9, 28, (domain, asked) => (domain === "degree" && asked === weak ? 0.35 : 0.9)).answers.filter(({ domain, check }) => domain === "degree" && !check).slice(80)
      return late.filter(({ asked }) => asked === "3").length / late.length
    }
    expect(share("3")).toBeGreaterThan(share("none") * 1.25)
  })

  test("two years pass without a day that cannot start", () => {
    expect(weeks(2, 730, () => 0.97, 0).checks).toHaveLength(730 * 3)
  })

  test("the checks go through everything once a round, whatever the practice does", () => {
    const { checks } = weeks(11, 30, () => 0.6)
    for (const domain of DOMAINS) {
      const asked = checks.flatMap(({ line, only }) => (line.slots[only!]!.domain === domain ? [line.slots[only!]!.asked] : []))
      expect(asked).toHaveLength(30)
      const items = itemsOf(domain)
      expect(new Set(asked.slice(0, items.length)).size).toBe(Math.min(items.length, 30))
    }
  })
})
