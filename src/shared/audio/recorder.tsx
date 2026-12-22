import { useEffect, useRef, useState } from 'react'
import { ArrowLeftRight, CirclePlay, Mic, Square } from 'lucide-react'
import { notifyRecordingStart, RECORDING_START_EVENT, type Voice } from './use-voice'
import {
  compareWaveforms,
  decodeAudioBlob,
  loadModelWaveform,
  type WaveformProfile,
} from './waveform'
import './recorder.css'

let nextRecorderInstanceId = 1

function WaveSvg({ bars, color }: { bars: number[]; color: string }) {
  const step = 100 / bars.length
  return (
    <svg className="wave-svg" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true">
      {bars.map((v, i) => {
        const h = Math.max(3, v * 24)
        return (
          <rect
            key={i}
            x={i * step + step * 0.18}
            y={14 - h / 2}
            width={step * 0.64}
            height={h}
            rx="1.2"
            fill={color}
          />
        )
      })}
    </svg>
  )
}

// One short take, scoped to the current reply. No upload or persistent storage.
export function Recorder({ voice, modelKey }: { voice: Voice; modelKey?: string }) {
  const [instanceId] = useState(() => nextRecorderInstanceId++)
  const [status, set] = useState<'idle' | 'asking' | 'live' | 'error'>('idle')
  const [take, save] = useState('')
  const [waves, setWaves] = useState<{ model: WaveformProfile; learner: WaveformProfile } | null>(null)
  const live = useRef<MediaRecorder | null>(null)
  const session = useRef(0)
  const timer = useRef(0)
  const { clear, active, together, groupTag } = voice
  function stop() {
    window.clearTimeout(timer.current)
    const recorder = live.current
    if (!recorder) return
    if (recorder.state !== 'inactive') recorder.stop()
    recorder.stream.getTracks().forEach(t => t.stop())
    live.current = null
  }
  useEffect(() => {
    function discard() {
      session.current++
      stop()
    }
    function hide() {
      if (document.hidden) {
        discard()
        set('idle')
      }
    }
    function onOtherRecorder(e: Event) {
      const otherId = (e as CustomEvent<number>).detail
      if (otherId !== instanceId) {
        discard()
        set(prev => (prev === 'asking' || prev === 'live' ? 'idle' : prev))
      }
    }
    document.addEventListener('visibilitychange', hide)
    window.addEventListener(RECORDING_START_EVENT, onOtherRecorder)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener(RECORDING_START_EVENT, onOtherRecorder)
      discard()
    }
  }, [instanceId])
  useEffect(() => () => {
    if (take) URL.revokeObjectURL(take)
  }, [take])
  useEffect(() => {
    if (active) stop()
  }, [active])
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return null
  async function start() {
    const id = ++session.current
    notifyRecordingStart(instanceId)
    clear()
    set('asking')
    let stream: MediaStream | undefined
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (id !== session.current) {
        stream.getTracks().forEach(t => t.stop())
        return
      }
      clear()
      const recorder = new MediaRecorder(stream)
      live.current = recorder
      const parts: Blob[] = []
      recorder.ondataavailable = e => {
        if (e.data.size) parts.push(e.data)
      }
      recorder.onstop = () => {
        if (id !== session.current) return
        stop()
        set(parts.length ? 'idle' : 'error')
        if (parts.length) {
          const blob = new Blob(parts, { type: recorder.mimeType })
          save(URL.createObjectURL(blob))
          if (modelKey) {
            void Promise.all([loadModelWaveform(modelKey), decodeAudioBlob(blob)]).then(
              ([modelProfile, learnerProfile]) => {
                if (id === session.current && modelProfile && learnerProfile) {
                  setWaves({ model: modelProfile, learner: learnerProfile })
                }
              }
            )
          }
        }
      }
      recorder.onerror = () => {
        if (id === session.current) {
          session.current++
          stop()
          set('error')
        }
      }
      setWaves(null)
      recorder.start()
      set('live')
      timer.current = window.setTimeout(stop, 12000)
    } catch {
      stream?.getTracks().forEach(t => t.stop())
      if (id === session.current) {
        live.current = null
        set('error')
      }
    }
  }

  const compareTag = `compare-${instanceId}`
  const comparing = Boolean(take && modelKey && together && groupTag === compareTag && (active === modelKey || active === take))
  const comparison = waves ? compareWaveforms(waves.model, waves.learner) : null

  return (
    <div className={'recorder-wrap' + (waves ? ' has-wave' : '')}>
      <div className="record-turn">
        {status === 'live' ? (
          <button type="button" className="mic live" onClick={stop}>
            <Square size={15} fill="currentColor" />
            録音を止める
          </button>
        ) : (
          <button type="button" className="mic" onClick={() => void start()} disabled={status === 'asking'}>
            <Mic size={16} />
            {status === 'asking' ? '接続中…' : take ? '録り直す' : '声を録音'}
          </button>
        )}
        {take && status === 'idle' && (
          <button
            type="button"
            className="take"
            onClick={() => (active === take && !together ? clear() : voice.play([take]))}
          >
            {active === take && !together ? (
              <>
                <Square size={15} />
                停止
              </>
            ) : (
              <>
                <CirclePlay size={17} />
                自分の声
              </>
            )}
          </button>
        )}
        {take && status === 'idle' && modelKey && (
          <button
            type="button"
            className="take compare-both"
            onClick={() => (comparing ? clear() : voice.play([modelKey, take], undefined, compareTag))}
          >
            {comparing ? (
              <>
                <Square size={15} />
                停止
              </>
            ) : (
              <>
                <ArrowLeftRight size={16} />
                聴き比べる
              </>
            )}
          </button>
        )}
        {status === 'error' && <small role="status">録音なしでも練習できます</small>}
      </div>
      {waves && comparison && status === 'idle' && (
        <div className="wave-panel" aria-live="polite">
          <div className="wave-head">
            <strong>発音リズム・長さの比較</strong>
            <span className={'wave-score' + (comparison.score < 70 ? ' low' : '')}>{comparison.badge}</span>
          </div>
          <div className="wave-tracks">
            <div className="wave-row">
              <span className="wave-label">お手本</span>
              <WaveSvg bars={waves.model.bars} color="#256354" />
              <span className="wave-time">{waves.model.durationSec.toFixed(1)}秒</span>
            </div>
            <div className="wave-row learner-wave">
              <span className="wave-label">あなた</span>
              <WaveSvg bars={waves.learner.bars} color="#d66b22" />
              <span className="wave-time">{waves.learner.durationSec.toFixed(1)}秒</span>
            </div>
          </div>
          <p className="wave-advice">{comparison.advice}</p>
        </div>
      )}
    </div>
  )
}
