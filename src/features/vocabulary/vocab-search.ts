import { courseKey } from '../../shared/audio/course-key.ts'
import type { StudyLesson } from '../../shared/types/lesson.ts'

export type SentenceHit = {
  lessonNo: number
  ko: string
  ja: string
  audioKey: string
  kind: 'example' | 'dialogue'
}

export function normalizeQuery(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, ' ')
}

export function matchesBilingual(ko: string, ja: string, extra: string, rawQuery: string): boolean {
  const q = normalizeQuery(rawQuery)
  if (!q) return true
  return (
    ko.toLowerCase().includes(q) ||
    ja.toLowerCase().includes(q) ||
    (extra !== '' && extra.toLowerCase().includes(q))
  )
}

export function searchLessonSentences(
  allLessons: readonly StudyLesson[],
  rawQuery: string,
  limit = 12
): SentenceHit[] {
  const q = normalizeQuery(rawQuery)
  if (!q) return []
  const hits: SentenceHit[] = []
  const seen = new Set<string>()

  for (const lesson of allLessons) {
    for (const [ko, ja] of lesson.examples) {
      if (seen.has(ko)) continue
      if (matchesBilingual(ko, ja, '', q)) {
        seen.add(ko)
        hits.push({ lessonNo: lesson.no, ko, ja, audioKey: courseKey(ko), kind: 'example' })
        if (hits.length >= limit) return hits
      }
    }
    for (const [ko, ja] of lesson.dialogue) {
      if (seen.has(ko)) continue
      if (matchesBilingual(ko, ja, '', q)) {
        seen.add(ko)
        hits.push({ lessonNo: lesson.no, ko, ja, audioKey: courseKey(ko), kind: 'dialogue' })
        if (hits.length >= limit) return hits
      }
    }
  }
  return hits
}
