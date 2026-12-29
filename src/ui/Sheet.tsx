import { BAR, type Line, noteName } from "../drills/line"
import { DOMAINS } from "../learn/ladder"
import { cursorOf, isRevealed, type Place, type Round } from "../play/round"
import { chordSymbol, parseChord } from "../theory/chord"
import { type Degree, shiftBetween, stepLabel } from "../theory/degree"
import { accidentalFor, type Clef, headFor, keySigns, lineOf } from "./score"
import type { Words } from "./text"

const GAP = 8
const WIDTH = 362
const ROW = { height: 152, treble: 46, bass: 101, name: 33, steps: 149 }
const EDGE = 6
const BASS_WRITTEN_UP = 12

interface Bar {
  x: number
  y: number
  width: number
}

interface Shape {
  width: number
  height: number
  rows: number[]
  bars: Bar[]
}

function shapeFor(line: Line, wide: boolean): Shape {
  const count = Math.max(1, line.chords.length)
  const perRow = wide ? count : Math.min(2, count)
  const width = wide ? WIDTH * 2 : WIDTH
  const gutter = 40 + keySigns(line.key).length * 8 + 20
  const barWidth = (width - EDGE - gutter) / perRow
  const rows = Array.from({ length: Math.ceil(count / perRow) }, (_, row) => row)
  return { width, height: rows.length * ROW.height, rows, bars: Array.from({ length: count }, (_, bar) => ({ x: gutter + (bar % perRow) * barWidth, y: Math.floor(bar / perRow) * ROW.height, width: barWidth })) }
}

const HAND_SIZE = 25
const HAND_WIDTH: Record<string, number> = { A: 17.3, B: 16.3, C: 17.6, D: 18.2, E: 15.9, F: 14.5, G: 18.8, M: 21.4, m: 20.4, i: 6.6, s: 12.8, "/": 8.8, "♭": 25, "♯": 25 }
const handWidth = (text: string) => [...text].reduce((width, letter) => width + (HAND_WIDTH[letter] ?? 15), 0)

const START = 22
const END = 6
const room = (beats: number) => 0.6 + beats * 0.25

function noteX({ x, width }: Bar, line: Line, bar: number, at: number) {
  const notes = line.melody.filter((note) => Math.floor(note.at / BAR) === bar)
  const all = notes.reduce((sum, { beats }) => sum + room(beats), 0)
  const before = notes.filter((note) => note.at < at).reduce((sum, { beats }) => sum + room(beats), 0)
  return x + START + (before / all) * (width - START - END)
}

function Staff({ line, y, first, width }: { line: Line; y: number; first: boolean; width: number }) {
  const signs = keySigns(line.key)
  const staff = (top: number, clef: Clef) => (
    <g>
      {[0, 1, 2, 3, 4].map((index) => <line key={index} className="staff" x1={EDGE} x2={width - EDGE} y1={top + index * GAP} y2={top + index * GAP} />)}
      <text className="music" x={clef === "treble" ? 9 : 10} y={top + (clef === "treble" ? 29 : 24)} fontSize={clef === "treble" ? 32 : 27}>{clef === "treble" ? "𝄞" : "𝄢"}</text>
      {signs.map(({ sign, line: at }, index) => <text key={index} className="music" x={36 + index * 8} y={top + (at + (clef === "bass" ? 1 : 0)) * GAP + 7} fontSize={21}>{sign}</text>)}
      {first && [15, 31].map((down) => <text key={down} className="time" x={40 + signs.length * 8} y={top + down}>4</text>)}
    </g>
  )
  return (
    <g>
      {staff(y + ROW.treble, "treble")}
      {staff(y + ROW.bass, "bass")}
      <line className="barline" x1={EDGE} x2={EDGE} y1={y + ROW.treble} y2={y + ROW.bass + 4 * GAP} />
    </g>
  )
}

interface NoteProps {
  x: number
  top: number
  line: number
  accidental: string
  beats: number
  state: "written" | "pencil" | "wrong"
}

function Note({ x, top, line, accidental, beats, state }: NoteProps) {
  const y = top + line * GAP
  const { open, stem, flag, dot } = headFor(beats)
  const up = line > 2
  const stemX = up ? x + 4.6 : x - 4.6
  const tip = up ? y - 27 : y + 27
  const ledgers = [...Array.from({ length: Math.max(0, Math.floor(line) - 4) }, (_, index) => 5 + index), ...Array.from({ length: Math.max(0, -Math.ceil(line)) }, (_, index) => -1 - index)]
  return (
    <g className={`note ${state}`}>
      {ledgers.map((at) => <line key={at} className="staff" x1={x - 9} x2={x + 9} y1={top + at * GAP} y2={top + at * GAP} />)}
      {accidental && <text className="music" x={x - 16} y={y + 6} fontSize={18}>{accidental}</text>}
      <ellipse cx={x} cy={y} rx={5} ry={3.6} transform={`rotate(-18 ${x} ${y})`} className={open ? "open" : "full"} />
      {stem && <line className="stem" x1={stemX} x2={stemX} y1={y} y2={tip} />}
      {flag && <path className="stem" d={up ? `M${stemX} ${tip} q8 7 5 16` : `M${stemX} ${tip} q8 -7 5 -16`} />}
      {dot && <circle cx={x + 10} cy={y - (Number.isInteger(line) ? 3 : 0)} r={1.7} className="full" />}
      {state === "wrong" && <path className="red" d={`M${x - 11} ${y + 7} L${x + 11} ${y - 7}`} />}
    </g>
  )
}

function Waiting({ x, top, beats }: { x: number; top: number; beats: number }) {
  const y = top + 2 * GAP
  const { open, stem, flag, dot } = headFor(beats)
  return (
    <g className="waiting">
      <path d={open ? `M${x - 7} ${y + 6} L${x + 2} ${y - 6} H${x + 7} L${x - 2} ${y + 6} Z` : `M${x - 5} ${y + 6} L${x + 5} ${y - 6}`} className={open ? "thin" : "thick"} />
      {stem && <line className="thin" x1={x - 6} x2={x - 6} y1={y + 6} y2={y + 28} />}
      {dot && <circle className="speck" cx={x + 11} cy={y - 3} r={1.7} />}
      {flag && <path className="thin" d={`M${x - 6} ${y + 28} q8 -7 5 -15`} />}
    </g>
  )
}

interface Props {
  round: Round
  wide: boolean
  sounding?: number
  words: Words
}

export function Sheet({ round, wide, sounding, words }: Props) {
  const { line } = round
  const places = round.places.filter((place) => isRevealed(round, place))
  const { width, height, rows, bars } = shapeFor(line, wide)
  const cursor = round.places[cursorOf(round)]
  const shown = (place: Place) => (place.done ? place.asked : (place.pencil?.answer ?? place.tries.at(-1)))
  const stateOf = (place: Place): NoteProps["state"] => (place.done ? (round.check && !place.given ? "pencil" : "written") : place.pencil ? "pencil" : "wrong")
  const answerShown = (place: Place) => (round.check && !place.given ? place.tries.at(-1) : shown(place))
  const bassNote = (place: Place) => {
    const answer = answerShown(place) as Degree | undefined
    if (!answer) return null
    const { y, x } = { y: bars[place.bar]!.y, x: bars[place.bar]!.x + START }
    const name = noteName(line, place, answer)
    const real = line.voicings[place.bar]!.bass
    const midi = answer === place.asked ? real : real + shiftBetween(place.asked as Degree, answer)
    return (
      <g key={`bass${place.bar}`}>
        <Note x={x} top={y + ROW.bass} line={lineOf(name, midi + BASS_WRITTEN_UP, "bass")} accidental={accidentalFor(line.key, name)} beats={BAR} state={stateOf(place)} />
        <text className={`step ${stateOf(place)}`} x={x + 14} y={y + ROW.steps}>{stepLabel(line.key, name)}</text>
      </g>
    )
  }
  const chordName = (place: Place) => {
    const { x, y } = bars[place.bar]!
    const first = place.tries[0]
    const wrong = first && first !== place.asked && !round.check ? first : undefined
    const now = answerShown(place)
    const symbol = (text: string) => (text.startsWith("?") ? "?" : chordSymbol(line.key, parseChord(text)))
    const crossed = wrong ? symbol(wrong) : ""
    const written = place.done && now ? symbol(now) : ""
    const gap = crossed && written ? 8 : 0
    const size = Math.min(1, (bars[place.bar]!.width - 12) / (handWidth(crossed) + gap + handWidth(written)))
    const [left, base, struck] = [x + 6, y + ROW.name, handWidth(crossed) * size]
    return (
      <g key={`chord${place.bar}`} className="hand" fontSize={HAND_SIZE * size}>
        {crossed && <text x={left} y={base}>{crossed}</text>}
        {written && <text x={left + struck + gap * size} y={base} className={crossed ? "mended" : stateOf(place)}>{written}</text>}
        {crossed && <path className="red" fill="none" d={`M${left - 3} ${base - 5} q${struck / 2} -8 ${struck + 4} -5`} />}
      </g>
    )
  }
  const spoken = (place: Place) => {
    const answer = answerShown(place)
    if (!answer) return []
    const name = place.domain !== "chord" ? noteName(line, place, answer as Degree) : answer.startsWith("?") ? "?" : chordSymbol(line.key, parseChord(answer))
    return [place.domain === "degree" ? name : `${words.bar(place.bar + 1)} ${name}`]
  }
  const title = [line.chords.length ? `${line.key}, 4/4.` : `${line.key}.`, ...DOMAINS.flatMap((domain) => {
    const notes = places.filter((place) => place.domain === domain).flatMap(spoken)
    return notes.length ? [words.written(words.proofKind[domain], notes.join(", "))] : []
  })].join(" ")
  const melodySlots = places.filter(({ domain }) => domain === "degree")
  const inMelody = cursor?.domain === "degree"
  return (
    <svg className="sheet" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title}>
      {cursor && !inMelody && <rect className="slot" x={bars[cursor.bar]!.x + 3} y={bars[cursor.bar]!.y + 6} width={bars[cursor.bar]!.width - 6} height={ROW.height - 8} rx={4} />}
      {cursor && inMelody && <rect className="slot" x={noteX(bars[cursor.bar]!, line, cursor.bar, cursor.from) - 13} y={bars[cursor.bar]!.y + ROW.treble - 12} width={27} height={58} rx={3} />}
      {rows.map((row) => <Staff key={row} line={line} y={row * ROW.height} first={row === 0} width={width} />)}
      {bars.map((bar, index) => (
        <g key={index}>
          <line className="barline" x1={bar.x + bar.width} x2={bar.x + bar.width} y1={bar.y + ROW.treble} y2={bar.y + ROW.bass + 4 * GAP} />
          {sounding === index && <line className="now" x1={bar.x + 4} x2={bar.x + bar.width - 4} y1={bar.y + 6} y2={bar.y + 6} />}
        </g>
      ))}
      {places.filter(({ domain }) => domain === "bass").map(bassNote)}
      {places.filter(({ domain }) => domain === "chord").map(chordName)}
      {melodySlots.map((place) => {
        const bar = bars[place.bar]!
        const x = noteX(bar, line, place.bar, place.from)
        const answer = answerShown(place) as Degree | undefined
        const beats = place.to - place.from
        const top = bar.y + ROW.treble
        if (!answer) return places.some(({ domain, done }) => domain !== "degree" && !done) ? null : <Waiting key={place.from} x={x} top={top} beats={beats} />
        const real = line.melody.find(({ at }) => at === place.from)!
        const midi = answer === place.asked ? real.midi : real.midi + shiftBetween(place.asked as Degree, answer)
        const name = noteName(line, place, answer)
        return <Note key={place.from} x={x} top={top} line={lineOf(name, midi, "treble")} accidental={accidentalFor(line.key, name)} beats={beats} state={stateOf(place)} />
      })}
    </svg>
  )
}
