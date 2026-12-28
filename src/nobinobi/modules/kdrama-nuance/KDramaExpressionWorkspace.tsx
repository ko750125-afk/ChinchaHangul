import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Film,
  Headphones,
  ListVideo,
  Maximize,
  Minimize,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react'
import { playUiTone } from '../../lib/audio-player'
import { updateCourseProgressCount } from '../../lib/studio-progress'

export interface KDramaVocabNote {
  ko: string
  kana: string
  ja: string
}

export interface KDramaLine {
  id: string
  order: number
  scene: number
  start: number
  end: number
  speaker: string
  ko: string
  ja: string
  reading: string
  keyExpr: string | null
  vocab: KDramaVocabNote[]
  tip: string
}

export interface KDramaSceneBadge {
  title: string
  label: string
  outdoor: boolean
}

export interface KDramaEpisodeData {
  id: string
  number: number
  seriesTitle: string
  targetExpression: string
  title: string
  locationBadge: string
  duration: number
  videoPath: string
  posterPath: string
  speakerLabels: Record<string, string>
  sceneBadges?: Record<string, KDramaSceneBadge>
  lines: KDramaLine[]
}

interface KDramaCatalogEntry {
  number: number
  part: 1 | 2 | 3
  expr: string
  shortJa: string
  jsonPath: string
}

const KDRAMA_PARTS = [
  { id: 1 as const, label: 'PART 1 · 偶然と気遣い' },
  { id: 2 as const, label: 'PART 2 · 本音と共感' },
  { id: 3 as const, label: 'PART 3 · 駆け引きと決意' },
]

const KDRAMA_CATALOG: KDramaCatalogEntry[] = [
  { number: 1, part: 1, expr: '어쩌다 보니 / 기왕 만난 김에', shortJa: '退勤ビルの偶然の再会', jsonPath: '/kdrama/ep01/episode.json' },
  { number: 2, part: 1, expr: '그럴 수도 있지 / 마음 쓰지 마', shortJa: '屋上テラスでの優しい慰め', jsonPath: '/kdrama/ep02/episode.json' },
  { number: 3, part: 1, expr: '갈수록 태산이네 / 어쩔 수 없지', shortJa: '雨の日の連続ハプニング', jsonPath: '/kdrama/ep03/episode.json' },
  { number: 4, part: 1, expr: '눈치 보지 마 / 편하게 해', shortJa: '新人歓迎ランチの気遣い', jsonPath: '/kdrama/ep04/episode.json' },
  { number: 5, part: 2, expr: '설마 〜겠어? / 혹시 모르잖아', shortJa: '週末ピクニック前夜の準備', jsonPath: '/kdrama/ep05/episode.json' },
  { number: 6, part: 2, expr: '솔직히 말하면 / 〜하긴 한데', shortJa: '聖水ショップの本音コーデ相談', jsonPath: '/kdrama/ep06/episode.json' },
  { number: 7, part: 2, expr: '말 나온 김에 / 그러고 보니', shortJa: '夕食中の済州島旅行計画', jsonPath: '/kdrama/ep07/episode.json' },
  { number: 8, part: 2, expr: '다행이다 / 큰일 날 뻔했네', shortJa: 'ノートPC置き忘れ危機と安堵', jsonPath: '/kdrama/ep08/episode.json' },
  { number: 9, part: 3, expr: '괜히 그랬나 봐 / 신경 쓰이네', shortJa: 'メッセージ送信後のモヤモヤ相談', jsonPath: '/kdrama/ep09/episode.json' },
  { number: 10, part: 3, expr: '딱 봐도 / 티가 나네', shortJa: '隠しきれない合格ニュース', jsonPath: '/kdrama/ep10/episode.json' },
  { number: 11, part: 3, expr: '일단 해 보자 / 밑져야 본전이지', shortJa: '新しい挑戦への背中押し', jsonPath: '/kdrama/ep11/episode.json' },
  { number: 12, part: 3, expr: '덕분에 살았어 / 고생 많았어', shortJa: 'プロジェクト完走・漢江の乾杯', jsonPath: '/kdrama/ep12/episode.json' },
]

const PLAYBACK_RATES = [1, 1.2, 1.5] as const

const DEFAULT_EP01_SCENE_BADGES: Record<string, KDramaSceneBadge> = {
  '1': {
    title: 'SCENE 01 · オフィスビル前での偶然の再会',
    label: '屋外 · 退勤時のビル前ストリート環境音',
    outdoor: true,
  },
  '2': {
    title: 'SCENE 02 · 夕暮れの歩道を歩きながら近況トーク',
    label: '屋外 · 夕方の街並み＆足音アンビエンス',
    outdoor: true,
  },
  '3': {
    title: 'SCENE 03 · 路地ビストロ前・夕ご飯の誘い',
    label: '屋外 · 夜の路地飲食店前アンビエンス',
    outdoor: true,
  },
}

const SUBTITLE_OUTLINE =
  '-2px -2px 0 rgba(15,23,42,0.95), 2px -2px 0 rgba(15,23,42,0.95), -2px 2px 0 rgba(15,23,42,0.95), 2px 2px 0 rgba(15,23,42,0.95), 0 3px 10px rgba(0,0,0,0.72)'

function formatTime(sec: number): string {
  const safe = Number.isFinite(sec) && sec > 0 ? sec : 0
  const m = Math.floor(safe / 60)
  const s = Math.floor(safe % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

export interface KDramaExpressionWorkspaceProps {
  activeEpisodeNumber?: number
  onChangeEpisodeNumber?: (epNumber: number) => void
}

export function KDramaExpressionWorkspace({
  activeEpisodeNumber = 1,
  onChangeEpisodeNumber,
}: KDramaExpressionWorkspaceProps = {}) {
  const [selectedEpNo, setSelectedEpNo] = useState(activeEpisodeNumber)
  const [partId, setPartId] = useState<1 | 2 | 3>(1)
  const [autoAdvance, setAutoAdvance] = useState(false)
  const [episode, setEpisode] = useState<KDramaEpisodeData | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [captions, setCaptions] = useState({
    ko: true,
    kana: true,
    ja: true,
  })
  const [lineIndex, setLineIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isRepeating, setIsRepeating] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [playbackRate, setPlaybackRate] = useState<(typeof PLAYBACK_RATES)[number]>(1)
  const [selectedLineModal, setSelectedLineModal] = useState<KDramaLine | null>(null)
  const [isTranscriptPopupOpen, setIsTranscriptPopupOpen] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const listRef = useRef<HTMLDivElement | null>(null)
  const repeatingRef = useRef(false)
  const repeatLineIdxRef = useRef(0)
  const pendingAutoPlayRef = useRef(false)

  const activeCatalogEntry =
    KDRAMA_CATALOG.find((e) => e.number === selectedEpNo) ?? KDRAMA_CATALOG[0]

  useEffect(() => {
    repeatingRef.current = isRepeating
    repeatLineIdxRef.current = lineIndex
  }, [isRepeating, lineIndex])

  const switchEpisode = useCallback(
    (epNo: number, autoPlayNext = false) => {
      const entry = KDRAMA_CATALOG.find((e) => e.number === epNo)
      if (!entry) return
      playUiTone('click')
      pendingAutoPlayRef.current = autoPlayNext
      setPartId(entry.part)
      setSelectedEpNo(entry.number)
      setLineIndex(0)
      setCurrentTime(0)
      setIsPlaying(false)
      setLoadError(null)
      setSelectedLineModal(null)
      setIsTranscriptPopupOpen(false)
      onChangeEpisodeNumber?.(entry.number)
    },
    [onChangeEpisodeNumber]
  )

  useEffect(() => {
    const controller = new AbortController()
    fetch(activeCatalogEntry.jsonPath, { cache: 'no-store', signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error('K-ドラマ映像を読み込めませんでした')
        return r.json()
      })
      .then((data: KDramaEpisodeData) => {
        setLoadError(null)
        setEpisode(data)
        setDuration(data.duration)
        setLineIndex(0)
        setCurrentTime(0)
        updateCourseProgressCount('kdrama-nuance', data.number, KDRAMA_CATALOG.length)
      })
      .catch((e: Error) => {
        if (e.name !== 'AbortError') setLoadError(e.message)
      })
    return () => controller.abort()
  }, [activeCatalogEntry.jsonPath])

  const activeLine = useMemo(() => {
    if (!episode || episode.lines.length === 0) return null
    return episode.lines[lineIndex] ?? episode.lines[0]
  }, [episode, lineIndex])

  const seekToLine = useCallback(
    (idx: number, autoPlay = true) => {
      if (!episode || !videoRef.current) return
      const clamped = Math.max(0, Math.min(idx, episode.lines.length - 1))
      const target = episode.lines[clamped]
      setLineIndex(clamped)
      repeatLineIdxRef.current = clamped
      videoRef.current.currentTime = target.start + 0.02
      setCurrentTime(target.start)
      if (autoPlay) {
        videoRef.current.play().catch(() => {})
      }
    },
    [episode]
  )

  useEffect(() => {
    const v = videoRef.current
    if (!v || !episode) return

    const onTimeUpdate = () => {
      const t = v.currentTime
      setCurrentTime(t)

      if (repeatingRef.current) {
        const repLine = episode.lines[repeatLineIdxRef.current]
        if (repLine && t >= repLine.end - 0.06) {
          v.currentTime = repLine.start + 0.01
          v.play().catch(() => {})
          return
        }
      }

      const idx = episode.lines.findIndex((ln) => t >= ln.start && t < ln.end)
      if (idx !== -1 && idx !== lineIndex) {
        setLineIndex(idx)
      }
    }

    const onEnded = () => {
      setIsPlaying(false)
      if (autoAdvance && selectedEpNo < KDRAMA_CATALOG.length) {
        switchEpisode(selectedEpNo + 1, true)
      }
    }

    v.addEventListener('timeupdate', onTimeUpdate)
    v.addEventListener('ended', onEnded)
    return () => {
      v.removeEventListener('timeupdate', onTimeUpdate)
      v.removeEventListener('ended', onEnded)
    }
  }, [autoAdvance, episode, lineIndex, selectedEpNo, switchEpisode])

  useEffect(() => {
    if (!listRef.current) return
    const activeEl = listRef.current.querySelector<HTMLElement>(`[data-kd-idx="${lineIndex}"]`)
    if (activeEl) {
      const container = listRef.current
      const targetTop = activeEl.offsetTop - container.clientHeight / 2 + activeEl.clientHeight / 2
      container.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' })
    }
  }, [lineIndex])

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackRate
    }
  }, [playbackRate, episode])

  const togglePlay = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    playUiTone('click')
    if (v.paused) {
      v.play().catch(() => {})
    } else {
      v.pause()
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (selectedLineModal || isTranscriptPopupOpen) return
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.key === ' ') {
        e.preventDefault()
        togglePlay()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        seekToLine(lineIndex - 1, true)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        seekToLine(lineIndex + 1, true)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setIsRepeating((r) => !r)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isTranscriptPopupOpen, lineIndex, seekToLine, selectedLineModal, togglePlay])

  if (loadError) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center text-rose-700 font-bold">
        {loadError}
      </div>
    )
  }

  if (!episode) {
    return (
      <div className="rounded-3xl border border-[#c8d6ea] bg-[#eef3fa] p-10 text-center text-[#245e57] font-bold">
        K-ドラマシネマプレーヤーを読み込み中…
      </div>
    )
  }

  const sceneBadges = episode.sceneBadges ?? DEFAULT_EP01_SCENE_BADGES
  const sceneAmbience = activeLine
    ? sceneBadges[String(activeLine.scene)] ?? sceneBadges['1']
    : sceneBadges['1']
  const epCode = String(episode.number).padStart(2, '0')

  return (
    <div className="w-full max-w-[1640px] mx-auto space-y-4 pb-12">
      <section className="rounded-3xl border border-[#c8d6ea] bg-[#eef3fa] p-4 sm:p-5 shadow-[0_6px_20px_rgba(23,74,67,0.08)] space-y-3">
        {/* 상단 시리즈 & EP 제목 */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1e3a8a] px-3 py-1 text-xs font-black text-[#fde047]">
              <Film className="w-3.5 h-3.5" />
              <span>COURSE 05 · 実写K-ドラマ表現</span>
            </span>
            <h2 className="text-base sm:text-xl font-black text-[#0f172a] tracking-tight">
              EP {epCode} · <span lang="ko">{episode.targetExpression}</span>
            </h2>
            <span className="rounded-full bg-[#fae8e2] border border-[#f2c9bc] px-2.5 py-0.5 text-xs font-bold text-[#9b3f28]">
              🎬 35mm実写シネマ映像
            </span>
          </div>

          <div
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold border ${
              sceneAmbience?.outdoor
                ? 'bg-[#e1eff7] border-[#b7d6ea] text-[#1c5980]'
                : 'bg-[#f8fafc] border-[#c8d6ea] text-[#245e57]'
            }`}
          >
            <Headphones className="w-3.5 h-3.5 shrink-0" />
            <span>{sceneAmbience?.label}</span>
          </div>
        </div>

        {/* 슬림 연속재생 & 이전/다음 화 컨트롤 바 (에피소드 목록 선택은 왼쪽 사이드바에서操作) */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#dbe4f0] bg-white px-3.5 py-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="rounded-lg bg-[#1e3a8a] px-2.5 py-1 text-[11px] font-black text-white shrink-0">
              {KDRAMA_PARTS.find((p) => p.id === partId)?.label ?? `PART ${partId}`}
            </span>
            <span className="text-xs sm:text-sm font-black text-[#0f172a] truncate">
              EP {epCode} · {activeCatalogEntry.expr} ({activeCatalogEntry.shortJa})
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                playUiTone('click')
                setAutoAdvance((v) => !v)
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-extrabold border transition cursor-pointer ${
                autoAdvance
                  ? 'bg-[#245e57] border-[#245e57] text-white'
                  : 'bg-white border-[#c8d6ea] text-[#475569] hover:border-[#245e57]'
              }`}
            >
              次話へ連続再生 {autoAdvance ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={() => setIsTranscriptPopupOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#375385] bg-[#eff6ff] px-3 py-1.5 text-xs font-extrabold text-[#1e3a8a] hover:bg-[#dce6df] cursor-pointer"
            >
              <ListVideo className="w-3.5 h-3.5" />
              <span>全スクリプト一覧</span>
            </button>

            <div className="inline-flex items-center rounded-xl border border-[#c8d6ea] bg-white p-0.5">
              <button
                type="button"
                disabled={selectedEpNo <= 1}
                onClick={() => switchEpisode(selectedEpNo - 1, false)}
                aria-label="前のエピソード"
                className="p-1.5 text-[#245e57] hover:bg-[#eef3fa] rounded-lg disabled:opacity-35 cursor-pointer disabled:cursor-default"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 font-mono text-xs font-black text-[#0f172a]">
                EP {epCode} / 12
              </span>
              <button
                type="button"
                disabled={selectedEpNo >= KDRAMA_CATALOG.length}
                onClick={() => switchEpisode(selectedEpNo + 1, false)}
                aria-label="次のエピソード"
                className="p-1.5 text-[#245e57] hover:bg-[#eef3fa] rounded-lg disabled:opacity-35 cursor-pointer disabled:cursor-default"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* ===================================================================
            와이드 2열 메인 스테이지: 좌측 16:9 실사 K-드라마 비디오 / 우측 싱크 대본
        =================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_440px] xl:grid-cols-[minmax(0,1fr)_470px] gap-4 items-start">
          <div className="space-y-3">
            <div
              className={
                isExpanded
                  ? 'fixed inset-0 z-50 bg-black flex items-center justify-center p-4'
                  : 'relative overflow-hidden rounded-2xl bg-[#090d16] border border-[#1b2925]/40 shadow-[0_14px_34px_rgba(15,23,42,0.22)]'
              }
            >
              <div
                className={
                  isExpanded
                    ? 'relative w-full max-w-[1500px] aspect-video'
                    : 'relative w-full aspect-video'
                }
              >
                <video
                  key={episode.id}
                  ref={videoRef}
                  src={episode.videoPath}
                  poster={episode.posterPath}
                  playsInline
                  onClick={togglePlay}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onLoadedMetadata={(e) => {
                    if (
                      Number.isFinite(e.currentTarget.duration) &&
                      e.currentTarget.duration > 0
                    ) {
                      setDuration(e.currentTarget.duration)
                    }
                    e.currentTarget.playbackRate = playbackRate
                    if (pendingAutoPlayRef.current) {
                      pendingAutoPlayRef.current = false
                      e.currentTarget.play().catch(() => {})
                    }
                  }}
                  className="w-full h-full object-cover cursor-pointer"
                />

                <button
                  type="button"
                  onClick={() => setIsExpanded((v) => !v)}
                  title={isExpanded ? '元のサイズに戻す' : '画面を大きく表示'}
                  className="absolute top-3 right-3 z-20 grid place-items-center w-10 h-10 rounded-xl bg-slate-950/70 text-white border border-white/25 hover:bg-slate-900 cursor-pointer"
                >
                  {isExpanded ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
                </button>

                {activeLine && (
                  <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center gap-2 rounded-full bg-slate-950/75 backdrop-blur-xs border border-white/20 px-3 py-1 text-xs font-extrabold text-white">
                      <span className="w-2 h-2 rounded-full bg-[#fde047]" />
                      <span className="text-[#a5f3fc]">
                        CUT {String(activeLine.order).padStart(2, '0')}/{episode.lines.length}
                      </span>
                      <span className="text-white/40">|</span>
                      <span>{sceneAmbience?.title}</span>
                      <span className="text-white/40">|</span>
                      <span className="text-[#fde047]">
                        {episode.speakerLabels[activeLine.speaker] ?? activeLine.speaker}
                      </span>
                    </div>
                    {activeLine.keyExpr && (
                      <span className="rounded-full bg-[#d9684c] border border-amber-200 px-3 py-1 text-xs font-black text-white shadow">
                        {activeLine.keyExpr}
                      </span>
                    )}
                  </div>
                )}

                {!isPlaying && (
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label="K-ドラマ映像を再生"
                    className="absolute inset-0 z-10 flex items-center justify-center bg-black/25 hover:bg-black/15 transition cursor-pointer group"
                  >
                    <span className="flex items-center gap-2.5 rounded-full bg-[#1b2925]/95 border-2 border-[#fde047] px-6 py-3.5 text-base font-black text-white shadow-2xl group-hover:scale-105 transition-transform">
                      <Play className="w-5 h-5 fill-[#fde047] text-[#fde047]" />
                      <span>K-ドラマ映像を再生</span>
                    </span>
                  </button>
                )}

                {activeLine && (captions.ko || captions.kana || captions.ja) && (
                  <div className="absolute inset-x-3 sm:inset-x-8 bottom-3 sm:bottom-5 z-20 flex flex-col items-center text-center pointer-events-none">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        videoRef.current?.pause()
                        setSelectedLineModal(activeLine)
                      }}
                      title="クリックしてK-ドラマ表現ニュアンス解説を見る"
                      className="pointer-events-auto max-w-full rounded-2xl bg-slate-950/65 hover:bg-slate-950/85 backdrop-blur-[2px] px-4 py-2 sm:px-5 sm:py-2.5 border border-white/15 transition cursor-pointer"
                    >
                      {captions.kana && (
                        <div
                          className="text-xs sm:text-sm md:text-[15px] font-bold text-[#a5f3fc] tracking-wide mb-0.5"
                          style={{ textShadow: SUBTITLE_OUTLINE }}
                        >
                          {activeLine.reading}
                        </div>
                      )}
                      {captions.ko && (
                        <div
                          lang="ko"
                          className="text-lg sm:text-2xl md:text-[26px] font-black text-white leading-snug"
                          style={{ textShadow: SUBTITLE_OUTLINE }}
                        >
                          {activeLine.ko}
                        </div>
                      )}
                      {captions.ja && (
                        <div
                          className="mt-1 text-xs sm:text-base md:text-[17px] font-extrabold text-[#fde68a]"
                          style={{ textShadow: SUBTITLE_OUTLINE }}
                        >
                          {activeLine.ja}
                        </div>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* 플레이어 컨트롤 바 */}
            <div className="rounded-2xl border border-[#c8d6ea] bg-white p-3.5 space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-bold text-[#245e57] w-10">
                  {formatTime(currentTime)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={Math.max(1, duration)}
                  step={0.05}
                  value={Math.min(currentTime, duration || 1)}
                  onChange={(e) => {
                    const next = Number(e.target.value)
                    setCurrentTime(next)
                    if (videoRef.current) videoRef.current.currentTime = next
                  }}
                  className="flex-1 accent-[#245e57] h-2 rounded-lg cursor-pointer"
                />
                <span className="text-xs font-mono font-bold text-[#64748b] w-10 text-right">
                  {formatTime(duration)}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => seekToLine(lineIndex - 1, true)}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#c8d6ea] bg-white text-[#0f172a] hover:bg-[#f8fafc] cursor-pointer"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#245e57] hover:bg-[#174a43] px-5 h-10 text-sm font-black text-white shadow-xs cursor-pointer"
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 fill-current" />
                    )}
                    <span>{isPlaying ? '一時停止' : '再生'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => seekToLine(lineIndex + 1, true)}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#c8d6ea] bg-white text-[#0f172a] hover:bg-[#f8fafc] cursor-pointer"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playUiTone('click')
                      setIsRepeating((r) => !r)
                    }}
                    aria-pressed={isRepeating}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 h-10 text-xs font-extrabold border transition cursor-pointer ${
                      isRepeating
                        ? 'bg-[#1b2925] border-[#1b2925] text-[#fde047]'
                        : 'bg-white border-[#c8d6ea] text-[#245e57] hover:bg-[#f8fafc]'
                    }`}
                  >
                    <Repeat className="w-3.5 h-3.5" />
                    <span>1文リピート {isRepeating ? 'ON' : 'OFF'}</span>
                  </button>

                  <div className="inline-flex rounded-xl border border-[#c8d6ea] bg-white p-0.5">
                    {PLAYBACK_RATES.map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setPlaybackRate(r)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-extrabold cursor-pointer ${
                          playbackRate === r
                            ? 'bg-[#245e57] text-white'
                            : 'text-[#64748b] hover:text-[#0f172a]'
                        }`}
                      >
                        {r}x
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { key: 'ko' as const, label: 'ハングル' },
                    { key: 'kana' as const, label: 'カタカナ発音' },
                    { key: 'ja' as const, label: '日本語訳' },
                  ].map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() =>
                        setCaptions((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                      }
                      className={`rounded-full px-3 py-1.5 text-xs font-extrabold border transition cursor-pointer ${
                        captions[item.key]
                          ? 'bg-[#dceae6] border-[#245e57] text-[#174a43]'
                          : 'bg-white border-[#c8d6ea] text-[#7f8c88]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* K-드라마 핵심 표현 한 줄 포인트 요약 */}
            <div className="rounded-2xl border border-[#e7c6b8] bg-[#fff8f5] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <span className="inline-block rounded-full bg-[#d9684c] px-2.5 py-0.5 text-[11px] font-black text-white mr-2">
                  EP {epCode} 核心表現
                </span>
                <strong lang="ko" className="text-[#0f172a] font-black mr-2">
                  {episode.targetExpression}
                </strong>
                <span className="text-[#49463e] font-semibold">{episode.title}</span>
              </div>
              <span className="text-[11px] font-extrabold text-[#9b3f28] shrink-0">
                セリフをクリックで詳細ニュアンス解説
              </span>
            </div>
          </div>

          {/* [우측] 실시간 싱크 대본 패널 */}
          <aside className="rounded-2xl border border-[#c8d6ea] bg-white overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-[#c8d6ea]">
              <div>
                <h3 className="text-sm font-black text-[#0f172a]">
                  K-ドラマ台本（全 {episode.lines.length} セリフ）
                </h3>
                <p className="text-[11px] text-[#64748b] font-medium">
                  オレンジバッジがK-ドラマ頻出のリアル口語表現です
                </p>
              </div>
              <span className="rounded-full bg-[#e3f2df] px-2.5 py-0.5 text-xs font-extrabold text-[#1e5b3a]">
                {lineIndex + 1} / {episode.lines.length}
              </span>
            </div>

            <div
              ref={listRef}
              className="max-h-[470px] lg:max-h-[560px] overflow-y-auto p-2.5 space-y-2"
            >
              {episode.lines.map((ln, idx) => {
                const active = idx === lineIndex
                return (
                  <div
                    key={ln.id}
                    data-kd-idx={idx}
                    onClick={() => seekToLine(idx, true)}
                    className={`rounded-xl p-3 border transition cursor-pointer ${
                      active
                        ? 'bg-[#edf6f2] border-[#245e57] shadow-[0_4px_14px_rgba(36,94,87,0.14)]'
                        : 'bg-white border-[#dce5e2] hover:border-[#8da497]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[11px] font-black ${
                            active ? 'bg-[#245e57] text-white' : 'bg-[#f8fafc] text-[#245e57]'
                          }`}
                        >
                          {ln.order}
                        </span>
                        <span className="text-xs font-extrabold text-[#245e57]">
                          {episode.speakerLabels[ln.speaker] ?? ln.speaker}
                        </span>
                        <span className="text-[10px] font-mono text-[#7f8c88]">
                          S{ln.scene} · {formatTime(ln.start)}
                        </span>
                        {ln.keyExpr && (
                          <span className="rounded-full bg-[#fae8e2] border border-[#f2c9bc] px-2 py-0.5 text-[10px] font-black text-[#b84e34]">
                            {ln.keyExpr}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          videoRef.current?.pause()
                          setSelectedLineModal(ln)
                        }}
                        className="inline-flex items-center gap-1 rounded-full bg-[#f8fafc] hover:bg-[#dceae6] px-2.5 py-0.5 text-[11px] font-extrabold text-[#174a43] shrink-0 cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>解説</span>
                      </button>
                    </div>

                    {captions.kana && (
                      <p className="text-[11px] font-bold text-[#2f7fb0] leading-snug">
                        {ln.reading}
                      </p>
                    )}
                    {captions.ko && (
                      <p lang="ko" className="text-[15px] font-black text-[#0f172a] mt-0.5">
                        {ln.ko}
                      </p>
                    )}
                    {captions.ja && (
                      <p className="text-xs font-semibold text-[#64748b] mt-0.5">{ln.ja}</p>
                    )}
                  </div>
                )
              })}
            </div>
          </aside>
        </div>
      </section>

      {/* 한 줄 K-드라마 표현·뉘앙스 해설 모달 */}
      {selectedLineModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedLineModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border border-[#c8d6ea] bg-[#eef3fa] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#eaf1ef] pb-3">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#1b2925] px-3 py-1 text-xs font-black text-[#fde047]">
                  セリフ #{selectedLineModal.order} ニュアンス解説
                </span>
                {selectedLineModal.keyExpr && (
                  <span className="rounded-full bg-[#fae8e2] px-2.5 py-0.5 text-xs font-black text-[#b84e34]">
                    {selectedLineModal.keyExpr}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedLineModal(null)}
                className="rounded-full p-1.5 text-[#64748b] hover:bg-[#f8fafc] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-white border border-[#c8d6ea] p-4 space-y-1.5">
              <p className="text-xs font-bold text-[#2f7fb0]">{selectedLineModal.reading}</p>
              <p lang="ko" className="text-xl font-black text-[#0f172a]">
                {selectedLineModal.ko}
              </p>
              <p className="text-sm font-bold text-[#64748b]">{selectedLineModal.ja}</p>
              <button
                type="button"
                onClick={() => {
                  const idx = episode.lines.findIndex((l) => l.id === selectedLineModal.id)
                  setSelectedLineModal(null)
                  if (idx !== -1) seekToLine(idx, true)
                }}
                className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#245e57] px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-[#174a43] cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>このドラマ場面をもう一度再生</span>
              </button>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-black text-[#245e57] uppercase tracking-wider">
                重要語彙・リアル口語パーツ
              </h4>
              <div className="grid gap-2">
                {selectedLineModal.vocab.map((v) => (
                  <div
                    key={v.ko}
                    className="flex items-center justify-between rounded-xl border border-[#dce5e2] bg-white px-3.5 py-2"
                  >
                    <div>
                      <span lang="ko" className="text-sm font-black text-[#0f172a] mr-2">
                        {v.ko}
                      </span>
                      <span className="text-xs font-bold text-[#2f7fb0]">[{v.kana}]</span>
                    </div>
                    <span className="text-xs font-bold text-[#49463e]">{v.ja}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-[#fff8ed] border border-[#f2d7ad] p-3.5">
              <p className="text-xs font-black text-[#9a5b13] mb-1">
                🎬 K-ドラマでの感情・発音ポイント
              </p>
              <p className="text-xs font-medium text-[#5c3d21] leading-relaxed">
                {selectedLineModal.tip}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 전체 대본 팝업 */}
      {isTranscriptPopupOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsTranscriptPopupOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[82vh] flex flex-col rounded-3xl border border-[#c8d6ea] bg-[#eef3fa] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#c8d6ea] bg-white">
              <h3 className="text-base font-black text-[#0f172a]">
                EP {epCode} · <span lang="ko">{episode.targetExpression}</span> — 全スクリプト一覧
              </h3>
              <button
                type="button"
                onClick={() => setIsTranscriptPopupOpen(false)}
                className="rounded-full p-1.5 text-[#64748b] hover:bg-[#f8fafc] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto p-5 space-y-3">
              {episode.lines.map((ln, idx) => (
                <div
                  key={ln.id}
                  onClick={() => {
                    setIsTranscriptPopupOpen(false)
                    seekToLine(idx, true)
                  }}
                  className="rounded-2xl border border-[#dce5e2] bg-white p-3.5 hover:border-[#245e57] cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-[#245e57] mb-1">
                    <span>
                      #{ln.order} · {episode.speakerLabels[ln.speaker]}（SCENE 0{ln.scene}）
                    </span>
                    <span className="font-mono text-[#7f8c88]">{formatTime(ln.start)}</span>
                  </div>
                  <p lang="ko" className="text-base font-black text-[#0f172a]">
                    {ln.ko}
                  </p>
                  <p className="text-xs font-bold text-[#2f7fb0] mt-0.5">{ln.reading}</p>
                  <p className="text-xs font-semibold text-[#64748b] mt-0.5">{ln.ja}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
