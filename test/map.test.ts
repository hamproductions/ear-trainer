import { describe, expect, test } from "bun:test"
import { ALL_SPOTS, type Spot, spotFor } from "../src/play/explain"
import { DEGREE_IDS } from "../src/theory/degree"
import { type AreaName, clearance, gap, lengthOf, MAP, nearest, planChords, planSteps, pointsOf, SIZE } from "../src/ui/mapLayout"
import { LANGUAGES } from "../src/ui/text"

const nowhere = spotFor("v")
const EVERY: Spot[] = [...ALL_SPOTS, nowhere]
const far = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y)

function troubles(language: keyof typeof LANGUAGES) {
  const { words } = LANGUAGES[language]
  const texts: Record<AreaName, string> = { else: words.areaElse, away: words.areaAway, home: words.areaHome, pull: words.areaPull, minor: words.areaMinor }
  const found: string[] = []
  let seen = 0
  let unnamed = 0
  for (const from of [undefined, ...ALL_SPOTS]) {
    for (const song of ALL_SPOTS) {
      for (const mine of EVERY) {
        if (from?.id === song.id) continue
        seen++
        const at = `${from?.id ?? "start"} > ${song.id}, played ${mine.id}`
        const { shown, goes, went, names, busy } = planChords(song, mine, from, texts)
        unnamed += Object.keys(texts).length - names.length
        const ways = [goes, went].flatMap((way) => (way ? [way] : []))
        const note = (what: string) => found.push(`${at}: ${what}`)
        if (song.id !== mine.id && far(song, mine) < SIZE.ring * 2 + 4) note("rings touch")
        for (const way of ways) {
          const points = pointsOf(way)
          if (lengthOf(points) < 28) note(`arrow to ${way.to.id} only ${Math.round(lengthOf(points))} long`)
          if (points.some(({ x, y }) => x < 3 || y < 3 || x > MAP.width - 3 || y > MAP.height - 3)) note(`arrow to ${way.to.id} leaves the map`)
          if (busy.some((spot) => spot.id !== way.from.id && spot.id !== way.to.id && nearest(points, spot) < SIZE.ring + 2)) note(`arrow to ${way.to.id} runs over a ring`)
          if (shown.some((spot) => nearest(points, spot) < SIZE.spot + 8)) note(`arrow to ${way.to.id} runs over a chord`)
        }
        for (const name of names) {
          if (busy.some((spot) => gap(name, spot) < (spot === from ? SIZE.spot : SIZE.ring))) note(`name ${name.area} under a ring`)
          if (shown.some((spot) => gap(name, spot) < SIZE.spot)) note(`name ${name.area} under a chord`)
          if (ways.some((way) => clearance(name, pointsOf(way)) < 0)) note(`name ${name.area} under an arrow`)
        }
      }
    }
  }
  return { seen, unnamed, found }
}

describe("the map of the chords", () => {
  test.each(["en", "ja", "th"] as const)("nothing covers anything, whatever was played (%s)", (language) => {
    const { seen, unnamed, found } = troubles(language)
    expect(seen).toBeGreaterThan(6000)
    expect(found).toEqual([])
    expect(unnamed / seen).toBeLessThan(0.001)
  }, 60_000)
})

describe("the map of the steps", () => {
  test("no two steps cover each other, whatever was played", () => {
    const found: string[] = []
    for (const asked of DEGREE_IDS) {
      for (const yours of DEGREE_IDS) {
        const spots = planSteps(asked, yours, [asked, yours])
        const reach = ({ ring }: (typeof spots)[number]) => (ring ? SIZE.ring : SIZE.spot)
        spots.forEach((one, index) => {
          if (one.x < SIZE.ring || one.x > MAP.width - SIZE.ring) found.push(`${asked} ${yours}: ${one.id} leaves the map`)
          for (const other of spots.slice(index + 1)) if (far(one, other) < reach(one) + reach(other) - 1) found.push(`${asked} ${yours}: ${one.label} and ${other.label}`)
        })
      }
    }
    expect(found).toEqual([])
  })
})
