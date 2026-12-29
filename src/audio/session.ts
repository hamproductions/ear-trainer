type AudioSessionNavigator = Navigator & { audioSession?: { type: string } }

export function setSession(type: "playback" | "play-and-record") {
  const { audioSession } = navigator as AudioSessionNavigator
  if (audioSession) audioSession.type = type
}
