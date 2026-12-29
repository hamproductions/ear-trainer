import { useCallback, useEffect, useRef, useState } from "react"
import { type Address, readLink, writeLink } from "../drills/link"
import { listenToMidi, type MidiState } from "../input/midi"
import { KEYS, mod } from "../theory/pitch"
import { Desk } from "./Desk"
import { pianoFor } from "./keys"
import { Done, Progress, SettingsPage } from "./Pages"
import { readSettings, saveSettings, type Settings } from "./settings"
import { LANGUAGES } from "./text"
import { type Day, shelf, useDay } from "./useDay"

const WIDE = "(min-width: 820px)"

function useMatches(query: string) {
  const [matches, setMatches] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const list = matchMedia(query)
    const change = () => setMatches(list.matches)
    list.addEventListener("change", change)
    return () => list.removeEventListener("change", change)
  }, [query])
  return matches
}

function useAddress() {
  const [address, setAddress] = useState(() => readLink(location.hash))
  useEffect(() => {
    const change = () => setAddress(readLink(location.hash))
    addEventListener("hashchange", change)
    return () => removeEventListener("hashchange", change)
  }, [])
  return address
}

function useComputerKeys(day: Day, active: boolean, letterKeys: boolean) {
  useEffect(() => {
    if (!active) return
    const press = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return
      const { round, stage, send, hear, forward } = day
      const onButton = event.target instanceof HTMLButtonElement || event.target instanceof HTMLAnchorElement
      const key = letterKeys && pianoFor(round.line.key).find(({ code }) => code === event.code)
      if (key && !round.corrections.length && stage === "writing") return send({ type: "tap", semitones: key.semitones })
      if (event.code === "Backspace") return send({ type: "undo" })
      if (event.code === "Space" && !onButton) {
        event.preventDefault()
        return hear(event.shiftKey ? "all" : "bar")
      }
      if (event.code !== "Enter" || onButton) return
      if (round.corrections.length) send({ type: "goOn" })
      else if (stage === "listening back") forward()
      else send({ type: "write" })
    }
    addEventListener("keydown", press)
    return () => removeEventListener("keydown", press)
  }, [day, active, letterKeys])
}

function useMidi(day: Day, atDesk: boolean) {
  const [state, setState] = useState<MidiState>()
  const latest = useRef({ day, atDesk })
  latest.current = { day, atDesk }
  const held = useRef(new Set<number>())
  const stop = useRef<() => void>(undefined)
  const connect = useCallback(async () => {
    stop.current?.()
    stop.current = await listenToMidi({
      down: (midi) => {
        const { day: now, atDesk: writing } = latest.current
        const chord = held.current.size ? "goes on" : "starts"
        held.current.add(midi)
        if (writing) now.send({ type: "tap", chord, semitones: mod(midi - KEYS.indexOf(now.round.line.key), 12) })
      },
      up: (midi) => held.current.delete(midi),
      state: setState,
    })
  }, [])
  useEffect(() => {
    navigator.permissions?.query({ name: "midi" as PermissionName }).then(({ state: allowed }) => (allowed === "granted" ? connect() : undefined), () => undefined)
    return () => stop.current?.()
  }, [connect])
  return { state, connect }
}

function Room({ address, view, settings, change }: { address: Address; view: Address["view"]; settings: Settings; change(news: Partial<Settings>): void }) {
  const atDesk = view === "day" || view === "line"
  const day = useDay(address, settings, atDesk)
  const wide = useMatches(WIDE)
  const midi = useMidi(day, atDesk)
  const { words } = LANGUAGES[settings.language]
  useComputerKeys(day, atDesk && day.stage !== "done", settings.letterKeys)
  const back = () => (location.hash = writeLink(address))
  if (view === "progress") return <Progress notebook={day.notebook} words={words} onBack={back} />
  if (view === "settings") return <SettingsPage {...{ settings, words }} notebook={day.notebook} midi={midi.state} onChange={change} onNotebook={day.addNotebook} onMidi={() => void midi.connect()} onBack={back} />
  if (day.stage === "done") return <Done day={day} words={words} address={address} />
  return <Desk {...{ day, settings, words, wide }} free={address.view === "line"} onSettings={() => (location.hash = writeLink({ view: "settings" }))} />
}

export function App() {
  const address = useAddress()
  const [settings, setSettings] = useState(() => readSettings(shelf, { language: navigator.language, touch: matchMedia("(pointer: coarse)").matches }))
  const desk = useRef<Address>(address.view === "day" || address.view === "line" ? address : { view: "day" })
  if (address.view === "day" || address.view === "line") desk.current = address
  useEffect(() => {
    document.documentElement.lang = settings.language
  }, [settings.language])
  const change = (news: Partial<Settings>) => {
    const next = { ...settings, ...news }
    setSettings(next)
    saveSettings(shelf, next)
  }
  return <Room key={writeLink(desk.current)} address={desk.current} view={address.view} settings={settings} change={change} />
}
