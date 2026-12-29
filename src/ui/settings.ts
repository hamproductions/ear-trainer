import type { Output } from "../audio/engine"
import type { Shelf } from "../learn/store"
import { type Language, LANGUAGES } from "./text"

export type KeyLabels = "steps" | "letters" | "none"

export interface Settings {
  language: Language
  output: Output
  writesItself: boolean
  keyLabels: KeyLabels
  letterKeys: boolean
}

const KEY = "ear-trainer-settings-v1"
const LANGUAGE_IDS = Object.keys(LANGUAGES) as Language[]
const CHOICES = { output: ["phone speaker", "headphones"], keyLabels: ["steps", "letters", "none"] } as const

export function readSettings(shelf: Shelf, browser: { language: string; touch: boolean }): Settings {
  const usual: Settings = { language: LANGUAGE_IDS.find((id) => browser.language.startsWith(id)) ?? "en", output: browser.touch ? "phone speaker" : "headphones", writesItself: true, keyLabels: "steps", letterKeys: true }
  try {
    const saved = JSON.parse(shelf.getItem(KEY) ?? "{}") as Partial<Settings>
    return {
      language: saved.language && saved.language in LANGUAGES ? saved.language : usual.language,
      output: CHOICES.output.find((value) => value === saved.output) ?? usual.output,
      writesItself: typeof saved.writesItself === "boolean" ? saved.writesItself : usual.writesItself,
      keyLabels: CHOICES.keyLabels.find((value) => value === saved.keyLabels) ?? usual.keyLabels,
      letterKeys: typeof saved.letterKeys === "boolean" ? saved.letterKeys : usual.letterKeys,
    }
  } catch {
    return usual
  }
}

export function saveSettings(shelf: Shelf, settings: Settings) {
  try {
    shelf.setItem(KEY, JSON.stringify(settings))
  } catch {}
}
