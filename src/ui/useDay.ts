import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { buildLine } from "../drills/line"
import { type Address, writeLink } from "../drills/link"
import { isSeventh } from "../drills/chain"
import type { Answer } from "../learn/ear"
import { type Domain, openItems } from "../learn/ladder"
import { weigh } from "../learn/next"
import { checksForToday, LINES_A_DAY, nextLine, type Page } from "../learn/session"
import { findToday, keepToday } from "../learn/today"
import { merge, type Notebook, openNotebook, safeShelf, saveNotebook } from "../learn/store"
import { type Effect, type Move, openRound, play, type Round } from "../play/round"
import { parseChord } from "../theory/chord"
import type { Settings } from "./settings"
import { SongPlayer } from "./sound"

export type Stage = "writing" | "listening back" | "done"
type MoveInput = Move extends infer One ? (One extends Move ? Omit<One, "now"> : never) : never

const TICK_MS = 60
const BREATH_MS = 500
const { random } = Math
const newSeed = () => Math.floor(random() * 2 ** 31)
export const shelf = safeShelf(() => localStorage)

const dateOf = (at: number) => new Date(at).toDateString()
const checkedToday = ({ answers }: Notebook) => answers.some(({ check, at }) => check && dateOf(at) === dateOf(Date.now()))
const partsOf = (address: Address): Domain[] | undefined => (address.view === "day" && address.only ? [address.only] : undefined)
const roundFor = ({ line, check, only }: Page, address: Address) => openRound(line, Date.now(), { check, only, parts: partsOf(address) })
const firstPages = (address: Address, { answers }: Notebook): Page[] => [address.view === "line" ? { line: buildLine(address.plan), check: false } : nextLine(random, answers, Date.now())]

function comingPages(pages: Page[], notebook: Notebook, onlyOnePart: boolean): Page[] {
  if (pages.at(-1)!.check) return []
  if (pages.length < LINES_A_DAY) return [nextLine(random, notebook.answers, Date.now(), pages.at(-1)!.line.key)]
  return onlyOnePart || checkedToday(notebook) ? [] : checksForToday(random, notebook.answers, notebook.seed)
}

export function useDay(address: Address, settings: Settings, atDesk: boolean) {
  const link = writeLink(address)
  const [notebook, setNotebook] = useState(() => openNotebook(shelf, newSeed))
  const [found] = useState(() => (address.view === "day" ? findToday(shelf, dateOf(Date.now()), link, partsOf(address), Date.now()) : undefined))
  const [pages, setPages] = useState(() => found?.pages ?? firstPages(address, notebook))
  const [index, setIndex] = useState(found?.index ?? 0)
  const [round, setRound] = useState(() => found?.round ?? roundFor(pages[0]!, address))
  const [since, setSince] = useState(() => found?.since ?? Date.now())
  const [stage, setStage] = useState<Stage>(found?.round.finished ? "listening back" : "writing")
  const [sounding, setSounding] = useState<number>()
  const [started, setStarted] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [silent, setSilent] = useState(false)
  const [unsaved, setUnsaved] = useState(!shelf.lasting)
  const [options, setOptions] = useState({ slow: false, alone: false })
  const [bonus, setBonus] = useState(false)
  const player = useMemo(() => new SongPlayer(setSounding), [])
  const live = useRef({ round, notebook, options, index, pages, stage, bonus, atDesk, date: dateOf(Date.now()), breath: undefined as ReturnType<typeof setTimeout> | undefined })
  live.current = { ...live.current, notebook, options, index, pages, stage, bonus, atDesk }

  const { line } = round
  const heard = useCallback((playing: Promise<unknown>) => {
    playing.then(() => {
      setLoaded(true)
      setSilent(false)
    }, () => setSilent(true))
  }, [])

  useEffect(() => player.through(settings.output), [player, settings.output])
  useEffect(() => {
    setLoaded(false)
    heard(player.prepare(line).then(() => player.prepareRest()))
  }, [player, line, heard])
  useEffect(() => {
    const wake = () => void player.wake()
    addEventListener("pointerup", wake)
    return () => {
      removeEventListener("pointerup", wake)
      clearTimeout(live.current.breath)
      player.close()
    }
  }, [player])
  useEffect(() => {
    if (!atDesk) {
      clearTimeout(live.current.breath)
      player.stop()
    }
    return () => {
      const { round: now } = live.current
      live.current.round = play(now, { type: "ready", now: Date.now() }).round
    }
  }, [atDesk, player])
  useEffect(() => {
    if (address.view !== "day" || bonus) return
    keepToday(shelf, live.current.date, link, stage === "done" ? undefined : { since, pages, index, round }, Date.now())
  }, [address, bonus, link, stage, since, pages, index, round])

  const put = useCallback((next: Round) => {
    live.current.round = next
    setRound(next)
  }, [])

  const thenListen = useCallback((playing: Promise<number>) => {
    const { round: asked } = live.current
    heard(playing)
    playing.then((ms) => {
      const { round: now } = live.current
      if (now.line === asked.line) put(play(now, { type: "ready", now: Date.now() + ms }).round)
    }, () => {})
  }, [heard, put])

  const keep = useCallback((next: Notebook) => {
    const { saved, notebook: together } = saveNotebook(shelf, next)
    live.current.notebook = together
    setNotebook(together)
    setUnsaved(!saved || !shelf.lasting)
  }, [])

  const run = useCallback((effects: Effect[]) => {
    const { round: { line: song, places }, options: how } = live.current
    for (const effect of effects) {
      if (effect.type === "own") heard(player.own(song, places[effect.place]!, effect.answer))
      if (effect.type === "ownChord") heard(player.ownChord(song, places[effect.place]!, effect.draft))
      if (effect.type === "hear") thenListen(player.slot(song, places[effect.place]!, how))
      if (effect.type === "compare") heard(player.compare(song, places[effect.place]!, effect.yours, how))
      if (effect.type === "record" || effect.type === "slip") {
        const { answer } = effect
        const { answers, seed } = live.current.notebook
        const same = (other: Answer) => other.at === answer.at && other.domain === answer.domain
        keep({ seed, answers: [...answers.filter((other) => !same(other)), answer] })
      }
    }
  }, [player, keep, heard, thenListen])

  const open = useCallback((all: Page[], at: number, sound: boolean) => {
    const page = all[at]!
    setPages(all)
    setIndex(at)
    put(roundFor(page, address))
    setStage("writing")
    if (sound) thenListen(player.all(page.line, page.line.chords.length === 0, live.current.options))
  }, [address, player, put, thenListen])

  const forward = useCallback(() => {
    clearTimeout(live.current.breath)
    const { index: at, pages: all, notebook: book, bonus: extra } = live.current
    const last = at + 1 === all.length && !extra && address.view === "day"
    const next = [...all, ...(last ? comingPages(all, book, Boolean(partsOf(address))) : [])]
    if (at + 1 < next.length) return open(next, at + 1, true)
    player.stop()
    setStage("done")
  }, [address, open, player])

  const listenBack = useCallback(() => {
    clearTimeout(live.current.breath)
    heard(player.all(live.current.round.line, true, live.current.options, () => {
      live.current.breath = setTimeout(forward, BREATH_MS)
    }))
  }, [player, heard, forward])

  const send = useCallback((move: MoveInput) => {
    if (live.current.round.finished || !live.current.atDesk) return
    if (move.type !== "tick") {
      void player.wake()
      setStarted(true)
    }
    const { round: next, effects } = play(live.current.round, { ...move, now: Date.now() } as Move)
    put(next)
    run(effects)
    if (!next.finished) return
    if (next.check) return forward()
    setStage("listening back")
    listenBack()
  }, [forward, listenBack, player, put, run])

  const waiting = round.draftAt !== undefined || round.places.some(({ pencil }) => pencil)
  useEffect(() => {
    if (!waiting || !settings.writesItself || !atDesk) return
    const timer = setInterval(() => send({ type: "tick" }), TICK_MS)
    return () => clearInterval(timer)
  }, [waiting, settings.writesItself, atDesk, send])

  const hear = useCallback((what: "all" | "bar", change: Partial<typeof options> = {}) => {
    const how = { ...live.current.options, ...change }
    live.current.options = how
    setOptions(how)
    setStarted(true)
    void player.wake()
    const { round: now } = live.current
    const place = now.places.find(({ done }) => !done)
    if (now.finished || !place) return listenBack()
    thenListen(what === "all" ? player.all(now.line, !now.line.chords.length || place.domain === "degree", how) : player.slot(now.line, place, how))
  }, [player, thenListen, listenBack])

  const hearCorrection = useCallback((which: "yours" | "song") => {
    const { round: { line: song, places, corrections: [correction] }, options: how } = live.current
    if (correction) heard(player.compare(song, places[correction.place]!, correction.yours, how, which))
  }, [player, heard])

  const begin = useCallback((sound: boolean, extra: boolean) => {
    const { notebook: { answers }, round: now } = live.current
    live.current.date = dateOf(Date.now())
    setBonus(extra)
    if (!extra) setSince(Date.now())
    open([nextLine(random, answers, Date.now(), now.line.key)], 0, sound)
  }, [open])
  const again = useCallback(() => begin(true, true), [begin])

  useEffect(() => {
    const look = () => {
      const { date, stage: now, round: { places } } = live.current
      const untouched = places.every(({ tries }) => !tries.length)
      if (document.visibilityState === "visible") live.current.round = play(live.current.round, { type: "ready", now: Date.now() }).round
      if (document.visibilityState === "visible" && address.view === "day" && date !== dateOf(Date.now()) && (now === "done" || untouched)) begin(false, false)
    }
    document.addEventListener("visibilitychange", look)
    return () => document.removeEventListener("visibilitychange", look)
  }, [address, begin])

  const addNotebook = useCallback((other: Notebook) => keep(merge(live.current.notebook, other)), [keep])

  const today = useMemo(() => notebook.answers.filter(({ at }) => at >= since), [notebook, since])
  const seventhsOpen = useMemo(() => openItems("chord", weigh(notebook.answers, "chord", since).rung).some((chord) => isSeventh(parseChord(chord))), [notebook, since])

  return { round, stage, pages, index, bonus, sounding, started, loaded, silent, unsaved, seventhsOpen, options, today, notebook, player, send, hear, hearCorrection, forward, again, addNotebook }
}

export type Day = ReturnType<typeof useDay>
