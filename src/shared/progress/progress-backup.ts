import { stages } from './study-position.ts'
import { cleanSrsMap, type SrsMap } from './srs-engine.ts'
import { cleanStudyDays } from './streak.ts'

export type SavedKind = 'lessons' | 'bookmarks' | 'missed' | 'scenes' | 'specials'

export type ResumeEntry = { no: number; step: number }
export type ProgressSnapshot = {
  version: 1
  exportedAt: string
  lessons: number[]
  bookmarks: number[]
  missed: number[]
  scenes: number[]
  resume: ResumeEntry | null
  srs?: SrsMap
  specials?: number[]
  studyDays?: string[]
}

export function cleanIds(items: unknown, kind: SavedKind): number[] {
  if (!Array.isArray(items)) return []
  const limit =
    kind === 'bookmarks'
      ? Number.MAX_SAFE_INTEGER
      : kind === 'scenes'
        ? 12
        : kind === 'specials'
          ? 6
          : 60
  return [...new Set<number>(items.filter((n): n is number => Number.isSafeInteger(n) && n > 0 && n <= limit))]
}

export function cleanResume(value: unknown, finished: number[] = []): ResumeEntry | null {
  if (!value || typeof value !== 'object') return null
  const { no, step } = value as Record<string, unknown>
  if (
    typeof no === 'number' &&
    typeof step === 'number' &&
    Number.isInteger(no) &&
    no >= 1 &&
    no <= 60 &&
    !finished.includes(no) &&
    Number.isInteger(step) &&
    step >= 0 &&
    step < stages.length
  ) {
    return { no, step }
  }
  return null
}

export function buildBackup(
  data: Omit<ProgressSnapshot, 'version' | 'exportedAt'>,
  now = new Date()
): ProgressSnapshot {
  const lessons = cleanIds(data.lessons, 'lessons')
  const srs = data.srs ? cleanSrsMap(data.srs) : undefined
  const specials = data.specials ? cleanIds(data.specials, 'specials') : undefined
  const studyDays = data.studyDays ? cleanStudyDays(data.studyDays) : undefined
  return {
    version: 1,
    exportedAt: now.toISOString(),
    lessons,
    bookmarks: cleanIds(data.bookmarks, 'bookmarks'),
    missed: cleanIds(data.missed, 'missed'),
    scenes: cleanIds(data.scenes, 'scenes'),
    resume: cleanResume(data.resume, lessons),
    ...(srs && Object.keys(srs).length > 0 ? { srs } : {}),
    ...(specials && specials.length > 0 ? { specials } : {}),
    ...(studyDays && studyDays.length > 0 ? { studyDays } : {}),
  }
}

export function parseBackup(text: string): ProgressSnapshot | null {
  try {
    const raw: unknown = JSON.parse(text)
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
    const record = raw as Record<string, unknown>
    if (record.version !== 1) return null
    const keys = ['lessons', 'bookmarks', 'missed', 'scenes'] as const
    if (!keys.every(k => Array.isArray(record[k]))) return null
    const lessons = cleanIds(record.lessons, 'lessons')
    const srs = record.srs ? cleanSrsMap(record.srs) : undefined
    const specials = Array.isArray(record.specials) ? cleanIds(record.specials, 'specials') : undefined
    const studyDays = Array.isArray(record.studyDays) ? cleanStudyDays(record.studyDays) : undefined
    return {
      version: 1,
      exportedAt: typeof record.exportedAt === 'string' ? record.exportedAt : new Date().toISOString(),
      lessons,
      bookmarks: cleanIds(record.bookmarks, 'bookmarks'),
      missed: cleanIds(record.missed, 'missed'),
      scenes: cleanIds(record.scenes, 'scenes'),
      resume: cleanResume(record.resume, lessons),
      ...(srs && Object.keys(srs).length > 0 ? { srs } : {}),
      ...(specials && specials.length > 0 ? { specials } : {}),
      ...(studyDays && studyDays.length > 0 ? { studyDays } : {}),
    }
  } catch {
    return null
  }
}
