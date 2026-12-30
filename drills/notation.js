const LINE_GAP = 10
const SPACE_ABOVE_LINES = 40
const STEM = 35
const FLAT_BELOW = 11
const CLEF_ABOVE = 15
const CLEF_BELOW = 58
const STAVES_APART = 59
const TOP_LINE_NOTES = { treble: 77, bass: 57, alto: 67, tenor: 64 }
const DRILL_RANGES = { notes: [60, 79], intervals: [52, 84], scales: [51, 74], progressions: [48, 82], spelling: [57, 68] }
const CLEF_RANGES = { treble: [60, 83], bass: [36, 59], alto: [48, 71], tenor: [45, 68] }
const CHORD_RANGES = { treble: [62, 73], bass: [37, 48] }

function staffStep(midi) {
  return Math.floor(midi / 12) * 7 + "cdefgab".indexOf(vexNoteName(midi)[0])
}

function reach(clef, [low, high]) {
  const y = midi => (staffStep(TOP_LINE_NOTES[clef]) - staffStep(midi)) * LINE_GAP / 2
  return { above: Math.max(CLEF_ABOVE, STEM + 2 - y(high)), below: Math.max(CLEF_BELOW, y(low) + FLAT_BELOW) }
}

/** The staff stands where it fits every note the drill can ask for, so neither its place nor its size gives the answer away. */
function placeStaff(height, { above, below }, wantedTopLine) {
  const scale = Math.min(1, height / (above + below))
  return { scale, topLine: Math.min(Math.max(wantedTopLine, above), height / scale - below) }
}

export function renderNotation(container, question, visible, drillId) {
  if (!container) return
  container.innerHTML = ""
  if (!window.Vex?.Flow) return
  const VF = window.Vex.Flow
  const rect = container.getBoundingClientRect()
  const boxWidth = Math.max(1, Math.round(rect.width))
  const boxHeight = Math.max(1, Math.round(rect.height))
  const isChord = drillId === "chords"
  const clefType = question?.notation?.clef || "treble"
  const needed = isChord
    ? { above: reach("treble", CHORD_RANGES.treble).above, below: STAVES_APART + reach("bass", CHORD_RANGES.bass).below }
    : reach(clefType, DRILL_RANGES[drillId] || CLEF_RANGES[clefType])
  const { scale, topLine } = placeStaff(boxHeight, needed, Math.round(boxHeight * 0.15) + SPACE_ABOVE_LINES)
  const width = boxWidth / scale
  const staveY = topLine - SPACE_ABOVE_LINES
  const noteGutter = Math.max(10, Math.round(width * 0.04))
  const staveX = noteGutter
  const staveWidth = Math.max(1, width - noteGutter * 2)
  const renderer = new VF.Renderer(container, VF.Renderer.Backends.SVG)
  renderer.resize(boxWidth, boxHeight)
  const context = renderer.getContext()
  context.scale(scale, scale)
  const fitSvg = () => {
    const svg = container.querySelector("svg")
    if (!svg) return
    svg.style.width = "100%"
    svg.style.height = "100%"
    svg.style.display = "block"
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet")
  }
  if (isChord) {
    const chordGutter = Math.max(24, Math.round(width * 0.08))
    const chordStaveX = chordGutter
    const chordStaveWidth = Math.max(1, width - chordGutter * 2)
    const treble = new VF.Stave(chordStaveX, staveY, chordStaveWidth)
    const bass = new VF.Stave(chordStaveX, staveY + STAVES_APART, chordStaveWidth)
    treble.addClef("treble")
    bass.addClef("bass")
    treble.setContext(context).draw()
    bass.setContext(context).draw()
    const connectorLeft = new VF.StaveConnector(treble, bass)
    connectorLeft.setType(VF.StaveConnector.type.BRACE)
    connectorLeft.setContext(context).draw()
    const connectorRight = new VF.StaveConnector(treble, bass)
    connectorRight.setType(VF.StaveConnector.type.SINGLE_RIGHT)
    connectorRight.setContext(context).draw()
    if (!visible || !question) { fitSvg(); return }
    const notes = question.notation.notes || []
    const bassNoteMidi = notes[0]
    const upperNotes = notes.slice(1)
    const bassVoiceNote = vexNote([bassNoteMidi], "bass", VF)
    const trebleVoiceNote = vexNote(upperNotes, "treble", VF)
    const bassVoice = new VF.Voice({ num_beats: 1, beat_value: 4 }).addTickables([bassVoiceNote])
    const trebleVoice = new VF.Voice({ num_beats: 1, beat_value: 4 }).addTickables([trebleVoiceNote])
    new VF.Formatter().joinVoices([trebleVoice]).format([trebleVoice], Math.max(1, Math.round(chordStaveWidth * 0.72)))
    new VF.Formatter().joinVoices([bassVoice]).format([bassVoice], Math.max(1, Math.round(chordStaveWidth * 0.72)))
    trebleVoice.draw(context, treble)
    bassVoice.draw(context, bass)
    fitSvg()
    return
  }
  const stave = new VF.Stave(staveX, staveY, staveWidth)
  stave.addClef(clefType)
  stave.setContext(context).draw()
  if (!visible || !question) { fitSvg(); return }
  const groups = question.notation.notes.map(note => [note])
  const notes = groups.map(group => vexNote(group, clefType, VF))
  const voice = new VF.Voice({ num_beats: Math.max(1, notes.length), beat_value: 4 })
  voice.addTickables(notes)
  new VF.Formatter().joinVoices([voice]).format([voice], Math.max(1, Math.round(staveWidth * 0.74)))
  voice.draw(context, stave)
  fitSvg()
}

function vexNote(midis, clef, VF) {
  const keys = midis.map(midi => midiToVexKey(midi))
  const note = new VF.StaveNote({ clef, keys, duration: "q" })
  keys.forEach((key, index) => {
    if (key.includes("b/")) note.addModifier(new VF.Accidental("b"), index)
    if (key.includes("#/")) note.addModifier(new VF.Accidental("#"), index)
  })
  return note
}

function midiToVexKey(midi) {
  const note = vexNoteName(midi)
  const octave = Math.floor(midi / 12) - 1
  return `${note}/${octave}`
}

function vexNoteName(midi) {
  const names = ["c", "db", "d", "eb", "e", "f", "f#", "g", "ab", "a", "bb", "b"]
  return names[((midi % 12) + 12) % 12]
}
