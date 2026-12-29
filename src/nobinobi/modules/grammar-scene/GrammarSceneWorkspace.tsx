import { SpeechControls } from './SpeechControls'
import { useSpeechPractice } from './useSpeechPractice'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Headphones,
  LayoutGrid,
  Lightbulb,
  List,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Square,
  Volume2,
  X,
} from 'lucide-react'
import { playKoreanClip, playUiTone, stopGlobalAudio } from '../../lib/audio-player'
import { updateCourseProgressCount } from '../../lib/studio-progress'
import {
  GRAMMAR_CHAPTERS,
  GRAMMAR_LESSONS,
  type VisualSceneSentence,
} from './grammar-lessons'

const COMPLETED_STORAGE_KEY = 'chincha_grammar_done_v1'

function loadCompletedLessons(): number[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(COMPLETED_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((n): n is number => typeof n === 'number') : []
  } catch {
    return []
  }
}

export interface GrammarSceneWorkspaceProps {
  activeLessonIndex?: number
  onChangeLessonIndex?: (idx: number) => void
}

export function GrammarSceneWorkspace({
  activeLessonIndex = 0,
  onChangeLessonIndex,
}: GrammarSceneWorkspaceProps = {}) {
  const [activeLessonIdx, setActiveLessonIdx] = useState(activeLessonIndex)
  const [completedIds, setCompletedIds] = useState<number[]>(loadCompletedLessons)
  const [revealedIds, setRevealedIds] = useState<Record<number, boolean>>({})
  const [vocabOpenIds, setVocabOpenIds] = useState<Record<number, boolean>>({})
  const [showKana, setShowKana] = useState(true)

  const [playingId, setPlayingId] = useState<number | string | null>(null)
  const [loopSentenceId, setLoopSentenceId] = useState<number | null>(null)
  const [isContinuousPlaying, setIsContinuousPlaying] = useState(false)

  // Modals matching nobinobi.kr MangaSpeakBoard
  const [isExplainOpen, setIsExplainOpen] = useState(false)
  const [isThreeCutOpen, setIsThreeCutOpen] = useState(false)
  const [isCatalogOpen, setIsCatalogOpen] = useState(false)
  const [threeCutTextMode, setThreeCutTextMode] = useState<'none' | 'ja' | 'ko'>('none')

  // Grammar Explanation Audio Lecture state
  const lectureAudioRef = useRef<HTMLAudioElement | null>(null)
  const [lecturePlaying, setLecturePlaying] = useState(false)
  const [lectureTime, setLectureTime] = useState(0)
  const [lectureDuration, setLectureDuration] = useState(0)
  const [lectureRate, setLectureRate] = useState<0.9 | 1 | 1.2>(1)

  const tokenRef = useRef(0)
  const currentLesson = GRAMMAR_LESSONS[activeLessonIdx] ?? GRAMMAR_LESSONS[0]
  const isCurrentCompleted = completedIds.includes(currentLesson.id)
  const lectureAudioSrc = `/audio/step03-ko/g${String(currentLesson.id).padStart(2, '0')}-lecture.mp3`

  const formatSec = (sec: number) => {
    const safe = Number.isFinite(sec) && sec > 0 ? sec : 0
    return `${Math.floor(safe / 60)}:${String(Math.floor(safe % 60)).padStart(2, '0')}`
  }

  const stopLecture = useCallback(() => {
    const el = lectureAudioRef.current
    if (el) {
      el.pause()
      el.currentTime = 0
    }
    setLecturePlaying(false)
    setLectureTime(0)
  }, [])

  const practice = useSpeechPractice()
  const { cancel } = practice
  const stopAll = useCallback(() => {
    cancel()
    tokenRef.current += 1
    stopGlobalAudio()
    if (lectureAudioRef.current && !lectureAudioRef.current.paused) {
      lectureAudioRef.current.pause()
      setLecturePlaying(false)
    }
    setPlayingId(null)
    setLoopSentenceId(null)
    setIsContinuousPlaying(false)
  }, [cancel])

  const toggleLecturePlay = () => {
    const el = lectureAudioRef.current
    if (!el) return
    if (!el.paused) {
      el.pause()
      setLecturePlaying(false)
      return
    }
    stopAll()
    el.playbackRate = lectureRate
    void el.play().then(
      () => setLecturePlaying(true),
      () => setLecturePlaying(false)
    )
  }

  const closeExplainModal = () => {
    stopAll()
    stopLecture()
    setIsExplainOpen(false)
  }

  const selectLesson = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(GRAMMAR_LESSONS.length - 1, idx))
      stopAll()
      setActiveLessonIdx(clamped)
      setRevealedIds({})
      setVocabOpenIds({})
      setIsCatalogOpen(false)
      playUiTone('click')
      onChangeLessonIndex?.(clamped)
    },
    [onChangeLessonIndex, stopAll]
  )

  const toggleLessonCompleted = useCallback(() => {
    playUiTone('correct')
    const next = completedIds.includes(currentLesson.id)
      ? completedIds.filter((id) => id !== currentLesson.id)
      : [...completedIds, currentLesson.id]
    setCompletedIds(next)
    try {
      window.localStorage.setItem(COMPLETED_STORAGE_KEY, JSON.stringify(next))
    } catch {
      window.dispatchEvent(new Event('chincha:storage-error'))
    }
    updateCourseProgressCount('grammar-scene', next.length, GRAMMAR_LESSONS.length)
  }, [completedIds, currentLesson.id])

  useEffect(() => {
    return () => stopAll()
  }, [stopAll])

  const playOne = (id: number | string, src: string, fallback: string) => {
    stopAll()
    setPlayingId(id)
    playKoreanClip(src, {
      fallbackText: fallback,
      onEnd: () => setPlayingId((prev) => (prev === id ? null : prev)),
    })
  }

  const toggleLoop = (s: VisualSceneSentence) => {
    if (loopSentenceId === s.id) {
      stopAll()
      return
    }
    stopAll()
    const token = tokenRef.current
    setLoopSentenceId(s.id)
    setPlayingId(s.id)

    const step = () => {
      if (tokenRef.current !== token) return
      playKoreanClip(s.audioSrc, {
        fallbackText: s.koreanAnswer,
        onEnd: () => {
          if (tokenRef.current !== token) return
          window.setTimeout(step, 650)
        },
      })
    }
    step()
  }

  const togglePlayAllThree = () => {
    if (isContinuousPlaying) {
      stopAll()
      return
    }
    stopAll()
    const token = tokenRef.current
    setIsContinuousPlaying(true)

    const runIdx = (idx: number) => {
      if (tokenRef.current !== token) return
      if (idx >= currentLesson.sentences.length) {
        setIsContinuousPlaying(false)
        setPlayingId(null)
        return
      }
      const s = currentLesson.sentences[idx]
      setPlayingId(s.id)
      playKoreanClip(s.audioSrc, {
        fallbackText: s.koreanAnswer,
        onEnd: () => {
          if (tokenRef.current !== token) return
          window.setTimeout(() => runIdx(idx + 1), 450)
        },
      })
    }
    runIdx(0)
  }

  return (
    <div className="w-full max-w-[1600px] mx-auto rounded-[28px] border border-[#c8d6ea] bg-[#eef3fa] p-4 sm:p-6 shadow-[0_10px_30px_rgba(30,58,138,0.07)] space-y-4 pb-10">
      {/* =====================================================================
          1. 상단 슬림 컨트롤러 (24과 전체 네비게이션 + 카탈로그)
      ===================================================================== */}
      <header className="rounded-2xl border border-[#c8d6ea] bg-white px-3.5 py-2.5 shadow-2xs flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#375385] px-3.5 py-1.5 text-xs font-black text-white">
            COURSE 04 · {currentLesson.levelLabel}
          </span>

          <button
            type="button"
            onClick={() => { stopAll(); setIsCatalogOpen(true) }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#c8d6ea] bg-white hover:border-[#245e57] px-3 py-1.5 text-xs font-extrabold text-[#0f172a] cursor-pointer"
          >
            <List className="w-4 h-4 text-[#245e57]" />
            <span>{currentLesson.chapterLabel}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowKana((v) => !v)}
            className={`rounded-xl px-3 py-1.5 text-xs font-extrabold border transition cursor-pointer ${
              showKana
                ? 'bg-[#eff6ff] border-[#245e57] text-[#1e3a8a]'
                : 'bg-white border-[#c8d6ea] text-[#64748b]'
            }`}
          >
            カタカナ発音 {showKana ? 'ON' : 'OFF'}
          </button>

          <div className="inline-flex items-center gap-1 rounded-xl border border-[#c8d6ea] bg-white px-2 py-1">
            <button
              type="button"
              disabled={activeLessonIdx === 0}
              onClick={() => selectLesson(activeLessonIdx - 1)}
              className="p-1 text-[#245e57] hover:bg-[#eaf1ef] rounded disabled:opacity-35 disabled:hover:bg-transparent cursor-pointer disabled:cursor-default"
              aria-label="前の文型"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => { stopAll(); setIsCatalogOpen(true) }}
              className="font-mono text-xs font-bold text-[#0f172a] px-1.5 hover:text-[#245e57] cursor-pointer"
              title="全24課一覧を開く"
            >
              {activeLessonIdx + 1} / {GRAMMAR_LESSONS.length}課
            </button>
            <button
              type="button"
              disabled={activeLessonIdx === GRAMMAR_LESSONS.length - 1}
              onClick={() => selectLesson(activeLessonIdx + 1)}
              className="p-1 text-[#245e57] hover:bg-[#eaf1ef] rounded disabled:opacity-35 disabled:hover:bg-transparent cursor-pointer disabled:cursor-default"
              aria-label="次の文型"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* =====================================================================
          2. 문형 타이틀 & 액션 바 (詳しく知る · 3カット画像 · 学習完了)
      ===================================================================== */}
      <section className="bg-gradient-to-r from-[#eff6ff] via-[#f5f8fd] to-white border-2 border-[#93c5fd] rounded-2xl px-4 py-3 shadow-2xs">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-[#245e57] text-white shrink-0 shadow-xs">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-lg font-black text-[#0f172a] truncate">
                {currentLesson.tabTitle}
              </h2>
              <p className="text-xs font-bold text-[#245e57] truncate">
                公式：{currentLesson.cleanPattern} — 日本語とイラストを見て韓国語で場面描写してみましょう！
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => { stopAll(); setIsExplainOpen(true) }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black border border-[#93c5fd] bg-white hover:bg-[#eff6ff] text-[#1e3a8a] transition cursor-pointer shadow-2xs"
            >
              <Headphones className="w-3.5 h-3.5 text-[#245e57]" />
              <span>詳しく知る（文法解説・音声講義）</span>
            </button>

            <button
              type="button"
              onClick={() => { stopAll(); setThreeCutTextMode('none'); setIsThreeCutOpen(true) }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black border border-[#174a43] bg-[#245e57] hover:bg-[#1e3a8a] text-white transition cursor-pointer shadow-2xs"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>3カット画像スピーチ</span>
            </button>

            <button
              type="button"
              onClick={toggleLessonCompleted}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black border transition cursor-pointer shadow-2xs ${
                isCurrentCompleted
                  ? 'bg-amber-100 text-amber-950 border-amber-300 ring-2 ring-amber-200/60'
                  : 'bg-white hover:bg-amber-50 text-[#36342e] border-[#c8d6ea]'
              }`}
            >
              <Bookmark
                className={`w-3.5 h-3.5 ${
                  isCurrentCompleted ? 'text-amber-500 fill-amber-400' : 'text-[#7f8c88]'
                }`}
              />
              <span>{isCurrentCompleted ? '学習完了済み' : '学習完了'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. 한 화면 3행 와이드 일체형 카드: [왼쪽 16:9 일러스트 + 오른쪽 문장 & 발화]
      ===================================================================== */}
      <main className="space-y-4">
        {currentLesson.sentences.map((sentence, idx) => {
          const isRevealed = Boolean(revealedIds[sentence.id])
          const isVocabOpen = Boolean(vocabOpenIds[sentence.id])
          const isPlaying = playingId === sentence.id
          const isLooping = loopSentenceId === sentence.id

          return (
            <article
              key={`${currentLesson.id}-${sentence.id}`}
              className={`p-4 sm:p-5 lg:p-6 rounded-2xl border-2 transition-all duration-300 flex flex-col md:flex-row items-center gap-5 lg:gap-7 ${
                isPlaying
                  ? 'bg-[#eff6ff] border-[#245e57] shadow-md ring-2 ring-[#dceae6]'
                  : 'bg-white border-[#c8d6ea] hover:border-[#93c5fd] shadow-2xs'
              }`}
            >
              <div
                onClick={() => { stopAll(); setThreeCutTextMode('none'); setIsThreeCutOpen(true) }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    stopAll()
                    setIsThreeCutOpen(true)
                  }
                }}
                title="クリックして3カット一覧スピーチ訓練を開く"
                className="relative w-full md:w-80 lg:w-[390px] xl:w-[430px] aspect-video rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-[#c8d6ea] shadow-xs group cursor-pointer"
              >
                <img
                  src={sentence.image}
                  alt={sentence.japanesePrompt}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-2.5 left-2.5 w-7 h-7 rounded-full bg-black/75 backdrop-blur-xs text-white font-mono text-xs font-black flex items-center justify-center border border-white/30">
                  {idx + 1}
                </div>
                <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-black/65 backdrop-blur-xs text-white text-[11px] font-bold flex items-center gap-1 border border-white/25 opacity-85 group-hover:opacity-100 group-hover:bg-[#245e57] transition">
                  <LayoutGrid className="w-3 h-3" />
                  <span>3カット一覧</span>
                </div>
              </div>

              <div className="flex-1 w-full space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-md bg-[#eff6ff] text-[#1e3a8a] font-mono text-xs font-black">
                    #{idx + 1} 場面スピーチ
                  </span>

                  <div className="flex items-center gap-1.5 flex-wrap justify-end">
                    <button
                      type="button"
                      onClick={() => playOne(sentence.id, sentence.audioSrc, sentence.koreanAnswer)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border font-extrabold text-xs transition cursor-pointer ${
                        isPlaying && !isLooping
                          ? 'bg-[#245e57] text-white border-[#174a43] animate-pulse'
                          : 'bg-[#f8fafc] hover:bg-[#eff6ff] text-[#0f172a] border-[#c8d6ea]'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>聞く</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleLoop(sentence)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border font-extrabold text-xs transition cursor-pointer ${
                        isLooping
                          ? 'bg-rose-600 text-white border-rose-700 animate-pulse'
                          : 'bg-[#f8fafc] hover:bg-[#eff6ff] text-[#0f172a] border-[#c8d6ea]'
                      }`}
                    >
                      {isLooping ? (
                        <>
                          <Square className="w-3 h-3 fill-current" />
                          <span>停止</span>
                        </>
                      ) : (
                        <>
                          <Repeat className="w-3.5 h-3.5" />
                          <span>連続再生</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setRevealedIds((prev) => ({ ...prev, [sentence.id]: !prev[sentence.id] }))
                      }
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                        isRevealed
                          ? 'bg-[#eaf1ef] text-[#49463e] border-[#c8d6ea]'
                          : 'bg-[#eff6ff] text-[#1e3a8a] border-[#93c5fd] hover:bg-[#eff6ff]'
                      }`}
                    >
                      {isRevealed ? '韓国語を隠す' : '韓国語を確認'}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setVocabOpenIds((prev) => ({ ...prev, [sentence.id]: !prev[sentence.id] }))
                      }
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                        isVocabOpen
                          ? 'bg-amber-100 text-amber-950 border-amber-300'
                          : 'bg-[#fff8ed] text-[#9a5b13] border-[#f2d7ad] hover:bg-amber-100/70'
                      }`}
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      <span>{isVocabOpen ? '語彙を閉じる' : '場面語彙'}</span>
                    </button>
                  </div>
                </div>

                <p className="text-lg sm:text-xl lg:text-2xl font-black text-[#0f172a] leading-snug">
                  {sentence.japanesePrompt}
                </p>

                <SpeechControls src={sentence.audioSrc} practice={practice} stopAll={stopAll} />

                {isRevealed && (
                  <div
                    onClick={() => playOne(sentence.id, sentence.audioSrc, sentence.koreanAnswer)}
                    className="pt-3 border-t border-[#eaf1ef] space-y-1 cursor-pointer group"
                    title="クリックしてネイティブ発音を再生"
                  >
                    {showKana && (
                      <p className="text-xs sm:text-sm font-bold text-[#2f7fb0]">
                        {sentence.kanaReading}
                      </p>
                    )}
                    <p
                      lang="ko"
                      className="text-xl sm:text-2xl font-black text-[#1e3a8a] group-hover:text-[#245e57] leading-relaxed"
                    >
                      {sentence.koreanAnswer}
                    </p>
                  </div>
                )}

                {isVocabOpen && (
                  <div className="pt-3 border-t border-[#eaf1ef] flex flex-wrap items-center gap-2">
                    {sentence.words.map((w) => (
                      <span
                        key={w.ko}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#eff6ff] border border-[#9fc9bc] text-xs sm:text-sm text-[#0f172a]"
                      >
                        <strong lang="ko" className="font-black text-[#1e3a8a]">
                          {w.ko}
                        </strong>
                        {showKana && (
                          <span className="text-xs text-[#2f7fb0] font-bold">({w.kana})</span>
                        )}
                        <span className="text-[#8ab8ab]">·</span>
                        <span className="font-bold text-[#36342e]">{w.ja}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </article>
          )
        })}
      </main>

      {/* 하단 이전/다음 과 이동 바 */}
      <footer className="flex items-center justify-between gap-3 pt-2">
        <button
          type="button"
          disabled={activeLessonIdx === 0}
          onClick={() => selectLesson(activeLessonIdx - 1)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#c8d6ea] bg-white hover:border-[#245e57] px-4 py-2 text-xs font-black text-[#0f172a] disabled:opacity-40 cursor-pointer disabled:cursor-default"
        >
          <ChevronLeft className="w-4 h-4 text-[#245e57]" />
          <span>前の課へ</span>
        </button>

        <span className="text-xs font-extrabold text-[#475569]">
          完了済み：{completedIds.length} / {GRAMMAR_LESSONS.length}課
        </span>

        <button
          type="button"
          disabled={activeLessonIdx === GRAMMAR_LESSONS.length - 1}
          onClick={() => selectLesson(activeLessonIdx + 1)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#174a43] bg-[#245e57] hover:bg-[#1e3a8a] px-4 py-2 text-xs font-black text-white disabled:opacity-40 cursor-pointer disabled:cursor-default"
        >
          <span>次の課へ</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </footer>

      {/* =====================================================================
          4. 모달 A: 3カット画像一覧スピーチ訓練
      ===================================================================== */}
      {isThreeCutOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => {
            stopAll()
            setIsThreeCutOpen(false)
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl rounded-3xl border border-[#c8d6ea] bg-white p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eaf1ef] pb-3.5">
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-[#245e57] px-2.5 py-1 text-xs font-black text-white inline-flex items-center gap-1">
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>3カット一覧スピーチ訓練</span>
                </span>
                <h3 className="text-sm sm:text-base font-black text-[#0f172a]">
                  {currentLesson.tabTitle}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlayAllThree}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-black text-white cursor-pointer ${
                    isContinuousPlaying ? 'bg-rose-600 animate-pulse' : 'bg-[#245e57] hover:bg-[#1e3a8a]'
                  }`}
                >
                  {isContinuousPlaying ? (
                    <>
                      <Square className="w-3 h-3 fill-current" />
                      <span>停止</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>3文連続で聞く</span>
                    </>
                  )}
                </button>

                {(
                  [
                    ['none', '画像のみ（実戦発話）'],
                    ['ja', '日本語ガイドのみ'],
                    ['ko', '韓国語正解を表示'],
                  ] as const
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setThreeCutTextMode(m)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-extrabold border cursor-pointer ${
                      threeCutTextMode === m
                        ? 'bg-[#1e3a8a] border-[#174a43] text-[#d3fa99]'
                        : 'bg-white border-[#c8d6ea] text-[#245e57]'
                    }`}
                  >
                    {label}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    stopAll()
                    setIsThreeCutOpen(false)
                  }}
                  aria-label="スピーチを閉じる"
                  className="rounded-full p-1.5 text-[#64748b] hover:bg-[#eaf1ef] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {currentLesson.sentences.map((s, idx) => {
                const active = playingId === s.id
                return (
                  <div
                    key={s.id}
                    onClick={() => playOne(s.id, s.audioSrc, s.koreanAnswer)}
                    className={`rounded-2xl border-2 overflow-hidden bg-white cursor-pointer transition ${
                      active
                        ? 'border-[#245e57] ring-2 ring-[#dceae6] shadow-lg'
                        : 'border-[#c8d6ea] hover:border-[#245e57]'
                    }`}
                  >
                    <div className="relative aspect-video bg-slate-900">
                      <img src={s.image} alt={`場面 ${idx + 1}`} className="w-full h-full object-cover" />
                      <span className="absolute top-2.5 left-2.5 w-7 h-7 rounded-full bg-black/75 text-white font-mono text-xs font-black flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 rounded-full bg-black/70 text-white px-2.5 py-1 text-[11px] font-bold inline-flex items-center gap-1">
                        <Volume2 className="w-3 h-3 text-[#d3fa99]" />
                        <span>タップで音声確認</span>
                      </span>
                    </div>

                    <div className="p-3"><SpeechControls src={s.audioSrc} practice={practice} stopAll={stopAll} /></div>
                    {threeCutTextMode !== 'none' && (
                      <div className="p-3.5 space-y-1">
                        {threeCutTextMode === 'ja' && (
                          <p className="text-sm font-extrabold text-[#0f172a]">{s.japanesePrompt}</p>
                        )}
                        {threeCutTextMode === 'ko' && (
                          <>
                            {showKana && (
                              <p className="text-[11px] font-bold text-[#2f7fb0]">{s.kanaReading}</p>
                            )}
                            <p lang="ko" className="text-base font-black text-[#1e3a8a]">
                              {s.koreanAnswer}
                            </p>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          5. 모달 B: 詳しく知る（GrammarExplainModal ＋ 音声講義プレーヤー）
      ===================================================================== */}
      {isExplainOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={closeExplainModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl border border-[#c8d6ea] bg-white p-6 shadow-2xl space-y-4 max-h-[86vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#eaf1ef] pb-3">
              <div>
                <span className="rounded-full bg-[#eff6ff] px-3 py-0.5 text-xs font-black text-[#1e3a8a]">
                  コア文型徹底解説 ＋ 音声講義
                </span>
                <h3 className="mt-1 text-lg sm:text-xl font-black text-[#0f172a]">
                  {currentLesson.tabTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeExplainModal}
                className="rounded-full p-1.5 text-[#64748b] hover:bg-[#eaf1ef] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 🎧 音声講義プレーヤー（日韓バイリンガル解説） */}
            <div className="rounded-2xl border-2 border-[#93c5fd] bg-gradient-to-r from-[#eff6ff] via-[#f8fafc] to-white p-4 space-y-3 shadow-2xs">
              <audio
                ref={lectureAudioRef}
                src={lectureAudioSrc}
                preload="metadata"
                onLoadedMetadata={(e) => setLectureDuration(e.currentTarget.duration || 0)}
                onTimeUpdate={(e) => setLectureTime(e.currentTarget.currentTime || 0)}
                onEnded={() => setLecturePlaying(false)}
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#1e3a8a] text-white shrink-0">
                    <Headphones className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-xs font-black text-[#1e3a8a]">
                      🎧 文法ポイント音声講義（日本語解説 ＋ ネイティブ韓国語例文）
                    </p>
                    <p className="text-[11px] font-semibold text-[#64748b]">
                      読むだけでなく耳からスッキリ理解！移動中の聞き流しにも最適です。
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 rounded-xl border border-[#cbd5e1] bg-white p-0.5">
                  {([0.9, 1, 1.2] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setLectureRate(r)
                        if (lectureAudioRef.current) lectureAudioRef.current.playbackRate = r
                      }}
                      className={`rounded-lg px-2 py-0.5 text-[11px] font-black transition cursor-pointer ${
                        lectureRate === r
                          ? 'bg-[#1e3a8a] text-white'
                          : 'text-[#475569] hover:bg-[#f1f5f9]'
                      }`}
                    >
                      {r}x
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={toggleLecturePlay}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1e3a8a] hover:bg-[#172e6e] px-3.5 py-2 text-xs font-black text-white shadow-xs cursor-pointer shrink-0"
                >
                  {lecturePlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5 fill-current" />
                      <span>一時停止</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>音声講義を聞く</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const el = lectureAudioRef.current
                    if (!el) return
                    el.currentTime = Math.max(0, el.currentTime - 5)
                    setLectureTime(el.currentTime)
                  }}
                  title="5秒戻る"
                  className="inline-flex items-center gap-1 rounded-xl border border-[#cbd5e1] bg-white hover:bg-[#f1f5f9] px-2.5 py-2 text-[11px] font-extrabold text-[#334155] cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>-5s</span>
                </button>

                <input
                  type="range"
                  min={0}
                  max={Math.max(1, lectureDuration)}
                  step={0.1}
                  value={Math.min(lectureTime, Math.max(1, lectureDuration))}
                  onChange={(e) => {
                    const val = Number(e.target.value)
                    if (lectureAudioRef.current) lectureAudioRef.current.currentTime = val
                    setLectureTime(val)
                  }}
                  aria-label="音声講義シークバー"
                  className="flex-1 accent-[#1e3a8a] cursor-pointer"
                />

                <span className="font-mono text-[11px] font-bold text-[#334155] tabular-nums shrink-0">
                  {formatSec(lectureTime)} / {formatSec(lectureDuration)}
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-[#eff6ff] border border-[#9fc9bc] p-4 space-y-1.5">
              <span className="text-xs font-black text-[#245e57]">接続ルール</span>
              <p className="text-sm font-extrabold text-[#0f172a] leading-relaxed">
                {currentLesson.connectRuleJa}
              </p>
            </div>

            <p className="text-sm text-[#36342e] leading-relaxed font-medium">
              {currentLesson.summaryJa}
            </p>

            <div className="space-y-2">
              <h4 className="text-xs font-black text-[#245e57] uppercase tracking-wider">
                💡 ネイティブ使い分けポイント
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm text-[#36342e] leading-relaxed">
                {currentLesson.nuancePointsJa.map((pt) => (
                  <li key={pt} className="rounded-xl bg-white border border-[#dce5e2] p-3">
                    {pt}
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-black text-[#9b3f28] uppercase tracking-wider">
                ⚠️ 日本人学習者が間違えやすい注意点
              </h4>
              <div className="space-y-2">
                {currentLesson.cautionJa.map((c) => (
                  <div
                    key={c}
                    className="rounded-xl bg-[#fff8ed] border border-[#f2d7ad] p-3 text-xs sm:text-sm text-[#5c3d21]"
                  >
                    {c}
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <h4 className="text-xs font-black text-[#245e57] uppercase tracking-wider">
                🔊 追加応用例文（クリックで再生）
              </h4>
              {currentLesson.extraExamples.map((ex, i) => (
                <button
                  key={ex.ko}
                  type="button"
                  onClick={() => playOne(`ex-${i}`, ex.audioSrc, ex.ko)}
                  className="w-full flex items-center justify-between gap-3 rounded-2xl border border-[#c8d6ea] bg-white hover:border-[#245e57] p-3.5 text-left cursor-pointer"
                >
                  <div>
                    {showKana && <p className="text-xs font-bold text-[#2f7fb0]">{ex.kana}</p>}
                    <p lang="ko" className="text-base font-black text-[#0f172a]">
                      {ex.ko}
                    </p>
                    <p className="text-xs font-semibold text-[#64748b]">{ex.ja}</p>
                  </div>
                  <Volume2 className="w-4 h-4 text-[#245e57] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          6. 모달 C: 全24課 コア文型カリキュラム一覧 (4 Chapters x 6 Lessons)
      ===================================================================== */}
      {isCatalogOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsCatalogOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl border border-[#c8d6ea] bg-white p-6 shadow-2xl space-y-5 max-h-[86vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#eaf1ef] pb-3">
              <div>
                <span className="text-xs font-black text-[#245e57]">
                  COURSE 04 · コア文型スピーキング（全24課）
                </span>
                <h3 className="text-lg font-black text-[#0f172a]">
                  全4チャプター · 24文型一覧
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCatalogOpen(false)}
                className="rounded-full p-1.5 text-[#64748b] hover:bg-[#eaf1ef] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {GRAMMAR_CHAPTERS.map((ch) => {
                const chLessons = GRAMMAR_LESSONS.filter((l) => l.chapterId === ch.id)
                return (
                  <div key={ch.id} className="space-y-2">
                    <h4 className="text-xs font-black text-[#1e3a8a] bg-[#eff6ff] border border-[#c8d6ea] rounded-xl px-3 py-1.5">
                      {ch.label}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {chLessons.map((ls) => {
                        const idx = GRAMMAR_LESSONS.findIndex((x) => x.id === ls.id)
                        const isActive = idx === activeLessonIdx
                        const isDone = completedIds.includes(ls.id)
                        return (
                          <button
                            key={ls.id}
                            type="button"
                            onClick={() => selectLesson(idx)}
                            className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 border text-left transition cursor-pointer ${
                              isActive
                                ? 'bg-[#edf6f2] border-[#245e57] text-[#0f172a] ring-1 ring-[#245e57]'
                                : 'bg-white border-[#dce5e2] hover:border-[#245e57] text-[#334155]'
                            }`}
                          >
                            <span className="text-xs font-extrabold truncate">{ls.tabTitle}</span>
                            {isDone && (
                              <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0" />
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
