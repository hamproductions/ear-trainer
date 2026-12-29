import { ALL_SPOTS, type Area, type Spot } from "../play/explain"
import { type Degree, DEGREES, degreeFromSemitones, MAJOR, shiftBetween } from "../theory/degree"
import { mod } from "../theory/pitch"

export interface Point {
  x: number
  y: number
}

export interface Name extends Point {
  text: string
}

export interface Way {
  from: Spot
  to: Spot
  bend: number
}

export const MAP = { width: 390, height: 548 }
export const SIZE = { spot: 22, busy: 30, ring: 37 }
const LEAVE = 27
const ARRIVE = 41
const EDGE = 6
const CLEAR = 10
const LINE = 4
const TIP = { reach: 24, half: 14 }
const SHORTEST = 34
const BENDS = [24, -24, 44, -44, 66, -66, 90, -90, 116, -116, 150, -150, 190, -190]
const STEPS = 16
const LETTER = { latin: 7.2, wide: 13.5, thai: 8.6, height: 13 }
const THAI_MARKS = /[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/g

const apart = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

export function turn({ from, to, bend }: Way): Point {
  const length = apart(from, to) || 1
  return { x: (from.x + to.x) / 2 - ((to.y - from.y) / length) * bend, y: (from.y + to.y) / 2 + ((to.x - from.x) / length) * bend }
}

function cut(point: Point, towards: Point, reach: number): Point {
  const away = apart(point, towards) || 1
  return { x: point.x + ((towards.x - point.x) / away) * reach, y: point.y + ((towards.y - point.y) / away) * reach }
}

export function ends(way: Way) {
  const middle = turn(way)
  return { start: cut(way.from, middle, LEAVE), middle, end: cut(way.to, middle, ARRIVE) }
}

export function pointsOf(way: Way): Point[] {
  const { start, middle, end } = ends(way)
  return Array.from({ length: STEPS + 1 }, (_, step) => {
    const share = step / STEPS
    const at = (axis: "x" | "y") => (1 - share) ** 2 * start[axis] + 2 * share * (1 - share) * middle[axis] + share ** 2 * end[axis]
    return { x: at("x"), y: at("y") }
  })
}

export const lengthOf = (points: readonly Point[]) => points.reduce((sum, point, index) => (index ? sum + apart(point, points[index - 1]!) : 0), 0)
export const nearest = (points: readonly Point[], goal: Point) => Math.min(...points.map((point) => apart(point, goal)))

const widthOf = (text: string) => [...text.replace(THAI_MARKS, "")].reduce((sum, letter) => sum + (letter > "\u2fff" ? LETTER.wide : letter > "\u0e00" ? LETTER.thai : LETTER.latin), 0)

export const boxOf = ({ text, x, y }: Name) => ({ left: x, right: x + widthOf(text), top: y - LETTER.height + 2, bottom: y + 3 })

export function gap(name: Name, { x, y }: Point) {
  const { left, right, top, bottom } = boxOf(name)
  return Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom))
}

export function clearance(name: Name, points: readonly Point[]) {
  const end = points.at(-1)
  return Math.min(...points.map((point) => gap(name, point) - (apart(point, end!) < TIP.reach ? TIP.half : LINE)))
}

const isInside = ({ x, y }: Point) => x > EDGE && y > EDGE && x < MAP.width - EDGE && y < MAP.height - EDGE

function costOf(way: Way, busy: readonly Spot[], others: readonly Spot[], drawn: readonly Point[]) {
  const points = pointsOf(way)
  const strangers = busy.filter(({ id }) => id !== way.from.id && id !== way.to.id)
  return (
    (points.every(isInside) ? 0 : 1000) +
    Math.max(0, SHORTEST - lengthOf(points)) * 20 +
    strangers.filter((spot) => nearest(points, spot) < SIZE.ring + 6).length * 400 +
    points.slice(6).filter((point) => drawn.length && nearest(drawn, point) < 12).length * 30 +
    others.filter((spot) => nearest(points, spot) < SIZE.spot + CLEAR).length * 12 +
    Math.abs(way.bend) / 6
  )
}

export function chooseWay(from: Spot, to: Spot, busy: readonly Spot[], others: readonly Spot[], drawn: readonly Point[] = []): Way {
  const ways = BENDS.map((bend) => ({ from, to, bend }))
  const costs = ways.map((way) => costOf(way, busy, others, drawn))
  return ways[costs.indexOf(Math.min(...costs))]!
}

export function placeName(text: string, land: Land, from: Point | undefined, rings: readonly Point[], shown: readonly Point[], ways: readonly (readonly Point[])[]): Name | undefined {
  const { best, fields } = land
  const first = { text, x: best.toTheLeft ? best.x - widthOf(text) : best.x, y: best.y }
  const places = fields.flatMap(({ left, top, right, bottom }) => {
    const columns = Math.floor((right - left - widthOf(text)) / GRID) + 1
    const rows = Math.floor((bottom - top - LETTER.height) / GRID) + 1
    return Array.from({ length: Math.max(0, columns) * rows }, (_, index) => ({ text, x: left + (index % columns) * GRID, y: top + LETTER.height + Math.floor(index / columns) * GRID }))
  })
  const needed = (name: Name) => Math.min(from ? gap(name, from) - SIZE.spot : MAP.width, ...rings.map((spot) => gap(name, spot) - SIZE.ring), ...ways.map((points) => clearance(name, points)))
  const wished = (name: Name) => Math.min(needed(name), ...shown.map((spot) => gap(name, spot) - SIZE.spot))
  const sorted = [first, ...places.sort((a, b) => apart(a, first) - apart(b, first))]
  return sorted.find((name) => wished(name) >= 3) ?? sorted.find((name) => needed(name) >= 0.5)
}

export function spread<Item extends Point>(items: readonly Item[], reachOf: (item: Item) => number, left: number, right: number): Item[] {
  const moved = items.map((item) => ({ ...item, x: Math.max(left, Math.min(right, item.x)) }))
  for (let round = 0; round < 60; round++) {
    for (let a = 0; a < moved.length; a++) {
      for (let b = a + 1; b < moved.length; b++) {
        const [one, other] = [moved[a]!, moved[b]!]
        const needed = reachOf(one) + reachOf(other)
        const rise = Math.abs(one.y - other.y)
        if (rise >= needed || apart(one, other) >= needed) continue
        const missing = Math.sqrt(needed ** 2 - rise ** 2) - Math.abs(one.x - other.x)
        const side = one.x <= other.x ? 1 : -1
        one.x = Math.max(left, Math.min(right, one.x - (side * missing) / 2))
        other.x = Math.max(left, Math.min(right, other.x + (side * missing) / 2))
      }
    }
  }
  return moved
}

export type AreaName = Area | "else"

const GRID = 9

interface Land {
  best: Point & { toTheLeft?: boolean }
  fields: { left: number; top: number; right: number; bottom: number }[]
}

const LANDS: Record<AreaName, Land> = {
  else: { best: { x: 378, y: 28, toTheLeft: true }, fields: [{ left: 8, top: 10, right: 382, bottom: 150 }] },
  away: { best: { x: 12, y: 186 }, fields: [{ left: 8, top: 168, right: 112, bottom: 392 }, { left: 76, top: 236, right: 128, bottom: 320 }] },
  home: { best: { x: 224, y: 364 }, fields: [{ left: 124, top: 180, right: 268, bottom: 400 }, { left: 120, top: 400, right: 246, bottom: 436 }] },
  pull: { best: { x: 380, y: 196, toTheLeft: true }, fields: [{ left: 282, top: 174, right: 386, bottom: 312 }, { left: 316, top: 312, right: 384, bottom: 406 }, { left: 326, top: 254, right: 386, bottom: 324 }] },
  minor: { best: { x: 156, y: 538 }, fields: [{ left: 8, top: 446, right: 382, bottom: 544 }] },
}

export function planChords(song: Spot, mine: Spot, from: Spot | undefined, texts: Record<AreaName, string>) {
  const rings = song.id === mine.id ? [song] : [mine, song]
  const busy = [...(from ? [from] : []), ...rings]
  const others = ALL_SPOTS.filter((spot) => busy.every((other) => other.id !== spot.id && apart(other, spot) >= SIZE.ring + SIZE.spot + 1))
  const goes = from && from.id !== song.id ? chooseWay(from, song, busy, others) : undefined
  const went = from && song.id !== mine.id && from.id !== mine.id ? chooseWay(from, mine, busy, others, goes && pointsOf(goes)) : undefined
  const drawn = [goes, went].flatMap((way) => (way ? [pointsOf(way)] : []))
  const free = others.filter((spot) => drawn.every((points) => nearest(points, spot) >= SIZE.spot + CLEAR))
  const names = (Object.keys(LANDS) as AreaName[]).flatMap((area) => {
    const name = placeName(texts[area], LANDS[area], from, rings, free, drawn)
    return name ? [{ area, ...name }] : []
  })
  const shown = free.filter((spot) => names.every((name) => gap(name, spot) > SIZE.spot))
  return { busy, shown, goes, went, names }
}

const LADDER = { bottom: 500, half: 37, left: 44, right: 332, octave: 12 }
const ASIDE: Record<number, number> = { 0: 14, 4: -16, 5: 14, 11: -18 }
const OFF_THE_ROAD = 50
const areaOf = (degree: Degree): Area => (["1", "3", "5"].includes(degree) ? "home" : degree === "7" ? "pull" : MAJOR.includes(degree) ? "away" : "minor")

export function planSteps(asked: Degree, yours: Degree, labels: readonly string[]) {
  const shift = shiftBetween(asked, yours)
  const base = DEGREES[asked].semitones
  const song = base === 0 && shift < 0 ? LADDER.octave : base
  const mine = song + shift
  const lowest = mine < 0 ? mine : Math.max(0, mine - LADDER.octave)
  const heights = Array.from({ length: LADDER.octave + 1 }, (_, step) => lowest + step).filter((height) => MAJOR.includes(degreeFromSemitones(height)) || height === song || height === mine)
  const ringOf = (height: number) => (height === song ? "song" : height === mine ? "yours" : undefined)
  const spots = heights.map((height) => {
    const degree = degreeFromSemitones(height)
    const share = (height - lowest) / LADDER.octave
    const aside = MAJOR.includes(degree) ? (ASIDE[mod(height, LADDER.octave)] ?? 0) : share > 0.6 ? -OFF_THE_ROAD : OFF_THE_ROAD
    const label = (height === song ? labels[0] : height === mine ? labels[1] : undefined) ?? degree
    return { id: String(height), label, x: LADDER.left + (LADDER.right - LADDER.left) * share + aside, y: LADDER.bottom - (height - lowest) * LADDER.half, area: areaOf(degree), ring: ringOf(height) as "song" | "yours" | undefined }
  })
  return spread(spots, ({ ring }) => (ring ? SIZE.ring + 2 : SIZE.spot + 1), SIZE.ring + EDGE, MAP.width - SIZE.ring - EDGE)
}
