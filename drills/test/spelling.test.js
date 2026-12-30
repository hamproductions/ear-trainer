import assert from 'node:assert/strict'
import test from 'node:test'
import { CHORDS, INTERVALS, NOTE_NAMES, PROGRESSIONS, SCALES, chordQuestionVoicing, intervalNotes, romanOffset, scaleNotes, tonicMidi } from '../sounds.js'
import { chordDegrees, spellDegree, spellInterval, spellNotes, spellRoman, stepsAboveC } from '../spelling.js'

const LETTERS = 'CDEFGAB'
const STARTS = [['1', 0], ['2', 2], ['3', 4], ['4', 5], ['5', 7], ['6', 9]]
const sounds = (name, midi) => (midi - stepsAboveC(name)) % 12 === 0
const scale = (key, id) => {
  const { subtitle, semitones } = SCALES.find((entry) => entry.id === id)
  return spellNotes(key, subtitle.split(' '), scaleNotes(tonicMidi(key), semitones)).slice(0, -1).join(' ')
}

test('known scales and chords are written as in the books', () => {
  assert.equal(scale('A', 'ionian'), 'A B C# D E F# G#')
  assert.equal(scale('F#', 'ionian'), 'F# G# A# B C# D# E#')
  assert.equal(scale('Ab', 'ionian'), 'Ab Bb C Db Eb F G')
  assert.equal(scale('Eb', 'aeolian'), 'Eb F Gb Ab Bb Cb Db')
  assert.equal(scale('Db', 'phrygian'), 'Db D Fb Gb Ab A Cb')
  assert.deepEqual(spellNotes('C', chordDegrees('diminished'), [60, 63, 66]), ['C', 'Eb', 'Gb'])
  assert.deepEqual(spellNotes(spellRoman('A', 'V'), chordDegrees('7'), [64, 68, 71]), ['E', 'G#', 'B'])
})

test('every name is the note that sounds, with one sign at most', () => {
  for (const key of NOTE_NAMES) {
    const tonic = tonicMidi(key)
    const written = [
      ...SCALES.map(({ subtitle, semitones }) => [subtitle.split(' '), scaleNotes(tonic, semitones)]),
      ...CHORDS.map(({ id, intervals }) => [chordDegrees(id), chordQuestionVoicing(tonic, intervals)])
    ].flatMap(([degrees, notes]) => spellNotes(key, degrees, notes).map((name, index) => [name, notes[index]]))
    const roots = PROGRESSIONS.flatMap(({ steps }) => steps.map(([roman]) => [spellRoman(key, roman), tonic + romanOffset(roman)]))
    for (const [name, midi] of [...written, ...roots]) assert(name?.length <= 2 && sounds(name, midi), `${name} for ${midi} in ${key}`)
  }
})

test('an interval spans as many letters as its number says', () => {
  for (const key of NOTE_NAMES) for (const { id, semitones } of INTERVALS) for (const [degree, steps] of STARTS) {
    const notes = intervalNotes(tonicMidi(key) + steps + 12, semitones)
    const names = spellInterval(key, degree, id)
    const [from, to] = names.map((name, index) => ((notes[index] - stepsAboveC(name)) / 12) * 7 + LETTERS.indexOf(name[0]))
    assert(names.every((name, index) => name.length <= 2 && sounds(name, notes[index])), `${id} in ${key}: ${names}`)
    assert((id === 'TT' ? [4, 5] : [Number(id.replace(/\D/g, ''))]).includes(to - from + 1), `${id} in ${key}: ${names}`)
  }
})

test('a sharp fourth or flat fifth takes the simpler name', () => {
  assert.deepEqual(['C', 'F', 'F#', 'B'].map((key) => spellNotes(key, ['#4/b5'], [tonicMidi(key) + 6])[0]), ['F#', 'B', 'C', 'F'])
  assert.equal(spellDegree('Db', 'b6'), 'A')
})
