import type { Answer } from "./ear"
import { type Domain, DOMAINS } from "./ladder"

export interface Shelf {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export interface Notebook {
  seed: number
  answers: Answer[]
}

const KEY = "ear-trainer-answers-v1"
const BROKEN_KEY = "ear-trainer-answers-broken"
const MOST_ANSWERS = 40_000

type Line = [at: number, domain: number, asked: string, answered: string, ms: number, check: 0 | 1]

const toLine = ({ at, domain, asked, answered, ms, check }: Answer): Line => [at, DOMAINS.indexOf(domain), asked, answered, Math.round(ms), check ? 1 : 0]

function fromLine(line: unknown): Answer | undefined {
  if (!Array.isArray(line)) return undefined
  const [at, kind, asked, answered, ms, check] = line as Partial<Line>
  const domain: Domain | undefined = DOMAINS[kind ?? -1]
  if (!domain || typeof at !== "number" || typeof asked !== "string" || typeof answered !== "string" || typeof ms !== "number") return undefined
  return { at, domain, asked, answered, ms, check: check === 1 }
}

export function readText(text: string): Notebook | undefined {
  try {
    const { seed, lines } = JSON.parse(text) as { seed?: unknown; lines?: unknown }
    if (typeof seed !== "number" || !Array.isArray(lines)) return undefined
    return { seed, answers: lines.map(fromLine).filter((answer) => answer !== undefined) }
  } catch {
    return undefined
  }
}

function withoutOldestPractice(answers: readonly Answer[]) {
  const tooMany = answers.length - MOST_ANSWERS
  let dropped = 0
  return tooMany <= 0 ? answers : answers.filter(({ check }) => check || dropped++ >= tooMany)
}

export const writeText = ({ seed, answers }: Notebook) => JSON.stringify({ seed, lines: withoutOldestPractice(answers).map(toLine) })

export function openNotebook(shelf: Shelf, newSeed: () => number): Notebook {
  const text = shelf.getItem(KEY)
  const known = text === null ? undefined : readText(text)
  if (known) return known
  if (text !== null) write(shelf, BROKEN_KEY, text)
  return { seed: newSeed(), answers: [] }
}

function write(shelf: Shelf, key: string, text: string) {
  try {
    shelf.setItem(key, text)
    return true
  } catch {
    return false
  }
}

export function saveNotebook(shelf: Shelf, notebook: Notebook): { saved: boolean; notebook: Notebook } {
  const stored = readText(shelf.getItem(KEY) ?? "")
  const together = stored ? merge(notebook, stored) : notebook
  return { saved: write(shelf, KEY, writeText(together)), notebook: together }
}

export function merge(mine: Notebook, other: Notebook): Notebook {
  const byTime = new Map([...other.answers, ...mine.answers].map((answer) => [`${answer.at}/${answer.domain}`, answer]))
  return { seed: other.answers.length > mine.answers.length ? other.seed : mine.seed, answers: [...byTime.values()].sort((a, b) => a.at - b.at) }
}

export function safeShelf(open: () => Shelf): Shelf & { lasting: boolean } {
  const memory = new Map<string, string>()
  const fallback = { lasting: false, getItem: (key: string) => memory.get(key) ?? null, setItem: (key: string, value: string) => void memory.set(key, value) }
  try {
    const shelf = open()
    shelf.getItem(KEY)
    return { lasting: true, getItem: (key) => shelf.getItem(key), setItem: (key, value) => shelf.setItem(key, value) }
  } catch {
    return fallback
  }
}
