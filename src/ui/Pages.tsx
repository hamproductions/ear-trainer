import { type ReactNode, useRef, useState } from "react"
import type { MidiState } from "../input/midi"
import type { Answer } from "../learn/ear"
import { type Domain, DOMAINS } from "../learn/ladder"
import { type Measured, prove } from "../learn/proof"
import { type Notebook, readText, writeText } from "../learn/store"
import { type Address, writeLink } from "../drills/link"
import { useArrival } from "./arrival"
import type { KeyLabels, Settings } from "./settings"
import { type Language, LANGUAGES, type Words } from "./text"
import type { Day } from "./useDay"

const FILE_STAYS_MS = 60_000

interface FrameProps {
  title: string
  words: Words
  onBack(): void
  children: ReactNode
}

function Frame({ title, words, onBack, children }: FrameProps) {
  const heading = useRef<HTMLHeadingElement>(null)
  useArrival(heading)
  return (
    <main className="page">
      <header className="top"><button type="button" className="plain" onClick={onBack}>{words.back}</button></header>
      <h1 ref={heading} tabIndex={-1}>{title}</h1>
      {children}
    </main>
  )
}

const MOST_PAIRS = 3

function mixUps(answers: readonly Answer[]) {
  const pairs = new Map<string, Answer & { times: number }>()
  for (const answer of answers) {
    if (answer.asked === answer.answered) continue
    const id = [answer.domain, answer.asked, answer.answered].join()
    pairs.set(id, { ...answer, times: (pairs.get(id)?.times ?? 0) + 1 })
  }
  return [...pairs.values()].sort((a, b) => b.times - a.times).slice(0, MOST_PAIRS)
}

export function Done({ day, words, address }: { day: Day; words: Words; address: Address }) {
  const wholeDay = address.view === "day" && !address.only
  const practice = day.today.filter(({ check }) => !check)
  const right = practice.filter(({ asked, answered }) => asked === answered).length
  const pairs = mixUps(day.today)
  const heading = useRef<HTMLHeadingElement>(null)
  useArrival(heading)
  return (
    <main className="page done">
      <h1 ref={heading} tabIndex={-1}>{address.view === "line" ? words.lineTitle : words.doneTitle}</h1>
      <p>{words.doneRight(right, practice.length)}</p>
      {pairs.length ? (
        <>
          <p>{words.mixedUp}</p>
          <ul className="pairs">{pairs.map(({ domain, asked, answered }) => <li key={domain + asked + answered}><span>{words.proofKind[domain]}</span><b>{words.heardAs(asked, answered.startsWith("?") ? "?" : answered)}</b></li>)}</ul>
        </>
      ) : <p>{words.mixedNone}</p>}
      <button type="button" className="solid whole" onClick={day.again}>{words.oneMore}</button>
      <nav className="only">
        {!wholeDay && <a href={writeLink({ view: "day" })}>{words.wholeDay}</a>}
        {DOMAINS.map((domain) => <a key={domain} href={writeLink({ view: "day", only: domain })}>{words.only[domain]}</a>)}
        <a href={writeLink({ view: "progress" })}>{words.progress}</a>
      </nav>
    </main>
  )
}

const percent = ({ right, total }: { right: number; total: number }) => Math.round((right / total) * 100)

function Proof({ answers, measured, title, words }: { answers: readonly Answer[]; measured: Measured; title: string; words: Words }) {
  const { first, latest, waiting, verdict } = prove(answers, measured)
  return (
    <section>
      <h2>{title}</h2>
      <p><strong>{words.verdict[verdict]}</strong></p>
      {first && <p>{words.proofFirst(percent(first))} {latest && words.proofNow(percent(latest))}</p>}
      <p>{words.proofWait(waiting)}</p>
    </section>
  )
}

export function Progress({ notebook, words, onBack }: { notebook: Notebook; words: Words; onBack(): void }) {
  const kinds: [Measured, string][] = [["all", words.proofAll], ...DOMAINS.map((domain): [Domain, string] => [domain, words.proofKind[domain]])]
  return (
    <Frame title={words.proofTitle} words={words} onBack={onBack}>
      <p>{words.proofHow}</p>
      {kinds.map(([measured, title]) => <Proof key={measured} answers={notebook.answers} {...{ measured, title, words }} />)}
    </Frame>
  )
}

interface ChoiceProps<Value extends string> {
  title: string
  value: Value
  options: [Value, string][]
  isLanguage?: boolean
  onChange(value: Value): void
}

function Choice<Value extends string>({ title, value, options, isLanguage, onChange }: ChoiceProps<Value>) {
  return (
    <fieldset>
      <legend>{title}</legend>
      {options.map(([id, label]) => (
        <label key={id} lang={isLanguage ? id : undefined}><input type="radio" name={title} checked={id === value} onChange={() => onChange(id)} />{label}</label>
      ))}
    </fieldset>
  )
}

interface SettingsProps {
  settings: Settings
  words: Words
  notebook: Notebook
  midi: MidiState | undefined
  onChange(change: Partial<Settings>): void
  onNotebook(notebook: Notebook): void
  onMidi(): void
  onBack(): void
}

export function SettingsPage({ settings, words, notebook, midi, onChange, onNotebook, onMidi, onBack }: SettingsProps) {
  const [told, setTold] = useState("")
  const save = () => {
    const link = document.createElement("a")
    link.href = URL.createObjectURL(new Blob([writeText(notebook)], { type: "application/json" }))
    link.download = "ear-trainer-answers.json"
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), FILE_STAYS_MS)
  }
  const load = async (file: File | undefined) => {
    const other = file && readText(await file.text())
    if (other) onNotebook(other)
    setTold(other ? words.loaded : words.notLoaded)
  }
  return (
    <Frame title={words.settings} words={words} onBack={onBack}>
      <Choice title={words.language} value={settings.language} options={Object.entries(LANGUAGES).map(([id, { name }]) => [id as Language, name])} isLanguage onChange={(language) => onChange({ language })} />
      <Choice title={words.sound} value={settings.output} options={[["phone speaker", words.phone], ["headphones", words.headphones]]} onChange={(output) => onChange({ output })} />
      <Choice title={words.writes} value={settings.writesItself ? "yes" : "no"} options={[["yes", words.yes], ["no", words.no]]} onChange={(value) => onChange({ writesItself: value === "yes" })} />
      <Choice<KeyLabels> title={words.keyLabels} value={settings.keyLabels} options={[["steps", words.labelSteps], ["letters", words.labelLetters], ["none", words.labelNone]]} onChange={(keyLabels) => onChange({ keyLabels })} />
      <Choice title={words.letterKeys} value={settings.letterKeys ? "yes" : "no"} options={[["yes", words.letterKeysPlay], ["no", words.letterKeysOff]]} onChange={(value) => onChange({ letterKeys: value === "yes" })} />
      <section>
        <h2>{words.midi}</h2>
        {midi && <p role="status">{words.midiState[midi]}</p>}
        {midi !== "ready" && midi !== "unsupported" && <button type="button" className="line" onClick={onMidi}>{words.midiConnect}</button>}
      </section>
      <section>
        <button type="button" className="line" onClick={save}>{words.save}</button>
        <label className="line file">{words.load}<input type="file" accept="application/json" onChange={(event) => void load(event.target.files?.[0])} /></label>
        {told && <p role="status">{told}</p>}
      </section>
      <nav className="only"><a href={writeLink({ view: "progress" })}>{words.progress}</a><a href="drills/">{words.singleDrills}</a></nav>
      <section>
        <h2>{words.credits}</h2>
        <p>Salamander Grand Piano, Alexander Holm, <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>. Finger Bass YR, FreePats, CC0. <a href="licenses.txt">licenses.txt</a></p>
      </section>
    </Frame>
  )
}
