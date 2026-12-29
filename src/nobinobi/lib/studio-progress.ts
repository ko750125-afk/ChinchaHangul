import { useCallback, useEffect, useState } from 'react'
import type { BeginnerSubCourseId, ModuleId } from '../course-catalog'
import type { LinkedStepKey } from '../modules/real-voca/RealVocaWorkspace'

const STORAGE_KEY = 'chincha_studio_progress_v1'
const PROGRESS_EVENT = 'chincha:progress-updated'

export interface CourseProgressEntry {
  done: number
  total: number
  practicedTurns?: string[]
  completedEpisodes?: number[]
  lastLabelJa: string
}

export interface StudioProgressState {
  hasStarted: boolean
  lastModuleId: ModuleId
  lastLessonTitleJa: string
  lastBeginnerSub: BeginnerSubCourseId
  lastVocaTrack: 'basic' | 'step-linked'
  lastVocaBasicTopicId: string
  lastVocaLinkedStep: LinkedStepKey
  updatedAtIso: string
  courses: Record<ModuleId, CourseProgressEntry>
}

const VALID_BEGINNER_IDS = new Set<string>([
  'beg-01',
  'beg-02',
  'beg-03',
  'beg-04',
  'beg-05',
  'beg-06',
  'beg-07',
  'beg-08',
  'beg-09',
  'beg-10',
  'beg-11',
  'beg-12',
])

export const DEFAULT_STUDIO_PROGRESS: StudioProgressState = {
  hasStarted: false,
  lastModuleId: 'beginner-lab',
  lastLessonTitleJa: '01課 · ハングルのしくみ＆基本母音10字',
  lastBeginnerSub: 'beg-01',
  lastVocaTrack: 'basic',
  lastVocaBasicTopicId: 'mart-fruits',
  lastVocaLinkedStep: 'ani-drama',
  updatedAtIso: '',
  courses: {
    'real-voca': {
      done: 0,
      total: 704, // 180 BASIC natural-scene words + 524 STEP-linked preview words
      lastLabelJa: '自然場面図鑑180語 ＋ 連動予習524語',
    },
    'beginner-lab': {
      done: 0,
      total: 12, // 12 complete lessons (PART 1: 01~06 + PART 2: 07~12)
      lastLabelJa: '01課 · ハングルのしくみ＆基本母音10字',
    },
    'ani-drama': {
      done: 0,
      total: 12,
      lastLabelJa: 'EP 01 · 初出勤の朝とカフェ注文',
    },
    'travel-roleplay': {
      done: 0,
      total: 80,
      lastLabelJa: 'EP 01 · 聖水洞カフェ8ターン会話',
    },
    'grammar-scene': {
      done: 0,
      total: 24,
      lastLabelJa: '01課 · 〜고 있어요（3場面スピーキング）',
    },
    'kdrama-nuance': {
      done: 0,
      total: 12,
      lastLabelJa: 'EP 01 · 어쩌다 보니 / 만난 김에',
    },
  },
}

export function loadStudioProgress(): StudioProgressState {
  if (typeof window === 'undefined') return DEFAULT_STUDIO_PROGRESS
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_STUDIO_PROGRESS
    const parsed = JSON.parse(raw) as Partial<StudioProgressState> & {
      lastBeginnerSub?: string
    }
    if (!parsed || (parsed.lastModuleId && !Object.hasOwn(DEFAULT_STUDIO_PROGRESS.courses, parsed.lastModuleId))) {
      return DEFAULT_STUDIO_PROGRESS
    }
    const migratedBeg: BeginnerSubCourseId =
      parsed.lastBeginnerSub && VALID_BEGINNER_IDS.has(parsed.lastBeginnerSub)
        ? (parsed.lastBeginnerSub as BeginnerSubCourseId)
        : 'beg-01'

    return {
      ...DEFAULT_STUDIO_PROGRESS,
      ...parsed,
      lastBeginnerSub: migratedBeg,
      lastVocaBasicTopicId: parsed.lastVocaBasicTopicId || 'mart-fruits',
      courses: {
        ...DEFAULT_STUDIO_PROGRESS.courses,
        ...(parsed.courses ?? {}),
        'real-voca': {
          ...DEFAULT_STUDIO_PROGRESS.courses['real-voca'],
          ...(parsed.courses?.['real-voca'] ?? {}),
          total: 704,
          lastLabelJa:
            parsed.courses?.['real-voca']?.lastLabelJa === '自然場面図鑑180語 ＋ 連動予習64語'
              ? '自然場面図鑑180語 ＋ 連動予習524語'
              : parsed.courses?.['real-voca']?.lastLabelJa ?? '自然場面図鑑180語 ＋ 連動予習524語',
        },
        'beginner-lab': {
          ...DEFAULT_STUDIO_PROGRESS.courses['beginner-lab'],
          ...(parsed.courses?.['beginner-lab'] ?? {}),
          done: Math.min(12, parsed.courses?.['beginner-lab']?.done ?? 0),
          total: 12,
        },
        'ani-drama': {
          ...DEFAULT_STUDIO_PROGRESS.courses['ani-drama'],
          ...(parsed.courses?.['ani-drama'] ?? {}),
          done: Math.min(12, parsed.courses?.['ani-drama']?.done ?? 0),
          total: 12,
        },
        'travel-roleplay': {
          ...DEFAULT_STUDIO_PROGRESS.courses['travel-roleplay'],
          ...(parsed.courses?.['travel-roleplay'] ?? {}),
          done: Math.min(80, parsed.courses?.['travel-roleplay']?.done ?? 0),
          total: 80,
        },
        'grammar-scene': {
          ...DEFAULT_STUDIO_PROGRESS.courses['grammar-scene'],
          ...(parsed.courses?.['grammar-scene'] ?? {}),
          done: Math.min(24, parsed.courses?.['grammar-scene']?.done ?? 0),
          total: 24,
        },
        'kdrama-nuance': {
          ...DEFAULT_STUDIO_PROGRESS.courses['kdrama-nuance'],
          ...(parsed.courses?.['kdrama-nuance'] ?? {}),
          done: Math.min(12, parsed.courses?.['kdrama-nuance']?.done ?? 0),
          total: 12,
        },
      },
    }
  } catch {
    return DEFAULT_STUDIO_PROGRESS
  }
}

function saveStudioProgress(next: StudioProgressState) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    window.dispatchEvent(new CustomEvent(PROGRESS_EVENT))
  } catch {
    window.dispatchEvent(new Event('chincha:storage-error'))
  }
}

export function recordLastStudied(patch: {
  moduleId: ModuleId
  lessonTitleJa: string
  beginnerSub?: BeginnerSubCourseId
  vocaTrack?: 'basic' | 'step-linked'
  vocaBasicTopicId?: string
  vocaLinkedStep?: LinkedStepKey
}) {
  const prev = loadStudioProgress()
  const curCourse = prev.courses[patch.moduleId]
  const next: StudioProgressState = {
    ...prev,
    hasStarted: true,
    lastModuleId: patch.moduleId,
    lastLessonTitleJa: patch.lessonTitleJa,
    lastBeginnerSub: patch.beginnerSub ?? prev.lastBeginnerSub,
    lastVocaTrack: patch.vocaTrack ?? prev.lastVocaTrack,
    lastVocaBasicTopicId: patch.vocaBasicTopicId ?? prev.lastVocaBasicTopicId,
    lastVocaLinkedStep: patch.vocaLinkedStep ?? prev.lastVocaLinkedStep,
    updatedAtIso: new Date().toISOString(),
    courses: {
      ...prev.courses,
      [patch.moduleId]: {
        ...curCourse,
        done: curCourse.done,
        lastLabelJa: patch.lessonTitleJa,
      },
    },
  }
  saveStudioProgress(next)
}

export function finishEpisode(moduleId: 'ani-drama' | 'kdrama-nuance', episode: number) {
  const state = loadStudioProgress()
  const course = state.courses[moduleId]
  const completedEpisodes = [...new Set([...(course.completedEpisodes ?? []), episode])]
  // A legacy count cannot tell us which individual episodes were watched.
  const done = Math.min(course.total, Math.max(course.done, completedEpisodes.length))
  saveStudioProgress({
    ...state, hasStarted: true, updatedAtIso: new Date().toISOString(),
    courses: { ...state.courses, [moduleId]: { ...course, done, completedEpisodes } },
  })
}

export function saveTravelPractice(ids: string[], total: number) {
  const state = loadStudioProgress()
  const course = state.courses['travel-roleplay']
  // Older versions only stored a count. Do not guess which individual turns were practiced.
  const previous = course.practicedTurns?.length ?? 0
  const done = course.done > previous ? Math.max(course.done, ids.length) : ids.length
  saveStudioProgress({
    ...state,
    hasStarted: true,
    updatedAtIso: new Date().toISOString(),
    courses: {
      ...state.courses,
      'travel-roleplay': { ...course, practicedTurns: ids, done, total },
    },
  })
}

export function updateCourseProgressCount(
  moduleId: ModuleId,
  doneCount: number,
  totalCount?: number,
  lastLabelJa?: string
) {
  const prev = loadStudioProgress()
  const cur = prev.courses[moduleId]
  const safeTotal = totalCount ?? cur.total
  const safeDone = Math.max(moduleId === 'grammar-scene' || moduleId === 'real-voca' ? 0 : cur.done, Math.min(safeTotal, doneCount))
  if (safeDone === cur.done && (!lastLabelJa || lastLabelJa === cur.lastLabelJa)) {
    return
  }
  saveStudioProgress({
    ...prev,
    hasStarted: true,
    updatedAtIso: new Date().toISOString(),
    courses: {
      ...prev.courses,
      [moduleId]: {
        done: safeDone,
        total: safeTotal,
        lastLabelJa: lastLabelJa ?? cur.lastLabelJa,
      },
    },
  })
}

export function useStudioProgress() {
  const [progress, setProgress] = useState<StudioProgressState>(loadStudioProgress)

  const refresh = useCallback(() => {
    setProgress(loadStudioProgress())
  }, [])

  useEffect(() => {
    window.addEventListener(PROGRESS_EVENT, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(PROGRESS_EVENT, refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [refresh])

  return progress
}
