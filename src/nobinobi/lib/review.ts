import { BEGINNER_12_LESSONS } from '../modules/beginner-lab/beginner-curriculum'
import { BASIC_VOCA_18_SCENES } from '../modules/real-voca/basic-voca-scenes'
import { STEP_LINKED_PREVIEW_SETS } from '../modules/real-voca/step-linked-voca-data'

export const REVIEW_KEY = 'chincha_review_v1'
export type ReviewEntry = { id: string; misses: number }
type Question = {
  source: string
  prompt: string
  audio: string
  spoken: string
  choices: string[]
  answer: string
  explanation: string
}

export const questions = new Map<string, Question>()
for (const lesson of BEGINNER_12_LESSONS) {
  for (const q of lesson.quizzes) {
    questions.set(q.id, {
      source: '入門 · ' + lesson.code, prompt: q.promptJa, audio: q.audioSrc,
      spoken: q.spokenKo, choices: q.choices, answer: q.correctChoice, explanation: q.explanationJa,
    })
  }
}
function addWords(source: string, words: { id: string; korean: string; meaningJa: string; kana: string; audio: string }[]) {
  const meanings = [...new Set(words.map(w => w.meaningJa))]
  for (const w of words) {
    questions.set(w.id, {
      source, prompt: '音声を聞いて、意味を選んでください。', audio: w.audio, spoken: w.korean,
      choices: meanings, answer: w.meaningJa, explanation: w.korean + '（' + w.kana + '）',
    })
  }
}
for (const topic of BASIC_VOCA_18_SCENES) {
  addWords('基本単語 · ' + topic.titleJa, topic.items.map(w => ({...w, audio: w.wordAudioSrc})))
}
for (const set of STEP_LINKED_PREVIEW_SETS) {
  addWords('予習単語 · ' + set.courseTitle, set.words.map(w => ({...w, audio: w.audioSrc})))
}

function shuffle(values: string[]) {
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = values[i]
    values[i] = values[j]
    values[j] = temp
  }
  return values
}
export function reviewChoices(q: Question) {
  const others = shuffle(q.choices.filter(value => value !== q.answer))
  return shuffle([q.answer, ...others.slice(0, 3)])
}

export function validReviews(value: unknown): value is ReviewEntry[] {
  return Array.isArray(value) && value.length <= questions.size &&
    value.every(e => e && Object.keys(e).length === 2 && questions.has(e.id) &&
      Number.isSafeInteger(e.misses) && e.misses >= 0 && e.misses <= 9999) &&
    new Set(value.map(e => e.id)).size === value.length
}

export function readReviews(): ReviewEntry[] {
  const entries: unknown = JSON.parse(localStorage.getItem(REVIEW_KEY) ?? '[]')
  if (!validReviews(entries)) throw new Error('Invalid review data')
  return entries
}

export function updateReviews(entries: ReviewEntry[], id: string, action: 'miss' | 'add' | 'remove') {
  if (!questions.has(id)) throw new Error('Unknown question')
  const rest = entries.filter(e => e.id !== id)
  if (action === 'remove') return rest
  const previous = entries.find(e => e.id === id)?.misses ?? 0
  return [...rest, {id, misses: Math.min(9999, previous + (action === 'miss' ? 1 : 0))}]
}

export function saveReview(id: string, action: 'miss' | 'add' | 'remove') {
  try {
    const next = updateReviews(readReviews(), id, action)
    localStorage.setItem(REVIEW_KEY, JSON.stringify(next))
    window.dispatchEvent(new Event('chincha:review'))
    return true
  } catch {
    window.dispatchEvent(new Event('chincha:storage-error'))
    return false
  }
}
