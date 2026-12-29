# Ear trainer

ChordVibe Ear Lab: short drills for the ear, with notes on a staff after every answer.

**https://hamproductions.github.io/ear-trainer/**

Seven drills: scale steps, intervals, chords, scales, progressions, chord spelling and note reading. Answers by tap or with the number keys. Settings stay in your browser.

## Work on it

The app is `app.jsx`. The page loads `app.js` and `tailwind.css`, which were made from it with `tools/apps` of [vibe-code-creations at 27d97ce](https://github.com/hamproductions/vibe-code-creations/tree/27d97ce84fb382ee4267a49d946ffb0e75e2266c/tools/apps), where this app lived until December 2026.

```sh
node scripts/build.mjs
```

checks the page and puts the site into `dist/`. A push to `main` is checked and published by GitHub Actions.

## Credits

Piano: Salamander Grand Piano by Alexander Holm, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Built with [Tone.js](https://tonejs.github.io/), [VexFlow](https://www.vexflow.com/) and [React](https://react.dev/). All licences are in [licenses.txt](licenses.txt). The app itself has no licence.
