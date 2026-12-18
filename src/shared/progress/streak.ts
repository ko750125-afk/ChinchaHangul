import { useEffect, useState } from 'react'
import { addDays, localDay } from './srs-engine.ts'

const DAY_NAMES = ['日', '月', '火', '水', '木', '金', '土'] as const
const STORAGE_KEY = 'chincha:study:v1:days'

export type StampDay = {
  date: string
  label: string
  done: boolean
  isToday: boolean
}

export type StreakSummary = {
  current: number
  studiedToday: boolean
  totalDays: number
  recent7: StampDay[]
}

export function cleanStudyDays(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  const valid = raw.filter(
    (d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)
  )
  return [...new Set(valid)].sort().slice(-365)
}

export function recordStudyDay(days: readonly string[], today = localDay()): string[] {
  return cleanStudyDays([...days, today])
}

function weekdayLabel(dayStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dayStr)
  if (!match) return ''
  const d = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0)
  return DAY_NAMES[d.getDay()]
}

export function computeStreak(days: readonly string[], today = localDay()): StreakSummary {
  const clean = cleanStudyDays(days)
  const set = new Set(clean)
  const studiedToday = set.has(today)

  let current = 0
  let cursor = studiedToday ? today : addDays(today, -1)
  while (set.has(cursor)) {
    current++
    cursor = addDays(cursor, -1)
  }

  const recent7: StampDay[] = []
  for (let offset = -6; offset <= 0; offset++) {
    const date = addDays(today, offset)
    recent7.push({
      date,
      label: weekdayLabel(date),
      done: set.has(date),
      isToday: offset === 0,
    })
  }

  return {
    current,
    studiedToday,
    totalDays: clean.length,
    recent7,
  }
}

export function useStreak() {
  const [days, setDays] = useState<string[]>(() => {
    try {
      return cleanStudyDays(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'))
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(days))
    } catch {
      /* private storage */
    }
  }, [days])

  function markToday() {
    setDays(prev => recordStudyDay(prev, localDay()))
  }

  function replace(next: string[]) {
    setDays(cleanStudyDays(next))
  }

  const summary = computeStreak(days, localDay())
  return { days, summary, markToday, replace }
}
