import { ReviewPanel } from './components/ReviewPanel'
import { StudioBackupPanel } from './components/StudioBackupPanel'
import { useCallback, useEffect, useState } from 'react'
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Flame,
  Menu,
  Play,
  TrendingUp,
} from 'lucide-react'
import { ChinchaBrandLogo } from './components/ChinchaBrandLogo'
import { CourseGlyphIcon, StudioSidebarNav } from './components/StudioSidebarNav'
import {
  STUDIO_COURSES,
  getCourseMeta,
  type BeginnerSubCourseId,
  type CourseLessonItem,
  type ModuleId,
} from './course-catalog'
import { playUiTone, stopGlobalAudio } from './lib/audio-player'
import { loadStudioProgress, recordLastStudied, useStudioProgress } from './lib/studio-progress'
import { AniDramaWorkspace } from './modules/ani-drama/AniDramaWorkspace'
import { BeginnerLabWorkspace } from './modules/beginner-lab/BeginnerLabWorkspace'
import { GrammarSceneWorkspace } from './modules/grammar-scene/GrammarSceneWorkspace'
import { KDramaExpressionWorkspace } from './modules/kdrama-nuance/KDramaExpressionWorkspace'
import { RealVocaWorkspace, type LinkedStepKey } from './modules/real-voca/RealVocaWorkspace'
import { TravelRoleplayWorkspace } from './modules/travel-roleplay/TravelRoleplayWorkspace'

export type { ModuleId }

function parseModuleFromHash(): ModuleId | null {
  if (typeof window === 'undefined') return null
  const raw = window.location.hash.replace(/^#/, '')
  if (
    raw === 'real-voca' ||
    raw === 'beginner-lab' ||
    raw === 'ani-drama' ||
    raw === 'travel-roleplay' ||
    raw === 'grammar-scene' ||
    raw === 'kdrama-nuance'
  ) {
    return raw
  }
  return null
}

function progressPercent(done: number, total: number) {
  return Math.min(100, Math.round(done * 1000 / Math.max(1, total)) / 10)
}

export function ChinchaNobinobiApp() {
  const progress = useStudioProgress()

  const [saveError, setSaveError] = useState(false)
  useEffect(() => {
    const warn = () => setSaveError(true)
    window.addEventListener('chincha:storage-error', warn)
    return () => window.removeEventListener('chincha:storage-error', warn)
  }, [])
  const lastNumber = (id: ModuleId, max: number) => {
    const label = String(progress.courses[id].lastLabelJa)
    const num = Number(label.match(/^(?:EP\s*)?(\d+)/)?.[1])
    return num >= 1 && num <= max ? num : 1
  }
  const [activeModule, setActiveModule] = useState<ModuleId | null>(parseModuleFromHash)
  const [beginnerSubCourse, setBeginnerSubCourse] = useState<BeginnerSubCourseId>(
    progress.lastBeginnerSub
  )
  const [aniDramaEpNumber, setAniDramaEpNumber] = useState<number>(() => lastNumber('ani-drama', 12))
  const [travelEpIdx, setTravelEpIdx] = useState<number>(() => lastNumber('travel-roleplay', 10) - 1)
  const [grammarLessonIdx, setGrammarLessonIdx] = useState<number>(() => lastNumber('grammar-scene', 24) - 1)
  const [kdramaEpNumber, setKdramaEpNumber] = useState<number>(() => lastNumber('kdrama-nuance', 12))
  const [sidebarNavSeq, setSidebarNavSeq] = useState<number>(0)
  const [vocaInitialTrack, setVocaInitialTrack] = useState<'basic' | 'step-linked'>(
    progress.lastVocaTrack
  )
  const [vocaBasicTopicId, setVocaBasicTopicId] = useState<string>(
    progress.lastVocaBasicTopicId
  )
  const [vocaLinkedStep, setVocaLinkedStep] = useState<LinkedStepKey>(
    progress.lastVocaLinkedStep
  )
  const [isSubPanelCollapsed, setIsSubPanelCollapsed] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const pushModuleHistory = useCallback((mod: ModuleId | null) => {
    if (typeof window === 'undefined') return
    if (mod) {
      if (window.location.hash !== `#${mod}`) {
        window.history.pushState({ moduleId: mod }, '', `#${mod}`)
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    } else {
      window.history.pushState({ root: true }, '', window.location.pathname + window.location.search)
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
  }, [])

  const enterModule = useCallback(
    (mod: ModuleId) => {
      stopGlobalAudio()
      playUiTone('click')
      const meta = getCourseMeta(mod)
      const firstReady = meta.sections.flatMap((s) => s.items).find((it) => it.ready)
      if (mod === 'real-voca') {
        setVocaInitialTrack('basic')
      }
      recordLastStudied({
        moduleId: mod,
        lessonTitleJa: progress.courses[mod].lastLabelJa || (firstReady
          ? `${firstReady.code} · ${firstReady.title}`
          : meta.navTitle),
        vocaTrack: mod === 'real-voca' ? 'basic' : undefined,
      })
      setActiveModule(mod)
      pushModuleHistory(mod)
    },
    [pushModuleHistory, progress.courses]
  )

  const resumeLastSession = useCallback(() => {
    stopGlobalAudio()
    playUiTone('click')
    const targetMod = progress.lastModuleId
    setBeginnerSubCourse(progress.lastBeginnerSub)
    setVocaInitialTrack(progress.lastVocaTrack)
    setVocaBasicTopicId(progress.lastVocaBasicTopicId)
    setVocaLinkedStep(progress.lastVocaLinkedStep)
    const epMatch = progress.lastLessonTitleJa.match(/EP\s*(\d+)/i)
    const lessonMatch = progress.lastLessonTitleJa.match(/(\d+)\s*課/)
    if (targetMod === 'ani-drama' && epMatch) {
      setAniDramaEpNumber(Number(epMatch[1]))
      setSidebarNavSeq((n) => n + 1)
    } else if (targetMod === 'travel-roleplay' && epMatch) {
      setTravelEpIdx(Math.max(0, Number(epMatch[1]) - 1))
      setSidebarNavSeq((n) => n + 1)
    } else if (targetMod === 'grammar-scene' && lessonMatch) {
      setGrammarLessonIdx(Math.max(0, Number(lessonMatch[1]) - 1))
      setSidebarNavSeq((n) => n + 1)
    } else if (targetMod === 'kdrama-nuance' && epMatch) {
      setKdramaEpNumber(Number(epMatch[1]))
      setSidebarNavSeq((n) => n + 1)
    }
    recordLastStudied({
      moduleId: targetMod,
      lessonTitleJa: progress.lastLessonTitleJa,
      beginnerSub: progress.lastBeginnerSub,
      vocaTrack: progress.lastVocaTrack,
      vocaBasicTopicId: progress.lastVocaBasicTopicId,
      vocaLinkedStep: progress.lastVocaLinkedStep,
    })
    setActiveModule(targetMod)
    pushModuleHistory(targetMod)
  }, [progress, pushModuleHistory])

  const selectCourseLesson = useCallback(
    (mod: ModuleId, item: CourseLessonItem) => {
      stopGlobalAudio()
      playUiTone('click')
      let nextBeg = beginnerSubCourse
      let nextTrack = vocaInitialTrack
      let nextBasicTopic = vocaBasicTopicId
      let nextLinked = vocaLinkedStep

      if (mod === 'beginner-lab' && item.beginnerSub) {
        nextBeg = item.beginnerSub
        setBeginnerSubCourse(nextBeg)
      }
      if (mod === 'ani-drama') {
        const m = item.id.match(/ani-ep(\d+)/)
        if (m) {
          setAniDramaEpNumber(Number(m[1]))
          setSidebarNavSeq((n) => n + 1)
        }
      }
      if (mod === 'travel-roleplay') {
        const m = item.id.match(/trv-ep(\d+)/)
        if (m) {
          setTravelEpIdx(Math.max(0, Number(m[1]) - 1))
          setSidebarNavSeq((n) => n + 1)
        }
      }
      if (mod === 'grammar-scene') {
        const m = item.id.match(/grm-(\d+)/)
        if (m) {
          setGrammarLessonIdx(Math.max(0, Number(m[1]) - 1))
          setSidebarNavSeq((n) => n + 1)
        }
      }
      if (mod === 'kdrama-nuance') {
        const m = item.id.match(/kd-ep(\d+)/)
        if (m) {
          setKdramaEpNumber(Number(m[1]))
          setSidebarNavSeq((n) => n + 1)
        }
      }
      if (mod === 'real-voca') {
        if (item.vocaTrack === 'basic') {
          nextTrack = 'basic'
          setVocaInitialTrack('basic')
          if (item.vocaBasicTopicId) {
            nextBasicTopic = item.vocaBasicTopicId
            setVocaBasicTopicId(item.vocaBasicTopicId)
          }
        } else if (item.vocaTrack === 'step-linked' && item.vocaLinkedStep) {
          nextTrack = 'step-linked'
          nextLinked = item.vocaLinkedStep
          setVocaInitialTrack('step-linked')
          setVocaLinkedStep(item.vocaLinkedStep)
        }
      }

      recordLastStudied({
        moduleId: mod,
        lessonTitleJa: `${item.code} · ${item.title}`,
        beginnerSub: nextBeg,
        vocaTrack: nextTrack,
        vocaBasicTopicId: nextBasicTopic,
        vocaLinkedStep: nextLinked,
      })
      setActiveModule(mod)
      pushModuleHistory(mod)
    },
    [beginnerSubCourse, pushModuleHistory, vocaBasicTopicId, vocaInitialTrack, vocaLinkedStep]
  )

  const openPreviewVocaForStep = useCallback(
    (step: LinkedStepKey) => {
      stopGlobalAudio()
      playUiTone('click')
      setVocaInitialTrack('step-linked')
      setVocaLinkedStep(step)
      const stepCourse = getCourseMeta(step)
      recordLastStudied({
        moduleId: 'real-voca',
        lessonTitleJa: `${stepCourse.orderCode}予習 · ${stepCourse.navTitle}`,
        vocaTrack: 'step-linked',
        vocaLinkedStep: step,
      })
      setActiveModule('real-voca')
      pushModuleHistory('real-voca')
    },
    [pushModuleHistory]
  )

  const exitToDashboard = useCallback(() => {
    stopGlobalAudio()
    playUiTone('click')
    setActiveModule(null)
    pushModuleHistory(null)
  }, [pushModuleHistory])

  useEffect(() => {
    const onPopState = () => {
      stopGlobalAudio()
      setActiveModule(parseModuleFromHash())
    }
    window.addEventListener('popstate', onPopState)
    window.addEventListener('hashchange', onPopState)
    return () => {
      window.removeEventListener('popstate', onPopState)
      window.removeEventListener('hashchange', onPopState)
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mobileNavOpen) {
          setMobileNavOpen(false)
          return
        }
        if (activeModule && !document.querySelector('[role="dialog"]')) {
          exitToDashboard()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeModule, exitToDashboard, mobileNavOpen])

  // Direct links and browser history bypass the dashboard navigation handlers.
  useEffect(() => {
    if (!activeModule) return
    const saved = loadStudioProgress()
    if (!saved.hasStarted || saved.lastModuleId !== activeModule) {
      recordLastStudied({ moduleId: activeModule, lessonTitleJa: saved.courses[activeModule].lastLabelJa })
    }
  }, [activeModule])

  const currentCourseMeta = activeModule ? getCourseMeta(activeModule) : null

  const resumeCourseMeta = getCourseMeta(progress.lastModuleId)
  const resumeStats = progress.courses[progress.lastModuleId]
  const resumePct = progressPercent(resumeStats.done, resumeStats.total)

  const vocaCourse = getCourseMeta('real-voca')
  const vocaStats = progress.courses['real-voca']
  const vocaPct = progressPercent(vocaStats.done, vocaStats.total)

  const mainCourses = STUDIO_COURSES.filter((c) => c.moduleId !== 'real-voca')
  const totalUnitsAll = Object.values(progress.courses).reduce((acc, c) => acc + c.total, 0)
  const doneUnitsAll = Object.values(progress.courses).reduce((acc, c) => acc + c.done, 0)
  const overallPct = progressPercent(doneUnitsAll, totalUnitsAll)
  const startedCoursesCount = Object.values(progress.courses).filter((c) => c.done > 0).length

  const ringRadius = 44
  const ringCircumference = 2 * Math.PI * ringRadius
  const ringDashOffset = ringCircumference * (1 - overallPct / 100)

  return (
    <div className="nobinobi-theme min-h-screen bg-[#f4f7fc] text-[#0f172a] font-sans flex flex-col lg:flex-row">
      {saveError && (
        <button role="alert" onClick={() => setSaveError(false)}
          className="fixed top-3 left-1/2 -translate-x-1/2 z-[200] bg-red-900 text-white rounded-xl p-3">
          学習記録を保存できませんでした。空き容量とブラウザの保存設定をご確認ください。×
        </button>
      )}
      <StudioSidebarNav
        activeModule={activeModule}
        beginnerSubCourse={beginnerSubCourse}
        aniDramaEpNumber={aniDramaEpNumber}
        travelEpIdx={travelEpIdx}
        grammarLessonIdx={grammarLessonIdx}
        kdramaEpNumber={kdramaEpNumber}
        vocaTrack={vocaInitialTrack}
        vocaBasicTopicId={vocaBasicTopicId}
        vocaLinkedStep={vocaLinkedStep}
        isSubPanelCollapsed={isSubPanelCollapsed}
        onToggleSubPanel={() => setIsSubPanelCollapsed((v) => !v)}
        onGoHome={exitToDashboard}
        onSelectCourse={enterModule}
        onSelectLesson={selectCourseLesson}
        onOpenPreviewVoca={openPreviewVocaForStep}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* 상단 슬림 컨텍스트 바 */}
        <header className="sticky top-0 z-30 h-14 flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 bg-white/95 backdrop-blur-md border-b border-[#dbe4f0]">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="コース目次を開く"
              className="lg:hidden inline-flex items-center gap-1.5 rounded-lg border border-[#c8d6ea] bg-[#eff6ff] px-2.5 py-1.5 text-xs font-extrabold text-[#1e3a8a] cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" />
              <span>コース目次</span>
            </button>

            {activeModule === null ? (
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="lg:hidden shrink-0">
                  <ChinchaBrandLogo theme="light" />
                </div>
                <span className="hidden lg:inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1e3a8a]">
                  <TrendingUp className="w-3.5 h-3.5 text-[#2563eb]" />
                  <span>マイ学習ホーム（続きから再開 ＆ 学習進捗）</span>
                </span>
              </div>
            ) : (
              <nav aria-label="現在位置" className="flex items-center gap-2 min-w-0 text-xs sm:text-[13px]">
                <button
                  type="button"
                  onClick={exitToDashboard}
                  className="font-bold text-[#64748b] hover:text-[#1e3a8a] transition cursor-pointer shrink-0"
                >
                  ホーム
                </button>
                <span className="text-[#cbd5e1] select-none">/</span>
                <span className="rounded-md bg-[#eff6ff] border border-[#bfdbfe] px-2 py-0.5 font-mono text-[11px] font-black text-[#1e3a8a] shrink-0">
                  {currentCourseMeta?.orderCode}
                </span>
                <h1 className="font-black text-[#0f172a] truncate">
                  {currentCourseMeta?.fullTitle}
                </h1>
              </nav>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {currentCourseMeta?.linkedPreviewStep && (
              <button
                type="button"
                onClick={() => openPreviewVocaForStep(currentCourseMeta.linkedPreviewStep!)}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#375385] bg-[#eff6ff] hover:bg-[#dbeafe] px-3.5 py-1 text-xs font-black text-[#1e3a8a] transition cursor-pointer"
              >
                <BookOpenCheck className="w-3.5 h-3.5" />
                <span>単語の予習</span>
              </button>
            )}
          </div>
        </header>

        {/* ===================================================================
            [FOCUSED HOME VIEW] 산뜻한 스카이·인디고 톤의 「이어서 시작 + 비주얼 진척도」
        =================================================================== */}
        {activeModule === null ? (
          <main className="flex-1 w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8 pb-16 space-y-6">
            {/* 1. 메인 포커스 카드: 이어서 학습 시작하기 */}
            <section
              aria-label="続きから学習を再開"
              className="rounded-[28px] border border-[#c8d6ea] bg-white shadow-[0_10px_30px_rgba(30,58,138,0.07)] overflow-hidden"
            >
              <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] items-stretch">
                <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eff6ff] border border-[#bfdbfe] px-3 py-1 text-xs font-black text-[#1e3a8a]">
                        <Flame className="w-3.5 h-3.5 text-[#d9684c] fill-[#d9684c]" />
                        <span>
                          {progress.hasStarted ? '前回のレッスン' : 'はじめての方はこちら'}
                        </span>
                      </span>
                      <span className="rounded-full bg-[#fde047] px-2.5 py-0.5 font-mono text-[11px] font-black text-[#0f172a]">
                        COURSE {resumeCourseMeta.orderCode} · {resumeCourseMeta.levelTag}
                      </span>
                    </div>

                    <div>
                      <h2 className="text-xl sm:text-2xl font-black text-[#0f172a] tracking-tight leading-snug">
                        {resumeCourseMeta.navTitle}
                      </h2>
                      <p className="mt-1 text-sm font-extrabold text-[#2563eb]">
                        {progress.lastLessonTitleJa}
                      </p>
                    </div>

                    <div className="pt-1 space-y-1.5 max-w-md">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#64748b]">このコースの学習進捗</span>
                        <span className="font-mono font-black text-[#1e3a8a]">
                          {resumeStats.done} / {resumeStats.total} ({resumePct}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#e8effa] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#1e3a8a] to-[#3b82f6] transition-all duration-500"
                          style={{ width: `${resumePct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={resumeLastSession}
                      className="inline-flex items-center gap-2.5 rounded-2xl bg-[#1e3a8a] hover:bg-[#172e6e] px-6 py-3.5 text-sm sm:text-base font-black text-white shadow-[0_8px_20px_rgba(30,58,138,0.22)] transition hover:-translate-y-0.5 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current text-[#fde047]" />
                      <span>
                        {progress.hasStarted ? '学習を再開する' : '最初のレッスンを始める'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    {resumeCourseMeta.linkedPreviewStep && (
                      <button
                        type="button"
                        onClick={() => openPreviewVocaForStep(resumeCourseMeta.linkedPreviewStep!)}
                        className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#375385] bg-[#eff6ff] hover:bg-[#dbeafe] px-4 py-3 text-xs sm:text-sm font-black text-[#1e3a8a] transition cursor-pointer"
                      >
                        <BookOpenCheck className="w-4 h-4 text-[#2563eb]" />
                        <span>単語を予習する</span>
                      </button>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  aria-label={resumeCourseMeta.navTitle + 'を開く'}
                  onClick={resumeLastSession}
                  className="relative min-h-[200px] md:min-h-full bg-[#eef3fa] overflow-hidden cursor-pointer group border-t md:border-t-0 md:border-l border-[#dbe4f0]"
                >
                  <img
                    src={resumeCourseMeta.thumbSrc}
                    alt={resumeCourseMeta.navTitle}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-[#0f172a]/70 via-transparent to-transparent" />
                  <span className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white">
                    <span className="rounded-full bg-[#1e3a8a]/90 backdrop-blur-xs border border-white/25 px-3 py-1 text-[11px] font-black">
                      {resumeCourseMeta.countBadge}
                    </span>
                    <span className="w-10 h-10 rounded-full bg-white text-[#1e3a8a] flex items-center justify-center shadow-lg group-hover:scale-108 transition-transform">
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </span>
                  </span>
                </button>
              </div>
            </section>

            <ReviewPanel />

            {/* 2. 비주얼 학습 진척도 대시보드 (이미지 2의 산뜻한 #eef3fa + 순백 카드 톤) */}
            <section
              aria-label="マイ学習進捗"
              className="rounded-[28px] border border-[#c8d6ea] bg-[#eef3fa] p-5 sm:p-7 shadow-[0_10px_30px_rgba(30,58,138,0.06)] space-y-5"
            >
              {/* 상단: 순백색 원형 종합 달성률 링 카드 */}
              <div className="rounded-3xl border border-[#dbe4f0] bg-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-2xs">
                <div className="flex items-center gap-5">
                  <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                    <svg className="w-24 h-24 -rotate-90" viewBox="0 0 104 104">
                      <circle
                        cx="52"
                        cy="52"
                        r={ringRadius}
                        fill="none"
                        stroke="#e8effa"
                        strokeWidth="10"
                      />
                      <circle
                        cx="52"
                        cy="52"
                        r={ringRadius}
                        fill="none"
                        stroke="#1e3a8a"
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={ringCircumference}
                        strokeDashoffset={ringDashOffset}
                        className="transition-all duration-700"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="font-mono text-xl font-black text-[#1e3a8a] leading-none">
                        {overallPct}%
                      </span>
                      <span className="text-[10px] font-bold text-[#64748b] mt-1">全体進捗</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#375385] px-3 py-0.5 text-[11px] font-black text-white">
                      MY PROGRESS
                    </div>
                    <h3 className="text-lg sm:text-xl font-black text-[#0f172a] tracking-tight">
                      学習の進み具合
                    </h3>
                    <p className="text-xs sm:text-[13px] font-semibold text-[#64748b]">
                      下のカードからコースを選べます。
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
                  <div className="rounded-2xl bg-[#f8fafd] border border-[#dbe4f0] px-3.5 py-2.5 text-center">
                    <span className="block font-mono text-base sm:text-lg font-black text-[#1e3a8a]">
                      {vocaStats.done}
                      <span className="text-xs font-bold text-[#64748b]">/{vocaStats.total}</span>
                    </span>
                    <span className="block text-[10px] font-bold text-[#475569]">学習済み単語</span>
                  </div>
                  <div className="rounded-2xl bg-[#f8fafd] border border-[#dbe4f0] px-3.5 py-2.5 text-center">
                    <span className="block font-mono text-base sm:text-lg font-black text-[#245e57]">
                      {doneUnitsAll}
                      <span className="text-xs font-bold text-[#64748b]">/{totalUnitsAll}</span>
                    </span>
                    <span className="block text-[10px] font-bold text-[#475569]">完了ユニット</span>
                  </div>
                  <div className="rounded-2xl bg-[#f8fafd] border border-[#dbe4f0] px-3.5 py-2.5 text-center">
                    <span className="block font-mono text-base sm:text-lg font-black text-[#d9684c]">
                      {startedCoursesCount}
                      <span className="text-xs font-bold text-[#64748b]">/6</span>
                    </span>
                    <span className="block text-[10px] font-bold text-[#475569]">進捗のあるコース</span>
                  </div>
                </div>
              </div>

              {/* 최상단 병행 트랙: 実戦ボカ (입문 위 최우선 배치) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <span className="font-mono text-[11px] font-extrabold tracking-[0.07em] text-[#1e3a8a] uppercase">
                    単語学習
                  </span>
                  <span className="text-[11px] font-bold text-[#475569]">
                    基本180語 ＋ 予習524語
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => enterModule('real-voca')}
                  className="group w-full rounded-2xl border-2 border-[#c8d6ea] bg-white hover:border-[#1e3a8a] p-4 text-left shadow-2xs transition cursor-pointer"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-[#1e3a8a] text-white flex items-center justify-center shrink-0">
                        <CourseGlyphIcon moduleId="real-voca" className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-[#eff6ff] px-2 py-0.5 font-mono text-[11px] font-black text-[#1e3a8a]">
                            {vocaCourse.orderCode}
                          </span>
                          <h4 className="text-sm sm:text-[15px] font-black text-[#0f172a] truncate">
                            {vocaCourse.navTitle}
                          </h4>
                          <span className="rounded-full bg-[#fde047] px-2 py-0.5 text-[10px] font-black text-[#0f172a] shrink-0">
                            704語収録
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-[#64748b] truncate mt-0.5">
                          {vocaStats.lastLabelJa}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 sm:w-64 shrink-0">
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between font-mono text-[11px] font-extrabold text-[#1e3a8a]">
                          <span>{vocaPct}%</span>
                          <span>
                            {vocaStats.done}/{vocaStats.total}語
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[#eef3fa] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#2563eb] transition-all duration-500"
                            style={{ width: `${vocaPct}%` }}
                          />
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#1e3a8a] group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </div>
                  </div>
                </button>
              </div>

              {/* 메인 1본선 5단계 비주얼 프로그레스 카드 (01 → 05) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <span className="font-mono text-[11px] font-extrabold tracking-[0.07em] text-[#375385] uppercase">
                    MAIN CURRICULUM · 01 → 05 ステップ進捗
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {mainCourses.map((course) => {
                    const st = progress.courses[course.moduleId]
                    const pct = progressPercent(st.done, st.total)
                    const isCurrent = progress.hasStarted && progress.lastModuleId === course.moduleId
                    const isDone = pct >= 100

                    return (
                      <button
                        key={course.moduleId}
                        type="button"
                        onClick={() => enterModule(course.moduleId)}
                        className={`group rounded-2xl border-2 p-4 text-left transition-all hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between gap-4 bg-white ${
                          isCurrent
                            ? 'border-[#1e3a8a] shadow-[0_8px_22px_rgba(30,58,138,0.12)]'
                            : 'border-[#dbe4f0] hover:border-[#3b82f6]'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-0.5 font-mono text-[11px] font-black ${
                                isCurrent
                                  ? 'bg-[#1e3a8a] text-white'
                                  : 'bg-[#eff6ff] text-[#1e3a8a]'
                              }`}
                            >
                              {course.orderCode}
                            </span>

                            {isDone ? (
                              <CheckCircle2 className="w-4 h-4 text-[#10b981]" />
                            ) : isCurrent ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#d9684c]">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#d9684c] animate-pulse" />
                                学習中
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold text-[#64748b]">
                                {course.levelTag}
                              </span>
                            )}
                          </div>

                          <h4 className="text-sm font-black text-[#0f172a] group-hover:text-[#1e3a8a] leading-snug">
                            {course.navTitle}
                          </h4>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between font-mono text-[11px]">
                            <span className="font-bold text-[#1e3a8a]">{pct}%</span>
                            <span className="text-[#64748b]">
                              {st.done}/{st.total}
                            </span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-[#eef3fa] overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                isDone
                                  ? 'bg-[#10b981]'
                                  : st.done > 0
                                    ? 'bg-[#2563eb]'
                                    : 'bg-transparent'
                              }`}
                              style={{ width: st.done > 0 ? `${pct}%` : '0%' }}
                            />
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
              <StudioBackupPanel progress={progress} />
            </section>
          </main>
        ) : (
          <main className="flex-1 w-full max-w-[1580px] mx-auto px-3 sm:px-5 lg:px-7 py-4 sm:py-5">
            {activeModule === 'beginner-lab' && (
              <BeginnerLabWorkspace
                key={beginnerSubCourse}
                activeCourse={beginnerSubCourse}
                onGraduateToAniDrama={() => enterModule('ani-drama')}
                onChangeCourse={(next) => {
                  setBeginnerSubCourse(next)
                  const begMeta = getCourseMeta('beginner-lab')
                  const found = begMeta.sections
                    .flatMap((s) => s.items)
                    .find((it) => it.beginnerSub === next)
                  recordLastStudied({
                    moduleId: 'beginner-lab',
                    lessonTitleJa: found
                      ? `${found.code} · ${found.title}`
                      : '01課 · ハングルのしくみ＆基本母音10字',
                    beginnerSub: next,
                  })
                }}
              />
            )}
            {activeModule === 'ani-drama' && (
              <AniDramaWorkspace
                key={`ani-${sidebarNavSeq}`}
                activeEpisodeNumber={aniDramaEpNumber}
                onChangeEpisodeNumber={(epNo) => {
                  setAniDramaEpNumber(epNo)
                  const meta = getCourseMeta('ani-drama')
                  const found = meta.sections
                    .flatMap((s) => s.items)
                    .find((it) => it.id === `ani-ep${String(epNo).padStart(2, '0')}`)
                  recordLastStudied({
                    moduleId: 'ani-drama',
                    lessonTitleJa: found ? `${found.code} · ${found.title}` : `EP ${String(epNo).padStart(2, '0')}`,
                  })
                }}
              />
            )}
            {activeModule === 'real-voca' && (
              <RealVocaWorkspace
                key={`${vocaInitialTrack}-${vocaBasicTopicId}-${vocaLinkedStep}`}
                initialTrack={vocaInitialTrack}
                initialBasicTopicId={vocaBasicTopicId}
                initialLinkedStep={vocaLinkedStep}
                initialLinkedSetIndex={
                  vocaLinkedStep === 'travel-roleplay' ? travelEpIdx
                    : vocaLinkedStep === 'ani-drama' ? aniDramaEpNumber - 1
                    : vocaLinkedStep === 'kdrama-nuance' ? kdramaEpNumber - 1
                    : grammarPreviewIndex(grammarLessonIdx)
                }
                onEnterLinkedStep={(step, index) => {
                  const prefix = { 'travel-roleplay': 'trv-ep', 'ani-drama': 'ani-ep',
                    'kdrama-nuance': 'kd-ep', 'grammar-scene': 'grm-' }[step]
                  const lesson = step !== 'grammar-scene' ? index + 1
                    : index === grammarPreviewIndex(grammarLessonIdx) ? grammarLessonIdx + 1
                    : [1, 2, 7, 13, 19][index]
                  const item = getCourseMeta(step).sections.flatMap((section) => section.items)
                    .find((entry) => entry.id === prefix + String(lesson).padStart(2, '0'))
                  if (item) selectCourseLesson(step, item)
                  else enterModule(step)
                }}
                onTrackStateChange={(track, step, basicTopicId) => {
                  setVocaInitialTrack(track)
                  setVocaLinkedStep(step)
                  if (basicTopicId) setVocaBasicTopicId(basicTopicId)
                  const stepMeta = getCourseMeta(step)
                  const vocaMeta = getCourseMeta('real-voca')
                  const foundTopic = vocaMeta.sections
                    .flatMap((s) => s.items)
                    .find((it) => it.vocaBasicTopicId === (basicTopicId ?? vocaBasicTopicId))
                  recordLastStudied({
                    moduleId: 'real-voca',
                    lessonTitleJa:
                      track === 'basic'
                        ? foundTopic
                          ? `${foundTopic.code} · ${foundTopic.title}`
                          : '図鑑 01 · 果物屋・マートの果物コーナー'
                        : `${stepMeta.orderCode}予習 · ${stepMeta.navTitle}`,
                    vocaTrack: track,
                    vocaBasicTopicId: basicTopicId ?? vocaBasicTopicId,
                    vocaLinkedStep: step,
                  })
                }}
              />
            )}
            {activeModule === 'travel-roleplay' && (
              <TravelRoleplayWorkspace
                key={`trv-${sidebarNavSeq}`}
                activeEpisodeIndex={travelEpIdx}
                onOpenGrammar={(lesson) => {
                  const item = getCourseMeta('grammar-scene').sections
                    .flatMap((section) => section.items)
                    .find((entry) => entry.id === 'grm-' + String(lesson).padStart(2, '0'))
                  if (item) selectCourseLesson('grammar-scene', item)
                }}
                onChangeEpisodeIndex={(idx) => {
                  setTravelEpIdx(idx)
                  const meta = getCourseMeta('travel-roleplay')
                  const found = meta.sections
                    .flatMap((s) => s.items)
                    .find((it) => it.id === `trv-ep${String(idx + 1).padStart(2, '0')}`)
                  recordLastStudied({
                    moduleId: 'travel-roleplay',
                    lessonTitleJa: found ? `${found.code} · ${found.title}` : `EP ${String(idx + 1).padStart(2, '0')}`,
                  })
                }}
              />
            )}
            {activeModule === 'grammar-scene' && (
              <GrammarSceneWorkspace
                key={`grm-${sidebarNavSeq}`}
                activeLessonIndex={grammarLessonIdx}
                onChangeLessonIndex={(idx) => {
                  setGrammarLessonIdx(idx)
                  const meta = getCourseMeta('grammar-scene')
                  const found = meta.sections
                    .flatMap((s) => s.items)
                    .find((it) => it.id === `grm-${String(idx + 1).padStart(2, '0')}`)
                  recordLastStudied({
                    moduleId: 'grammar-scene',
                    lessonTitleJa: found ? `${found.code} · ${found.title}` : `${String(idx + 1).padStart(2, '0')}課`,
                  })
                }}
              />
            )}
            {activeModule === 'kdrama-nuance' && (
              <KDramaExpressionWorkspace
                key={`kd-${sidebarNavSeq}`}
                activeEpisodeNumber={kdramaEpNumber}
                onChangeEpisodeNumber={(epNo) => {
                  setKdramaEpNumber(epNo)
                  const meta = getCourseMeta('kdrama-nuance')
                  const found = meta.sections
                    .flatMap((s) => s.items)
                    .find((it) => it.id === `kd-ep${String(epNo).padStart(2, '0')}`)
                  recordLastStudied({
                    moduleId: 'kdrama-nuance',
                    lessonTitleJa: found ? `${found.code} · ${found.title}` : `EP ${String(epNo).padStart(2, '0')}`,
                  })
                }}
              />
            )}
          </main>
        )}
      </div>
    </div>
  )
}


// Lesson 1 has a dedicated pack. The other four packs are chapter reviews.
function grammarPreviewIndex(lessonIndex: number) {
  return lessonIndex === 0 ? 0 : Math.floor(lessonIndex / 6) + 1
}
