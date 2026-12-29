import { ALL_SPOTS, type Area, type Spot, spotFor } from "../play/explain"
import { type Degree, degreeFromSemitones, DEGREES, MAJOR, shiftBetween } from "../theory/degree"
import { mod } from "../theory/pitch"
import type { Words } from "./text"

const RADIUS = 30
const RING = 37
const CLEAR = 56

const BEND = 24
const BESIDE_THE_WAY = 28

function turn(from: Spot, to: Spot, bend: number) {
  const [dx, dy] = [to.x - from.x, to.y - from.y]
  const length = Math.hypot(dx, dy) || 1
  return { x: (from.x + to.x) / 2 - (dy / length) * bend, y: (from.y + to.y) / 2 + (dx / length) * bend }
}

function isCrossed({ x, y }: Spot, from: Spot, to: Spot, bend: number) {
  const middle = turn(from, to, bend)
  return Array.from({ length: 21 }, (_, step) => step / 20).some((share) => {
    const at = (axis: "x" | "y") => (1 - share) ** 2 * from[axis] + 2 * share * (1 - share) * middle[axis] + share ** 2 * to[axis]
    return Math.hypot(at("x") - x, at("y") - y) < BESIDE_THE_WAY
  })
}

function route(from: Spot, to: Spot, bend: number) {
  const middle = turn(from, to, bend)
  const cut = (point: Spot, reach: number) => {
    const away = Math.hypot(middle.x - point.x, middle.y - point.y) || 1
    return `${point.x + ((middle.x - point.x) / away) * reach} ${point.y + ((middle.y - point.y) / away) * reach}`
  }
  return `M${cut(from, 33)} Q${middle.x} ${middle.y} ${cut(to, 43)}`
}

function Place({ spot, ring }: { spot: Spot; ring?: "song" | "yours" }) {
  return (
    <g>
      {ring && <circle className={`ring ${ring}`} cx={spot.x} cy={spot.y} r={RING} />}
      <circle className={`spot ${spot.area}`} cx={spot.x} cy={spot.y} r={ring ? RADIUS : 22} />
      <text className={`on ${spot.area}`} x={spot.x} y={spot.y + 6} fontSize={ring ? (spot.label.length > 4 ? 16 : 18) : 15}>{spot.label}</text>
    </g>
  )
}

const Tip = () => (
  <defs>
    <marker id="tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path className="tip" d="M0 0 L10 5 L0 10 Z" /></marker>
  </defs>
)

export function ChordMap({ asked, yours, before, words }: { asked: string; yours: string; before?: string; words: Words }) {
  const song = spotFor(asked)
  const mine = spotFor(yours)
  const from = before ? spotFor(before) : undefined
  const same = song.id === mine.id
  const busy = [song, mine, ...(from ? [from] : [])]
  const isFree = (spot: Spot) =>
    busy.every(({ x, y }) => Math.hypot(spot.x - x, spot.y - y) >= CLEAR) && !(from && (isCrossed(spot, from, song, BEND) || isCrossed(spot, from, mine, -BEND)))
  const names: [string, number, number, "start" | "end"][] = [[words.areaElse, 376, 28, "end"], [words.areaAway, 12, 190, "start"], [words.areaHome, 214, 368, "start"], [words.areaPull, 380, 196, "end"], [words.areaMinor, 376, 536, "end"]]
  return (
    <svg className="map" viewBox="0 0 390 548" role="img" aria-label={words.wentTo(asked, yours)}>
      <Tip />
      <path className="land away" d="M0 176 Q60 150 118 190 Q142 262 116 360 Q92 404 0 396 Z" />
      <path className="land home" d="M118 190 Q190 140 276 168 Q300 250 262 330 Q252 446 160 444 Q96 420 116 360 Q142 262 118 190 Z" />
      <path className="land pull" d="M276 168 Q340 176 390 170 L390 404 Q320 416 262 330 Q300 250 276 168 Z" />
      <path className="land else" d="M0 0 H390 V170 Q340 176 276 168 Q190 140 118 190 Q60 150 0 176 Z" />
      <path className="land minor" d="M0 396 Q92 404 116 414 Q160 452 262 430 Q320 416 390 404 V548 H0 Z" />
      {names.map(([text, x, y, anchor]) => <text key={text} className="area" x={x} y={y} textAnchor={anchor}>{text}</text>)}
      {ALL_SPOTS.filter(isFree).map((spot) => <Place key={spot.id} spot={spot} />)}
      {from && from.id !== song.id && <path className="way" d={route(from, song, BEND)} markerEnd="url(#tip)" />}
      {from && !same && from.id !== mine.id && <path className="way yours" d={route(from, mine, -BEND)} markerEnd="url(#tip)" />}
      {from && <Place spot={from} />}
      {!same && <Place spot={mine} ring="yours" />}
      <Place spot={song} ring="song" />
    </svg>
  )
}

const LADDER = { bottom: 500, half: 37, left: 44, right: 332, octave: 12 }
const ASIDE: Record<number, number> = { 0: 14, 4: -16, 5: 14, 11: -18 }
const OFF_THE_ROAD = 50
const areaOf = (degree: Degree): Area => (["1", "3", "5"].includes(degree) ? "home" : degree === "7" ? "pull" : MAJOR.includes(degree) ? "away" : "minor")

export function StepMap({ asked, yours, labels, words }: { asked: Degree; yours: Degree; labels: string[]; words: Words }) {
  const shift = shiftBetween(asked, yours)
  const base = DEGREES[asked].semitones
  const song = base === 0 && shift < 0 ? LADDER.octave : base
  const mine = song + shift
  const lowest = mine < 0 ? mine : Math.max(0, mine - LADDER.octave)
  const heights = Array.from({ length: LADDER.octave + 1 }, (_, step) => lowest + step).filter((height) => MAJOR.includes(degreeFromSemitones(height)) || height === song || height === mine)
  const spotAt = (height: number): Spot => {
    const degree = degreeFromSemitones(height)
    const share = (height - lowest) / LADDER.octave
    const aside = MAJOR.includes(degree) ? (ASIDE[mod(height, LADDER.octave)] ?? 0) : share > 0.6 ? -OFF_THE_ROAD : OFF_THE_ROAD
    return { id: String(height), label: (height === song ? labels[0] : height === mine ? labels[1] : undefined) ?? degree, x: LADDER.left + (LADDER.right - LADDER.left) * share + aside, y: LADDER.bottom - (height - lowest) * LADDER.half, area: areaOf(degree) }
  }
  const spots = heights.map(spotAt)
  return (
    <svg className="map" viewBox="0 0 390 548" role="img" aria-label={words.wentTo(labels[0]!, labels[1]!)}>
      <path className="land plain" d="M0 0H390V548H0Z" />
      <path className="road" d={`M${spots.map(({ x, y }) => `${x} ${y}`).join(" L")}`} />
      <text className="area" x={12} y={28}>{words.high}</text>
      <text className="area" x={378} y={536} textAnchor="end">{words.low}</text>
      {spots.map((spot, index) => <Place key={spot.id} spot={spot} ring={heights[index] === song ? "song" : heights[index] === mine ? "yours" : undefined} />)}
    </svg>
  )
}
