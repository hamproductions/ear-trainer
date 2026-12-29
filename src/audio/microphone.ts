import { setSession } from "./session"
import { hearPitch } from "./pitch"
import { type Frame, heldNote } from "./sing"

const WINDOW = 2048
const EVERY_MS = 25
const KEEP_MS = 1500

export interface Listening {
  stop(): void
}

export async function listenForNote(context: AudioContext, onFrame: (frame: Frame) => void, onNote: (midi: number) => void): Promise<Listening> {
  setSession("play-and-record")
  const stream = await navigator.mediaDevices
    .getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
    .catch((error: unknown) => {
      setSession("playback")
      throw error
    })
  const source = context.createMediaStreamSource(stream)
  const analyser = new AnalyserNode(context, { fftSize: WINDOW })
  source.connect(analyser)
  const wave = new Float32Array(WINDOW)
  let frames: Frame[] = []
  const timer = setInterval(() => {
    analyser.getFloatTimeDomainData(wave)
    const at = performance.now()
    const frame = { at, ...hearPitch(wave, context.sampleRate) }
    frames = [...frames.filter((old) => old.at > at - KEEP_MS), frame]
    onFrame(frame)
    const held = heldNote(frames)
    if (held === undefined) return
    frames = []
    onNote(held)
  }, EVERY_MS)
  return {
    stop: () => {
      clearInterval(timer)
      source.disconnect()
      for (const track of stream.getTracks()) track.stop()
      setSession("playback")
    },
  }
}
