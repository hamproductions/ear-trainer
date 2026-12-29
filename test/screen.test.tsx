import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import { buildLine } from "../src/drills/line"
import { openRound, type Round } from "../src/play/round"
import { KEYS } from "../src/theory/pitch"
import { Keyboard } from "../src/ui/Keyboard"
import { Sheet } from "../src/ui/Sheet"
import { readSettings } from "../src/ui/settings"
import { LANGUAGES } from "../src/ui/text"

const { words } = LANGUAGES.en
const labels = (html: string) => [...html.matchAll(/aria-label="([^"]*)"/g)].map(([, label]) => label!)
const keyboard = (tonic: (typeof KEYS)[number], letterKeys: boolean) =>
  renderToStaticMarkup(<Keyboard ref={null} title="Bar 2: which bass note?" letterKeys={letterKeys} tonic={tonic} marks={{}} labels="steps" names={{}} disabled={false} onKey={() => {}} />)

describe("for people who do not see the screen", () => {
  test("the piano is named after the question, and its keys follow each other by pitch", () => {
    for (const tonic of KEYS) {
      const [title, ...keys] = labels(keyboard(tonic, true))
      expect(title).toBe("Bar 2: which bass note?")
      const steps = keys.map((label) => ["1", "♭2", "2", "♭3", "3", "4", "♯4", "5", "♭6", "6", "♭7", "7"].indexOf(label.split(", ")[1]!))
      expect(steps.filter((step, index) => index && step !== (steps[index - 1]! + 1) % 12)).toEqual([])
    }
  })

  test("the staff says every note that is written on it, and none that is still open", () => {
    const line = buildLine({ key: "D", chords: ["IVM7", "V7", "iii7", "vi7"], seed: 7 })
    const fresh = openRound(line, 0, {})
    const round: Round = { ...fresh, places: fresh.places.map((place, index) => (index < 5 ? { ...place, tries: [place.asked], done: true } : place)) }
    const say = (now: Round) => labels(renderToStaticMarkup(<Sheet round={now} wide={false} words={words} />))[0]
    expect(say(round)).toBe("D, 4/4. Bass: Bar 1 G, Bar 2 A, Bar 3 F♯, Bar 4 B. Chords: Bar 1 GM7.")
    expect(say(fresh)).toBe("D, 4/4.")
  })
})

describe("letters on a computer", () => {
  test("can be switched off, and the choice is kept", () => {
    expect(keyboard("C", true)).toContain('data-letter="A"')
    expect(keyboard("C", false)).not.toContain("data-letter")
    const read = (saved: string) => readSettings({ getItem: () => saved, setItem: () => {} }, { language: "en", touch: false }).letterKeys
    expect(read("{}")).toBe(true)
    expect(read('{"letterKeys":false}')).toBe(false)
  })
})
