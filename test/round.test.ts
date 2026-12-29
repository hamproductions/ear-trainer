import { describe, expect, test } from "bun:test"
import { buildLine } from "../src/drills/line"
import type { Answer } from "../src/learn/ear"
import { itemsOf } from "../src/learn/ladder"
import { answerFor, type Draft, draftOf, EMPTY, isComplete, nameDraft, tonesOf, touch } from "../src/play/draft"
import { cursorOf, type Effect, isRevealed, type Move, openRound, PAUSE, play, type Round, rowOf } from "../src/play/round"
import { parseChord, roman } from "../src/theory/chord"
import { type Degree, DEGREES } from "../src/theory/degree"

const LINE = buildLine({ key: "D", chords: ["IVM7", "V7", "iii7", "vi7"], seed: 12 })

function desk(round: Round = openRound(LINE, 0)) {
  const seen: Effect[] = []
  const at = { now: 1000 }
  const send = (move: { type: Move["type"]; semitones?: number; chord?: "starts" | "goes on" }) => {
    const outcome = play(round, { ...move, now: at.now } as Move)
    round = outcome.round
    seen.push(...outcome.effects)
  }
  const wait = (ms: number) => {
    at.now += ms
    send({ type: "tick" })
  }
  const tap = (degree: Degree) => send({ type: "tap", semitones: DEGREES[degree].semitones })
  const strike = (...degrees: Degree[]) => degrees.forEach((degree, index) => send({ type: "tap", chord: index ? "goes on" : "starts", semitones: DEGREES[degree].semitones }))
  const chord = (asked: string) => {
    const bass = parseChord(asked).bass
    const { third, fifth, seventh } = draftOf(parseChord(asked))
    for (const tone of [third, fifth === 7 ? undefined : fifth, seventh]) if (tone !== undefined) send({ type: "tap", semitones: DEGREES[bass].semitones + tone })
  }
  const answerAll = () => {
    for (let guard = 0; guard < 80 && !round.finished; guard++) {
      const place = round.places[cursorOf(round)]!
      if (place.domain === "chord") chord(place.asked)
      else tap(place.asked as Degree)
      wait(PAUSE.chord)
    }
  }
  return { send, wait, tap, strike, chord, answerAll, seen, at, get round() { return round }, records: () => [...new Map(seen.flatMap((effect): [string, Answer][] => (effect.type === "record" || effect.type === "slip" ? [[`${effect.answer.at}/${effect.answer.domain}`, effect.answer]] : []))).values()] }
}

describe("chords from few taps", () => {
  test("every chord of the ladder can be tapped, with three taps at most, and is named rightly", () => {
    for (const item of itemsOf("chord")) {
      const chord = parseChord(item)
      const draft = draftOf(chord)
      expect(tonesOf(draft).join()).toBe(tonesOf(draftOf(chord)).join())
      expect(answerFor(item, draft)).toBe(item)
      const taps = [draft.third, draft.fifth === 7 ? undefined : draft.fifth, draft.seventh].filter((tone) => tone !== undefined)
      expect(taps.length).toBeLessThanOrEqual(3)
      expect(taps.reduce<Draft>((built, tone) => touch(built, tone), EMPTY)).toEqual({ ...EMPTY, ...draft })
    }
  })

  test("one tap turns a wrong third into the right one", () => {
    const wrong = touch(touch(EMPTY, 4), 10)
    expect(roman(nameDraft("3", wrong)!)).toBe("III7")
    expect(roman(nameDraft("3", touch(wrong, 3))!)).toBe("iii7")
    expect(isComplete(touch(touch(EMPTY, 4), 4))).toBe(false)
  })
})

describe("writing a line", () => {
  test("a right answer writes itself and the next bar plays, without a button", () => {
    const d = desk()
    d.tap("4")
    expect(d.round.places[0]!.done).toBe(false)
    d.wait(PAUSE.note)
    expect(d.round.places[0]!.done).toBe(true)
    expect(d.seen.at(-1)).toEqual({ type: "hear", place: 1 })
    expect(cursorOf(d.round)).toBe(1)
  })

  test("a wrong tap is taken back with one tap and leaves no trace", () => {
    const d = desk()
    d.tap("5")
    d.send({ type: "undo" })
    d.wait(5000)
    expect(d.records()).toEqual([])
    d.tap("4")
    d.wait(PAUSE.note)
    expect(d.records()).toMatchObject([{ asked: "4", answered: "4" }])
  })

  test("four notes can be typed in a row, only the wrong one comes back", () => {
    const d = desk()
    for (const degree of ["4", "5", "1", "6"] as Degree[]) {
      d.wait(PAUSE.note - 200)
      d.tap(degree)
    }
    expect(d.records()).toEqual([])
    d.wait(PAUSE.note)
    expect(d.round.places.slice(0, 4).map(({ done }) => done)).toEqual([true, true, false, true])
    expect(d.seen.filter(({ type }) => type === "compare")).toEqual([{ type: "compare", place: 2, yours: "1" }])
    expect(cursorOf(d.round)).toBe(2)
    d.wait(4000)
    d.tap("3")
    d.wait(PAUSE.note)
    expect(d.round.corrections).toEqual([{ place: 2, yours: "1" }])
    d.send({ type: "goOn" })
    expect(rowOf(d.round)).toBe("chord")
    expect(d.records().map(({ asked, answered }) => `${asked}${answered}`)).toEqual(["44", "55", "31", "66"])
  })

  test("the neighbour key, mended at once, counts as a slip and not as a mistake", () => {
    const d = desk()
    d.tap("♯4")
    d.wait(PAUSE.note)
    d.wait(300)
    d.tap("4")
    d.wait(PAUSE.note)
    expect(d.round.corrections).toEqual([])
    expect(d.records()).toMatchObject([{ asked: "4", answered: "4" }])
  })

  test("two misses solve the place and explain it, the first one is what is remembered", () => {
    const d = desk()
    d.tap("2")
    d.wait(PAUSE.note)
    d.wait(3000)
    d.tap("6")
    d.wait(PAUSE.note)
    expect(d.round.corrections).toEqual([{ place: 0, yours: "2" }])
    d.tap("5")
    expect(d.round.places[1]!.pencil).toBeUndefined()
    d.send({ type: "goOn" })
    expect(d.seen.at(-1)).toEqual({ type: "hear", place: 1 })
    expect(d.records()).toMatchObject([{ asked: "4", answered: "2" }])
  })

  test("a chord: the wrong one stays on the keys, one tap mends it", () => {
    const d = desk(openRound(LINE, 0, { parts: ["chord"] }))
    d.chord("IVM7")
    d.wait(PAUSE.chord)
    d.chord("V7")
    d.wait(PAUSE.chord)
    expect(d.round.draft).toEqual(EMPTY)
    d.chord("III7")
    d.wait(PAUSE.chord)
    expect(d.seen.at(-1)).toEqual({ type: "compare", place: 6, yours: "III7" })
    expect(roman(nameDraft("3", d.round.draft)!)).toBe("III7")
    d.wait(5000)
    expect(d.round.places[6]!.tries).toHaveLength(1)
    d.send({ type: "tap", semitones: DEGREES["5"].semitones })
    d.wait(PAUSE.chord)
    expect(d.round.places[6]).toMatchObject({ done: true, tries: ["III7", "iii7"] })
    expect(d.round.corrections).toEqual([{ place: 6, yours: "III7" }])
  })

  test("a chord played on a MIDI keyboard counts as it is played, also twice and with doubled notes", () => {
    const d = desk(openRound(LINE, 0, { parts: ["chord"] }))
    d.strike("4", "6", "1", "3")
    d.strike("4", "6", "1", "3", "6")
    d.wait(PAUSE.chord)
    expect(d.round.places[4]!.tries).toEqual(["IVM7"])
    d.strike("5", "7", "2")
    d.wait(PAUSE.chord)
    d.strike("5", "7", "2", "4")
    d.wait(PAUSE.chord)
    expect(d.round.places[5]!.tries).toEqual(["V", "V7"])
  })

  test("a chord can be built on a MIDI keyboard one key after the other, and changed after a miss", () => {
    const d = desk(openRound(LINE, 0, { parts: ["chord"] }))
    d.strike("6")
    d.wait(400)
    d.strike("3")
    d.wait(PAUSE.chord)
    expect(d.round.places[4]).toMatchObject({ done: true, tries: ["IVM7"] })
    d.strike("♭7", "4")
    d.wait(PAUSE.chord)
    d.wait(2000)
    d.strike("7")
    d.wait(300)
    d.strike("4")
    d.wait(PAUSE.chord)
    expect(d.round.places[5]!.tries).toEqual(["v7", "V7"])
  })

  test("a chord struck as a whole replaces the one before it", () => {
    const d = desk(openRound(LINE, 0, { parts: ["chord"] }))
    d.strike("♭6", "♭3")
    d.wait(500)
    d.strike("4", "6", "1", "3")
    d.wait(PAUSE.chord)
    expect(d.round.places[4]!.tries).toEqual(["IVM7"])
  })

  test("two places missed twice are explained one after the other", () => {
    const d = desk()
    for (const degree of ["1", "1", "3", "6"] as Degree[]) d.tap(degree)
    d.wait(PAUSE.note)
    d.wait(3000)
    for (const degree of ["2", "2"] as Degree[]) d.tap(degree)
    d.wait(PAUSE.note)
    expect(d.round.corrections).toEqual([{ place: 0, yours: "1" }, { place: 1, yours: "1" }])
    d.send({ type: "goOn" })
    expect(d.round.corrections).toEqual([{ place: 1, yours: "1" }])
    d.send({ type: "goOn" })
    expect(rowOf(d.round)).toBe("chord")
  })

  test("the time the music needs is not counted as slowness", () => {
    const d = desk()
    d.at.now += 9000
    d.send({ type: "ready" })
    d.at.now += 1500
    d.tap("4")
    d.wait(PAUSE.note)
    expect(d.records()).toMatchObject([{ ms: 1500 }])
  })

  test("a first miss is remembered at once, even if the page is closed then", () => {
    const d = desk()
    d.tap("1")
    d.wait(PAUSE.note)
    expect(d.records()).toMatchObject([{ asked: "4", answered: "1" }])
  })

  test("without a third nothing is written, however long it takes", () => {
    const d = desk(openRound(LINE, 0, { parts: ["chord"] }))
    d.send({ type: "tap", semitones: DEGREES["4"].semitones + 11 })
    d.wait(60_000)
    expect(d.records()).toEqual([])
  })

  test("a whole line goes through bass, chords and melody and ends by itself", () => {
    const d = desk()
    d.answerAll()
    expect(d.round.finished).toBe(true)
    expect(d.records()).toHaveLength(LINE.slots.length)
    expect(d.records().every(({ asked, answered }) => asked === answered)).toBe(true)
    expect(d.records().map(({ domain }) => domain).filter((domain, index, all) => domain !== all[index - 1])).toEqual(["bass", "chord", "degree"])
  })

  test("what is given never tells the answer before it is written", () => {
    const shown = (round: Round) => round.places.filter((place) => isRevealed(round, place)).map(({ domain }) => domain)
    const bassCheck = openRound(LINE, 0, { check: true, only: 2 })
    expect(new Set(shown(bassCheck))).toEqual(new Set(["bass"]))
    expect(new Set(shown(openRound(LINE, 0, { parts: ["chord"] })))).toEqual(new Set(["bass", "chord"]))
    expect(new Set(shown(play(play(bassCheck, { type: "tap", semitones: 4, now: 0 }).round, { type: "write", now: 0 }).round))).toEqual(new Set(["bass", "chord", "degree"]))
  })

  test("a check asks one thing and corrects nothing", () => {
    const d = desk(openRound(LINE, 0, { check: true, only: 2 }))
    expect(cursorOf(d.round)).toBe(2)
    d.tap("1")
    d.wait(PAUSE.note)
    expect(d.round.finished).toBe(true)
    expect(d.round.corrections).toEqual([])
    expect(d.records()).toMatchObject([{ asked: "3", answered: "1", check: true }])
    expect(d.seen.some(({ type }) => type === "compare")).toBe(false)
  })
})
