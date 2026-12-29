import { describe, expect, test } from "bun:test"
import { chooseChain, isSeventh } from "../src/drills/chain"
import { BAR, buildLine, buildNote, type Line, noteName, wholeSong } from "../src/drills/line"
import { readLink, writeLink } from "../src/drills/link"
import { cut, endOf, type Sound } from "../src/drills/sound"
import { DOMAINS, itemsOf, openItems, topRung } from "../src/learn/ladder"
import { chordDegrees, chordSymbol, parseChord, roman } from "../src/theory/chord"
import { DEGREE_IDS, DEGREES, type Degree, degreeFromSemitones, degreeName, stepLabel, stepOf } from "../src/theory/degree"
import { writeMelody } from "../src/theory/melody"
import { KEYS, type KeyName, mod } from "../src/theory/pitch"
import { KNOWN, nameOf, PROGRESSION_IDS, PROGRESSIONS } from "../src/theory/progressions"
import { seeded } from "../src/theory/random"

const heardIn = (key: KeyName, sounds: readonly Sound[]) => [...new Set(sounds.map(({ midi }) => degreeFromSemitones(midi - KEYS.indexOf(key))))]
const chainFor = (seed: number, chordRung: number, bassRung: number) =>
  chooseChain(seeded(seed), { chords: openItems("chord", chordRung), basses: openItems("bass", bassRung), worth: () => 1 })

function soundsAsAsked({ key, band, voice, slots }: Line) {
  for (const { domain, asked, from, to } of slots) {
    const here = cut(domain === "degree" ? voice : band, from, to)
    const low = heardIn(key, here.filter(({ part }) => part === "bass"))
    if (domain === "degree" && heardIn(key, here).join() !== asked) return `${asked} at ${from}`
    if (domain === "bass" && low.join() !== asked) return `bass ${asked} at ${from}`
    if (domain === "chord") {
      const heard = heardIn(key, here).sort()
      if (heard.join() !== chordDegrees(parseChord(asked)).sort().join() || low[0] !== stepOf(parseChord(asked).bass)) return `chord ${asked} at ${from}: ${heard}`
    }
  }
  return ""
}

describe("a line", () => {
  test("every answer is what really sounds, in every key", () => {
    let slots = 0
    for (let chordRung = 0; chordRung <= topRung("chord"); chordRung++) for (let seed = 1; seed <= 60; seed++) {
      const chords = chainFor(seed, chordRung, Math.min(chordRung, topRung("bass")))
      const line = buildLine({ key: KEYS[seed % 12]!, chords, seed })
      expect(soundsAsAsked(line)).toBe("")
      expect(line.slots.filter(({ domain }) => domain !== "degree")).toHaveLength(8)
      slots += line.slots.length
    }
    expect(slots).toBeGreaterThan(3000)
  })

  test("no chord comes twice in a row, and plain and seventh chords are not mixed", () => {
    for (let seed = 1; seed <= 300; seed++) {
      const chain = chainFor(seed, 5, 3).map(parseChord)
      chain.slice(1).forEach((chord, index) => expect(roman(chord)).not.toBe(roman(chain[index]!)))
      expect(new Set(chain.filter(({ root, bass }) => root === bass).map(isSeventh)).size).toBeLessThanOrEqual(KNOWN.some(({ chords }) => chords.map(roman).join() === chain.map(roman).join()) ? 2 : 1)
    }
  })

  test("a beginner's lines still vary", () => {
    expect(new Set(Array.from({ length: 100 }, (_, seed) => chainFor(seed, 0, 0).join())).size).toBeGreaterThan(25)
  })

  test("every progression can come up, and the common ones do from the first day", () => {
    const ladder = new Set(itemsOf("chord"))
    const reachable = new Set(KNOWN.filter(({ chords }) => chords.every((chord) => ladder.has(roman(chord)))).map(({ chords }) => nameOf(chords)))
    expect(PROGRESSION_IDS.filter((id) => !reachable.has(nameOf(PROGRESSIONS[id])))).toEqual([])
    for (const [chordRung, bassRung] of [[0, 0], [2, 1], [5, 3]] as const) {
      const names = Array.from({ length: 1000 }, (_, seed) => nameOf(chainFor(seed + 1, chordRung, bassRung).map(parseChord)))
      const share = (wanted: (name: (typeof names)[number]) => boolean) => names.filter(wanted).length / names.length
      expect(share((name) => name !== undefined)).toBeGreaterThan(0.5)
      expect(share((name) => name === "oudou")).toBeGreaterThan(0.03)
      expect(share((name) => name === "oudou")).toBeLessThan(0.2)
    }
  })

  test("every item of the ladder can be put into a line", () => {
    for (const domain of ["bass", "chord"] as const) for (const item of itemsOf(domain)) for (let seed = 1; seed <= 5; seed++) {
      const chain = chooseChain(seeded(seed), { chords: itemsOf("chord"), basses: DEGREE_IDS, worth: () => 1, must: (chord) => (domain === "bass" ? stepOf(chord.bass) : roman(chord)) === item })
      expect(chain.map(parseChord).some((chord) => (domain === "bass" ? stepOf(chord.bass) : roman(chord)) === item)).toBe(true)
    }
  })

  test("the song starts after the key is set, with the leading tone in it", () => {
    const line = buildLine({ key: "C", chords: ["IVM7", "V7", "iii7", "vi7"], seed: 5 })
    expect(heardIn("C", cut(line.home, 2, 3))).toContain("7")
    expect(endOf(wholeSong(line, false))).toBe(5 + 4 * BAR)
    expect(nameOf(line.parsed)).toBe("oudou")
  })

  test("a note has one name, the one of its chord", () => {
    const over = (key: KeyName, chord: string) => ({ key, parsed: [parseChord(chord)] })
    expect(noteName(over("D", "III7"), { bar: 0, domain: "degree" }, "♭6")).toBe("A♯")
    expect(noteName(over("D", "vi7"), { bar: 0, domain: "degree" }, "5")).toBe("A")
    expect(noteName(over("C", "♯v°7"), { bar: 0, domain: "bass" }, "♭6")).toBe("G♯")
    expect(noteName(over("C", "♭VI"), { bar: 0, domain: "bass" }, "♭6")).toBe("A♭")
    expect(noteName(over("C", "♯v°7"), { bar: 0, domain: "bass" }, "4")).toBe("F")
    expect(chordSymbol("C", parseChord("♯v°7")).startsWith(noteName(over("C", "♯v°7"), { bar: 0, domain: "bass" }, "♭6"))).toBe(true)
  })

  test("the step is read from the name, in every key", () => {
    for (const key of KEYS) for (const degree of [...DEGREE_IDS, "♯5" as const]) expect(stepLabel(key, degreeName(key, degree))).toBe(degree)
  })

  test("a single note stands in the key", () => {
    for (const degree of itemsOf("degree") as Degree[]) for (const key of KEYS) expect(heardIn(key, buildNote(key, degree, 3).voice)).toEqual([degree])
  })
})

describe("phrases", () => {
  test("melodies fill the bars, stay singable and rest on the chord", () => {
    let notes = 0
    let stuck = 0
    for (const shape of [{ notesPerBar: 2, widestLeap: 5 }, { notesPerBar: 4, widestLeap: 7 }, { notesPerBar: 6, widestLeap: 9 }]) for (const id of PROGRESSION_IDS) for (const key of KEYS) for (const seed of [1, 2, 3]) {
      const chords = PROGRESSIONS[id]
      const melody = writeMelody(seeded(seed), key, chords, shape)
      let end = 0
      for (const [index, { at, beats, midi, degree }] of melody.entries()) {
        const before = melody[index - 1]
        const where = `${id} ${key} ${seed} note ${index}`
        if (at !== end) throw new Error(`gap at ${where}`)
        if (midi < 60 || midi > 77 || mod(midi - KEYS.indexOf(key), 12) !== DEGREES[degree].semitones) throw new Error(`wrong note at ${where}`)
        if ((Number.isInteger(at / 2) || beats >= 2 || Math.floor((at + beats - 0.25) / 2) > Math.floor(at / 2)) && !chordDegrees(chords[Math.floor(at / 4)]!).includes(degree)) throw new Error(`off the chord at ${where}`)
        if (before && Math.abs(midi - before.midi) > shape.widestLeap) throw new Error(`leap at ${where}`)
        if (index >= 3 && melody.slice(index - 3, index).every((other) => other.midi === midi)) stuck++
        end = at + beats
        notes++
      }
      expect(end).toBe(chords.length * 4)
    }
    expect(stuck / notes).toBeLessThan(0.001)
  })
})

describe("addresses", () => {
  test("every line has a link that leads back to it", () => {
    for (const key of KEYS) for (let seed = 1; seed <= 40; seed++) {
      const address = { view: "line" as const, plan: { key, chords: chainFor(seed, 5, 3), seed } }
      expect(readLink(writeLink(address))).toEqual(address)
      expect(readLink(encodeURI(writeLink(address)))).toEqual(address)
    }
    for (const only of DOMAINS) expect(readLink(`#/${only}`)).toEqual({ view: "day", only })
  })

  test("a broken link opens the day", () => {
    for (const hash of ["", "#/", "#/x", "#/line/D/I-IV/1", "#/line/H/I-IV-V-I/1", "#/line/D/I-IV-V-Q/1", "#/line/D/I-IV-V-I/", "#/line/D/I-IV-V-I/-3", "#/%"]) expect(readLink(hash)).toEqual({ view: "day" })
  })
})
