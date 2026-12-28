import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  BookOpenCheck,
  ChevronRight,
  Clapperboard,
  Compass,
  Film,
  Home,
  Lock,
  MessageSquareText,
  PanelLeftClose,
  PanelLeftOpen,
  PenTool,
  Search,
  X,
} from 'lucide-react'
import {
  COURSE_GROUP_HEADERS,
  STUDIO_COURSES,
  getCourseMeta,
  type BeginnerSubCourseId,
  type CourseLessonItem,
  type ModuleId,
} from '../course-catalog'
import type { LinkedStepKey } from '../modules/real-voca/RealVocaWorkspace'
import { ChinchaBrandLogo } from './ChinchaBrandLogo'

export interface StudioSidebarNavProps {
  activeModule: ModuleId | null
  beginnerSubCourse: BeginnerSubCourseId
  aniDramaEpNumber: number
  travelEpIdx: number
  grammarLessonIdx: number
  kdramaEpNumber: number
  vocaTrack: 'basic' | 'step-linked'
  vocaBasicTopicId: string
  vocaLinkedStep: LinkedStepKey
  isSubPanelCollapsed: boolean
  onToggleSubPanel: () => void
  onGoHome: () => void
  onSelectCourse: (moduleId: ModuleId) => void
  onSelectLesson: (moduleId: ModuleId, item: CourseLessonItem) => void
  onOpenPreviewVoca: (step: LinkedStepKey) => void
  mobileOpen: boolean
  onCloseMobile: () => void
}

export function CourseGlyphIcon({
  moduleId,
  className = 'w-4 h-4',
}: {
  moduleId: ModuleId
  className?: string
}) {
  switch (moduleId) {
    case 'beginner-lab':
      return <PenTool className={className} />
    case 'ani-drama':
      return <Clapperboard className={className} />
    case 'travel-roleplay':
      return <Compass className={className} />
    case 'grammar-scene':
      return <MessageSquareText className={className} />
    case 'kdrama-nuance':
      return <Film className={className} />
    case 'real-voca':
      return <BookOpenCheck className={className} />
  }
}

export function StudioSidebarNav({
  activeModule,
  beginnerSubCourse,
  aniDramaEpNumber,
  travelEpIdx,
  grammarLessonIdx,
  kdramaEpNumber,
  vocaTrack,
  vocaBasicTopicId,
  vocaLinkedStep,
  isSubPanelCollapsed,
  onToggleSubPanel,
  onGoHome,
  onSelectCourse,
  onSelectLesson,
  onOpenPreviewVoca,
  mobileOpen,
  onCloseMobile,
}: StudioSidebarNavProps) {
  const [query, setQuery] = useState('')
  const [lockedNotice, setLockedNotice] = useState<string | null>(null)
  const searchInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement | null)?.isContentEditable) {
        return
      }
      if (searchInputRef.current) {
        e.preventDefault()
        searchInputRef.current.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    if (!lockedNotice) return
    const t = window.setTimeout(() => setLockedNotice(null), 2600)
    return () => window.clearTimeout(t)
  }, [lockedNotice])

  const trimmedQuery = query.trim().toLowerCase()

  const searchMatches = useMemo(() => {
    if (!trimmedQuery) return []
    const results: Array<{
      moduleId: ModuleId
      courseCode: string
      courseTitle: string
      item?: CourseLessonItem
    }> = []

    for (const c of STUDIO_COURSES) {
      const courseHit =
        c.navTitle.toLowerCase().includes(trimmedQuery) ||
        c.fullTitle.toLowerCase().includes(trimmedQuery) ||
        c.oneLineDesc.toLowerCase().includes(trimmedQuery) ||
        c.orderCode.toLowerCase().includes(trimmedQuery)
      if (courseHit) {
        results.push({
          moduleId: c.moduleId,
          courseCode: c.orderCode,
          courseTitle: c.navTitle,
        })
      }
      for (const sec of c.sections) {
        for (const item of sec.items) {
          if (
            item.title.toLowerCase().includes(trimmedQuery) ||
            item.code.toLowerCase().includes(trimmedQuery)
          ) {
            results.push({
              moduleId: c.moduleId,
              courseCode: c.orderCode,
              courseTitle: c.navTitle,
              item,
            })
          }
        }
      }
    }
    return results.slice(0, 12)
  }, [trimmedQuery])

  const isLessonActive = (moduleId: ModuleId, item: CourseLessonItem): boolean => {
    if (activeModule !== moduleId) return false
    if (moduleId === 'beginner-lab') {
      return item.beginnerSub === beginnerSubCourse
    }
    if (moduleId === 'ani-drama') {
      return item.id === `ani-ep${String(aniDramaEpNumber).padStart(2, '0')}`
    }
    if (moduleId === 'travel-roleplay') {
      return item.id === `trv-ep${String(travelEpIdx + 1).padStart(2, '0')}`
    }
    if (moduleId === 'grammar-scene') {
      return item.id === `grm-${String(grammarLessonIdx + 1).padStart(2, '0')}`
    }
    if (moduleId === 'kdrama-nuance') {
      return item.id === `kd-ep${String(kdramaEpNumber).padStart(2, '0')}`
    }
    if (moduleId === 'real-voca') {
      if (item.vocaTrack === 'basic') {
        return vocaTrack === 'basic' && item.vocaBasicTopicId === vocaBasicTopicId
      }
      if (item.vocaTrack === 'step-linked') {
        return vocaTrack === 'step-linked' && item.vocaLinkedStep === vocaLinkedStep
      }
      return false
    }
    return item.ready
  }

  const handleLessonClick = (moduleId: ModuleId, item: CourseLessonItem) => {
    if (!item.ready) {
      setLockedNotice(`「${item.code} ${item.title}」はサンプル枠組み承認後に順次公開されます`)
      return
    }
    setLockedNotice(null)
    setQuery('')
    onSelectLesson(moduleId, item)
    onCloseMobile()
  }

  // ===========================================================================
  // MODE A (Home): Crisp Airy White + Royal Indigo 1-Column Sidebar (252px)
  // ===========================================================================
  const renderHomeSingleSidebar = (isMobileDrawer = false) => (
    <div className="flex h-full flex-col bg-white text-[#0f172a] select-none">
      {/* Top Brand Header */}
      <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-3 border-b border-[#e2eaf4]">
        <button
          type="button"
          onClick={() => {
            onGoHome()
            onCloseMobile()
          }}
          className="text-left bg-transparent border-0 p-0 cursor-pointer"
        >
          <ChinchaBrandLogo theme="light" />
        </button>
        {isMobileDrawer && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="メニューを閉じる"
            className="rounded-lg p-1.5 text-[#64748b] hover:bg-[#eff6ff] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Quick Find Bar */}
      <div className="px-3 pt-3 pb-2">
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-[#64748b] absolute left-2.5 pointer-events-none" />
          <input
            ref={isMobileDrawer ? undefined : searchInputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="コース・レッスン検索..."
            className="w-full rounded-lg border border-[#cbd7ea] bg-[#f8fafd] pl-8 pr-8 py-1.5 text-xs font-medium text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#2563eb] focus:bg-white focus:outline-none transition"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2 text-[#64748b] hover:text-[#0f172a] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-2 rounded border border-[#d4dfef] bg-white px-1.5 py-0.2 text-[10px] font-mono font-bold text-[#64748b]">
              /
            </kbd>
          )}
        </div>
      </div>

      {/* Scrollable Navigation Body */}
      <nav aria-label="コース一覧ナビゲーション" className="flex-1 overflow-y-auto px-3 py-1.5 space-y-4">
        {trimmedQuery ? (
          <div className="space-y-1">
            <p className="px-2 py-1 text-[10px] font-bold tracking-[0.07em] text-[#64748b] uppercase">
              SEARCH RESULTS ({searchMatches.length})
            </p>
            {searchMatches.length === 0 ? (
              <p className="px-2.5 py-4 text-xs text-[#64748b]">
                一致するコース・レッスンが見つかりません。
              </p>
            ) : (
              searchMatches.map((hit, idx) => (
                <button
                  key={`${hit.moduleId}-${hit.item?.id ?? 'root'}-${idx}`}
                  type="button"
                  onClick={() => {
                    if (hit.item) {
                      handleLessonClick(hit.moduleId, hit.item)
                    } else {
                      setQuery('')
                      onSelectCourse(hit.moduleId)
                      onCloseMobile()
                    }
                  }}
                  className="w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs hover:bg-[#eff6ff] transition cursor-pointer"
                >
                  <div className="min-w-0">
                    <span className="block text-[10px] font-mono font-bold text-[#2563eb]">
                      {hit.courseCode} · {hit.courseTitle}
                    </span>
                    <span className="block font-bold text-[#0f172a] truncate">
                      {hit.item ? `${hit.item.code} ${hit.item.title}` : `${hit.courseTitle} を開く`}
                    </span>
                  </div>
                  {hit.item && !hit.item.ready ? (
                    <Lock className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-[#64748b] shrink-0" />
                  )}
                </button>
              ))
            )}
          </div>
        ) : (
          <>
            {/* Overview Home Link */}
            <div>
              <button
                type="button"
                onClick={() => {
                  onGoHome()
                  onCloseMobile()
                }}
                className={`w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] transition cursor-pointer ${
                  activeModule === null
                    ? 'bg-[#1e3a8a] font-extrabold text-white shadow-xs'
                    : 'font-semibold text-[#334155] hover:bg-[#eff6ff] hover:text-[#1e3a8a]'
                }`}
              >
                <Home className={`w-4 h-4 shrink-0 ${activeModule === null ? 'text-[#fde047]' : 'text-[#2563eb]'}`} />
                <span className="truncate">マイ学習ホーム</span>
              </button>
            </div>

            {/* Grouped Course Sections */}
            {COURSE_GROUP_HEADERS.map((grp) => {
              const courses = STUDIO_COURSES.filter((c) => c.group === grp.key)
              return (
                <div key={grp.key} className="pt-3 border-t border-[#e8eef7] space-y-1">
                  <div className="px-2 pb-1">
                    <span className="block text-[10px] font-extrabold tracking-[0.08em] text-[#2563eb] uppercase font-mono">
                      {grp.codeLabel}
                    </span>
                    <span className="block text-[11px] font-bold text-[#64748b]">
                      {grp.jaLabel}
                    </span>
                  </div>

                  {courses.map((course) => {
                    const isActive = activeModule === course.moduleId
                    return (
                      <button
                        key={course.moduleId}
                        type="button"
                        onClick={() => {
                          onSelectCourse(course.moduleId)
                          onCloseMobile()
                        }}
                        className={`group w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition cursor-pointer ${
                          isActive
                            ? 'bg-[#eff6ff] text-[#1e3a8a] font-extrabold'
                            : 'text-[#334155] font-semibold hover:bg-[#f3f7fd] hover:text-[#1e3a8a]'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border transition ${
                            isActive
                              ? 'bg-[#1e3a8a] border-[#1e3a8a] text-white'
                              : 'bg-[#f8fafd] border-[#cbd7ea] text-[#375385] group-hover:border-[#3b82f6] group-hover:bg-[#eff6ff]'
                          }`}
                        >
                          <CourseGlyphIcon moduleId={course.moduleId} className="w-3.5 h-3.5" />
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[11px] font-extrabold text-[#2563eb]">
                              {course.orderCode}
                            </span>
                            <span className="text-[13px] truncate">{course.navTitle}</span>
                          </div>
                        </div>

                        <span className="rounded-md bg-[#eef3fa] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#375385] shrink-0">
                          {course.countBadge}
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#94a3b8] group-hover:text-[#1e3a8a] shrink-0 transition-transform group-hover:translate-x-0.5" />
                      </button>
                    )
                  })}
                </div>
              )
            })}
          </>
        )}

        {lockedNotice && (
          <div className="rounded-xl border border-[#f2d7ad] bg-[#fff8ed] px-3 py-2 text-[11px] font-bold text-[#9a3412] leading-snug">
            {lockedNotice}
          </div>
        )}
      </nav>
    </div>
  )

  // ===========================================================================
  // MODE B (Inside Course): Supabase 2-Tier Rail (72px) + Sub-Panel (244px) in Fresh Sky/Indigo
  // ===========================================================================
  const renderCourseTwoTierSidebar = (isMobileDrawer = false) => {
    const currentCourse = getCourseMeta(activeModule ?? 'beginner-lab')
    const showSubPanel = isMobileDrawer || !isSubPanelCollapsed

    return (
      <div className="flex h-full bg-white text-[#0f172a] select-none">
        {/* TIER 1: Slim Icon + Short Label Rail (72px) */}
        <div className="w-[72px] shrink-0 flex flex-col items-center justify-between border-r border-[#dbe4f0] bg-[#eef3fa] py-3 px-1.5">
          <div className="w-full flex flex-col items-center space-y-1.5">
            {/* Home Button */}
            <button
              type="button"
              onClick={() => {
                onGoHome()
                onCloseMobile()
              }}
              title="マイ学習ホームへ戻る"
              className="w-full flex flex-col items-center justify-center gap-1 rounded-xl py-2 px-1 text-[#475569] hover:bg-white hover:text-[#1e3a8a] transition cursor-pointer"
            >
              <span className="w-8 h-8 rounded-xl bg-white border border-[#c8d6ea] flex items-center justify-center shadow-2xs text-[#1e3a8a]">
                <Home className="w-4 h-4" />
              </span>
              <span className="text-[10px] font-extrabold leading-none">ホーム</span>
            </button>

            <div className="w-9 border-t border-[#cfdced] my-1" />

            {/* Real-Voca at the very top (above 01 入門), followed by 01..05 main courses */}
            {STUDIO_COURSES.map((c) => {
              const active = c.moduleId === activeModule
              const isFirstMainCourse = c.moduleId === 'beginner-lab'
              return (
                <React.Fragment key={c.moduleId}>
                  {isFirstMainCourse && <div className="w-9 border-t border-[#cfdced] my-1" />}
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCourse(c.moduleId)
                    }}
                    title={c.fullTitle}
                    className={`w-full flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 px-1 transition cursor-pointer ${
                      active
                        ? 'bg-white text-[#1e3a8a] shadow-2xs'
                        : 'text-[#475569] hover:bg-white/70 hover:text-[#1e3a8a]'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-xl flex items-center justify-center transition ${
                        active
                          ? 'bg-[#1e3a8a] text-white shadow-xs'
                          : 'bg-white border border-[#cbd7ea] text-[#375385]'
                      }`}
                    >
                      <CourseGlyphIcon moduleId={c.moduleId} className="w-4 h-4" />
                    </span>
                    <span
                      className={`text-[10px] leading-tight tracking-tight truncate max-w-full ${
                        active ? 'font-black text-[#1e3a8a]' : 'font-bold'
                      }`}
                    >
                      {c.railLabel}
                    </span>
                  </button>
                </React.Fragment>
              )
            })}
          </div>

          {!isMobileDrawer && (
            <div className="w-full flex flex-col items-center gap-1 pt-2 border-t border-[#cfdced]">
              <button
                type="button"
                onClick={onToggleSubPanel}
                title={isSubPanelCollapsed ? '目次パネルを開く' : '目次パネルを閉じて画面を広げる'}
                className="w-full flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[#475569] hover:bg-white hover:text-[#1e3a8a] transition cursor-pointer"
              >
                {isSubPanelCollapsed ? (
                  <PanelLeftOpen className="w-4 h-4" />
                ) : (
                  <PanelLeftClose className="w-4 h-4" />
                )}
                <span className="text-[9px] font-bold">
                  {isSubPanelCollapsed ? '目次開く' : '目次閉じる'}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* TIER 2: Supabase-style Grouped Curriculum Panel (244px) */}
        {showSubPanel && (
          <div className="w-[244px] shrink-0 flex flex-col h-full bg-white">
            {/* Top Panel Title Header */}
            <div className="px-4 pt-4 pb-3 border-b border-[#e5ecf6] space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="block font-mono text-[10px] font-extrabold tracking-[0.08em] text-[#2563eb] uppercase">
                    COURSE {currentCourse.orderCode} · {currentCourse.levelTag}
                  </span>
                  <h2 className="mt-0.5 text-[15px] font-black text-[#0f172a] tracking-tight leading-snug">
                    {currentCourse.navTitle}
                  </h2>
                </div>
                {isMobileDrawer ? (
                  <button
                    type="button"
                    onClick={onCloseMobile}
                    className="rounded-lg p-1 text-[#64748b] hover:bg-[#eff6ff] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onToggleSubPanel}
                    title="目次パネルを折りたたむ"
                    className="rounded-lg p-1 text-[#64748b] hover:bg-[#eff6ff] hover:text-[#1e3a8a] cursor-pointer"
                  >
                    <PanelLeftClose className="w-4 h-4" />
                  </button>
                )}
              </div>

              {currentCourse.linkedPreviewStep && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenPreviewVoca(currentCourse.linkedPreviewStep!)
                    onCloseMobile()
                  }}
                  className="w-full flex items-center justify-between gap-2 rounded-xl border border-[#bfdbfe] bg-[#eff6ff] hover:bg-[#dbeafe] px-2.5 py-1.5 text-left text-[11px] font-extrabold text-[#1e3a8a] transition cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <BookOpenCheck className="w-3.5 h-3.5 shrink-0 text-[#2563eb]" />
                    <span className="truncate">学習前の予習ボカ（16語）へ</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              )}
            </div>

            {/* Grouped Sections & Borderless Lesson Rows */}
            <div className="flex-1 overflow-y-auto divide-y divide-[#eef2f8]">
              {currentCourse.sections.map((section) => (
                <div key={section.id} className="px-3 py-3.5 space-y-1">
                  <p className="px-2 pb-1 text-[10px] font-extrabold tracking-[0.07em] text-[#64748b] uppercase">
                    {section.heading}
                  </p>

                  {section.items.map((item) => {
                    const active = isLessonActive(currentCourse.moduleId, item)
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleLessonClick(currentCourse.moduleId, item)}
                        className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[12.5px] leading-snug transition cursor-pointer ${
                          active
                            ? 'bg-[#eff6ff] font-extrabold text-[#1e3a8a]'
                            : item.ready
                              ? 'font-semibold text-[#334155] hover:bg-[#f5f8fd] hover:text-[#1e3a8a]'
                              : 'font-medium text-[#94a3b8] hover:bg-[#f8fafc]'
                        }`}
                      >
                        <div className="min-w-0 flex items-center gap-2">
                          <span
                            className={`font-mono text-[10.5px] shrink-0 ${
                              active
                                ? 'font-black text-[#2563eb]'
                                : item.ready
                                  ? 'font-bold text-[#64748b]'
                                  : 'text-[#94a3b8]'
                            }`}
                          >
                            {item.code}
                          </span>
                          <span className="truncate">{item.title}</span>
                        </div>

                        {!item.ready ? (
                          <Lock className="w-3 h-3 shrink-0 text-[#cbd5e1]" />
                        ) : active ? (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#2563eb] shrink-0" />
                        ) : null}
                      </button>
                    )
                  })}
                </div>
              ))}

              {lockedNotice && (
                <div className="p-3">
                  <div className="rounded-xl border border-[#f2d7ad] bg-[#fff8ed] px-3 py-2 text-[11px] font-bold text-[#9a3412] leading-snug">
                    {lockedNotice}
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-[#e5ecf6] p-3 bg-[#f8fafd] flex items-center justify-between text-[11px]">
              <button
                type="button"
                onClick={() => {
                  onGoHome()
                  onCloseMobile()
                }}
                className="font-bold text-[#475569] hover:text-[#1e3a8a] cursor-pointer"
              >
                ← マイ学習ホームへ
              </button>
            </div>
          </div>
        )}
      </div>
    )
  }

  const desktopWidthClass =
    activeModule === null
      ? 'lg:w-[252px]'
      : isSubPanelCollapsed
        ? 'lg:w-[72px]'
        : 'lg:w-[316px]'

  return (
    <>
      <aside
        aria-label="スタジオ左サイドバー"
        className={`hidden lg:block shrink-0 ${desktopWidthClass} border-r border-[#dbe4f0] bg-white transition-[width] duration-200`}
      >
        <div className="sticky top-0 h-screen overflow-hidden">
          {activeModule === null ? renderHomeSingleSidebar(false) : renderCourseTwoTierSidebar(false)}
        </div>
      </aside>

      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={onCloseMobile}
          className="fixed inset-0 z-50 flex lg:hidden bg-slate-950/45 backdrop-blur-2xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="h-full max-w-[88vw] shadow-2xl overflow-hidden"
          >
            {activeModule === null
              ? renderHomeSingleSidebar(true)
              : renderCourseTwoTierSidebar(true)}
          </div>
        </div>
      )}
    </>
  )
}
