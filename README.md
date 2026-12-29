# Ear trainer

Hear four bars, write down the bass, the chords and the melody.

**https://hamproductions.github.io/ear-trainer/**

- You write on piano keys, one octave, wide enough for a thumb. A MIDI keyboard, the computer keys and your voice work too. The microphone sound stays on the device.
- The bass comes first. For a chord, bass and fifth are already lit, you add the third and the seventh.
- A right answer writes itself and the next bar plays. After a mistake a map of the key shows where the song went and where you went, with the one note that differs.
- What you mix up comes back more often. [How it learns and how progress is measured](docs/how-it-learns.md), [the research behind it](docs/research/ear-training.md).
- [Single drills](https://hamproductions.github.io/ear-trainer/drills/) for scale steps, intervals, chords, scales, progressions, chord spelling and note reading, linked from the settings.
- English, Japanese and Thai. Every line, drill and page has its own link. All phrases are written by the program, none is taken from a song.

## Work on it

Needs [Bun](https://bun.sh), and [Node](https://nodejs.org) for the single drills.

```sh
bun install
bun run build:drills
bun run dev
bun run typecheck && bun run test && bun run build
```

`bun scripts/fonts.ts` fetches the fonts again after new words were added to `src/ui/text.ts` or `src/ui/text-th.ts`. A push to `main` is checked and published by GitHub Actions.

| Folder | What |
|---|---|
| `src/theory/` | Pitches, scale steps, chords, voicings, melodies |
| `src/drills/` | A line of four bars and its link |
| `src/learn/` | What the ear mixes up, what comes next, the proof |
| `src/play/` | Entering, correcting and explaining answers |
| `src/audio/`, `src/input/` | Sound, microphone, MIDI |
| `src/ui/` | The screens |
| `drills/` | The single drills, an app of their own with their own build and tests |

## Credits

Piano: Salamander Grand Piano by Alexander Holm, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Bass: Finger Bass YR from FreePats, CC0. Fonts: Zen Kaku Gothic New, Klee One, Noto Music and Noto Sans Thai. The single drills use [Tone.js](https://tonejs.github.io/) and [VexFlow](https://www.vexflow.com/). All licences are in [licenses.txt](licenses.txt) and [drills/licenses.txt](drills/licenses.txt). The app itself has no licence.
