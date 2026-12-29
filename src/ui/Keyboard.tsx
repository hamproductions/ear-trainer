import type { PointerEvent, Ref } from "react"
import { degreeFromSemitones, MAJOR } from "../theory/degree"
import type { KeyName } from "../theory/pitch"
import { BLACK_HEIGHT, BLACK_WIDTH, keyAt, letterOf, pianoFor, WHITES } from "./keys"
import type { KeyLabels } from "./settings"

export type Mark = "set" | "tapped"

interface Props {
  ref: Ref<HTMLDivElement>
  title: string
  letterKeys: boolean
  tonic: KeyName
  marks: Partial<Record<number, Mark>>
  labels: KeyLabels
  names: Partial<Record<number, string>>
  disabled: boolean
  onKey(semitones: number): void
}

export function Keyboard({ ref, title, letterKeys, tonic, marks, labels, names, disabled, onKey }: Props) {
  const piano = pianoFor(tonic)
  const press = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled) return
    const box = event.currentTarget.getBoundingClientRect()
    onKey(keyAt(piano, (event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height).semitones)
  }
  return (
    <div ref={ref} className="keys" role="group" aria-label={title || undefined} tabIndex={-1} onPointerDown={press} data-off={disabled || undefined}>
      {[...piano].sort((one, other) => one.centre - other.centre).map(({ semitones, white, centre, code }) => {
        const mark = marks[semitones]
        const degree = degreeFromSemitones(semitones)
        const letter = names[semitones] ?? letterOf(tonic, semitones)
        const resting = labels === "letters" ? letter : labels === "steps" && MAJOR.includes(degree) ? degree : ""
        const width = white ? 1 : BLACK_WIDTH
        return (
          <button
            key={semitones}
            type="button"
            className={white ? "key white" : "key black"}
            data-mark={mark}
            data-home={semitones === 0 || undefined}
            data-letter={letterKeys ? code.slice(3) : undefined}
            aria-label={`${letter}, ${degree}`}
            aria-disabled={disabled}
            aria-pressed={mark !== undefined}
            style={{ left: `${((centre - width / 2) / WHITES) * 100}%`, width: `${(width / WHITES) * 100}%`, height: white ? "100%" : `${BLACK_HEIGHT * 100}%` }}
            onClick={(event) => event.detail === 0 && !disabled && onKey(semitones)}
          >
            <span>{mark ? letter : resting}</span>
          </button>
        )
      })}
    </div>
  )
}
