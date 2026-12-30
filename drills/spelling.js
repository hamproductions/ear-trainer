import { CHORDS, NOTE_NAMES } from "./sounds.js"

const LETTERS = "CDEFGAB"
const NATURAL_STEPS = [0, 2, 4, 5, 7, 9, 11]
const ROMANS = ["i", "ii", "iii", "iv", "v", "vi", "vii"]
const SIXTH_CHORD = "1 3 5 6"

const mod12 = value => ((value % 12) + 12) % 12
const signSteps = signs => signs.split("#").length - signs.split("b").length
const pitchClass = name => mod12(stepsAboveC(name))
const countSigns = names => names.filter(name => name.length > 1).length
const simplest = choices => choices.reduce((best, next) => (countSigns(next) < countSigns(best) ? next : best))

function strictName(root, degree) {
  const number = Number(degree.replace(/[b#]/g, "")) - 1
  const letter = (LETTERS.indexOf(root[0]) + number) % 7
  const steps = NATURAL_STEPS[number % 7] + signSteps(degree.replace(/\d/g, ""))
  const offset = mod12(pitchClass(root) + steps - NATURAL_STEPS[letter] + 6) - 6
  return LETTERS[letter] + (offset < 0 ? "b" : "#").repeat(Math.abs(offset))
}

/** Every degree has its own letter: the 7 of E is a D sharp, not an E flat. Only a double sign gives way to the simple name. */
export function spellDegree(root, degree) {
  const name = strictName(root, degree)
  return name.length > 2 ? NOTE_NAMES[pitchClass(name)] : name
}

/** Not folded into one octave: B sharp is 12 steps above its C, C flat is one below. */
export function stepsAboveC(name) {
  return NATURAL_STEPS[LETTERS.indexOf(name[0])] + signSteps(name.slice(1))
}

export function spellNotes(root, degrees, midis) {
  const names = degrees.flatMap(degree => degree.split("/")).map(degree => spellDegree(root, degree))
  return midis.map(midi => simplest(names.filter(name => pitchClass(name) === mod12(midi)).map(name => [name]))[0])
}

export function chordDegrees(chordId) {
  return (CHORDS.find(chord => chord.id === chordId)?.subtitle ?? SIXTH_CHORD).split(" ")
}

export function spellRoman(key, roman) {
  const degree = roman.replace(/^b/, "")
  return spellDegree(key, (degree === roman ? "" : "b") + (ROMANS.indexOf(degree.toLowerCase()) + 1))
}

function intervalDegrees(intervalId) {
  if (intervalId === "TT") return ["#4", "b5"]
  return [intervalId.replace(/^m/, "b").replace(/^[MP]/, "")]
}

/** The key of an interval is not shown, so its first note takes the name that needs fewer signs, and the name from the key when both are equal. */
export function spellInterval(key, startDegree, intervalId) {
  const inKey = spellDegree(key, startDegree)
  const starts = [inKey, ...LETTERS].flatMap((name, index) => (index ? [name, `${name}b`, `${name}#`] : [name])).filter(name => pitchClass(name) === pitchClass(inKey))
  return simplest(starts.flatMap(start => intervalDegrees(intervalId).map(degree => [start, strictName(start, degree)])).filter(([, end]) => end.length < 3))
}
