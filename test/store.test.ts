import { describe, expect, test } from "bun:test"
import { type Answer, DAY } from "../src/learn/ear"
import { checksForToday, nextLine } from "../src/learn/session"
import { findToday, keepToday } from "../src/learn/today"
import { openRound } from "../src/play/round"
import { seeded } from "../src/theory/random"
import { merge, openNotebook, readText, safeShelf, saveNotebook, type Shelf, writeText } from "../src/learn/store"

const answer = (at: number, more: Partial<Answer> = {}): Answer => ({ at, domain: "chord", asked: "III7", answered: "iii", ms: 2100, check: false, ...more })

function shelf(start: Record<string, string> = {}, room = Number.POSITIVE_INFINITY): Shelf & { all: Map<string, string> } {
  const all = new Map(Object.entries(start))
  return {
    all,
    getItem: (key) => all.get(key) ?? null,
    setItem: (key, value) => {
      if (value.length > room) throw new Error("QuotaExceededError")
      all.set(key, value)
    },
  }
}

describe("the answers stay", () => {
  test("written and read back unchanged", () => {
    const place = shelf()
    const notebook = { seed: 77, answers: [answer(1), answer(2, { domain: "degree", asked: "♭6", answered: "♭6", check: true })] }
    expect(saveNotebook(place, notebook)).toEqual({ saved: true, notebook })
    expect(openNotebook(place, () => 1)).toEqual(notebook)
  })

  test("the state of the old app is not touched", () => {
    const old = { "chordvibe-ear-lab-v4": '{"drillId":"chords"}' }
    const place = shelf(old)
    saveNotebook(place, openNotebook(place, () => 5))
    expect(place.all.get("chordvibe-ear-lab-v4")).toBe(old["chordvibe-ear-lab-v4"])
  })

  test("damaged text is put aside, not lost, and damaged lines are skipped", () => {
    const place = shelf({ "ear-trainer-answers-v1": "{oops" })
    expect(openNotebook(place, () => 5)).toEqual({ seed: 5, answers: [] })
    expect(place.all.get("ear-trainer-answers-broken")).toBe("{oops")
    expect(readText('{"seed":1,"lines":[[1,0,"1","1",900,0],[2,99,"1","1",900,0],null,[3]]}')?.answers).toHaveLength(1)
  })

  test("a full disk is reported, not thrown", () => {
    expect(saveNotebook(shelf({}, 10), { seed: 1, answers: [answer(1)] }).saved).toBe(false)
    expect(openNotebook(shelf({ "ear-trainer-answers-v1": "{oops, and a long text" }, 10), () => 3)).toEqual({ seed: 3, answers: [] })
  })

  test("three years of daily practice fit into two megabytes", () => {
    const answers = Array.from({ length: 24 * 365 * 3 }, (_, index) => answer(1_800_000_000_000 + index))
    expect(writeText({ seed: 1, answers }).length).toBeLessThan(2_000_000)
  })

  test("an old tab does not wipe out what a newer tab has written", () => {
    const place = shelf()
    saveNotebook(place, { seed: 1, answers: [answer(1)] })
    saveNotebook(place, { seed: 1, answers: [answer(1), answer(2), answer(3)] })
    expect(saveNotebook(place, { seed: 1, answers: [answer(1), answer(4)] }).notebook.answers.map(({ at }) => at)).toEqual([1, 2, 3, 4])
  })

  test("a corrected slip replaces the first record", () => {
    const place = shelf()
    saveNotebook(place, { seed: 1, answers: [answer(1)] })
    expect(saveNotebook(place, { seed: 1, answers: [answer(1, { answered: "III7" })] }).notebook.answers).toEqual([answer(1, { answered: "III7" })])
  })

  test("a browser that blocks storage still works, for as long as the page is open", () => {
    const blocked = safeShelf(() => {
      throw new Error("SecurityError")
    })
    expect(blocked.lasting).toBe(false)
    saveNotebook(blocked, { seed: 5, answers: [answer(1)] })
    expect(openNotebook(blocked, () => 1)).toEqual({ seed: 5, answers: [answer(1)] })
  })

  test("even after many years no check is dropped", () => {
    const many = Array.from({ length: 41_000 }, (_, index) => answer(index + 1, { check: index < 500 }))
    const kept = readText(writeText({ seed: 1, answers: many }))!.answers
    expect(kept).toHaveLength(40_000)
    expect(kept.filter(({ check }) => check)).toHaveLength(500)
    expect(kept.at(-1)!.at).toBe(41_000)
  })

  test("a day goes on where it stood after a reload", () => {
    const place = shelf()
    const pages = [nextLine(seeded(4), [], 0), ...checksForToday(seeded(5), [], 1)]
    for (const [index, page] of pages.entries()) {
      const fresh = openRound(page.line, 0, page)
      const round = { ...fresh, places: fresh.places.map((one, at) => (at === 1 && !one.given ? { ...one, tries: [one.asked], done: true } : one)) }
      keepToday(place, "Tue", "#/", { since: 7, pages, index, round }, 8)
      const back = findToday(place, "Tue", "#/", undefined, 0)!
      expect(back.since).toBe(7)
      expect(back.pages.map(({ line }) => line)).toEqual(pages.map(({ line }) => line))
      expect(back.round.places).toEqual(round.places)
    }
    expect(findToday(place, "Wed", "#/", undefined, 0)).toBeUndefined()
    expect(findToday(place, "Tue", "#/bass", undefined, 0)).toBeUndefined()
    keepToday(place, "Tue", "#/", undefined, 9)
    expect(findToday(place, "Tue", "#/", undefined, 0)).toBeUndefined()
    expect(findToday(shelf({ "ear-trainer-today-v1": '[null,{"date":"Tue","link":"#/","since":0,"pages":[{}],"index":0,"places":[]}]' }), "Tue", "#/", undefined, 0)).toBeUndefined()
  })

  test("a window from before midnight leaves the sheet of the new day alone", () => {
    const place = shelf()
    const page = nextLine(seeded(4), [], 0)
    const progress = (since: number) => ({ since, pages: [page], index: 0, round: openRound(page.line, since, page) })
    keepToday(place, "Tue", "#/", progress(DAY), DAY)
    keepToday(place, "Wed", "#/", progress(1.1 * DAY), 1.1 * DAY)
    keepToday(place, "Tue", "#/", progress(DAY), 1.2 * DAY)
    expect(findToday(place, "Wed", "#/", undefined, 1.2 * DAY)?.since).toBe(1.1 * DAY)
    keepToday(place, "Fri", "#/", progress(4 * DAY), 4 * DAY)
    expect(JSON.parse(place.getItem("ear-trainer-today-v1")!)).toHaveLength(1)
  })

  test("two devices are put together without doubles", () => {
    const mine = { seed: 1, answers: [answer(1), answer(3)] }
    const other = { seed: 2, answers: [answer(2), answer(3)] }
    expect(merge(mine, other)).toEqual({ seed: 1, answers: [answer(1), answer(2), answer(3)] })
  })
})
