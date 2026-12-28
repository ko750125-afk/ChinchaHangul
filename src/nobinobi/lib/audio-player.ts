let activeAudio: HTMLAudioElement | null = null

export function stopGlobalAudio() {
  if (activeAudio) {
    try {
      activeAudio.onended = null
      activeAudio.onerror = null
      activeAudio.pause()
      activeAudio.currentTime = 0
    } catch {
      /* ignore */
    }
    activeAudio = null
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel()
    } catch {
      /* ignore */
    }
  }
}

export function playKoreanClip(
  src: string,
  options?: {
    rate?: number
    fallbackText?: string
    onEnd?: () => void
    onError?: () => void
  }
): HTMLAudioElement | null {
  stopGlobalAudio()
  if (typeof window === 'undefined') return null

  const audio = new Audio(src)
  audio.playbackRate = options?.rate ?? 1
  activeAudio = audio

  audio.onended = () => {
    if (activeAudio === audio) activeAudio = null
    options?.onEnd?.()
  }
  audio.onerror = () => {
    if (activeAudio === audio) activeAudio = null
    if (options?.fallbackText && 'speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(options.fallbackText)
      u.lang = 'ko-KR'
      u.rate = options?.rate ?? 0.95
      u.onend = () => options?.onEnd?.()
      window.speechSynthesis.speak(u)
      return
    }
    options?.onError?.()
    options?.onEnd?.()
  }

  audio.play().catch(() => {
    if (activeAudio === audio) activeAudio = null
    options?.onEnd?.()
  })
  return audio
}

let audioCtx: AudioContext | null = null

export function playUiTone(kind: 'click' | 'correct' | 'wrong' | 'shoji') {
  if (typeof window === 'undefined') return
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!audioCtx) audioCtx = new Ctx()
    if (audioCtx.state === 'suspended') audioCtx.resume()
    const now = audioCtx.currentTime

    if (kind === 'click') {
      const osc = audioCtx.createOscillator()
      const g = audioCtx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(660, now)
      g.gain.setValueAtTime(0.05, now)
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.05)
      osc.connect(g).connect(audioCtx.destination)
      osc.start(now)
      osc.stop(now + 0.055)
      return
    }

    if (kind === 'correct') {
      ;[523.25, 659.25, 783.99].forEach((freq, i) => {
        if (!audioCtx) return
        const osc = audioCtx.createOscillator()
        const g = audioCtx.createGain()
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(freq, now + i * 0.065)
        g.gain.setValueAtTime(0.09, now + i * 0.065)
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.18)
        osc.connect(g).connect(audioCtx.destination)
        osc.start(now + i * 0.065)
        osc.stop(now + i * 0.065 + 0.2)
      })
      return
    }

    if (kind === 'wrong') {
      ;[240, 195].forEach((freq, i) => {
        if (!audioCtx) return
        const osc = audioCtx.createOscillator()
        const g = audioCtx.createGain()
        osc.type = 'sawtooth'
        osc.frequency.setValueAtTime(freq, now + i * 0.09)
        g.gain.setValueAtTime(0.06, now + i * 0.09)
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.16)
        osc.connect(g).connect(audioCtx.destination)
        osc.start(now + i * 0.09)
        osc.stop(now + i * 0.09 + 0.18)
      })
      return
    }

    if (kind === 'shoji') {
      const bufferSize = audioCtx.sampleRate * 0.28
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / bufferSize)
      }
      const noise = audioCtx.createBufferSource()
      noise.buffer = buffer
      const filter = audioCtx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(950, now)
      const g = audioCtx.createGain()
      g.gain.setValueAtTime(0.07, now)
      noise.connect(filter).connect(g).connect(audioCtx.destination)
      noise.start(now)
    }
  } catch {
    /* ignore audio unlock constraints */
  }
}
