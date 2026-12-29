import { saveReview } from '../../lib/review'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Eye,
  HelpCircle,
  PenTool,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react'
import { followsGuide, penPath, sampleGuide, type Point } from '../../../shared/hangul/tracing'
import { playKoreanClip, playUiTone, stopGlobalAudio } from '../../lib/audio-player'
import { updateCourseProgressCount } from '../../lib/studio-progress'
import {
  BEGINNER_12_LESSONS,
  type BeginnerLectureCard,
  type BeginnerLessonId,
  type BeginnerWritingItem,
} from './beginner-curriculum'
import { getGlyphStrokes } from './syllable-strokes'
import { WideSyncedMotionTheater } from './WideSyncedMotionTheater'

export type BeginnerCourseTabId = BeginnerLessonId

export interface BeginnerLabWorkspaceProps {
  activeCourse?: BeginnerLessonId
  onChangeCourse?: (next: BeginnerLessonId) => void
  onGraduateToAniDrama?: () => void
}

type LessonStageMode = 'lecture' | 'writing' | 'quiz'

const COMPLETED_LESSONS_KEY = 'chincha_beginner_completed_lessons_v1'
const MASTERED_GLYPHS_KEY = 'chincha_beginner_mastered_glyphs_v1'

function loadStoredList(key: string, fallback: string[]): string[] {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as string[]) : fallback
  } catch {
    return fallback
  }
}

function saveStoredList(key: string, items: string[]) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, JSON.stringify(items))
  } catch {
    window.dispatchEvent(new Event('chincha:storage-error'))
  }
}

function extractStartCoord(d: string): { x: number; y: number } {
  const m = /M\s*(-?[\d.]+)\s+(-?[\d.]+)/.exec(d)
  return m ? { x: Number(m[1]), y: Number(m[2]) } : { x: 100, y: 100 }
}

export function BeginnerLabWorkspace({
  activeCourse: controlledCourse,
  onChangeCourse,
  onGraduateToAniDrama,
}: BeginnerLabWorkspaceProps = {}) {
  const [internalCourse, setInternalCourse] = useState<BeginnerLessonId>('beg-01')
  const activeLessonId = controlledCourse ?? internalCourse

  const lesson = useMemo(
    () => BEGINNER_12_LESSONS.find((l) => l.id === activeLessonId) ?? BEGINNER_12_LESSONS[0],
    [activeLessonId]
  )
  const lessonIndex = useMemo(
    () => BEGINNER_12_LESSONS.findIndex((l) => l.id === lesson.id),
    [lesson.id]
  )

  const [stageMode, setStageMode] = useState<LessonStageMode>('lecture')
  const [slideIdx, setSlideIdx] = useState(0)
  const [activeCardKo, setActiveCardKo] = useState<string | null>(null)

  // Progress persistence
  const [completedLessons, setCompletedLessons] = useState<string[]>(() =>
    loadStoredList(COMPLETED_LESSONS_KEY, [])
  )
  const [masteredGlyphs, setMasteredGlyphs] = useState<string[]>(() =>
    loadStoredList(MASTERED_GLYPHS_KEY, [])
  )

  // Writing pad states
  const [selectedWritingIdx, setSelectedWritingIdx] = useState(0)
  const [strokeIdx, setStrokeIdx] = useState(0)
  const [drawnStrokes, setDrawnStrokes] = useState<Point[][]>([])
  const [livePoints, setLivePoints] = useState<Point[]>([])
  const [showGuide, setShowGuide] = useState(true)
  const [feedback, setFeedback] = useState<'idle' | 'retry' | 'done'>('idle')
  const [repeatTarget, setRepeatTarget] = useState<1 | 3>(1)
  const [repeatCount, setRepeatCount] = useState(0)

  const svgRef = useRef<SVGSVGElement | null>(null)
  const guidePathRefs = useRef<(SVGPathElement | null)[]>([])
  const drawingRef = useRef(false)

  // Quiz states
  const [quizIdx, setQuizIdx] = useState(0)
  const [pickedChoice, setPickedChoice] = useState<string | null>(null)
  const [quizScore, setQuizScore] = useState(0)
  const [quizCompleted, setQuizCompleted] = useState(false)

  const resetWritingPad = useCallback((keepRepeat = false) => {
    setStrokeIdx(0)
    setDrawnStrokes([])
    setLivePoints([])
    setFeedback('idle')
    if (!keepRepeat) setRepeatCount(0)
  }, [])

  useEffect(() => {
    return () => {
      stopGlobalAudio()
    }
  }, [])

  const switchLesson = useCallback(
    (nextId: BeginnerLessonId) => {
      stopGlobalAudio()
      playUiTone('click')
      setInternalCourse(nextId)
      setStageMode('lecture')
      setSlideIdx(0)
      setActiveCardKo(null)
      setSelectedWritingIdx(0)
      resetWritingPad(false)
      setQuizIdx(0)
      setPickedChoice(null)
      setQuizScore(0)
      setQuizCompleted(false)
      onChangeCourse?.(nextId)
    },
    [onChangeCourse, resetWritingPad]
  )

  const markLessonCompleted = useCallback(
    (lessonId: BeginnerLessonId) => {
      const next = completedLessons.includes(lessonId) ? completedLessons : [...completedLessons, lessonId]
      setCompletedLessons(next)
      saveStoredList(COMPLETED_LESSONS_KEY, next)
      updateCourseProgressCount(
        'beginner-lab',
        next.length,
        BEGINNER_12_LESSONS.length,
        `${lesson.code} · ${lesson.titleJa}`
      )
    },
    [completedLessons, lesson.code, lesson.titleJa]
  )

  // Current slide
  const currentSlide = lesson.slides[slideIdx] ?? lesson.slides[0]

  const playCardAudio = useCallback((card: BeginnerLectureCard) => {
    setActiveCardKo(card.ko)
    playKoreanClip(card.audioSrc, {
      fallbackText: card.ko,
      onEnd: () => setActiveCardKo((cur) => (cur === card.ko ? null : cur)),
    })
  }, [])

  // Current writing item & dynamic 200x200 SVG strokes
  const writingItem: BeginnerWritingItem =
    lesson.writingItems[selectedWritingIdx] ?? lesson.writingItems[0]
  const glyphStrokes = useMemo(() => getGlyphStrokes(writingItem.glyph), [writingItem.glyph])

  useEffect(() => {
    guidePathRefs.current = guidePathRefs.current.slice(0, glyphStrokes.length)
  }, [glyphStrokes.length])

  const speakWritingItem = useCallback(
    (entry: BeginnerWritingItem = writingItem) => {
      playKoreanClip(entry.audioSrc, { fallbackText: entry.glyph })
    },
    [writingItem]
  )

  const selectWritingCharacter = (idx: number) => {
    const next = lesson.writingItems[idx]
    if (!next) return
    playUiTone('click')
    setSelectedWritingIdx(idx)
    resetWritingPad(false)
    speakWritingItem(next)
  }

  const toSvgPoint = (e: React.PointerEvent<SVGSVGElement>): Point => {
    const svg = svgRef.current
    if (!svg) return { x: 0, y: 0 }
    const rect = svg.getBoundingClientRect()
    return {
      x: ((e.clientX - rect.left) / rect.width) * 200,
      y: ((e.clientY - rect.top) / rect.height) * 200,
    }
  }

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (feedback === 'done') return
    e.currentTarget.setPointerCapture(e.pointerId)
    drawingRef.current = true
    setFeedback('idle')
    setLivePoints([toSvgPoint(e)])
  }

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drawingRef.current) return
    setLivePoints((prev) => [...prev, toSvgPoint(e)])
  }

  const handlePointerUp = () => {
    if (!drawingRef.current) return
    drawingRef.current = false
    const guideEl = guidePathRefs.current[strokeIdx]
    if (!guideEl || livePoints.length < 2) {
      setLivePoints([])
      return
    }
    const sampled = sampleGuide(guideEl)
    const ok = followsGuide(livePoints, sampled)
    if (ok) {
      const nextDrawn = [...drawnStrokes, livePoints]
      setDrawnStrokes(nextDrawn)
      setLivePoints([])
      if (strokeIdx + 1 >= glyphStrokes.length) {
        const nextRep = repeatCount + 1
        setRepeatCount(nextRep)
        playUiTone('correct')
        speakWritingItem(writingItem)
        if (!masteredGlyphs.includes(writingItem.glyph)) {
          const nextMastered = [...masteredGlyphs, writingItem.glyph]
          setMasteredGlyphs(nextMastered)
          saveStoredList(MASTERED_GLYPHS_KEY, nextMastered)
        }
        if (nextRep >= repeatTarget) {
          setFeedback('done')
        } else {
          window.setTimeout(() => {
            setStrokeIdx(0)
            setDrawnStrokes([])
          }, 520)
        }
      } else {
        playUiTone('click')
        setStrokeIdx((s) => s + 1)
      }
    } else {
      playUiTone('wrong')
      setFeedback('retry')
      setLivePoints([])
    }
  }

  const activeStart = glyphStrokes[strokeIdx] ? extractStartCoord(glyphStrokes[strokeIdx]) : null
  const currentQuiz = lesson.quizzes[quizIdx] ?? lesson.quizzes[0]
  const prevLesson = lessonIndex > 0 ? BEGINNER_12_LESSONS[lessonIndex - 1] : null
  const nextLesson =
    lessonIndex < BEGINNER_12_LESSONS.length - 1 ? BEGINNER_12_LESSONS[lessonIndex + 1] : null
  const isThisLessonCompleted = completedLessons.includes(lesson.id)

  const lessonMasteredWritingCount = lesson.writingItems.filter((w) =>
    masteredGlyphs.includes(w.glyph)
  ).length

  return (
    <div className="w-full max-w-[1440px] mx-auto pb-14 space-y-4">
      {/* =====================================================================
          상단 12강 컨텍스트 헤더 & 3단계 학습 탭 (① 와이드 강의 / ② 원고지 쓰기 / ③ 5문항 실전 체크)
      ===================================================================== */}
      <div className="rounded-[28px] border border-[#c8d6ea] bg-white p-4 sm:p-6 shadow-[0_10px_28px_rgba(30,58,138,0.06)] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[#e5ecf6] pb-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#1e3a8a] px-3 py-0.5 font-mono text-xs font-black text-white">
                {lesson.code} / 全12課
              </span>
              <span className="rounded-full bg-[#eff6ff] border border-[#bfdbfe] px-3 py-0.5 text-xs font-extrabold text-[#1e3a8a]">
                {lesson.part}
              </span>
              {isThisLessonCompleted && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#ecfdf5] border border-[#6ee7b7] px-2.5 py-0.5 text-xs font-black text-[#047857]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>この課を修了済み</span>
                </span>
              )}
              <span className="text-xs font-bold text-[#64748b]">
                修了した課 {completedLessons.length} / 12 課
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-[#0f172a] tracking-tight">
              {lesson.titleJa}
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-[#475569]">{lesson.goalJa}</p>
          </div>

          <div className="flex items-center gap-2 flex-wrap w-full min-w-0 lg:w-auto lg:shrink-0 lg:self-center">
            {prevLesson && (
              <button
                type="button"
                onClick={() => switchLesson(prevLesson.id)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#cbd7ea] bg-[#f8fafd] hover:bg-[#eff6ff] px-3.5 py-2 text-xs font-extrabold text-[#1e3a8a] transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{prevLesson.code}</span>
              </button>
            )}

            {/* モバイル用クイック課選択ドロップダウン */}
            <select
              aria-label="入門12課を選択"
              value={lesson.id}
              onChange={(e) => switchLesson(e.target.value as BeginnerLessonId)}
              className="lg:hidden order-first w-full min-w-0 rounded-xl border border-[#cbd7ea] bg-white px-3 py-2 text-xs font-extrabold text-[#0f172a]"
            >
              {BEGINNER_12_LESSONS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.code} · {l.titleJa}
                </option>
              ))}
            </select>

            {nextLesson && (
              <button
                type="button"
                onClick={() => switchLesson(nextLesson.id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1e3a8a] hover:bg-[#172e6e] px-3.5 py-2 text-xs font-extrabold text-white transition cursor-pointer"
              >
                <span>次の課（{nextLesson.code}）</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* 3단 학습 스테이지 전환 바 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => {
              stopGlobalAudio()
              playUiTone('click')
              setStageMode('lecture')
            }}
            className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-left border-2 transition cursor-pointer ${
              stageMode === 'lecture'
                ? 'bg-[#1e3a8a] border-[#1e3a8a] text-white shadow-xs'
                : 'bg-[#f8fafd] border-[#dbe4f0] text-[#0f172a] hover:border-[#3b82f6]'
            }`}
          >
            <BookOpen className="w-5 h-5 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black truncate">
                ① アニメと音声で学ぶ
              </div>
              <div
                className={`text-[11px] font-semibold truncate ${
                  stageMode === 'lecture' ? 'text-blue-100' : 'text-[#64748b]'
                }`}
              >
                全{lesson.motionTracks.length}パート・発音カード付き
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              stopGlobalAudio()
              playUiTone('click')
              setStageMode('writing')
            }}
            className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-left border-2 transition cursor-pointer ${
              stageMode === 'writing'
                ? 'bg-[#245e57] border-[#245e57] text-white shadow-xs'
                : 'bg-[#f8fafd] border-[#dbe4f0] text-[#0f172a] hover:border-[#245e57]'
            }`}
          >
            <PenTool className="w-5 h-5 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black truncate">
                ② 書き順を見てなぞる
              </div>
              <div
                className={`text-[11px] font-semibold truncate ${
                  stageMode === 'writing' ? 'text-emerald-100' : 'text-[#64748b]'
                }`}
              >
                習得 {lessonMasteredWritingCount} / {lesson.writingItems.length} 文字（直接なぞり書き）
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              stopGlobalAudio()
              playUiTone('click')
              setStageMode('quiz')
              if (lesson.quizzes[quizIdx]) {
                playKoreanClip(lesson.quizzes[quizIdx].audioSrc, {
                  fallbackText: lesson.quizzes[quizIdx].spokenKo,
                })
              }
            }}
            className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-left border-2 transition cursor-pointer ${
              stageMode === 'quiz'
                ? 'bg-[#d9684c] border-[#d9684c] text-white shadow-xs'
                : 'bg-[#f8fafd] border-[#dbe4f0] text-[#0f172a] hover:border-[#d9684c]'
            }`}
          >
            <HelpCircle className="w-5 h-5 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black truncate">
                ③ 確認クイズ
              </div>
              <div
                className={`text-[11px] font-semibold truncate ${
                  stageMode === 'quiz' ? 'text-orange-100' : 'text-[#64748b]'
                }`}
              >
                全{lesson.quizzes.length}問に答えると、この課は修了です
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* =====================================================================
          STAGE 1: 16:9 ワイド・リアルモーション音声講義シアター（全12課リアルタイム同期）
      ===================================================================== */}
      {stageMode === 'lecture' && (
        <section className="rounded-[28px] border border-[#c8d6ea] bg-[#eef3fa] p-4 sm:p-6 shadow-[0_10px_30px_rgba(30,58,138,0.07)] space-y-6">
          {/* 1) メイン全面：音声タイムライン連動 16:9 リアルモーションシアター */}
          <WideSyncedMotionTheater
            key={lesson.id}
            lessonId={lesson.id}
            tracks={lesson.motionTracks}
          />

          {/* 2) 補助デッキ：この課の重要ポイント＆発音早見カード（タップで即ネイティブ音声） */}
          <div className="space-y-3.5 pt-2 border-t border-[#d5e0f0]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-black text-[#1e3a8a]">
                📌 この課のポイント早見カード（カードをタップすると韓国語ネイティブ音声が鳴ります）
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {lesson.slides.map((sl, idx) => {
                  const active = idx === slideIdx
                  return (
                    <button
                      key={sl.badge}
                      type="button"
                      onClick={() => {
                        stopGlobalAudio()
                        playUiTone('click')
                        setSlideIdx(idx)
                      }}
                      className={`rounded-xl px-3.5 py-1.5 text-xs font-black border transition cursor-pointer ${
                        active
                          ? 'bg-[#1e3a8a] border-[#1e3a8a] text-white shadow-xs'
                          : 'bg-white border-[#cbd7ea] text-[#334155] hover:border-[#3b82f6]'
                      }`}
                    >
                      {sl.badge}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-[#c8d6ea] bg-white p-5 sm:p-6 shadow-sm space-y-5">
              <div className="space-y-1.5 border-b border-[#e8eef7] pb-3.5">
                <span className="inline-block rounded-full bg-[#eff6ff] border border-[#bfdbfe] px-3 py-0.5 text-xs font-black text-[#2563eb]">
                  {currentSlide.badge}
                </span>
                <h3 className="text-base sm:text-xl font-black text-[#0f172a] tracking-tight">
                  {currentSlide.titleJa}
                </h3>
                <p className="text-xs sm:text-sm font-medium text-[#334155] leading-relaxed">
                  {currentSlide.explanationJa}
                </p>
              </div>

              <div
                className={`grid gap-3.5 ${
                  currentSlide.cards.length === 2
                    ? 'grid-cols-1 md:grid-cols-2'
                    : currentSlide.cards.length === 3
                      ? 'grid-cols-1 md:grid-cols-3'
                      : currentSlide.cards.length === 5
                        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5'
                        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                }`}
              >
                {currentSlide.cards.map((card) => {
                  const isPlayingCard = activeCardKo === card.ko
                  const isSignStyle = currentSlide.layout === 'signs'
                  return (
                    <button
                      key={card.ko}
                      type="button"
                      onClick={() => playCardAudio(card)}
                      className={`group rounded-2xl border-2 p-4 text-left transition-all hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between gap-3 ${
                        isPlayingCard
                          ? 'bg-[#eff6ff] border-[#1e3a8a] shadow-md'
                          : isSignStyle
                            ? 'bg-gradient-to-br from-[#0f172a] to-[#1e3a8a] border-[#1e3a8a] text-white shadow-sm'
                            : 'bg-[#f8fafd] border-[#dbe4f0] hover:border-[#2563eb] hover:bg-white'
                      }`}
                    >
                      <div className="space-y-2 w-full">
                        <div className="flex items-center justify-between gap-2">
                          {card.tagJa ? (
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-black ${
                                isSignStyle && !isPlayingCard
                                  ? 'bg-[#fde047] text-[#0f172a]'
                                  : 'bg-[#1e3a8a] text-white'
                              }`}
                            >
                              {card.tagJa}
                            </span>
                          ) : (
                            <span />
                          )}
                          <span
                            className={`w-8 h-8 rounded-full flex items-center justify-center transition ${
                              isPlayingCard
                                ? 'bg-[#d9684c] text-white scale-110'
                                : isSignStyle
                                  ? 'bg-white/15 text-[#fde047] group-hover:bg-white/25'
                                  : 'bg-white border border-[#cbd7ea] text-[#245e57] group-hover:bg-[#245e57] group-hover:text-white'
                            }`}
                          >
                            <Volume2 className="w-4 h-4" />
                          </span>
                        </div>

                        {card.pronKo ? (
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span
                              lang="ko"
                              className={`text-2xl sm:text-3xl font-black tracking-tight ${
                                isSignStyle && !isPlayingCard ? 'text-white' : 'text-[#0f172a]'
                              }`}
                            >
                              {card.ko}
                            </span>
                            <span
                              lang="ko"
                              className={`rounded-lg px-2 py-0.5 text-sm font-black ${
                                isSignStyle && !isPlayingCard
                                  ? 'bg-white/15 text-[#fde047]'
                                  : 'bg-[#fff1ed] border border-[#f5c2b3] text-[#c2410c]'
                              }`}
                            >
                              発音 [{card.pronKo}]
                            </span>
                          </div>
                        ) : (
                          <div
                            lang="ko"
                            className={`text-2xl sm:text-3xl font-black tracking-tight ${
                              isSignStyle && !isPlayingCard ? 'text-white' : 'text-[#0f172a]'
                            }`}
                          >
                            {card.ko}
                          </div>
                        )}

                        <div
                          className={`text-xs font-extrabold ${
                            isSignStyle && !isPlayingCard ? 'text-sky-200' : 'text-[#2563eb]'
                          }`}
                        >
                          [{card.kana}]
                        </div>
                      </div>

                      <p
                        className={`text-xs font-bold leading-relaxed pt-2 border-t ${
                          isSignStyle && !isPlayingCard
                            ? 'border-white/15 text-blue-50'
                            : 'border-[#e5ecf6] text-[#475569]'
                        }`}
                      >
                        {card.meaningJa}
                      </p>
                    </button>
                  )
                })}
              </div>

              <div className="rounded-2xl bg-[#fff8ed] border border-[#f2d7ad] px-4 py-3 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-[#c2410c] shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm font-bold text-[#7c2d12] leading-relaxed">
                  {currentSlide.tipJa}
                </p>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => {
                    stopGlobalAudio()
                    playUiTone('click')
                    setStageMode('writing')
                    speakWritingItem(lesson.writingItems[0])
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#245e57] hover:bg-[#1b4943] px-5 py-2.5 text-xs sm:text-sm font-black text-white shadow-xs cursor-pointer"
                >
                  <PenTool className="w-4 h-4" />
                  <span>② 原稿用紙で実際に書いてみる →</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          STAGE 2: 原稿用紙・筆順書き取り（全12課すべての文字・単語に対応）
      ===================================================================== */}
      {stageMode === 'writing' && (
        <section className="rounded-[28px] border border-[#c8d6ea] bg-[#eef3fa] p-4 sm:p-6 shadow-[0_10px_30px_rgba(30,58,138,0.07)] space-y-5">
          <div className="grid grid-cols-1 xl:grid-cols-[430px_minmax(0,1fr)] gap-6 items-start">
            {/* [左] 原稿用紙 200x200 筆順判定キャンバス */}
            <div className="rounded-3xl border border-[#c8d6ea] bg-white p-5 flex flex-col items-center space-y-4 shadow-2xs">
              <div className="w-full flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#245e57] px-3 py-1 text-xs font-black text-white">
                    {strokeIdx < glyphStrokes.length && feedback !== 'done'
                      ? `${strokeIdx + 1} / ${glyphStrokes.length} 画目`
                      : '完成！'}
                  </span>
                  <span className="text-xs font-bold text-[#64748b]">
                    反復 {Math.min(repeatCount, repeatTarget)} / {repeatTarget}回
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowGuide((g) => !g)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold border cursor-pointer ${
                      showGuide
                        ? 'bg-[#eff6ff] border-[#1e3a8a] text-[#1e3a8a]'
                        : 'bg-white border-[#c8d6ea] text-[#64748b]'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>お手本</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRepeatTarget((r) => (r === 1 ? 3 : 1))}
                    className="rounded-full bg-white border border-[#c8d6ea] px-2.5 py-1 text-xs font-extrabold text-[#1e3a8a] cursor-pointer"
                  >
                    {repeatTarget}回練習
                  </button>
                </div>
              </div>

              <div className="relative w-full max-w-[340px] aspect-square rounded-3xl border-2 border-[#375385] bg-[#fffdf9] shadow-[inset_0_2px_10px_rgba(30,58,138,0.06)] overflow-hidden touch-none select-none">
                <svg
                  ref={svgRef}
                  viewBox="0 0 200 200"
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className="w-full h-full cursor-crosshair"
                >
                  <rect x="12" y="12" width="176" height="176" rx="14" fill="none" stroke="#dbe4f0" strokeWidth="1.5" />
                  <line x1="100" y1="12" x2="100" y2="188" stroke="#e5ecf6" strokeDasharray="5 5" />
                  <line x1="12" y1="100" x2="188" y2="100" stroke="#e5ecf6" strokeDasharray="5 5" />

                  {glyphStrokes.map((d, i) => (
                    <path
                      key={`guide-${i}`}
                      ref={(el) => {
                        guidePathRefs.current[i] = el
                      }}
                      d={d}
                      fill="none"
                      stroke={
                        !showGuide
                          ? 'transparent'
                          : i === strokeIdx && feedback !== 'done'
                            ? '#93c5fd'
                            : '#e2e8f0'
                      }
                      strokeWidth="14"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ))}

                  {drawnStrokes.map((pts, i) => (
                    <path
                      key={`done-${i}`}
                      d={penPath(pts)}
                      fill="none"
                      stroke={feedback === 'done' ? '#059669' : '#0f172a'}
                      strokeWidth="13.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ))}

                  {livePoints.length > 1 && (
                    <path
                      d={penPath(livePoints)}
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="13.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {showGuide && activeStart && feedback !== 'done' && (
                    <g transform={`translate(${activeStart.x}, ${activeStart.y})`}>
                      <circle r="13" fill="#d9684c" stroke="#ffffff" strokeWidth="2.5" />
                      <text
                        y="4.5"
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="900"
                        fill="#ffffff"
                      >
                        {strokeIdx + 1}
                      </text>
                    </g>
                  )}
                </svg>
              </div>

              <div className="w-full space-y-2.5">
                {feedback === 'done' ? (
                  <div className="flex items-center justify-between rounded-2xl bg-[#ecfdf5] border border-[#6ee7b7] px-4 py-2.5 text-[#065f46]">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-black">
                      <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                      <span>バッチリ！「{writingItem.glyph}」クリア</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        selectWritingCharacter(
                          (selectedWritingIdx + 1) % lesson.writingItems.length
                        )
                      }
                      className="rounded-full bg-[#1e3a8a] px-3 py-1 text-xs font-black text-white hover:bg-[#172e6e] cursor-pointer"
                    >
                      次の文字へ →
                    </button>
                  </div>
                ) : feedback === 'retry' ? (
                  <div className="rounded-2xl bg-[#fff1ed] border border-[#f5c2b3] px-4 py-2 text-xs font-extrabold text-[#9b3f28] text-center">
                    赤い番号「{strokeIdx + 1}」の丸からもう一度なぞってみましょう！
                  </div>
                ) : (
                  <div className="rounded-2xl bg-[#f8fafd] border border-[#dbe4f0] px-4 py-2 text-xs font-bold text-[#475569] text-center">
                    赤い番号「{strokeIdx + 1}」から線に沿ってなぞって書いてください
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => speakWritingItem(writingItem)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#245e57] bg-white py-2.5 text-xs font-extrabold text-[#245e57] hover:bg-[#f0fdf4] cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>発音を聞く</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => resetWritingPad(false)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#c8d6ea] bg-white py-2.5 text-xs font-extrabold text-[#475569] hover:bg-[#eef3fa] cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>書き直す</span>
                  </button>
                </div>
              </div>
            </div>

            {/* [右] 文字詳細カード ＋ この課の書き取りリスト */}
            <div className="space-y-5">
              <div className="rounded-3xl border border-[#c8d6ea] bg-white p-5 sm:p-6 space-y-3.5 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[#eff6ff] border border-[#bfdbfe] px-3 py-1 text-xs font-black text-[#1e3a8a]">
                    {writingItem.nameJa}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakWritingItem(writingItem)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#245e57] hover:bg-[#1b4943] px-4 py-1.5 text-xs font-extrabold text-white cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>ネイティブ音声 [{writingItem.kana}]</span>
                  </button>
                </div>

                <div className="flex items-center gap-4">
                  <div
                    lang="ko"
                    className="w-20 h-20 rounded-2xl bg-[#f8fafd] border border-[#cbd7ea] flex items-center justify-center text-5xl font-black text-[#0f172a] shrink-0"
                  >
                    {writingItem.glyph}
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-extrabold text-[#0f172a]">{writingItem.hintJa}</p>
                    <p className="text-xs sm:text-sm font-black text-[#2563eb]">
                      実戦単語・表現：<span lang="ko">{writingItem.exampleWordKo}</span>
                    </p>
                    <p className="text-xs font-semibold text-[#64748b]">
                      {writingItem.exampleWordJa}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-[#c8d6ea] bg-white p-5 space-y-3.5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-[#0f172a] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#2563eb]" />
                    <span>
                      {lesson.code}の書き取り練習文字（全{lesson.writingItems.length}文字）
                    </span>
                  </h4>
                  <span className="text-xs font-extrabold text-[#1e3a8a]">
                    クリア {lessonMasteredWritingCount} / {lesson.writingItems.length}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {lesson.writingItems.map((entry, idx) => {
                    const active = idx === selectedWritingIdx
                    const isDone = masteredGlyphs.includes(entry.glyph)
                    return (
                      <button
                        key={`${lesson.id}-${entry.glyph}-${idx}`}
                        type="button"
                        onClick={() => selectWritingCharacter(idx)}
                        className={`relative rounded-2xl p-3 border text-center transition cursor-pointer ${
                          active
                            ? 'bg-[#1e3a8a] border-[#1e3a8a] text-white shadow-md -translate-y-0.5'
                            : isDone
                              ? 'bg-[#ecfdf5] border-[#6ee7b7] text-[#0f172a] hover:border-[#1e3a8a]'
                              : 'bg-[#f8fafd] border-[#dbe4f0] text-[#0f172a] hover:border-[#3b82f6]'
                        }`}
                      >
                        {isDone && (
                          <CheckCircle2
                            className={`absolute top-2 right-2 w-3.5 h-3.5 ${
                              active ? 'text-[#fde047]' : 'text-[#059669]'
                            }`}
                          />
                        )}
                        <span lang="ko" className="block text-3xl font-black leading-tight">
                          {entry.glyph}
                        </span>
                        <span
                          className={`mt-1 block text-[11px] font-bold truncate ${
                            active ? 'text-blue-100' : 'text-[#64748b]'
                          }`}
                        >
                          {entry.kana}
                        </span>
                      </button>
                    )
                  })}
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      stopGlobalAudio()
                      playUiTone('click')
                      setStageMode('quiz')
                      if (lesson.quizzes[0]) {
                        playKoreanClip(lesson.quizzes[0].audioSrc, {
                          fallbackText: lesson.quizzes[0].spokenKo,
                        })
                      }
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#d9684c] hover:bg-[#c0563b] px-5 py-2.5 text-xs sm:text-sm font-black text-white shadow-xs cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4" />
                    <span>③ 仕上げの5問チェックへ進む →</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          STAGE 3: 実戦サウンド＆組み立て5問チェック（クリアで課修了）
      ===================================================================== */}
      {stageMode === 'quiz' && (
        <section className="rounded-[28px] border border-[#c8d6ea] bg-[#eef3fa] p-4 sm:p-6 shadow-[0_10px_30px_rgba(30,58,138,0.07)]">
          {quizCompleted ? (
            <div className="rounded-3xl border-2 border-[#1e3a8a] bg-white p-6 sm:p-8 text-center space-y-5 shadow-sm max-w-2xl mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-[#eff6ff] border border-[#bfdbfe] text-[#1e3a8a] flex items-center justify-center mx-auto">
                <Award className="w-9 h-9 text-[#2563eb]" />
              </div>
              <div className="space-y-1.5">
                <span className="rounded-full bg-[#ecfdf5] border border-[#6ee7b7] px-3.5 py-1 text-xs font-black text-[#047857]">
                  🎉 {lesson.code} 修了おめでとうございます！
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-[#0f172a] pt-1">
                  {lesson.titleJa}
                </h3>
                <p className="text-sm font-bold text-[#475569]">
                  正解数：{quizScore} / {lesson.quizzes.length} 問
                </p>
                {quizScore < lesson.quizzes.length && (
                  <p className="text-sm text-[#1e3a8a]">間違えた問題はホームの「まとめて復習」で練習できます。</p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setQuizIdx(0)
                    setPickedChoice(null)
                    setQuizScore(0)
                    setQuizCompleted(false)
                    playKoreanClip(lesson.quizzes[0].audioSrc, {
                      fallbackText: lesson.quizzes[0].spokenKo,
                    })
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#cbd7ea] bg-[#f8fafd] hover:bg-[#eff6ff] px-4 py-2.5 text-xs sm:text-sm font-extrabold text-[#1e3a8a] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>もう一度挑戦する</span>
                </button>

                {nextLesson ? (
                  <button
                    type="button"
                    onClick={() => switchLesson(nextLesson.id)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#1e3a8a] hover:bg-[#172e6e] px-6 py-3 text-xs sm:text-sm font-black text-white shadow-sm cursor-pointer"
                  >
                    <span>
                      次の課（{nextLesson.code} · {nextLesson.titleJa}）へ進む
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  onGraduateToAniDrama && (
                    <button
                      type="button"
                      onClick={onGraduateToAniDrama}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#245e57] hover:bg-[#1b4943] px-6 py-3 text-xs sm:text-sm font-black text-white shadow-sm cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current text-[#fde047]" />
                      <span>次のコース「アニメドラマ」へ進む</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-[#c8d6ea] bg-white p-5 sm:p-7 space-y-5 shadow-sm max-w-3xl mx-auto">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e8eef7] pb-3.5">
                <span className="rounded-full bg-[#fff1ed] border border-[#f5c2b3] px-3.5 py-1 text-xs font-black text-[#b84e34]">
                  🎯 {lesson.code} 理解度チェック（第 {quizIdx + 1} / {lesson.quizzes.length} 問）
                </span>
                <button
                  type="button"
                  onClick={() =>
                    playKoreanClip(currentQuiz.audioSrc, {
                      fallbackText: currentQuiz.spokenKo,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#245e57] hover:bg-[#1b4943] px-4 py-2 text-xs font-black text-white shadow-2xs cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>韓国語の音声を聞く</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-base sm:text-lg font-black text-[#0f172a]">
                  {currentQuiz.promptJa}
                </h3>
                {currentQuiz.subHintJa && (
                  <p className="text-xs font-bold text-[#2563eb]">💡 {currentQuiz.subHintJa}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQuiz.choices.map((choice) => {
                  const answered = pickedChoice !== null
                  const isCorrect = choice === currentQuiz.correctChoice
                  const isPicked = choice === pickedChoice
                  return (
                    <button
                      key={choice}
                      type="button"
                      disabled={answered}
                      onClick={() => {
                        setPickedChoice(choice)
                        if (isCorrect) {
                          playUiTone('correct')
                          setQuizScore((s) => s + 1)
                        } else {
                          saveReview(currentQuiz.id, 'miss')
                          playUiTone('wrong')
                        }
                        playKoreanClip(currentQuiz.audioSrc, {
                          fallbackText: currentQuiz.spokenKo,
                        })
                      }}
                      className={`rounded-2xl border-2 p-4 text-left text-base sm:text-lg font-black transition cursor-pointer ${
                        !answered
                          ? 'bg-[#f8fafd] border-[#dbe4f0] text-[#0f172a] hover:border-[#1e3a8a] hover:bg-[#eff6ff]'
                          : isCorrect
                            ? 'bg-[#ecfdf5] border-[#10b981] text-[#065f46]'
                            : isPicked
                              ? 'bg-[#fff1ed] border-[#ef4444] text-[#991b1b]'
                              : 'bg-[#f8fafd] border-[#e2e8f0] text-[#94a3b8]'
                      }`}
                    >
                      <span lang="ko">{choice}</span>
                    </button>
                  )
                })}
              </div>

              {pickedChoice !== null && (
                <div className="rounded-2xl border border-[#bfdbfe] bg-[#eff6ff] p-4 space-y-3">
                  <div role="status" className="space-y-1">
                    <span className="text-sm font-black text-[#1e3a8a]">
                      {pickedChoice === currentQuiz.correctChoice ? '正解！' : '正解は「' + currentQuiz.correctChoice + '」です。'}
                    </span>
                    <p className="text-xs sm:text-sm font-bold text-[#1e3a8a] leading-relaxed">
                      {currentQuiz.explanationJa}
                    </p>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        if (quizIdx + 1 < lesson.quizzes.length) {
                          const nextQ = lesson.quizzes[quizIdx + 1]
                          setQuizIdx((i) => i + 1)
                          setPickedChoice(null)
                          playKoreanClip(nextQ.audioSrc, { fallbackText: nextQ.spokenKo })
                        } else {
                          markLessonCompleted(lesson.id)
                          setQuizCompleted(true)
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#1e3a8a] hover:bg-[#172e6e] px-5 py-2.5 text-xs sm:text-sm font-black text-white cursor-pointer"
                    >
                      <span>
                        {quizIdx + 1 < lesson.quizzes.length
                          ? '次の問題へ進む'
                          : '結果を見てこの課を修了する'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
