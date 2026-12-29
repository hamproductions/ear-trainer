import type { Band, Instrument } from "./engine"

const PIANO_NOTES = { a1: 33, c2: 36, ds2: 39, fs2: 42, a2: 45, c3: 48, ds3: 51, fs3: 54, a3: 57, c4: 60, ds4: 63, fs4: 66, a4: 69, c5: 72, ds5: 75, fs5: 78, a5: 81, c6: 84 }
const BASS_NOTES = { e: 28, f: 29, fs: 30, g: 31, gs: 32, a: 33, as: 34, b: 35, c: 36, cs: 37, d: 38, ds: 39 }

const filesFor = (folder: string, notes: Record<string, number>) => Object.fromEntries(Object.entries(notes).map(([name, midi]) => [midi, `sounds/${folder}/${name}.mp3`]))

const piano: Instrument = { files: filesFor("piano", PIANO_NOTES), level: 1.6, release: 0.5 }
const bass: Instrument = { files: filesFor("bass", BASS_NOTES), level: 0.7, release: 0.18 }

export const BAND: Band = { keys: { ...piano, level: 1.1 }, voice: piano, bass }
