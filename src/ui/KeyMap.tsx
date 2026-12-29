import { type Spot, spotFor } from "../play/explain"
import type { Degree } from "../theory/degree"
import { boxOf, ends, MAP, planChords, planSteps, SIZE, type Way } from "./mapLayout"
import type { Words } from "./text"

const VIEW = `0 0 ${MAP.width} ${MAP.height}`

function draw(way: Way) {
  const { start, middle, end } = ends(way)
  return `M${start.x} ${start.y} Q${middle.x} ${middle.y} ${end.x} ${end.y}`
}

function Place({ spot, ring }: { spot: Spot; ring?: "song" | "yours" }) {
  return (
    <g>
      {ring && <circle className={`ring ${ring}`} cx={spot.x} cy={spot.y} r={SIZE.ring} />}
      <circle className={`spot ${spot.area}`} cx={spot.x} cy={spot.y} r={ring ? SIZE.busy : SIZE.spot} />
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
  const { shown, goes, went, names } = planChords(song, mine, from, { else: words.areaElse, away: words.areaAway, home: words.areaHome, pull: words.areaPull, minor: words.areaMinor })
  return (
    <svg className="map" viewBox={VIEW} role="img" aria-label={words.wentTo(asked, yours)}>
      <Tip />
      <path className="land away" d="M0 176 Q60 150 118 190 Q142 262 116 360 Q92 404 0 396 Z" />
      <path className="land home" d="M118 190 Q190 140 276 168 Q300 250 262 330 Q252 446 160 444 Q96 420 116 360 Q142 262 118 190 Z" />
      <path className="land pull" d="M276 168 Q340 176 390 170 L390 404 Q320 416 262 330 Q300 250 276 168 Z" />
      <path className="land else" d="M0 0 H390 V170 Q340 176 276 168 Q190 140 118 190 Q60 150 0 176 Z" />
      <path className="land minor" d="M0 396 Q92 404 116 414 Q160 452 262 430 Q320 416 390 404 V548 H0 Z" />
      {names.map((name) => {
        const { left, right } = boxOf(name)
        const atRight = right > MAP.width / 2
        return <text key={name.area} className="area" x={atRight ? right : left} y={name.y} textAnchor={atRight ? "end" : "start"}>{name.text}</text>
      })}
      {shown.map((spot) => <Place key={spot.id} spot={spot} />)}
      {goes && <path className="way" d={draw(goes)} markerEnd="url(#tip)" />}
      {went && <path className="way yours" d={draw(went)} markerEnd="url(#tip)" />}
      {from && <Place spot={from} />}
      {song.id !== mine.id && <Place spot={mine} ring="yours" />}
      <Place spot={song} ring="song" />
    </svg>
  )
}

export function StepMap({ asked, yours, labels, words }: { asked: Degree; yours: Degree; labels: string[]; words: Words }) {
  const spots = planSteps(asked, yours, labels)
  return (
    <svg className="map" viewBox={VIEW} role="img" aria-label={words.wentTo(labels[0]!, labels[1]!)}>
      <path className="land plain" d="M0 0H390V548H0Z" />
      <path className="road" d={`M${spots.map(({ x, y }) => `${x} ${y}`).join(" L")}`} />
      <text className="area" x={12} y={28}>{words.high}</text>
      <text className="area" x={378} y={536} textAnchor="end">{words.low}</text>
      {spots.map(({ ring, ...spot }) => <Place key={spot.id} spot={spot} ring={ring} />)}
    </svg>
  )
}
