import { useCallback, useEffect, useRef, useState } from 'react'

type Phase = 'waiting' | 'recording' | 'saving' | 'model' | 'mine' | 'error'
type Status = { key: string, phase: Phase, message?: string }

export function useSpeechPractice() {
  const [status, setStatus] = useState<Status | null>(null)
  const [clips, setClips] = useState<Record<string, string>>({})
  const urls = useRef(new Map<string, string>())
  const session = useRef(0)
  const recorder = useRef<MediaRecorder | null>(null)
  const player = useRef<HTMLAudioElement | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const cancel = useCallback(() => {
    session.current++
    window.clearTimeout(timer.current)
    const mic = recorder.current
    recorder.current = null
    if (mic) {
      if (mic.state !== 'inactive') mic.stop()
      mic.stream.getTracks().forEach(track => track.stop())
    }
    const audio = player.current
    if (audio) {
      audio.onended = audio.onerror = null
      audio.pause()
      player.current = null
    }
    setStatus(null)
  }, [])

  useEffect(() => {
    const cache = urls.current
    const hide = () => { if (document.hidden) cancel() }
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('pagehide', cancel)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('pagehide', cancel)
      cancel()
      cache.forEach(url => URL.revokeObjectURL(url))
      cache.clear()
    }
  }, [cancel])

  function replace(key: string, blob?: Blob) {
    const old = urls.current.get(key)
    if (old) URL.revokeObjectURL(old)
    if (blob) urls.current.set(key, URL.createObjectURL(blob))
    else urls.current.delete(key)
    setClips(Object.fromEntries(urls.current))
  }

  function finish(key: string) {
    const mic = recorder.current
    if (!mic || mic.state === 'inactive') return
    window.clearTimeout(timer.current)
    setStatus({key, phase: 'saving'})
    mic.stop()
    mic.stream.getTracks().forEach(track => track.stop())
  }

  async function record(key: string) {
    const id = session.current
    const fail = (message: string) => {
      if (id !== session.current) return
      cancel()
      setStatus({key, phase: 'error', message})
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      fail('録音にはマイク対応のブラウザと安全な接続が必要です。')
      return
    }
    setStatus({key, phase: 'waiting'})
    let stream: MediaStream | undefined
    try {
      stream = await navigator.mediaDevices.getUserMedia({audio: true})
      if (id !== session.current) {
        stream.getTracks().forEach(track => track.stop())
        return
      }
      const mic = new MediaRecorder(stream)
      recorder.current = mic
      const parts: Blob[] = []
      mic.ondataavailable = e => { if (e.data.size) parts.push(e.data) }
      mic.onerror = () => fail('録音できませんでした。もう一度お試しください。')
      mic.onstop = () => {
        mic.stream.getTracks().forEach(track => track.stop())
        if (id !== session.current) return
        window.clearTimeout(timer.current)
        recorder.current = null
        if (!parts.length) return fail('音声が短すぎます。もう一度録音してください。')
        replace(key, new Blob(parts, {type: parts[0].type || mic.mimeType}))
        setStatus(null)
      }
      mic.start()
      setStatus({key, phase: 'recording'})
      timer.current = window.setTimeout(() => finish(key), 30000)
    } catch (error) {
      stream?.getTracks().forEach(track => track.stop())
      fail(error instanceof DOMException && error.name === 'NotAllowedError'
        ? 'ブラウザの設定でマイクを許可してから、もう一度録音してください。'
        : 'マイクが使えません。接続や他のアプリの使用状況をご確認ください。')
    }
  }

  function listen(key: string, model?: string) {
    const id = session.current
    const audio = new Audio()
    player.current = audio
    const failed = () => {
      if (id !== session.current) return
      cancel()
      setStatus({key, phase: 'error', message: '再生できませんでした。もう一度お試しください。'})
    }
    audio.onerror = failed
    const play = (src: string, phase: 'model' | 'mine') => {
      if (id !== session.current) return
      setStatus({key, phase})
      audio.onended = () => {
        if (id !== session.current) return
        if (phase === 'model') play(clips[key], 'mine')
        else cancel()
      }
      audio.src = src
      void audio.play().catch(failed)
    }
    if (model) play(model, 'model')
    else play(clips[key], 'mine')
  }

  return {cancel, record, finish, listen, replace, clips, status}
}
