export type WaveformProfile = {
  bars: number[]
  durationSec: number
  silent: boolean
}

export type RhythmComparison = {
  score: number
  badge: string
  advice: string
}

export const WAVEFORM_BINS = 28

export function extractWaveform(
  samples: ArrayLike<number>,
  sampleRate: number,
  bins = WAVEFORM_BINS
): WaveformProfile {
  const len = samples.length
  if (!len || sampleRate <= 0) {
    return { bars: Array<number>(bins).fill(0.1), durationSec: 0, silent: true }
  }

  let peak = 0
  for (let i = 0; i < len; i++) {
    const abs = Math.abs(samples[i])
    if (abs > peak) peak = abs
  }

  if (peak < 0.015) {
    return {
      bars: Array<number>(bins).fill(0.1),
      durationSec: Math.round((len / sampleRate) * 10) / 10,
      silent: true,
    }
  }

  const threshold = peak * 0.075
  let start = 0
  while (start < len - 1 && Math.abs(samples[start]) < threshold) start++
  let end = len - 1
  while (end > start && Math.abs(samples[end]) < threshold) end--

  const activeLen = Math.max(1, end - start + 1)
  const durationSec = Math.max(0.2, Math.round((activeLen / sampleRate) * 10) / 10)

  const rawBars: number[] = []
  let maxRms = 0
  for (let b = 0; b < bins; b++) {
    const segStart = start + Math.floor((b * activeLen) / bins)
    const segEnd = Math.max(segStart + 1, start + Math.floor(((b + 1) * activeLen) / bins))
    let sumSq = 0
    for (let i = segStart; i < segEnd && i < len; i++) {
      const v = samples[i]
      sumSq += v * v
    }
    const rms = Math.sqrt(sumSq / (segEnd - segStart))
    if (rms > maxRms) maxRms = rms
    rawBars.push(rms)
  }

  const norm = maxRms > 0 ? maxRms : 1
  const bars = rawBars.map(v => Math.round(Math.max(0.12, Math.min(1, v / norm)) * 100) / 100)

  return { bars, durationSec, silent: false }
}

export function compareWaveforms(
  model: WaveformProfile,
  learner: WaveformProfile
): RhythmComparison {
  if (learner.silent) {
    return {
      score: 0,
      badge: '音量チェック',
      advice: '声が小さめでした。マイクの近くではっきり声に出してみましょう。',
    }
  }

  const n = Math.min(model.bars.length, learner.bars.length)
  let dot = 0
  let magA = 0
  let magB = 0
  for (let i = 0; i < n; i++) {
    const a = model.bars[i]
    const b = learner.bars[i]
    dot += a * b
    magA += a * a
    magB += b * b
  }
  const cosine = magA > 0 && magB > 0 ? dot / (Math.sqrt(magA) * Math.sqrt(magB)) : 0
  const minDur = Math.min(model.durationSec, learner.durationSec)
  const maxDur = Math.max(0.2, model.durationSec, learner.durationSec)
  const tempoRatio = minDur / maxDur

  const rawScore = cosine * 0.68 + tempoRatio * 0.32
  const score = Math.max(45, Math.min(99, Math.round(rawScore * 100)))

  if (learner.durationSec > model.durationSec * 1.45) {
    return {
      score,
      badge: `リズム一致 ${score}%`,
      advice: '少しゆっくりめです。お手本のテンポに合わせて一息で言ってみましょう！',
    }
  }
  if (learner.durationSec < model.durationSec * 0.58) {
    return {
      score,
      badge: `リズム一致 ${score}%`,
      advice: '少し短めです。語尾までしっかり声に出してみましょう！',
    }
  }
  if (score >= 82) {
    return {
      score,
      badge: `リズム一致 ${score}%`,
      advice: '強弱の波も長さもお手本にとても近いです！自然なリズムで言えています。',
    }
  }
  return {
    score,
    badge: `リズム一致 ${score}%`,
    advice: '波の山の位置を見比べながら、「聴き比べる」で抑揚を確かめてみましょう。',
  }
}

const modelCache = new Map<string, WaveformProfile>()

export async function decodeAudioBlob(blob: Blob): Promise<WaveformProfile | null> {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioCtx) return null
  const ctx = new AudioCtx()
  try {
    const buffer = await blob.arrayBuffer()
    const decoded = await ctx.decodeAudioData(buffer)
    return extractWaveform(decoded.getChannelData(0), decoded.sampleRate)
  } catch {
    return null
  } finally {
    void ctx.close().catch(() => undefined)
  }
}

export async function loadModelWaveform(modelKey: string): Promise<WaveformProfile | null> {
  const cached = modelCache.get(modelKey)
  if (cached) return cached
  try {
    const res = await fetch(`/voice/${modelKey}.mp3`)
    if (!res.ok) return null
    const blob = await res.blob()
    const profile = await decodeAudioBlob(blob)
    if (profile) modelCache.set(modelKey, profile)
    return profile
  } catch {
    return null
  }
}
