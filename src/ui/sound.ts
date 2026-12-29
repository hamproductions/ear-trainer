import { BAND } from "../audio/band"
import { type Output, Player, type Playing } from "../audio/engine"
import { BAR, type Line, type Slot, wholeSong } from "../drills/line"
import { cut, later, type Sound } from "../drills/sound"
import { type Draft, tonesOf } from "../play/draft"
import { tonesOver } from "../play/explain"
import { parseChord } from "../theory/chord"
import { type Degree, shiftBetween } from "../theory/degree"
import { KEYS, lowestFrom, type Midi, mod, nearest } from "../theory/pitch"

const SLOWER = 0.66
const HOME_BEATS = BAR + 1
const OWN = { beats: 1.5, tempo: 100, loud: 0.8 }
const KEYS_LOUD = 0.55
const BREATH = 1

export interface PlayOptions {
  slow: boolean
  alone: boolean
}

type OnBar = (bar: number | undefined) => void

export class SongPlayer {
  private readonly player = new Player(BAND)
  private playing?: Playing
  private latest = 0
  beforeSound = () => {}
  private timers: ReturnType<typeof setTimeout>[] = []

  constructor(private readonly onBar: OnBar) {}

  get context() {
    return this.player.context
  }

  through(output: Output) {
    this.player.playThrough(output)
  }

  wake() {
    return this.player.wake()
  }

  prepare(line: Line) {
    return this.player.prepare([...line.home, ...line.band, ...line.voice])
  }

  prepareRest() {
    this.player.prepareAll()
  }

  close() {
    this.stop()
    void this.context.close()
  }

  stop() {
    this.latest++
    this.playing?.stop()
    this.timers.forEach(clearTimeout)
    this.timers = []
    this.onBar(undefined)
  }

  all(line: Line, withVoice: boolean, options: PlayOptions, onEnd?: () => void) {
    const lead = line.home.length ? HOME_BEATS : 0
    return this.start(line, wholeSong(line, withVoice), options, line.chords.length ? line.chords.map((_, bar) => ({ bar, at: lead + bar * BAR })) : [{ bar: 0, at: lead }], onEnd)
  }

  slot(line: Line, slot: Slot, options: PlayOptions) {
    if (!line.chords.length) return this.all(line, true, options)
    const from = slot.bar * BAR
    return this.start(line, this.part(line, slot, options, from, from + BAR), options, [{ bar: slot.bar, at: 0 }])
  }

  compare(line: Line, slot: Slot, yours: string, options: PlayOptions, only?: "yours" | "song") {
    const from = slot.bar * BAR
    const song = this.part(line, slot, options, from, from + BAR)
    const mine = this.withAnswer(line, slot, yours, song)
    const sounds = only ? (only === "yours" ? mine : song) : [...mine, ...later(song, BAR + BREATH)]
    return this.start(line, sounds, options, [{ bar: slot.bar, at: 0 }])
  }

  own(line: Line, slot: Slot, answer: Degree) {
    const midi = slot.domain === "bass" ? line.voicings[slot.bar]!.bass : line.melody.find(({ at }) => at === slot.from)!.midi
    return this.say([{ part: slot.domain === "bass" ? "bass" : "voice", midi: midi + shiftBetween(slot.asked as Degree, answer), at: 0, beats: OWN.beats, loud: OWN.loud }])
  }

  ownChord(line: Line, slot: Slot, draft: Draft) {
    const { bass, upper } = line.voicings[slot.bar]!
    const tones = tonesOf(draft).slice(1).map((tone) => lowestFrom(bass + tone, Math.min(...upper)))
    const keys = [...tones, lowestFrom(bass, Math.min(...upper))]
    return this.say([{ part: "bass", midi: bass, at: 0, beats: OWN.beats, loud: OWN.loud }, ...keys.map((midi): Sound => ({ part: "keys", midi, at: 0, beats: OWN.beats, loud: KEYS_LOUD }))])
  }

  private async playLatest(sounds: Sound[], tempo: number) {
    this.stop()
    this.beforeSound()
    const mine = this.latest
    await this.player.prepare(sounds)
    if (mine !== this.latest) return undefined
    this.playing = this.player.play(sounds, tempo)
    return this.playing
  }

  private async say(sounds: Sound[]) {
    await this.playLatest(sounds, OWN.tempo)
  }

  private part(line: Line, { domain }: Slot, { alone }: PlayOptions, from: number, to: number) {
    const band = domain === "bass" && alone ? line.band.filter(({ part }) => part === "bass") : domain === "degree" && alone ? [] : line.band
    return cut([...band, ...(domain === "degree" ? line.voice : [])], from, to)
  }

  private withAnswer({ key }: Line, slot: Slot, yours: string, song: Sound[]): Sound[] {
    if (slot.domain === "chord") {
      const { bass } = parseChord(slot.asked)
      return changeTones(song, KEYS.indexOf(key), tonesOver(slot.asked, bass), tonesOver(yours, bass))
    }
    const shift = shiftBetween(slot.asked as Degree, yours as Degree)
    const start = slot.from % BAR
    return song.map((sound) => ((slot.domain === "bass" ? sound.part === "bass" : sound.part === "voice" && sound.at === start) ? { ...sound, midi: sound.midi + shift } : sound))
  }

  private async start(line: Line, sounds: Sound[], { slow }: PlayOptions, bars: { bar: number; at: number }[], onEnd?: () => void) {
    const tempo = line.tempo * (slow ? SLOWER : 1)
    const playing = await this.playLatest(sounds, tempo)
    if (!playing) return 0
    const end = () => {
      this.onBar(undefined)
      onEnd?.()
    }
    this.timers = [...bars.map(({ bar, at }) => setTimeout(() => this.onBar(bar), (at * 60_000) / tempo)), setTimeout(end, (playing.endsAt - this.context.currentTime) * 1000)]
    return (playing.endsAt - this.context.currentTime) * 1000
  }
}

function changeTones(song: Sound[], home: Midi, songTones: number[], yours: number[]): Sound[] {
  const missing = songTones.filter((tone) => !yours.includes(tone))
  const extra = yours.filter((tone) => !songTones.includes(tone))
  const toneOf = (midi: Midi) => mod(midi - home, 12)
  const floor = Math.min(...song.filter(({ part }) => part === "keys").map(({ midi }) => midi))
  const changed = song.flatMap((sound) => {
    const index = sound.part === "keys" ? missing.indexOf(toneOf(sound.midi)) : -1
    if (index < 0) return [sound]
    const instead = extra[index]
    return instead === undefined ? [] : [{ ...sound, midi: nearest(mod(home + instead, 12), sound.midi) }]
  })
  const { beats } = song[0]!
  return [...changed, ...extra.slice(missing.length).map((tone): Sound => ({ part: "keys", midi: lowestFrom(mod(home + tone, 12), floor), at: 0, beats, loud: KEYS_LOUD }))]
}
