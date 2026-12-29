import assert from 'node:assert/strict'
import test from 'node:test'
import { CHORDS, INTERVALS, NOTE_NAMES, PROGRESSIONS, SCALES, chordIntervals, chordNotes, chordQuestionVoicing, intervalNotes, romanOffset, scaleNotes, tonicMidi } from '../sounds.js'

const above = (notes) => [...new Set(notes.map((note) => (((note - notes[0]) % 12) + 12) % 12))].sort((a, b) => a - b)
const tones = (intervals) => [...new Set(intervals.map((interval) => interval % 12))].sort((a, b) => a - b)

test('no two chord types sound the same, in any key', () => {
  for (const key of NOTE_NAMES) {
    const sounds = CHORDS.map(({ intervals }) => above(chordQuestionVoicing(tonicMidi(key), intervals)).join(' '))
    assert.equal(new Set(sounds).size, CHORDS.length)
  }
})

test('a chord has all its notes and no others, only a perfect fifth may be missing in big chords', () => {
  for (const key of NOTE_NAMES) for (const { id, intervals } of CHORDS) {
    const notes = chordQuestionVoicing(tonicMidi(key), intervals)
    const heard = above(notes)
    const wanted = tones(intervals).filter((tone) => tone !== 7 || intervals.length < 5)
    assert.deepEqual(heard, wanted, `${id} in ${key}`)
    assert(notes[0] < Math.min(...notes.slice(1)), `${id} in ${key}: the bass is not the lowest note`)
  }
})

test('an interval is as wide as its name', () => {
  for (const key of NOTE_NAMES) for (const { id, semitones } of INTERVALS) for (const step of [0, 2, 4, 5, 7, 9]) {
    const [start, end] = intervalNotes(tonicMidi(key) + step + 12, semitones)
    assert.equal(end - start, semitones, id)
    assert(start >= 48 && end <= 84, `${id} from ${start} to ${end}`)
    assert(Number.isInteger((start - tonicMidi(key) - step) / 12), `${id} starts on another note`)
  }
})

test('a scale plays each of its notes once, going up', () => {
  for (const { id, semitones } of SCALES) assert.deepEqual(scaleNotes(60, semitones).map((note) => note - 60), [...semitones, 12], id)
})

test('every chord of a progression is known and sounds as written', () => {
  for (const { id, steps } of PROGRESSIONS) for (const [roman, chord] of steps) {
    const notes = chordNotes(tonicMidi('C') + romanOffset(roman), chordIntervals(chord))
    assert.deepEqual(above(notes), tones(chordIntervals(chord)), `${roman} ${chord} in ${id}`)
  }
  assert.throws(() => chordIntervals('nonsense'))
})
