import { describe, expect, test } from "bun:test"
import { chordDegrees, chordSymbol, parseChord, QUALITIES, QUALITY_IDS, roman, soundOverBass, toneName } from "../src/theory/chord"
import { DEGREE_IDS, DEGREES, degreeFromSemitones, degreeName, degreePitchClass } from "../src/theory/degree"
import { KEYS, pitchClass } from "../src/theory/pitch"
import { soundOf, voiceChord, voiceProgression } from "../src/theory/voicing"

const ROMANS = ["I", "ii", "iii", "IV", "V", "vi", "vii°", "III7", "VI7", "II7", "iv", "♭VI", "♭VII", "V7sus4", "iiø7", "♯iv°7", "♯v°7", "♯ivø7", "I+", "IV/5", "V/7", "IM7", "ivm6".replace("m", "")]

describe("scale steps", () => {
  test("stand in order, one for each half step", () => {
    expect(DEGREE_IDS.map((degree) => DEGREES[degree].semitones)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
    expect(DEGREE_IDS.map((_, semitones) => degreeFromSemitones(semitones))).toEqual(DEGREE_IDS)
  })
})

describe("chord text", () => {
  test.each(ROMANS)("%s reads and writes back", (text) => {
    expect(roman(parseChord(text))).toBe(text)
  })

  test("names follow the key", () => {
    expect(chordSymbol("E", parseChord("III7"))).toBe("G♯7")
    expect(chordSymbol("A♭", parseChord("iv"))).toBe("D♭m")
    expect(chordSymbol("D♭", parseChord("♭VI"))).toBe("B𝄫")
    expect(chordSymbol("C", parseChord("IV/5"))).toBe("F/G")
    expect(degreeName("F♯", "7")).toBe("E♯")
  })

  test("a secondary dominant carries its leading tone", () => {
    expect(chordDegrees(parseChord("III7"))).toEqual(["3", "♭6", "7", "2"])
  })

  test("the passing chord to vi is written with a sharp", () => {
    const passing = parseChord("♯v°7")
    expect(chordSymbol("C", passing)).toBe("G♯dim7")
    expect([0, 3, 6, 9].map((tone) => toneName("C", passing, tone))).toEqual(["G♯", "B", "D", "F"])
  })

  test("nonsense is refused", () => {
    expect(() => parseChord("H7")).toThrow()
    expect(() => parseChord("♯III")).toThrow()
  })
})

describe("voicing", () => {
  test("every quality keeps a sound of its own in every key", () => {
    for (const key of KEYS) {
      for (const root of DEGREE_IDS) {
        const sounds = QUALITY_IDS.map((quality) => soundOf(voiceChord(key, { root, quality, bass: root })))
        expect(new Set(sounds).size).toBe(QUALITY_IDS.length)
      }
    }
  })

  test("nothing sounds that is not in the chord, and only a perfect fifth may be left out", () => {
    for (const key of KEYS) {
      for (const quality of QUALITY_IDS) {
        const chord = { root: "2", quality, bass: "2" } as const
        const heard = soundOf(voiceChord(key, chord)).split(" ")
        const wanted = soundOverBass(chord).split(" ")
        expect(heard.filter((tone) => !wanted.includes(tone))).toEqual([])
        expect(wanted.filter((tone) => !heard.includes(tone) && tone !== "7")).toEqual([])
        if (QUALITIES[quality].tones.length < 5) expect(heard).toEqual(wanted)
      }
    }
  })

  test("the bass is the written bass and stays below the chord", () => {
    for (const key of KEYS) {
      for (const text of ROMANS) {
        const chord = parseChord(text)
        const { bass, upper } = voiceChord(key, chord)
        expect(pitchClass(bass)).toBe(degreePitchClass(key, chord.bass))
        expect(bass).toBeGreaterThanOrEqual(33)
        expect(bass).toBeLessThan(Math.min(...upper))
      }
    }
  })

  test("chords in a row move by small steps", () => {
    for (const key of KEYS) {
      const voiced = voiceProgression(key, ["IVM7", "V7", "iii7", "vi7"].map(parseChord))
      for (const [index, { upper }] of voiced.entries()) {
        const before = voiced[index - 1]?.upper
        if (before) expect(Math.max(...upper.map((note) => Math.min(...before.map((other) => Math.abs(other - note)))))).toBeLessThanOrEqual(4)
      }
    }
  })
})
