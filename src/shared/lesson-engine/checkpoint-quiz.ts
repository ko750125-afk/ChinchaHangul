import type { Pair, StudyLesson } from '../types/lesson.ts'

export function shuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function splitSentence(ko: string): string[] {
  const text = ko.replace(/[.!?]$/, '').trim()
  return text.includes(' ') ? text.split(/\s+/) : [...text]
}

export function pickArrangementSentence(lesson: StudyLesson, excludedKo: string, rng: () => number = Math.random): Pair {
  const candidates: Pair[] = [
    ...shuffle(lesson.examples, rng).filter(([ko]) => ko !== excludedKo),
    ...shuffle(lesson.dialogue, rng).filter(([ko]) => ko !== excludedKo),
  ]
  const multiWord3Plus = candidates.find(([ko]) => splitSentence(ko).length >= 3 && ko.includes(' '))
  if (multiWord3Plus) return multiWord3Plus
  const multiWord2Plus = candidates.find(([ko]) => ko.includes(' ') && splitSentence(ko).length >= 2)
  if (multiWord2Plus) return multiWord2Plus
  const threeChars = candidates.find(([ko]) => splitSentence(ko).length >= 3)
  return threeChars ?? candidates[0] ?? lesson.examples[0]
}

export function buildCheckpointSet(lesson: StudyLesson, rng: () => number = Math.random) {
  const pool = shuffle(lesson.examples, rng)
  const choices = pool.slice(0, 3)
  const target = choices[Math.floor(rng() * choices.length)]
  const sentence = pickArrangementSentence(lesson, target[0], rng)
  const parts = splitSentence(sentence[0])
  const tiles = shuffle(parts, rng)
  if (parts.length > 1 && tiles.join('\u0000') === parts.join('\u0000')) {
    const diffIndex = tiles.findIndex(t => t !== tiles[0])
    if (diffIndex > 0) {
      ;[tiles[0], tiles[diffIndex]] = [tiles[diffIndex], tiles[0]]
    }
  }
  return { choices, target, sentence, parts, tiles }
}

export function arrangementFeedback(parts: readonly string[], chosen: readonly string[]): string {
  const wrongIndex = parts.findIndex((part, index) => chosen[index] !== part)
  if (wrongIndex === -1) return ''
  if (wrongIndex === 0) {
    return `最初は「${parts[0]}」から始まります。「一つ戻す」で並べ直してみましょう。`
  }
  return `${wrongIndex}番目までは合っています！${wrongIndex + 1}番目に入る言葉を見直してみましょう。`
}
