import { type CSSProperties, type ReactNode, type RefObject, useCallback, useEffect, useRef, useState } from "react"
import { listenForNote, type Listening } from "../audio/microphone"
import { LINES_A_DAY } from "../learn/session"
import { type Draft, isComplete, nameDraft, tonesOf } from "../play/draft"
import { compareChords, isNamed } from "../play/explain"
import { cursorOf, PAUSE, type Place, type Round } from "../play/round"
import { isSeventh } from "../drills/chain"
import { type LinePlan, noteName } from "../drills/line"
import { writeLink } from "../drills/link"
import { chordSymbol, parseChord, tonesFromHome, toneName } from "../theory/chord"
import { type Degree, DEGREES, stepLabel } from "../theory/degree"
import { KEYS, mod } from "../theory/pitch"
import { nameOf } from "../theory/progressions"
import { Keyboard, type Mark } from "./Keyboard"
import { useArrival } from "./arrival"
import { ChordMap, StepMap } from "./KeyMap"
import type { Settings } from "./settings"
import { Sheet } from "./Sheet"
import type { Words } from "./text"
import type { Day } from "./useDay"

interface Props {
  day: Day
  settings: Settings
  words: Words
  wide: boolean
  free: boolean
  onSettings(): void
}

const CHORDS_WITH_HELP = 12


function question({ line }: Round, place: Place | undefined, words: Words) {
  if (!place) return ""
  if (!line.chords.length) return words.askNote
  if (place.domain === "degree") return words.askMelody
  return (place.domain === "bass" ? words.askBass : words.askChord)(place.bar + 1)
}

function hint(round: Round, place: Place | undefined, day: Day, free: boolean, words: Words) {
  if (day.silent) return words.soundFailed
  if (round.check) return words.checking
  if (!place) return ""
  if (place.tries.length && !place.pencil && round.draftAt === undefined) return words.notThat
  if (!day.started) return words.first[place.domain](place.bar + 1)
  if (place.domain !== "chord") return ""
  const heard = (seventh: boolean) => day.notebook.answers.filter(({ domain, asked }) => domain === "chord" && isSeventh(parseChord(asked)) === seventh).length
  if (!isComplete(round.draft)) return heard(false) < CHORDS_WITH_HELP ? words.addThird : ""
  return (day.seventhsOpen || free) && heard(true) < CHORDS_WITH_HELP && round.draft.seventh === undefined ? words.addSeventh : ""
}

function chordKeys({ line }: Round, bass: Degree, draft: Draft) {
  const chord = nameDraft(bass, draft)
  const named = new Map(chord ? tonesFromHome(chord).map(({ tone, semitones }) => [semitones, toneName(line.key, chord, tone)]) : [])
  const marks: Partial<Record<number, Mark>> = {}
  for (const tone of tonesOf(draft)) marks[mod(DEGREES[bass].semitones + tone, 12)] = tone === 0 || (tone === 7 && draft.fifth === 7) ? "set" : "tapped"
  return { marks, names: Object.fromEntries(named), symbol: chord ? chordSymbol(line.key, chord) : "" }
}

function useSinging(day: Day, active: boolean) {
  const [state, setState] = useState<"off" | "asking" | "on" | "failed">("off")
  const listening = useRef<Listening>(undefined)
  const request = useRef(0)
  const stop = useCallback(() => {
    request.current++
    listening.current?.stop()
    listening.current = undefined
    setState((now) => (now === "failed" ? now : "off"))
  }, [])
  useEffect(() => {
    if (!active) stop()
  }, [active, stop])
  useEffect(() => {
    day.player.beforeSound = stop
    return () => {
      day.player.beforeSound = () => {}
      stop()
    }
  }, [day.player, stop])
  const toggle = async () => {
    if (state === "asking" || state === "on") return stop()
    day.player.stop()
    const mine = ++request.current
    setState("asking")
    await day.player.wake()
    const arrived = await listenForNote(day.player.context, () => {}, (midi) => {
      stop()
      day.send({ type: "tap", semitones: mod(Math.round(midi) - KEYS.indexOf(day.round.line.key), 12) })
    }).catch(() => undefined)
    if (mine !== request.current) return arrived?.stop()
    listening.current = arrived
    setState(arrived ? "on" : "failed")
  }
  return { state, toggle }
}

function LinkButton({ plan, words }: { plan: LinePlan; words: Words }) {
  const [told, setTold] = useState("")
  const copy = async () => navigator.clipboard.writeText(new URL(writeLink({ view: "line", plan }), location.href).href)
  return <button type="button" className="line link" onClick={() => void copy().then(() => setTold(words.copied), () => setTold(words.notCopied))}><span role="status">{told || words.sameLine}</span></button>
}

export function Desk({ day, settings, words, wide, free, onSettings }: Props) {
  const { round, stage, pages, index, sounding, started, loaded, options, send, hear } = day
  const { line, places, corrections: [correction] } = round
  const place = places[cursorOf(round)]
  const singing = useSinging(day, place !== undefined && place.domain !== "chord" && !correction)
  const heading = useRef<HTMLHeadingElement>(null)
  const piano = useRef<HTMLDivElement>(null)
  useArrival(correction || stage === "listening back" ? heading : piano, correction, stage, line)

  const checks = pages.filter(({ check }) => check)
  const count = round.check ? words.checkOf(checks.indexOf(pages[index]!) + 1, checks.length) : words.lineOf(index + 1, Math.max(LINES_A_DAY, index + 1))
  const top = (
    <header className="top">
      <span>{day.bonus || free ? words.freeLine : count}</span>
      <button type="button" className="plain" onClick={onSettings}>{words.more}</button>
    </header>
  )

  if (correction) return <Corrected {...{ day, words, top, heading }} />

  const bass = place && line.parsed[place.bar]?.bass
  const chord = place?.domain === "chord" && bass ? chordKeys(round, bass, round.draft) : undefined
  const penciled = places.findLast(({ pencil }) => pencil)
  const here = place ?? penciled
  const name = stage === "listening back" ? nameOf(line.parsed) : undefined
  const waiting = round.draftAt !== undefined || penciled !== undefined
  const canUndo = waiting || round.draft.third !== undefined || round.draft.seventh !== undefined
  const pause = place?.domain === "chord" ? PAUSE.chord : PAUSE.note
  const rights = places.filter(({ done, given, tries, asked }) => done && !given && !round.check && tries.at(-1) === asked).length

  return (
    <main className="desk" data-stage={stage}>
      {top}
      {day.unsaved && <p className="warning" role="status">{words.notSaved}</p>}
      <div className="ask">
        <h1 ref={heading} tabIndex={-1}>{stage === "listening back" ? (name && words.names[name] ? words.thatWas(words.names[name]) : words.yourLine) : question(round, here, words)}</h1>
        <p role="status"><span className="unseen">{rights > 0 && `${words.right} ${question(round, here, words)}`}</span>{hint(round, place, day, free, words)}</p>
      </div>
      <Sheet round={round} wide={wide} sounding={sounding} words={words} />
      <div className="listen">
        <button type="button" className={started ? "line" : "solid"} disabled={!loaded && !day.silent} onClick={() => hear("all")}>{loaded || day.silent ? (started ? words.all : words.play) : words.loading}</button>
        {stage === "listening back" ? <LinkButton plan={line} words={words} /> : (
          <>
            <button type="button" className="line" disabled={!here || !line.chords.length} onClick={() => hear("bar")}>{words.bar((here?.bar ?? line.chords.length - 1) + 1)}</button>
            <button type="button" className="line" aria-pressed={options.alone} disabled={!here || here.domain === "chord"} onClick={() => hear("bar", { alone: !options.alone })}>{words.alone}</button>
          </>
        )}
        <button type="button" className="line" aria-pressed={options.slow} onClick={() => hear("bar", { slow: !options.slow })}>{words.slow}</button>
      </div>
      {stage === "listening back" ? (
        <button type="button" className="solid whole" onClick={day.forward}>{words.goOn}</button>
      ) : (
        <div className="answer" onMouseDown={(event) => event.preventDefault()}>
          <div className="reading">
            {place?.domain === "chord" ? <strong className="hand" aria-label={words.yourChord}>{chord?.symbol || "…"}</strong> : (
              <button type="button" className="line" aria-pressed={singing.state === "on"} onClick={() => void singing.toggle()}>{singing.state === "on" ? words.singing : words.sing}</button>
            )}
            {singing.state === "failed" && place?.domain !== "chord" && <small>{words.micFailed}</small>}
          </div>
          <button type="button" className="line" aria-disabled={!canUndo} onClick={() => canUndo && send({ type: "undo" })}>{words.undo}</button>
          <button type="button" className="solid" aria-disabled={!waiting} onClick={() => waiting && send({ type: "write" })}>{words.write}{waiting && settings.writesItself && <i key={round.draftAt ?? penciled?.pencil?.at} style={{ "--pause": `${pause}ms` } as CSSProperties} />}</button>
        </div>
      )}
      <Keyboard
        ref={piano}
        title={question(round, here, words)}
        tonic={line.key}
        labels={settings.keyLabels}
        letterKeys={settings.letterKeys}
        marks={chord?.marks ?? (penciled?.pencil ? { [DEGREES[penciled.pencil.answer as Degree].semitones]: "tapped" } : {})}
        names={chord?.names ?? (penciled?.pencil ? { [DEGREES[penciled.pencil.answer as Degree].semitones]: noteName(line, penciled, penciled.pencil.answer as Degree) } : {})}
        disabled={stage !== "writing"}
        onKey={(semitones) => send({ type: "tap", semitones })}
      />
    </main>
  )
}

interface CorrectedProps {
  day: Day
  words: Words
  top: ReactNode
  heading: RefObject<HTMLHeadingElement | null>
}

function Corrected({ day, words, top, heading }: CorrectedProps) {
  const { round: { line, places, corrections }, send, hearCorrection } = day
  const { yours, place: index } = corrections[0]!
  const place = places[index]!
  const inChord = place.domain === "chord"
  const name = (degree: Degree) => noteName(line, place, degree)
  const label = (degree: string) => `${stepLabel(line.key, name(degree as Degree))} (${name(degree as Degree)})`
  const shown = (answer: string) => (isNamed(answer) ? `${answer} (${chordSymbol(line.key, parseChord(answer))})` : "?")
  return (
    <main className="desk corrected">
      {top}
      <div className="ask">
        <h1 ref={heading} tabIndex={-1}>{inChord ? words.wentTo(shown(place.asked), shown(yours)) : words.wentTo(label(place.asked), label(yours))}</h1>
        <p>{inChord ? difference(compareChords(line.key, place.asked, yours), words) : ""}</p>
      </div>
      {inChord ? <ChordMap asked={place.asked} yours={yours} before={line.chords[place.bar - 1]} words={words} /> : <StepMap asked={place.asked as Degree} yours={yours as Degree} labels={[place.asked, yours].map((degree) => stepLabel(line.key, name(degree as Degree)))} words={words} />}
      <div className="choices">
        <button type="button" className="line" onClick={() => hearCorrection("yours")}>{words.hearYours}</button>
        <button type="button" className="line" onClick={() => hearCorrection("song")}>{words.hearSong}</button>
        <button type="button" className="solid whole" onClick={() => send({ type: "goOn" })}>{words.goOn}</button>
      </div>
    </main>
  )
}

function difference({ missing, extra }: ReturnType<typeof compareChords>, words: Words) {
  if (missing.length === 1 && extra.length === 1) return words.oneApart(extra[0]!, missing[0]!)
  if (missing.length && !extra.length) return words.missing(missing.join(", "))
  if (extra.length && !missing.length) return words.extra(extra.join(", "))
  return words.manyApart(extra.join(", "), missing.join(", "))
}
