// Tiny generated sound effects (WebAudio, no audio files).
// Respect a persisted on/off toggle; sounds only play after user interaction
// (browser autoplay policy), which is natural for clicks/sends.

let ctx: AudioContext | null = null
let enabled = (() => {
  try {
    return localStorage.getItem('greendate-sfx') !== 'off'
  } catch {
    return true
  }
})()

export function sfxEnabled() {
  return enabled
}

export function setSfxEnabled(on: boolean) {
  enabled = on
  try {
    localStorage.setItem('greendate-sfx', on ? 'on' : 'off')
  } catch {
    /* ignore */
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType, gain = 0.08) {
  if (!ctx) return
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, ctx.currentTime + start)
  g.gain.setValueAtTime(0, ctx.currentTime + start)
  g.gain.linearRampToValueAtTime(gain, ctx.currentTime + start + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur)
  osc.connect(g).connect(ctx.destination)
  osc.start(ctx.currentTime + start)
  osc.stop(ctx.currentTime + start + dur + 0.02)
}

function play(notes: Array<[number, number, number]>, type: OscillatorType = 'sine', gain = 0.08) {
  if (!enabled) return
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    for (const [f, s, d] of notes) tone(f, s, d, type, gain)
  } catch {
    /* audio unavailable */
  }
}

let waitingAudio: HTMLAudioElement | null = null

export const sfx = {
  click: () => play([[660, 0, 0.09]], 'triangle', 0.05),
  pop: () => play([[440, 0, 0.08], [880, 0.05, 0.12]], 'sine', 0.07),
  send: () => play([[523, 0, 0.1], [784, 0.07, 0.14]], 'sine', 0.07),
  receive: () => play([[784, 0, 0.12], [1047, 0.09, 0.18]], 'sine', 0.08),
  match: () => play([[523, 0, 0.16], [659, 0.12, 0.16], [784, 0.24, 0.22], [1047, 0.36, 0.3]], 'triangle', 0.09),
  success: () => play([[659, 0, 0.14], [988, 0.11, 0.24]], 'triangle', 0.08),
  error: () => play([[220, 0, 0.18], [185, 0.14, 0.22]], 'sawtooth', 0.04),
  typing: () => play([[990, 0, 0.05]], 'sine', 0.025),
  matchVoice: async () => {
    waitingAudio?.pause()
    waitingAudio = null
    if (!enabled) return
    try {
      const { MATCH_VOICE_MP3_BASE64 } = await import('./matchVoiceClip')
      const audio = new Audio(`data:audio/mpeg;base64,${MATCH_VOICE_MP3_BASE64}`)
      audio.volume = 0.9
      void audio.play().catch(() => sfx.match())
    } catch {
      sfx.match()
    }
  },
  waitingVoice: async () => {
    if (!enabled || waitingAudio) return
    try {
      const { WAITING_VOICE_MP3_BASE64 } = await import('./matchVoiceClip')
      waitingAudio = new Audio(`data:audio/mpeg;base64,${WAITING_VOICE_MP3_BASE64}`)
      waitingAudio.volume = 0.9
      waitingAudio.onended = () => { waitingAudio = null }
      await waitingAudio.play()
    } catch {
      waitingAudio = null
    }
  },
  stopWaitingVoice: () => {
    waitingAudio?.pause()
    waitingAudio = null
  },
}
