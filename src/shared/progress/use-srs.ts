import { useEffect, useState } from 'react'
import {
  cleanSrsMap,
  countDueLessons,
  enrollLessonSrs,
  gradeSrsItem,
  localDay,
  selectDueLessons,
  syncSrsWithLessons,
  type SrsMap,
} from './srs-engine'

const KEY = 'chincha:study:v1:srs'

export function useSrs(finished: readonly number[], missed: readonly number[]) {
  const [rawMap, setMap] = useState<SrsMap>(() => {
    try {
      return cleanSrsMap(JSON.parse(localStorage.getItem(KEY) ?? '{}'))
    } catch {
      return {}
    }
  })

  const today = localDay()
  const map = syncSrsWithLessons(rawMap, finished, today)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(map))
    } catch {
      /* private storage */
    }
  }, [map])

  function enroll(no: number) {
    setMap(prev => enrollLessonSrs(syncSrsWithLessons(prev, finished, localDay()), no, localDay()))
  }

  function grade(no: number, remembered: boolean) {
    setMap(prev => gradeSrsItem(syncSrsWithLessons(prev, finished, localDay()), no, remembered, localDay()))
  }

  function replace(next: SrsMap) {
    setMap(cleanSrsMap(next))
  }

  const dueCount = countDueLessons(map, finished, missed, today)
  const queue = selectDueLessons(map, finished, missed, today)

  return { map, dueCount, queue, enroll, grade, replace }
}

export type SrsController = ReturnType<typeof useSrs>
