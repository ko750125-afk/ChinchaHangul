import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Coffee,
  Link2,
  MapPin,
  Mic,
  Play,
  Repeat,
  Sparkles,
  Square,
  UserCheck,
  Volume2,
  X,
} from 'lucide-react'
import { playKoreanClip, playUiTone, stopGlobalAudio } from '../../lib/audio-player'
import { loadStudioProgress, saveTravelPractice } from '../../lib/studio-progress'
import { TRAVEL_ROLEPLAY_EPISODES, type RoleplayTurn } from './travel-episodes'

type ViewMode = 'side-overview' | 'role-customer' | 'role-clerk'
type DisplayMode = 'both' | 'ko-only' | 'ja-only' | 'blind'
type VoiceGenderMode = 'dual' | 'female-only' | 'male-only'

const TOTAL_ALL_TURNS = TRAVEL_ROLEPLAY_EPISODES.reduce((sum, ep) => sum + ep.turns.length, 0)

export interface TravelRoleplayWorkspaceProps {
  onOpenGrammar?: (lesson: number) => void
  activeEpisodeIndex?: number
  onChangeEpisodeIndex?: (idx: number) => void
}

export function TravelRoleplayWorkspace({
  onOpenGrammar,
  activeEpisodeIndex = 0,
  onChangeEpisodeIndex,
}: TravelRoleplayWorkspaceProps = {}) {
  const [selectedEpIdx, setSelectedEpIdx] = useState(activeEpisodeIndex)
  const [viewMode, setViewMode] = useState<ViewMode>('side-overview')
  const [displayMode, setDisplayMode] = useState<DisplayMode>('both')
  const [showKana, setShowKana] = useState(true)
  const [voiceMode, setVoiceMode] = useState<VoiceGenderMode>('dual')
  const [rate, setRate] = useState<0.9 | 1 | 1.15>(1)

  const [activeTurnIdx, setActiveTurnIdx] = useState(0)
  const [practicedIds, setPracticedIds] = useState<string[]>(() => {
    const saved = loadStudioProgress().courses['travel-roleplay'].practicedTurns
    return TRAVEL_ROLEPLAY_EPISODES.flatMap((ep) => ep.turns)
      .map((turn) => turn.id)
      .filter((id) => Array.isArray(saved) && saved.includes(id))
  })
  const practiceRef = useRef(practicedIds)
  const markPracticed = (id: string, toggle = false) => {
    const prev = practiceRef.current
    if (!toggle && prev.includes(id)) return
    const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    practiceRef.current = next
    setPracticedIds(next)
    saveTravelPractice(next, TOTAL_ALL_TURNS)
  }
  const [playingMode, setPlayingMode] = useState<'idle' | 'single' | 'full' | 'sim'>('idle')
  const [loopTurnId, setLoopTurnId] = useState<string | null>(null)

  // Simulator state
  const [isUserSpeakingTurn, setIsUserSpeakingTurn] = useState(false)
  const [countdownSec, setCountdownSec] = useState(0)
  const [revealAnswerInSim, setRevealAnswerInSim] = useState(false)

  // Optional Voice Recorder per turn
  const [recordingTurnId, setRecordingTurnId] = useState<string | null>(null)
  const [recordedUrls, setRecordedUrls] = useState<Record<string, string>>({})
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const urlsRef = useRef<Record<string, string>>({})
  const workspaceRef = useRef<HTMLDivElement>(null)

  // Modals
  const [isMameOpen, setIsMameOpen] = useState(false)
  const [isScheduleOpen, setIsScheduleOpen] = useState(false)

  const simTimerRef = useRef<number | null>(null)
  const sessionTokenRef = useRef(0)

  const currentEp = TRAVEL_ROLEPLAY_EPISODES[selectedEpIdx] ?? TRAVEL_ROLEPLAY_EPISODES[0]
  const currentTurns = currentEp.turns

  const resolveAudioUrl = useCallback(
    (turn: RoleplayTurn) => {
      if (voiceMode === 'female-only') return turn.audioFemale
      if (voiceMode === 'male-only') return turn.audioMale
      if (turn.role === 'customer') return turn.audioFemale
      return currentEp.clerkGender === 'male' ? turn.audioMale : turn.audioFemale
    },
    [currentEp.clerkGender, voiceMode]
  )

  const clearSimTimers = useCallback(() => {
    if (simTimerRef.current !== null) {
      window.clearInterval(simTimerRef.current)
      simTimerRef.current = null
    }
    setIsUserSpeakingTurn(false)
    setCountdownSec(0)
  }, [])

  const stopAll = useCallback(() => {
    sessionTokenRef.current += 1
    const recorder = mediaRecorderRef.current
    if (recorder) {
      recorder.onstop = null
      if (recorder.state !== 'inactive') recorder.stop()
      recorder.stream.getTracks().forEach((track) => track.stop())
      mediaRecorderRef.current = null
      setRecordingTurnId(null)
    }
    workspaceRef.current?.querySelectorAll('audio').forEach((audio) => audio.pause())
    setRevealAnswerInSim(false)
    clearSimTimers()
    stopGlobalAudio()
    setPlayingMode('idle')
    setLoopTurnId(null)
  }, [clearSimTimers])

  useEffect(() => {
    const urls = urlsRef.current
    return () => {
      stopAll()
      Object.values(urls).forEach((url) => URL.revokeObjectURL(url))
    }
  }, [stopAll])

  const selectEpisode = (idx: number) => {
    stopAll()
    playUiTone('click')
    setSelectedEpIdx(idx)
    setActiveTurnIdx(0)
    setViewMode('side-overview')
    setRevealAnswerInSim(false)
    setIsScheduleOpen(false)
    onChangeEpisodeIndex?.(idx)
  }

  const navigateToCourse04 = (turn?: RoleplayTurn) => {
    stopAll()
    playUiTone('click')
    const bridge = turn?.bridge ?? currentTurns.find((item) => item.bridge)?.bridge
    const lesson = Number(bridge?.courseCode.match(/(\d+)課/)?.[1])
    if (lesson && onOpenGrammar) {
      onOpenGrammar(lesson)
    } else if (typeof window !== 'undefined') {
      window.location.hash = '#grammar-scene'
    }
  }

  const heroImageUrl = useMemo(() => {
    if (viewMode === 'role-customer') return currentEp.images.clerk
    if (viewMode === 'role-clerk') return currentEp.images.customer
    return currentEp.images.side
  }, [currentEp.images, viewMode])

  const viewBadgeText = useMemo(() => {
    if (viewMode === 'role-customer')
      return `👤 ${currentEp.customerRoleJa}視点（${currentEp.clerkRoleJa}を正面に見て話そう）`
    if (viewMode === 'role-clerk')
      return `🎯 ${currentEp.clerkRoleJa}視点（旅行客を正面に見て対応しよう）`
    return '🎬 第3者サイド視点（二人の自然な韓国語やり取り全体を観察）'
  }, [currentEp.clerkRoleJa, currentEp.customerRoleJa, viewMode])

  const playSingleTurn = (idx: number, loop = false) => {
    stopAll()
    const token = sessionTokenRef.current
    const turn = currentTurns[idx]
    if (!turn) return
    setActiveTurnIdx(idx)
    setPlayingMode('single')
    if (loop) setLoopTurnId(turn.id)

    const run = () => {
      if (sessionTokenRef.current !== token) return
      playKoreanClip(resolveAudioUrl(turn), {
        rate,
        fallbackText: turn.korean,
        onEnd: () => {
          if (sessionTokenRef.current !== token) return
          if (loop) {
            window.setTimeout(run, 450)
          } else {
            setPlayingMode('idle')
          }
        },
      })
    }
    run()
  }

  const playFullConversation = () => {
    stopAll()
    const token = sessionTokenRef.current
    setPlayingMode('full')

    const playNext = (idx: number) => {
      if (sessionTokenRef.current !== token) return
      if (idx >= currentTurns.length) {
        setPlayingMode('idle')
        return
      }
      const turn = currentTurns[idx]
      setActiveTurnIdx(idx)
      setRevealAnswerInSim(false)
      playKoreanClip(resolveAudioUrl(turn), {
        rate,
        fallbackText: turn.korean,
        onEnd: () => {
          if (sessionTokenRef.current !== token) return
          window.setTimeout(() => playNext(idx + 1), 420)
        },
      })
    }
    playNext(0)
  }

  const startRoleplaySimulation = (targetRole: 'customer' | 'clerk') => {
    stopAll()
    playUiTone('click')
    const nextView: ViewMode = targetRole === 'customer' ? 'role-customer' : 'role-clerk'
    setViewMode(nextView)
    const token = sessionTokenRef.current
    setPlayingMode('sim')

    const stepTurn = (idx: number) => {
      if (sessionTokenRef.current !== token) return
      if (idx >= currentTurns.length) {
        playUiTone('correct')
        setPlayingMode('idle')
        setIsUserSpeakingTurn(false)
        return
      }
      const turn = currentTurns[idx]
      setActiveTurnIdx(idx)
      setRevealAnswerInSim(false)

      const isMyTurn = turn.role === targetRole
      if (!isMyTurn) {
        setIsUserSpeakingTurn(false)
        playKoreanClip(resolveAudioUrl(turn), {
          rate,
          fallbackText: turn.korean,
          onEnd: () => {
            if (sessionTokenRef.current !== token) return
            window.setTimeout(() => stepTurn(idx + 1), 450)
          },
        })
      } else {
        playUiTone('click')
        setIsUserSpeakingTurn(true)
        const speakBudgetSec = Math.max(4, Math.min(6, Math.ceil(turn.korean.length / 5)))
        setCountdownSec(speakBudgetSec)
        let rem = speakBudgetSec
        simTimerRef.current = window.setInterval(() => {
          if (sessionTokenRef.current !== token) {
            clearSimTimers()
            return
          }
          rem -= 1
          setCountdownSec(Math.max(0, rem))
          if (rem <= 0) {
            if (simTimerRef.current !== null) {
              window.clearInterval(simTimerRef.current)
              simTimerRef.current = null
            }
            markPracticed(turn.id)
            setIsUserSpeakingTurn(false)
            window.setTimeout(() => stepTurn(idx + 1), 450)
          }
        }, 1000)
      }
    }

    stepTurn(0)
  }

  const toggleMicRecord = async (turn: RoleplayTurn) => {
    if (recordingTurnId === turn.id) {
      mediaRecorderRef.current?.stop()
      setRecordingTurnId(null)
      return
    }
    stopAll()
    const token = sessionTokenRef.current
    let stream: MediaStream | undefined
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (token !== sessionTokenRef.current) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }
      const chunks: Blob[] = []
      const recorder = new MediaRecorder(stream)
      mediaRecorderRef.current = recorder
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data)
      }
      recorder.onstop = () => {
        recorder.stream.getTracks().forEach((track) => track.stop())
        if (mediaRecorderRef.current !== recorder) return
        mediaRecorderRef.current = null
        setRecordingTurnId(null)
        if (!chunks.length) return
        const blob = new Blob(chunks, { type: chunks[0].type || recorder.mimeType })
        const old = urlsRef.current[turn.id]
        if (old) URL.revokeObjectURL(old)
        urlsRef.current[turn.id] = URL.createObjectURL(blob)
        setRecordedUrls({ ...urlsRef.current })
        markPracticed(turn.id)
      }
      recorder.start()
      setActiveTurnIdx(turn.order - 1)
      setRecordingTurnId(turn.id)
    } catch {
      stream?.getTracks().forEach((track) => track.stop())
      if (token !== sessionTokenRef.current) return
      mediaRecorderRef.current = null
      alert('マイクへのアクセスを許可すると自分の韓国語発音を録音・比較できます。')
    }
  }

  const activeTurn = currentTurns[activeTurnIdx] ?? currentTurns[0]
  const userRoleInView =
    viewMode === 'role-customer' ? 'customer' : viewMode === 'role-clerk' ? 'clerk' : null
  const epPracticedCount = currentTurns.filter((t) => practicedIds.includes(t.id)).length

  return (
    <div ref={workspaceRef} className="w-full max-w-[1640px] mx-auto space-y-4 pb-14">
      {/* 上段エピソードヘッダー＆メイン2列ロールプレイステージ（話数選択は左サイドバーで操作） */}
      <section className="rounded-3xl border border-[#c8d6ea] bg-[#eef3fa] p-4 sm:p-5 shadow-[0_6px_20px_rgba(23,74,67,0.08)] space-y-3.5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#375385] px-3 py-1 text-xs font-black text-white">
                COURSE 03 · 旅行韓国語会話（全10話）
              </span>
              <span className="rounded-full bg-[#fae8e2] border border-[#f2c9bc] px-2.5 py-0.5 text-xs font-extrabold text-[#b84e34]">
                {currentEp.dayLabel}
              </span>
              <button
                type="button"
                onClick={() => navigateToCourse04()}
                className="inline-flex items-center gap-1 rounded-full bg-[#e0f2fe] hover:bg-[#bae6fd] border border-[#7dd3fc] px-2.5 py-0.5 text-xs font-black text-[#0369a1] cursor-pointer"
              >
                <Link2 className="w-3 h-3" />
                <span>COURSE 04 への架け橋 · {currentEp.bridgeBadge}</span>
              </button>
              <span className="text-xs font-bold text-[#4c6b5b]">
                発話練習 {epPracticedCount} / {currentTurns.length} ターン
              </span>
            </div>
            <h2 className="text-lg sm:text-2xl font-black text-[#0f172a] tracking-tight">
              {currentEp.epCode} · {currentEp.titleJa}
            </h2>
            <p className="text-xs sm:text-sm font-medium text-[#475569]">
              {currentEp.subtitleJa}（初級向けの短い会話）
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsScheduleOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#375385] bg-[#eef3fa] hover:bg-[#dbe4f0]/65 px-3.5 py-2 text-xs font-extrabold text-[#1e3a8a] shadow-[2px_2px_0_#375385] cursor-pointer"
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>全10話ソウル旅行コース一覧</span>
            </button>
            <button
              type="button"
              onClick={() => setIsMameOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#9a5b13] bg-[#fff8ed] hover:bg-[#fef0d6] px-3.5 py-2 text-xs font-extrabold text-[#7c460b] shadow-[2px_2px_0_#9a5b13] cursor-pointer"
            >
              <Coffee className="w-3.5 h-3.5" />
              <span>現地豆知識・必須表現</span>
            </button>
          </div>
        </div>

        {/* ワイド2列メインロールプレイステージ */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.95fr)] gap-5 items-start">
          {/* [左側] 実写3視点切替ビューアー + ネットフリックス型字幕カード */}
          <div className="space-y-3 lg:sticky lg:top-20">
            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-[#dbe4f0]/65 p-1.5 border border-[#c8d6ea]">
              {[
                {
                  id: 'side-overview' as const,
                  label: '① 横から全体観察',
                  sub: '二人の会話を聴く',
                },
                {
                  id: 'role-customer' as const,
                  label: `② ${currentEp.clerkRoleJa}と向き合う`,
                  sub: '自分が旅行客役',
                },
                {
                  id: 'role-clerk' as const,
                  label: '③ 旅行客と向き合う',
                  sub: `自分が${currentEp.clerkRoleJa}役`,
                },
              ].map((tab) => {
                const active = viewMode === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      playUiTone('click')
                      stopAll()
                      setViewMode(tab.id)
                    }}
                    className={`rounded-xl px-2.5 py-2 text-center transition cursor-pointer ${
                      active
                        ? 'bg-[#245e57] text-white shadow-sm'
                        : 'bg-white/75 text-[#245e57] hover:bg-white'
                    }`}
                  >
                    <span className="block text-xs sm:text-[13px] font-black">{tab.label}</span>
                    <span
                      className={`block text-[10px] font-bold mt-0.5 ${
                        active ? 'text-[#d3fa99]' : 'text-[#64748b]'
                      }`}
                    >
                      {tab.sub}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* 16:9 実写イメージフレーム */}
            <div className="relative overflow-hidden rounded-3xl border-2 border-[#375385]/30 bg-slate-900 aspect-video shadow-[0_14px_34px_rgba(23,74,67,0.16)]">
              <img
                src={heroImageUrl}
                alt={viewBadgeText}
                className="w-full h-full object-contain transition-all duration-500"
              />
              <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-slate-950/65 to-transparent p-3.5 flex items-center justify-between gap-2">
                <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-slate-950/70 border border-white/20 px-3 py-1 text-xs font-extrabold text-white">
                  <MapPin className="w-3.5 h-3.5 text-[#d3fa99] shrink-0" />
                  <span className="truncate">{viewBadgeText}</span>
                </span>
                <span className="rounded-full bg-[#1e3a8a]/90 border border-[#d3fa99]/40 px-2.5 py-0.5 text-xs font-black text-[#d3fa99] shrink-0">
                  TURN {activeTurn.order} / {currentTurns.length}
                </span>
              </div>

              {playingMode === 'sim' && isUserSpeakingTurn && (
                <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-[#1e3a8a]/95 border-2 border-[#d3fa99] p-4 text-white shadow-2xl flex items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#d3fa99]">
                      <Mic className="w-4 h-4 animate-pulse" />
                      <span>あなたの番です！声に出して韓国語で話してみましょう</span>
                    </span>
                    <p className="text-xs text-emerald-100">
                      韓国語で話してください（残り {countdownSec} 秒）
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-[#d3fa99] text-[#102a25] font-black text-xl flex items-center justify-center shrink-0">
                    {countdownSec}
                  </div>
                </div>
              )}
            </div>

            {/* ネットフリックス型字幕カード */}
            <div className="rounded-3xl border border-[#c8d6ea] bg-[#0f172a] text-white p-5 shadow-lg space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-0.5 text-xs font-black ${
                      activeTurn.role === 'clerk'
                        ? 'bg-amber-300 text-slate-950'
                        : 'bg-[#d3fa99] text-[#102a25]'
                    }`}
                  >
                    {activeTurn.speakerJa}
                  </span>
                  <button
                    type="button"
                    onClick={() => playSingleTurn(activeTurnIdx, false)}
                    className="inline-flex items-center gap-1 rounded-full bg-white/15 hover:bg-white/25 px-3 py-1 text-xs font-extrabold text-white cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-[#d3fa99]" />
                    <span>このセリフを聞く</span>
                  </button>
                  {activeTurn.bridge && (
                    <button
                      type="button"
                      onClick={() => navigateToCourse04(activeTurn)}
                      className="inline-flex items-center gap-1 rounded-full bg-sky-400/20 hover:bg-sky-400/30 border border-sky-300/50 px-2.5 py-1 text-[11px] font-black text-sky-200 cursor-pointer"
                    >
                      <Link2 className="w-3 h-3" />
                      <span>COURSE 04 への架け橋 · {activeTurn.bridge.pattern}</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1">
                  {[
                    { id: 'both' as const, label: '両方表示' },
                    { id: 'ko-only' as const, label: '韓国語のみ' },
                    { id: 'ja-only' as const, label: '日本語のみ(発話用)' },
                    { id: 'blind' as const, label: '両方隠す(聴解用)' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => { setRevealAnswerInSim(false); setDisplayMode(m.id) }}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                        displayMode === m.id
                          ? 'bg-[#d3fa99] text-[#102a25]'
                          : 'bg-white/10 text-white/75 hover:text-white'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="min-h-[84px] flex flex-col justify-center space-y-1.5">
                {displayMode === 'blind' && !revealAnswerInSim ? (
                  <div className="text-center py-3 space-y-2">
                    <p className="text-sm font-bold text-emerald-100/80">
                      👂 リスニング集中モード（字幕を隠しています）
                    </p>
                    <button
                      type="button"
                      onClick={() => setRevealAnswerInSim(true)}
                      className="rounded-full bg-white/15 hover:bg-white/25 px-4 py-1.5 text-xs font-bold text-[#fde047] cursor-pointer"
                    >
                      セリフを確認する
                    </button>
                  </div>
                ) : (
                  <>
                    {(displayMode === 'both' || displayMode === 'ko-only' || revealAnswerInSim) && (
                      <>
                        {showKana && (
                          <p className="text-xs font-bold text-[#7dd3fc] leading-relaxed">
                            {activeTurn.kana}
                          </p>
                        )}
                        <p lang="ko" className="text-xl sm:text-2xl font-black text-white leading-snug">
                          {activeTurn.korean}
                        </p>
                      </>
                    )}

                    {displayMode === 'ja-only' && !revealAnswerInSim && (
                      <div className="flex items-center justify-between gap-2 bg-white/10 rounded-xl px-3.5 py-2">
                        <span className="text-xs font-bold text-[#d3fa99]">
                          🗣️ 日本語を見て韓国語で言ってみましょう！
                        </span>
                        <button
                          type="button"
                          onClick={() => setRevealAnswerInSim(true)}
                          className="rounded-full bg-[#d3fa99] px-3 py-0.5 text-[11px] font-black text-[#102a25] cursor-pointer"
                        >
                          韓国語の正解を見る
                        </button>
                      </div>
                    )}

                    {(displayMode === 'both' || displayMode === 'ja-only' || revealAnswerInSim) && (
                      <p className="text-sm font-bold text-[#fde68a] leading-snug">
                        {activeTurn.japanese}
                      </p>
                    )}
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/15">
                <div className="flex flex-wrap items-center gap-2">
                  {playingMode !== 'idle' ? (
                    <button
                      type="button"
                      onClick={stopAll}
                      className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 hover:bg-rose-700 px-4 py-2 text-xs font-black text-white cursor-pointer"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span>停止する</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={playFullConversation}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#102a25] hover:bg-emerald-50 px-4 py-2 text-xs font-black cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>全会話通し再生</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => startRoleplaySimulation('customer')}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#d3fa99] hover:bg-[#c2f57a] px-4 py-2 text-xs font-black text-[#102a25] cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>旅行客役で実戦ロールプレイ</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => startRoleplaySimulation('clerk')}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-2 text-xs font-extrabold text-white cursor-pointer"
                      >
                        <span>{currentEp.clerkRoleJa}役で練習</span>
                      </button>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowKana((k) => !k)}
                    className={`rounded-full px-3 py-1 text-[11px] font-extrabold border cursor-pointer ${
                      showKana
                        ? 'bg-white/20 border-white/40 text-white'
                        : 'bg-transparent border-white/20 text-white/60'
                    }`}
                  >
                    カタカナ {showKana ? 'ON' : 'OFF'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setVoiceMode((v) =>
                        v === 'dual' ? 'female-only' : v === 'female-only' ? 'male-only' : 'dual'
                      )
                    }
                    className="rounded-full bg-white/15 border border-white/25 px-3 py-1 text-[11px] font-extrabold text-emerald-100 cursor-pointer"
                    title="声優モード切替"
                  >
                    音声：
                    {voiceMode === 'dual'
                      ? '掛け合い'
                      : voiceMode === 'female-only'
                        ? '女性のみ'
                        : '男性のみ'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* [右側] 8ターンピンポン会話リスト */}
          <div className="rounded-3xl border border-[#c8d6ea] bg-white p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#c8d6ea]">
              <div>
                <h3 className="text-base font-black text-[#0f172a]">
                  ターン別ピンポン反復＆発音録音（全{currentTurns.length}ターン）
                </h3>
                <p className="text-xs text-[#64748b]">
                  短い初級フレーズを声に出して定着させ、COURSE 04 のコア文型へつなげます
                </p>
              </div>
              <div className="inline-flex rounded-xl border border-[#c8d6ea] bg-white p-0.5">
                {([0.9, 1, 1.15] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRate(r)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-extrabold cursor-pointer ${
                      rate === r ? 'bg-[#245e57] text-white' : 'text-[#64748b]'
                    }`}
                  >
                    {r}x
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {currentTurns.map((turn, idx) => {
                const isActive = idx === activeTurnIdx
                const isMyRole = userRoleInView
                  ? turn.role === userRoleInView
                  : turn.role === 'customer'
                const isDone = practicedIds.includes(turn.id)
                const isLooping = loopTurnId === turn.id
                const myRecordUrl = recordedUrls[turn.id]

                return (
                  <div
                    key={turn.id}
                    onClick={() => { stopAll(); setActiveTurnIdx(idx) }}
                    className={`rounded-2xl p-4 border transition cursor-pointer ${
                      isActive
                        ? 'bg-[#edf6f2] border-[#245e57] shadow-[0_6px_18px_rgba(36,94,87,0.12)]'
                        : 'bg-white border-[#dce5e2] hover:border-[#8da497]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-black ${
                            turn.role === 'clerk'
                              ? 'bg-[#fae8e2] text-[#9b3f28]'
                              : 'bg-[#dceae6] text-[#174a43]'
                          }`}
                        >
                          TURN 0{turn.order} · {turn.speakerJa}
                        </span>
                        {isMyRole && (
                          <span className="rounded-full bg-[#e1eff7] px-2 py-0.5 text-[10px] font-extrabold text-[#1b5780]">
                            発話ロール
                          </span>
                        )}
                        {turn.bridge && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              navigateToCourse04(turn)
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-[#e0f2fe] hover:bg-[#bae6fd] border border-[#7dd3fc] px-2.5 py-0.5 text-[10px] font-black text-[#0369a1] cursor-pointer"
                          >
                            <Link2 className="w-3 h-3" />
                            <span>
                              COURSE 04 への架け橋 · {turn.bridge.pattern}（{turn.bridge.labelJa}）
                            </span>
                          </button>
                        )}
                      </div>

                      <div
                        className="flex items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => playSingleTurn(idx, false)}
                          className="inline-flex items-center gap-1 rounded-full bg-[#245e57] hover:bg-[#1e3a8a] px-3 py-1 text-xs font-extrabold text-white cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>聞く</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => (isLooping ? stopAll() : playSingleTurn(idx, true))}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold border cursor-pointer ${
                            isLooping
                              ? 'bg-[#1b2925] border-[#1b2925] text-[#fde047]'
                              : 'bg-white border-[#c8d6ea] text-[#245e57] hover:bg-[#dbe4f0]/65'
                          }`}
                          title="1文ループ再生"
                        >
                          <Repeat className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleMicRecord(turn)}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold border cursor-pointer ${
                            recordingTurnId === turn.id
                              ? 'bg-rose-600 border-rose-600 text-white animate-pulse'
                              : 'bg-white border-[#c8d6ea] text-[#49463e] hover:bg-[#dbe4f0]/65'
                          }`}
                          title="自分の声を録音"
                        >
                          <Mic className="w-3 h-3" />
                          <span>{recordingTurnId === turn.id ? '停止' : '録音'}</span>
                        </button>
                        <button
                          type="button"
                          aria-label={isDone ? '練習済みを取り消す' : '練習済みにする'}
                          aria-pressed={isDone}
                          onClick={() => markPracticed(turn.id, true)}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold border cursor-pointer ${
                            isDone
                              ? 'bg-[#e3f2df] border-[#72b86b] text-[#15803d]'
                              : 'bg-white border-[#c8d6ea] text-[#7f8c88]'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {displayMode !== 'blind' && (
                      <div className="space-y-1">
                        {displayMode !== 'ja-only' && (
                          <>
                            {showKana && (
                              <p className="text-xs font-bold text-[#2f7fb0] leading-relaxed">
                                {turn.kana}
                              </p>
                            )}
                            <p lang="ko" className="text-base font-black text-[#0f172a] leading-snug">
                              {turn.korean}
                            </p>
                          </>
                        )}
                        {displayMode !== 'ko-only' && (
                          <p className="text-xs sm:text-sm font-semibold text-[#5d594f]">
                            {turn.japanese}
                          </p>
                        )}
                      </div>
                    )}

                    {myRecordUrl && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="mt-2.5 flex flex-wrap items-center gap-2 rounded-xl bg-white border border-[#c8d6ea] px-3 py-2"
                      >
                        <span className="text-[11px] font-extrabold text-[#245e57]">
                          🎙️ あなたの録音：
                        </span>
                        <audio src={myRecordUrl} controls className="h-7 max-w-[200px]" />
                        <button
                          type="button"
                          onClick={() => {
                            stopAll()
                            playKoreanClip(resolveAudioUrl(turn), {
                              onEnd: () => {
                                playKoreanClip(myRecordUrl)
                              },
                            })
                          }}
                          className="rounded-full bg-[#245e57] px-3 py-1 text-[11px] font-extrabold text-white cursor-pointer"
                        >
                          お手本→自分の声を連続比較
                        </button>
                      </div>
                    )}

                    <div className="mt-2.5 pt-2 border-t border-[#eaf1ef] flex items-start gap-1.5 text-xs text-[#5c3d21]">
                      <Sparkles className="w-3.5 h-3.5 text-[#d9684c] shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{turn.tipJa}</span>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* 次エピソード & COURSE 04 スムーズ連携フッター */}
            <div className="pt-3 border-t border-[#dce5e2] flex flex-wrap items-center justify-between gap-2">
              {selectedEpIdx < TRAVEL_ROLEPLAY_EPISODES.length - 1 ? (
                <button
                  type="button"
                  onClick={() => selectEpisode(selectedEpIdx + 1)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#245e57] hover:bg-[#1e3a8a] px-4 py-2.5 text-xs font-black text-white cursor-pointer"
                >
                  <span>
                    次のエピソード：{TRAVEL_ROLEPLAY_EPISODES[selectedEpIdx + 1].epCode} ·{' '}
                    {TRAVEL_ROLEPLAY_EPISODES[selectedEpIdx + 1].locationJa}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <span className="text-xs font-black text-[#15803d]">
                  {practicedIds.length === TOTAL_ALL_TURNS
                    ? '🎉 COURSE 03 全10話コンプリート！'
                    : `全10話の発話練習：${practicedIds.length} / ${TOTAL_ALL_TURNS} ターン`}
                </span>
              )}

              <button
                type="button"
                onClick={() => navigateToCourse04()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#0284c7] bg-[#e0f2fe] hover:bg-[#bae6fd] px-4 py-2.5 text-xs font-black text-[#0369a1] cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>COURSE 04 コア文型で「{currentEp.bridgeBadge}」を深掘りする</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 現地豆知識ポップアップ */}
      {isMameOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsMameOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl border border-[#c8d6ea] bg-[#eef3fa] p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#eaf1ef] pb-3">
              <div>
                <span className="rounded-full bg-[#fff8ed] border border-[#f2d7ad] px-3 py-0.5 text-xs font-black text-[#9a5b13]">
                  🇰🇷 {currentEp.epCode} 現地カルチャー＆必須表現ノート
                </span>
                <h3 className="mt-1 text-lg font-black text-[#0f172a]">
                  {currentEp.titleJa} — 攻略豆知識
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsMameOpen(false)}
                className="rounded-full p-1.5 text-[#64748b] hover:bg-[#dbe4f0]/65 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid gap-3">
              {currentEp.mameList.map((item) => (
                <div
                  key={item.termKo}
                  className="rounded-2xl border border-[#dce5e2] bg-white p-4 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#245e57] px-2 py-0.5 text-[11px] font-black text-white">
                      {item.badge}
                    </span>
                    <span lang="ko" className="text-base font-black text-[#0f172a]">
                      {item.termKo}
                    </span>
                    <span className="text-xs font-bold text-[#2f7fb0]">[{item.kana}]</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#49463e] leading-relaxed">{item.descJa}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3泊4日ソウル旅行 全10話カリキュラム一覧モーダル */}
      {isScheduleOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsScheduleOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl border border-[#c8d6ea] bg-[#eef3fa] p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#eaf1ef] pb-3">
              <div>
                <span className="text-xs font-black text-[#245e57]">
                  3泊4日リアル韓国旅行カリキュラム（全10話公開中）
                </span>
                <h3 className="text-lg font-black text-[#0f172a]">
                  ソウル街歩きロールプレイ全10話＆COURSE 04 架け橋マップ
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsScheduleOpen(false)}
                className="rounded-full p-1.5 text-[#64748b] hover:bg-[#dbe4f0]/65 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2">
              {TRAVEL_ROLEPLAY_EPISODES.map((ep, idx) => {
                const isCurrent = idx === selectedEpIdx
                return (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => selectEpisode(idx)}
                    className={`w-full text-left flex items-center justify-between gap-3 rounded-2xl p-3.5 border transition cursor-pointer ${
                      isCurrent
                        ? 'bg-[#edf6f2] border-[#245e57]'
                        : 'bg-white border-[#dce5e2] hover:border-[#245e57]'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-mono font-black text-[#245e57]">
                          {ep.epCode} · {ep.dayLabel}
                        </span>
                        <span className="rounded-full bg-[#e0f2fe] px-2 py-0.5 text-[10px] font-black text-[#0369a1]">
                          🔗 {ep.bridgeBadge}
                        </span>
                      </div>
                      <p className="text-sm font-extrabold text-[#0f172a] mt-0.5">{ep.titleJa}</p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-black shrink-0 ${
                        isCurrent
                          ? 'bg-[#245e57] text-white'
                          : 'bg-[#eef3fa] text-[#1e3a8a]'
                      }`}
                    >
                      {isCurrent ? '学習中' : '移動'}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
