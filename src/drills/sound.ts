import type { Midi } from "../theory/pitch"

export type Part = "keys" | "bass" | "voice"

export interface Sound {
  part: Part
  midi: Midi
  at: number
  beats: number
  loud: number
}

export const endOf = (sounds: readonly Sound[]) => sounds.reduce((end, { at, beats }) => Math.max(end, at + beats), 0)
export const cut = (sounds: readonly Sound[], from: number, to: number): Sound[] => sounds.filter(({ at }) => at >= from && at < to).map((sound) => ({ ...sound, at: sound.at - from, beats: Math.min(sound.beats, to - sound.at) }))
export const later = (sounds: readonly Sound[], by: number): Sound[] => sounds.map((sound) => ({ ...sound, at: sound.at + by }))
