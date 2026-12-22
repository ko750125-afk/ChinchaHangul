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

  const EQUIVALENT_PAIRS: readonly [string, string][] = [
    ['어디서', '어디에서'],
    ['여기서', '여기에서'],
    ['거기서', '거기에서'],
    ['저기서', '저기에서'],
    ['뭐', '무엇'],
    ['건', '것은'],
    ['게', '것이'],
    ['걸', '것을'],
  ]

  function normalizeToken(token: string): string {
    return token.replace(/[.,!?~]/g, '').trim()
  }

  return selected.map(([ko, ja]) => {
    const parts = splitSentence(ko)
    const bannedNorms = new Set(parts.map(normalizeToken))
    for (const [a, b] of EQUIVALENT_PAIRS) {
      if (bannedNorms.has(a)) bannedNorms.add(b)
      if (bannedNorms.has(b)) bannedNorms.add(a)
    }

    const uniqueByNorm: string[] = []
    const seenNorms = new Set(bannedNorms)
    for (const raw of allTokens) {
      const cleaned = raw.replace(/^[.,!?]+|[.,!?]+$/g, '').trim()
      const norm = normalizeToken(cleaned)
      if (!cleaned || !norm || seenNorms.has(norm)) continue
      seenNorms.add(norm)
      uniqueByNorm.push(cleaned)
    }

    const distractorCandidates = shuffle(uniqueByNorm, rng)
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
