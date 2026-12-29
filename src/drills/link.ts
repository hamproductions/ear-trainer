import { type Domain, DOMAINS } from "../learn/ladder"
import { parseChord } from "../theory/chord"
import { KEYS } from "../theory/pitch"
import type { LinePlan } from "./line"

export type Address = { view: "day"; only?: Domain } | { view: "line"; plan: LinePlan } | { view: "progress" } | { view: "settings" }

const PLAIN: Record<string, string> = { "♭": "b", "♯": "s", "°": "o", "ø": "h", "/": "~", "+": "p" }
const SIGNS = Object.fromEntries(Object.entries(PLAIN).map(([sign, plain]) => [plain, sign]))
const toPlain = (text: string) => text.replace(/[♭♯°ø/+]/g, (sign) => PLAIN[sign]!)

function toChord(plain: string) {
  const text = plain.replace(/^b(?=[IViv])/, "♭").replace(/b(?=\d)/g, "♭").replace(/^s(?=[IViv])/, "♯").replace(/[oh~p]/g, (letter) => SIGNS[letter]!)
  try {
    parseChord(text)
    return text
  } catch {
    return undefined
  }
}

export function writeLink(address: Address): string {
  if (address.view === "day") return address.only ? `#/${address.only}` : "#/"
  if (address.view !== "line") return `#/${address.view}`
  const { key, chords, seed } = address.plan
  return `#/line/${toPlain(key)}/${chords.map(toPlain).join("-")}/${seed.toString(36)}`
}

function decode(hash: string) {
  try {
    return decodeURIComponent(hash)
  } catch {
    return ""
  }
}

export function readLink(hash: string): Address {
  const [view = "", key, chain = "", seed = ""] = decode(hash).replace(/^#\/?/, "").split("/")
  const only = DOMAINS.find((domain) => domain === view)
  if (only) return { view: "day", only }
  if (view === "progress" || view === "settings") return { view }
  const tonic = KEYS.find((name) => toPlain(name) === key)
  const chords = chain.split("-").map(toChord)
  const number = /^[0-9a-z]+$/.test(seed) ? Number.parseInt(seed, 36) : Number.NaN
  if (view !== "line" || !tonic || chords.length !== 4 || chords.includes(undefined) || !Number.isSafeInteger(number)) return { view: "day" }
  return { view: "line", plan: { key: tonic, chords: chords as string[], seed: number } }
}
