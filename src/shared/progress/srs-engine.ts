export type SrsEntry = {
  no: number
  stage: number
  due: string // YYYY-MM-DD in local time
}

export type SrsMap = Record<number, SrsEntry>

export const SRS_INTERVALS = [1, 3, 7, 14, 30] as const
export const DAILY_REVIEW_LIMIT = 5

export function localDay(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function addDays(dayStr: string, days: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dayStr)
  const base = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0)
    : new Date()
  base.setDate(base.getDate() + days)
  return localDay(base)
}

export function cleanSrsMap(raw: unknown): SrsMap {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
  const out: SrsMap = {}
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const no = Number(k)
    if (!Number.isInteger(no) || no < 1 || no > 60 || !v || typeof v !== 'object') continue
    const rec = v as Record<string, unknown>
    const stage = typeof rec.stage === 'number' && Number.isInteger(rec.stage)
      ? Math.max(0, Math.min(SRS_INTERVALS.length - 1, rec.stage))
      : 0
    const due = typeof rec.due === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rec.due) ? rec.due : ''
    if (due) out[no] = { no, stage, due }
  }
  return out
}

export function syncSrsWithLessons(
  current: SrsMap,
  finished: readonly number[],
  today = localDay()
): SrsMap {
  let changed = false
  const next: SrsMap = { ...current }
  for (const no of finished) {
    if (!Number.isInteger(no) || no < 1 || no > 60) continue
    if (!next[no]) {
      // Newly discovered completed lesson: schedule first review for today so learners can review immediately or tomorrow.
      next[no] = { no, stage: 0, due: today }
      changed = true
    }
  }
  return changed ? next : current
}

export function enrollLessonSrs(current: SrsMap, no: number, today = localDay()): SrsMap {
  if (!Number.isInteger(no) || no < 1 || no > 60) return current
  if (current[no]) return current
  return {
    ...current,
    [no]: { no, stage: 0, due: addDays(today, SRS_INTERVALS[0]) },
  }
}

export function gradeSrsItem(
  current: SrsMap,
  no: number,
  remembered: boolean,
  today = localDay()
): SrsMap {
  if (!Number.isInteger(no) || no < 1 || no > 60) return current
  const prev = current[no]
  const nextStage = remembered
    ? Math.min(SRS_INTERVALS.length - 1, (prev ? prev.stage + 1 : 0))
    : 0
  const waitDays = remembered ? SRS_INTERVALS[nextStage] : 1
  return {
    ...current,
    [no]: {
      no,
      stage: nextStage,
      due: addDays(today, waitDays),
    },
  }
}

export function selectDueLessons(
  srs: SrsMap,
  finished: readonly number[],
  missed: readonly number[],
  today = localDay(),
  limit = DAILY_REVIEW_LIMIT
): number[] {
  const missedValid = missed.filter(no => Number.isInteger(no) && no >= 1 && no <= 60)
  const dueEntries = Object.values(srs)
    .filter(entry => entry.due <= today && !missedValid.includes(entry.no))
    .sort((a, b) => {
      // Prioritize completed lessons or earlier due dates
      if (a.due !== b.due) return a.due.localeCompare(b.due)
      const aDone = finished.includes(a.no) ? 0 : 1
      const bDone = finished.includes(b.no) ? 0 : 1
      return aDone - bDone || a.stage - b.stage || a.no - b.no
    })
    .map(entry => entry.no)

  return [...new Set([...missedValid, ...dueEntries])].slice(0, limit)
}

export function countDueLessons(
  srs: SrsMap,
  _finished: readonly number[],
  missed: readonly number[],
  today = localDay()
): number {
  const missedSet = new Set(missed.filter(no => Number.isInteger(no) && no >= 1 && no <= 60))
  let count = missedSet.size
  for (const entry of Object.values(srs)) {
    if (entry.due <= today && !missedSet.has(entry.no)) count++
  }
  return count
}
