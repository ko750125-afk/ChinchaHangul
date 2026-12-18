import { courseKey } from '../audio/course-key.ts'
import type { Pair, StudyLesson } from '../types/lesson.ts'
import { shuffle, splitSentence } from './checkpoint-quiz.ts'

export type DrillRound = {
  ko: string
  ja: string
  audioKey: string
  parts: string[]
  bank: string[]
}

export function buildPatternDrill(lesson: StudyLesson, rng: () => number = Math.random): DrillRound[] {
  const seen = new Set<string>()
  const rawPool: Pair[] = []
  // Prefer the learner's reply in dialogue + lesson examples
  const OrderedCandidates: Pair[] = [lesson.dialogue[1], ...lesson.examples, lesson.dialogue[0]]
  for (const pair of OrderedCandidates) {
    if (!seen.has(pair[0])) {
      seen.add(pair[0])
      rawPool.push(pair)
    }
  }

  // Sort to prioritize sentences with 2+ word blocks so learners assemble meaningful phrases
  const prioritized = [...rawPool].sort((a, b) => {
    const aWords = a[0].includes(' ') ? splitSentence(a[0]).length : 0
    const bWords = b[0].includes(' ') ? splitSentence(b[0]).length : 0
    return bWords - aWords
  })

  const selected = shuffle(prioritized.slice(0, Math.min(4, prioritized.length)), rng).slice(0, 3)

  // Collect distractor tokens from other examples/words in the same lesson
  const allTokens = [
    ...rawPool.flatMap(([ko]) => splitSentence(ko)),
    ...lesson.words.map(([ko]) => ko.replace(/[.!?]$/, '').trim()),
  ]

  return selected.map(([ko, ja]) => {
    const parts = splitSentence(ko)
    const partSet = new Set(parts)
    const distractorCandidates = shuffle(
      [...new Set(allTokens.filter(t => t && !partSet.has(t)))],
      rng
    )
    const distractors = distractorCandidates.slice(0, Math.min(2, distractorCandidates.length))
    const bank = shuffle([...parts, ...distractors], rng)
    if (bank.slice(0, parts.length).join('\u0000') === parts.join('\u0000') && bank.length > 1) {
      const swapIdx = bank.findIndex(item => item !== bank[0])
      if (swapIdx > 0) {
        ;[bank[0], bank[swapIdx]] = [bank[swapIdx], bank[0]]
      }
    }
    return {
      ko,
      ja,
      audioKey: courseKey(ko),
      parts,
      bank,
    }
  })
}
