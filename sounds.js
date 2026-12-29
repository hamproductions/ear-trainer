export const NOTE_NAMES = ["C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"]
export const NOTE_TO_PC = Object.fromEntries(NOTE_NAMES.map((name, index) => [name, index]))

export const INTERVALS = [
  ["m2",1],["M2",2],["m3",3],["M3",4],["P4",5],["TT",6],["P5",7],["m6",8],["M6",9],["m7",10],["M7",11],["P8",12],
  ["m9",13],["M9",14],["m10",15],["M10",16],["P11",17],["#11",18],["P12",19],["m13",20],["M13",21]
].map(([id, semitones]) => ({ id, label: id, semitones, subtitle: `${semitones} semitones` }))

export const CHORDS = [
  ["major","Major","1 3 5",[0,4,7],"Core"],["minor","Minor","1 b3 5",[0,3,7],"Core"],["diminished","Diminished","1 b3 b5",[0,3,6],"Core"],
  ["augmented","Augmented","1 3 #5",[0,4,8],"Core"],["sus2","sus2","1 2 5",[0,2,7],"Core"],["sus4","sus4","1 4 5",[0,5,7],"Core"],
  ["M7","M7","1 3 5 7",[0,4,7,11],"7th"],["m7","m7","1 b3 5 b7",[0,3,7,10],"7th"],["7","7","1 3 5 b7",[0,4,7,10],"7th"],
  ["m7b5","m7b5","1 b3 b5 b7",[0,3,6,10],"7th"],["dim7","dim7","1 b3 b5 bb7",[0,3,6,9],"7th"],["mM7","mM7","1 b3 5 7",[0,3,7,11],"7th"],
  ["M7#5","M7#5","1 3 #5 7",[0,4,8,11],"7th"],["7sus4","7sus4","1 4 5 b7",[0,5,7,10],"7th"],
  ["9","9","1 3 5 b7 9",[0,4,7,10,14],"Color"],["M9","M9","1 3 5 7 9",[0,4,7,11,14],"Color"],["m9","m9","1 b3 5 b7 9",[0,3,7,10,14],"Color"],
  ["13","13","1 3 5 b7 9 13",[0,4,7,10,14,21],"Color"],["7b9","7b9","1 3 5 b7 b9",[0,4,7,10,13],"Altered"],["7#9","7#9","1 3 5 b7 #9",[0,4,7,10,15],"Altered"],
  ["7b5","7b5","1 3 b5 b7",[0,4,6,10],"Altered"],["7#5","7#5","1 3 #5 b7",[0,4,8,10],"Altered"],["7b9b5","7b9b5","1 3 b5 b7 b9",[0,4,6,10,13],"Altered"],
  ["7b9#5","7b9#5","1 3 #5 b7 b9",[0,4,8,10,13],"Altered"],["7#9b5","7#9b5","1 3 b5 b7 #9",[0,4,6,10,15],"Altered"],["7#9#5","7#9#5","1 3 #5 b7 #9",[0,4,8,10,15],"Altered"]
].map(([id, label, subtitle, intervals, group]) => ({ id, label, subtitle, intervals, group }))

export const SCALES = [
  ["ionian","Ionian","1 2 3 4 5 6 7",[0,2,4,5,7,9,11],"Modes"],["dorian","Dorian","1 2 b3 4 5 6 b7",[0,2,3,5,7,9,10],"Modes"],
  ["phrygian","Phrygian","1 b2 b3 4 5 b6 b7",[0,1,3,5,7,8,10],"Modes"],["lydian","Lydian","1 2 3 #4 5 6 7",[0,2,4,6,7,9,11],"Modes"],
  ["mixolydian","Mixolydian","1 2 3 4 5 6 b7",[0,2,4,5,7,9,10],"Modes"],["aeolian","Aeolian","1 2 b3 4 5 b6 b7",[0,2,3,5,7,8,10],"Modes"],
  ["locrian","Locrian","1 b2 b3 4 b5 b6 b7",[0,1,3,5,6,8,10],"Modes"],["melodic-minor","Melodic Minor","1 2 b3 4 5 6 7",[0,2,3,5,7,9,11],"Jazz"],
  ["lydian-dominant","Lydian Dominant","1 2 3 #4 5 6 b7",[0,2,4,6,7,9,10],"Jazz"],["altered","Altered Scale","1 b2 #2 3 b5 #5 b7",[0,1,3,4,6,8,10],"Jazz"],
  ["harmonic-minor","Harmonic Minor","1 2 b3 4 5 b6 7",[0,2,3,5,7,8,11],"Minor"],["phrygian-dominant","Phrygian Dominant","1 b2 3 4 5 b6 b7",[0,1,4,5,7,8,10],"Minor"],
  ["whole-tone","Whole Tone","1 2 3 #4 #5 b7",[0,2,4,6,8,10],"Symmetrical"],["half-whole-diminished","Half-Whole Diminished","1 b2 #2 3 #4 5 6 b7",[0,1,3,4,6,7,9,10],"Symmetrical"],
  ["major-pentatonic","Major Pentatonic","1 2 3 5 6",[0,2,4,7,9],"Pentatonic"],["minor-pentatonic","Minor Pentatonic","1 b3 4 5 b7",[0,3,5,7,10],"Pentatonic"],
  ["blues","Blues","1 b3 4 b5 5 b7",[0,3,5,6,7,10],"Pentatonic"],["insen","In Sen","1 b2 4 5 b7",[0,1,5,7,10],"Japanese"],["hirajoshi","Hirajoshi","1 2 b3 5 b6",[0,2,3,7,8],"Japanese"]
].map(([id, label, subtitle, semitones, group]) => ({ id, label, subtitle, semitones, group }))

export const PROGRESSIONS = [
  ["I-V-vi-IV","pop axis",[["I","major"],["V","major"],["vi","minor"],["IV","major"]],"Pop"],
  ["IV-V-iii-vi","oudou shinkou",[["IV","major"],["V","major"],["iii","minor"],["vi","minor"]],"Pop"],
  ["vi-IV-I-V","komuro",[["vi","minor"],["IV","major"],["I","major"],["V","major"]],"Pop"],
  ["ii-V-I","major cadence",[["ii","m7"],["V","7"],["I","M7"]],"Jazz"],
  ["ii-V-i","minor cadence",[["ii","m7b5"],["V","7b9"],["i","mM7"]],"Jazz"],
  ["iii-vi-ii-V","cycle",[["iii","m7"],["vi","m7"],["ii","m7"],["V","7"]],"Jazz"],
  ["IV-V-III7-vi","royal road",[["IV","M7"],["V","7"],["III","7"],["vi","m7"]],"Anisong"],
  ["bVI-bVII-I","mario cadence",[["bVI","major"],["bVII","major"],["I","major"]],"Anisong"],
  ["iv-I","borrowed iv",[["iv","minor"],["I","major"]],"Anisong"],
  ["I-Iaug-I6-I7","line cliché",[["I","major"],["I","augmented"],["I","major6"],["I","7"]],"Anisong"]
].map(([label, subtitle, steps, group]) => ({ id: label, label, subtitle, steps, group }))

const EXTRA_CHORDS = { major6: [0, 4, 7, 9] }
const PERFECT_FIFTH = 7
const HIGHEST_NOTE = 84

export function chordIntervals(id) {
  const intervals = CHORDS.find(chord => chord.id === id)?.intervals ?? EXTRA_CHORDS[id]
  if (!intervals) throw new Error(`unknown chord: ${id}`)
  return intervals
}

export function fitMidi(midi, low = 48, high = 80) {
  let value = midi
  while (value < low) value += 12
  while (value > high) value -= 12
  return value
}

export function tonicMidi(name) { return fitMidi(48 + NOTE_TO_PC[name], 48, 59) }

export function chordNotes(root, intervals) {
  const base = fitMidi(root, 45, 56)
  return intervals.map((interval, index) => fitMidi(base + interval + (index > 0 ? 12 : 0), 48, 82))
}

export function chordQuestionVoicing(root, intervals) {
  const withoutRoot = intervals.length > 3
  const withoutFifth = intervals.length > 4
  const upper = intervals
    .filter(interval => !(withoutRoot && interval === 0) && !(withoutFifth && interval === PERFECT_FIFTH))
    .map(interval => fitMidi(root + interval, 55, 66))
    .sort((a, b) => a - b)
  return [fitMidi(root, 37, 48), ...upper]
}

export function intervalNotes(from, semitones) {
  const highestStart = Math.min(68, HIGHEST_NOTE - semitones)
  const start = fitMidi(from, highestStart - 11, highestStart)
  return [start, start + semitones]
}

export function scaleNotes(root, semitones) {
  return [...semitones, 12].map(note => root + note)
}

export function contextChord(root, upperIntervals) {
  const bass = fitMidi(root - 12, 36, 47)
  return [bass, ...upperIntervals.map(interval => fitMidi(root + interval, 50, 69))]
}

export function romanOffset(symbol) {
  const table = { I:0, i:0, ii:2, II:2, iii:4, III:4, IV:5, iv:5, V:7, vi:9, VI:9, bVI:8, bVII:10 }
  return table[symbol] ?? 0
}
