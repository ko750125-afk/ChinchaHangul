import { DEFAULT_STUDIO_PROGRESS, loadStudioProgress, type StudioProgressState } from './studio-progress'
import { BEGINNER_12_LESSONS } from '../modules/beginner-lab/beginner-curriculum'
import { GRAMMAR_LESSONS } from '../modules/grammar-scene/grammar-lessons'
import { BASIC_VOCA_18_SCENES } from '../modules/real-voca/basic-voca-scenes'
import { STEP_LINKED_PREVIEW_SETS } from '../modules/real-voca/step-linked-voca-data'
import { TRAVEL_ROLEPLAY_EPISODES } from '../modules/travel-roleplay/travel-episodes'

import { REVIEW_KEY, validReviews, type ReviewEntry } from './review'

const keys = {
  reviews: REVIEW_KEY,
  progress: 'chincha_studio_progress_v1',
  lessons: 'chincha_beginner_completed_lessons_v1',
  glyphs: 'chincha_beginner_mastered_glyphs_v1',
  grammar: 'chincha_grammar_done_v1',
  basic: 'chincha_voca_basic_v2',
  preview: 'chincha_voca_checked_v1',
}
const fields = Object.keys(keys) as (keyof typeof keys)[]
export interface StudioBackup {
  format: 'chincha-studio'
  version: 1 | 2
  reviews?: ReviewEntry[]
  createdAt: string
  progress: StudioProgressState
  lessons: string[]
  glyphs: string[]
  grammar: number[]
  basic: string[]
  preview: string[]
}

function check(valid: boolean): asserts valid {
  if (!valid) throw new Error('Invalid studio backup')
}
function shape(value: unknown, required: string[], optional: string[] = []) {
  check(!!value && typeof value === 'object' && !Array.isArray(value))
  check(required.every(k => Object.hasOwn(value, k)))
  check(Object.keys(value).every(k => required.includes(k) || optional.includes(k)))
}
function list(values: unknown[], allowed: unknown[]) {
  const ids = new Set(allowed)
  check(Array.isArray(values) && values.length <= ids.size && new Set(values).size === values.length)
  check(values.every(id => ids.has(id)))
}
function date(value: string) {
  check(typeof value === 'string' && new Date(value).toISOString() === value)
}

export function parseStudioBackup(text: string): StudioBackup {
  const data = JSON.parse(text) as StudioBackup
  check(data.format === 'chincha-studio' && (data.version === 1 || data.version === 2))
  shape(data, ['format', 'version', 'createdAt', ...backupFields(data)])
  if (data.version === 2) check(validReviews(data.reviews))
  date(data.createdAt)
  const p = data.progress
  const defaults = DEFAULT_STUDIO_PROGRESS
  shape(p, Object.keys(defaults))
  shape(p.courses, Object.keys(defaults.courses))
  check(typeof p.hasStarted === 'boolean' && typeof p.lastLessonTitleJa === 'string')
  check(typeof p.lastModuleId === 'string' && Object.hasOwn(defaults.courses, p.lastModuleId))
  if (p.updatedAtIso !== '') date(p.updatedAtIso)
  check(['basic', 'step-linked'].includes(p.lastVocaTrack))
  check(BASIC_VOCA_18_SCENES.some(topic => topic.id === p.lastVocaBasicTopicId))
  check(STEP_LINKED_PREVIEW_SETS.some(set => set.stepKey === p.lastVocaLinkedStep))
  const beginner = BEGINNER_12_LESSONS.map(l => l.id)
  check(beginner.includes(p.lastBeginnerSub))
  list(data.lessons, beginner)
  list(data.glyphs, BEGINNER_12_LESSONS.flatMap(l => l.writingItems.map(w => w.glyph)))
  list(data.grammar, GRAMMAR_LESSONS.map(l => l.id))
  list(data.basic, BASIC_VOCA_18_SCENES.flatMap(t => t.items.map(w => w.id)))
  list(data.preview, STEP_LINKED_PREVIEW_SETS.flatMap(s => s.words.map(w => w.id)))
  for (const id of Object.keys(defaults.courses) as (keyof typeof defaults.courses)[]) {
    const c = p.courses[id]
    const drama = id === 'ani-drama' || id === 'kdrama-nuance'
    shape(c, ['done', 'total', 'lastLabelJa'], drama ? ['completedEpisodes'] : id === 'travel-roleplay' ? ['practicedTurns'] : [])
    check(typeof c.lastLabelJa === 'string' && c.total === defaults.courses[id].total)
    check(Number.isInteger(c.done) && c.done >= 0 && c.done <= c.total)
    if (c.completedEpisodes !== undefined) {
      list(c.completedEpisodes, Array.from({length: c.total}, (_, i) => i + 1))
      check(c.completedEpisodes.length <= c.done)
    }
    if (c.practicedTurns !== undefined) {
      list(c.practicedTurns, TRAVEL_ROLEPLAY_EPISODES.flatMap(ep => ep.turns.map(t => t.id)))
      check(c.practicedTurns.length <= c.done)
    }
  }
  return data
}

export function readStudioBackup() {
  const data: Record<string, unknown> = {format: 'chincha-studio', version: 2, createdAt: new Date().toISOString()}
  for (const field of fields) {
    const raw = localStorage.getItem(keys[field])
    if (field === 'progress') {
      // Apply the same legacy count migrations as the dashboard, without silently exporting corrupt JSON.
      if (raw !== null) shape(JSON.parse(raw), ['courses'], Object.keys(DEFAULT_STUDIO_PROGRESS))
      data.progress = loadStudioProgress()
    } else data[field] = raw === null ? [] : JSON.parse(raw)
  }
  return parseStudioBackup(JSON.stringify(data))
}

// Older files predate the review list. Leave the device's list intact.
function backupFields(data: StudioBackup) {
  return data.version === 1 ? fields.filter(field => field !== 'reviews') : fields
}

export function restoreStudioBackup(data: StudioBackup, storage: Storage) {
  const selected = backupFields(data)
  const before = selected.map(field => storage.getItem(keys[field]))
  let count = 0
  try {
    for (const field of selected) {
      storage.setItem(keys[field], JSON.stringify(data[field]))
      count++
    }
  } catch {
    // Reverse only successful writes, leaving unrelated preferences untouched.
    while (count > 0) {
      const key = keys[selected[--count]]
      const value = before[count]
      if (value === null) storage.removeItem(key)
      else storage.setItem(key, value)
    }
    throw new Error('Restore failed')
  }
}
