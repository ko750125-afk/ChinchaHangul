export type KanaPreference = 'auto' | 'on' | 'off'

export const KANA_GRADUATION_LESSON = 21

export function parseKanaPreference(raw: unknown): KanaPreference {
  return raw === 'on' || raw === 'off' ? raw : 'auto'
}

export function hasGraduatedKana(finishedLessons: readonly number[]): boolean {
  return finishedLessons.some(no => Number.isInteger(no) && no >= KANA_GRADUATION_LESSON)
}

export function resolveKanaVisibility(preference: KanaPreference, finishedLessons: readonly number[]): boolean {
  if (preference === 'on') return true
  if (preference === 'off') return false
  return !hasGraduatedKana(finishedLessons)
}
