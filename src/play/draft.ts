import { type Chord, parseChord, QUALITIES, QUALITY_IDS, roman, soundOverBass } from "../theory/chord"
import { type Degree, DEGREE_IDS, DEGREES } from "../theory/degree"
import { mod } from "../theory/pitch"

export interface Draft {
  third?: number
  fifth: number
  seventh?: number
}

export const EMPTY: Draft = { fifth: 7 }

const ROLE: Record<number, keyof Draft> = { 2: "third", 3: "third", 4: "third", 5: "third", 6: "fifth", 7: "fifth", 8: "fifth", 9: "seventh", 10: "seventh", 11: "seventh" }

export function touch(draft: Draft, overBass: number, held = false): Draft {
  const role = ROLE[mod(overBass, 12)]
  if (!role) return draft
  const tone = mod(overBass, 12)
  if (role === "fifth") return { ...draft, fifth: tone }
  return { ...draft, [role]: draft[role] === tone && !held ? undefined : tone }
}

export const tonesOf = ({ third, fifth, seventh }: Draft) => [0, third, fifth, seventh].filter((tone) => tone !== undefined).sort((a, b) => a - b)
export const isComplete = ({ third }: Draft) => third !== undefined

export function draftOf(chord: Chord): Draft {
  const over = soundOverBass(chord).split(" ").map(Number)
  const having = (role: keyof Draft) => over.find((tone) => ROLE[tone] === role)
  return { third: having("third"), fifth: having("fifth") ?? 7, seventh: having("seventh") }
}

const named = new Map<string, Chord>()
for (const inversion of [0, 1, 2, 3]) {
  for (const quality of QUALITY_IDS) {
    const tones: readonly number[] = QUALITIES[quality].tones
    if (tones.length > 4 || tones[inversion] === undefined || (inversion > 0 && tones.length > 3)) continue
    const bass = DEGREE_IDS[mod(tones[inversion]!, 12)]!
    const chord: Chord = { root: "1", quality, bass }
    const sound = soundOverBass(chord)
    if (!named.has(sound)) named.set(sound, chord)
  }
}

export function nameDraft(bass: Degree, draft: Draft): Chord | undefined {
  const found = named.get(tonesOf(draft).join(" "))
  if (!found) return undefined
  const root = found.bass === found.root ? bass : DEGREE_IDS[mod(DEGREES[bass].semitones - DEGREES[found.bass].semitones, 12)]!
  return { root, quality: found.quality, bass }
}

export function answerFor(asked: string, draft: Draft): string {
  const chord = parseChord(asked)
  if (soundOverBass(chord) === tonesOf(draft).join(" ")) return asked
  const name = nameDraft(chord.bass, draft)
  return name ? roman(name) : `?${tonesOf(draft).join(".")}`
}
