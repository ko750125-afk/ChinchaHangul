import { useState, useEffect } from 'react'
import { cleanIds, type SavedKind } from './progress-backup'

export type { SavedKind }

// This browser only. Lessons still work when storage is disabled.
export function useSavedIds(name: SavedKind) {
  const key = 'chincha:study:v1:' + name
  const [ids, setIds] = useState<number[]>(() => {
    try {
      return cleanIds(JSON.parse(localStorage.getItem(key) ?? '[]'), name)
    } catch {
      return []
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(ids))
    } catch {
      /* Private browsing or full storage: keep session progress. */
    }
  }, [ids, key])
  function mark(id: number, on = true) {
    setIds(list => (on ? (list.includes(id) ? list : [...list, id]) : list.filter(n => n !== id)))
  }
  function replace(next: number[]) {
    setIds(cleanIds(next, name))
  }
  return [ids, mark, replace] as const
}
