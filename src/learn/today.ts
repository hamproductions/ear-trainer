import { buildLine, buildNote, type LinePlan } from "../drills/line"
import { openRound, type Round } from "../play/round"
import type { Degree } from "../theory/degree"
import { DAY } from "./ear"
import type { Domain } from "./ladder"
import type { Page } from "./session"
import type { Shelf } from "./store"

export interface Progress {
  since: number
  pages: Page[]
  index: number
  round: Round
}

interface StoredPage extends LinePlan {
  note?: Degree
  check: boolean
  only?: number
}

interface Stored {
  date: string
  link: string
  since: number
  index: number
  pages: StoredPage[]
  places: { tries: string[]; done: boolean }[]
}

const KEY = "ear-trainer-today-v1"
const KEPT_FOR = 2 * DAY

const pack = ({ line: { key, chords, seed, slots }, check, only }: Page): StoredPage => ({ key, chords, seed, check, only, note: chords.length ? undefined : (slots[0]!.asked as Degree) })
const unpack = ({ key, chords, seed, note, check, only }: StoredPage): Page => ({ line: note ? buildNote(key, note, seed) : buildLine({ key, chords, seed }), check, only })

function readAll(shelf: Shelf): Stored[] {
  try {
    const all: unknown = JSON.parse(shelf.getItem(KEY) ?? "[]")
    return Array.isArray(all) ? (all as Stored[]).filter((stored) => typeof stored?.since === "number") : []
  } catch {
    return []
  }
}

export function keepToday(shelf: Shelf, date: string, link: string, progress: Progress | undefined, now: number) {
  const others = readAll(shelf).filter((stored) => (stored.date !== date || stored.link !== link) && now - stored.since < KEPT_FOR)
  const mine: Stored[] = progress
    ? [{ date, link, since: progress.since, index: progress.index, pages: progress.pages.map(pack), places: progress.round.places.map(({ tries, done }) => ({ tries, done })) }]
    : []
  try {
    shelf.setItem(KEY, JSON.stringify([...others, ...mine]))
  } catch {}
}

export function findToday(shelf: Shelf, date: string, link: string, parts: readonly Domain[] | undefined, now: number): Progress | undefined {
  const stored = readAll(shelf).find((one) => one.date === date && one.link === link)
  if (!stored) return undefined
  try {
    const pages = stored.pages.map(unpack)
    const page = pages[stored.index]!
    const fresh = openRound(page.line, now, { ...page, parts })
    if (fresh.places.length !== stored.places.length) return undefined
    const places = fresh.places.map((place, index) => ({ ...place, tries: stored.places[index]!.tries, done: stored.places[index]!.done }))
    return { since: stored.since, pages, index: stored.index, round: { ...fresh, places, finished: places.every(({ done }) => done) } }
  } catch {
    return undefined
  }
}
