import type { Midi } from "../theory/pitch"

export type MidiState = "unsupported" | "refused" | "no keyboard" | "ready"

interface Handlers {
  down(midi: Midi, loud: number): void
  up(midi: Midi): void
  state(state: MidiState): void
}

const NOTE_ON = 0x90
const NOTE_OFF = 0x80

export function readMessage(data: Uint8Array): { kind: "down" | "up"; midi: Midi; loud: number } | undefined {
  const [status = 0, midi = 0, velocity = 0] = data
  const command = status & 0xf0
  if (command === NOTE_ON && velocity > 0) return { kind: "down", midi, loud: velocity / 127 }
  return command === NOTE_OFF || command === NOTE_ON ? { kind: "up", midi, loud: 0 } : undefined
}

export async function listenToMidi({ down, up, state }: Handlers): Promise<() => void> {
  if (!navigator.requestMIDIAccess) {
    state("unsupported")
    return () => {}
  }
  const access = await navigator.requestMIDIAccess().catch(() => undefined)
  if (!access) {
    state("refused")
    return () => {}
  }
  const onMessage = ({ data }: MIDIMessageEvent) => {
    const message = data && readMessage(data)
    if (message?.kind === "down") down(message.midi, message.loud)
    if (message?.kind === "up") up(message.midi)
  }
  const connect = () => {
    const inputs = [...access.inputs.values()]
    for (const input of inputs) input.onmidimessage = onMessage
    state(inputs.length ? "ready" : "no keyboard")
  }
  access.onstatechange = connect
  connect()
  return () => {
    access.onstatechange = null
    for (const input of access.inputs.values()) input.onmidimessage = null
  }
}
