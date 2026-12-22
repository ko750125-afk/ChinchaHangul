import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { readLessons } from './lessons.mjs'
import { buildBackup, cleanIds, cleanResume, parseBackup } from '../src/shared/progress/progress-backup.ts'
import { arrangementFeedback, buildCheckpointSet, splitSentence } from '../src/shared/lesson-engine/checkpoint-quiz.ts'
import { buildPatternDrill } from '../src/shared/lesson-engine/pattern-drill.ts'
import {
  addDays,
  countDueLessons,
  enrollLessonSrs,
  gradeSrsItem,
  selectDueLessons,
  syncSrsWithLessons,
} from '../src/shared/progress/srs-engine.ts'
import { evaluatePlacement, PLACEMENT_QUESTIONS } from '../src/features/placement/placement-quiz.ts'
import { SPECIAL_PACKS } from '../src/features/specials/specials-data.ts'
import { matchesBilingual, searchLessonSentences } from '../src/features/vocabulary/vocab-search.ts'
import { words as sampleWords } from '../src/data/samples.ts'
import { scenes } from '../src/features/speaking/scenes.ts'
import { courseKey } from '../src/shared/audio/course-key.ts'
import { NATIVE_TEMPO_RATE } from '../src/shared/audio/use-voice.ts'
import { compareWaveforms, extractWaveform, WAVEFORM_BINS } from '../src/shared/audio/waveform.ts'
import { cleanStudyDays, computeStreak, recordStudyDay } from '../src/shared/progress/streak.ts'
import {
  hasGraduatedKana,
  KANA_GRADUATION_LESSON,
  parseKanaPreference,
  resolveKanaVisibility,
} from '../src/shared/ui/kana-policy.ts'

// 1. Progress backup serialization & validation tests
assert.deepEqual(cleanIds([1, 2, 2, -1, 0, 60, 61, '3', 1.5], 'lessons'), [1, 2, 60])
assert.deepEqual(cleanIds([1, 12, 13, 0], 'scenes'), [1, 12])
assert.deepEqual(cleanIds([1, 999999, 999999, -5], 'bookmarks'), [1, 999999])
assert.deepEqual(cleanResume({ no: 5, step: 2 }, [1, 2]), { no: 5, step: 2 })
assert.equal(cleanResume({ no: 5, step: 2 }, [1, 5]), null)
assert.equal(cleanResume({ no: 61, step: 0 }, []), null)
assert.equal(cleanResume({ no: 1, step: 4 }, []), null)

const fixedDate = new Date('2026-12-18T00:00:00.000Z')
const snapshot = buildBackup(
  {
    lessons: [1, 2, 2, 70],
    bookmarks: [5, 1024],
    missed: [3, -1],
    scenes: [1, 12, 15],
    resume: { no: 4, step: 1 },
  },
  fixedDate
)
assert.deepEqual(snapshot, {
  version: 1,
  exportedAt: '2026-12-18T00:00:00.000Z',
  lessons: [1, 2],
  bookmarks: [5, 1024],
  missed: [3],
  scenes: [1, 12],
  resume: { no: 4, step: 1 },
})

const roundTrip = parseBackup(JSON.stringify(snapshot))
assert.deepEqual(roundTrip, snapshot)
assert.equal(parseBackup('{broken json'), null)
assert.equal(parseBackup(JSON.stringify({ ...snapshot, version: 2 })), null)
assert.equal(parseBackup(JSON.stringify({ version: 1, lessons: 'not-array' })), null)

// Completed lesson in resume must be stripped on import
const completedResume = parseBackup(
  JSON.stringify({
    ...snapshot,
    lessons: [1, 4],
    resume: { no: 4, step: 2 },
  })
)
assert.equal(completedResume?.resume, null)

// 2. Checkpoint arrangement quiz tests across all 60 lessons
const lessons = await readLessons(0)
let seed = 42
function seededRng() {
  seed = (seed * 1664525 + 1013904223) >>> 0
  return seed / 0x100000000
}

let threeOrMoreCount = 0
for (const lesson of lessons) {
  for (let trial = 0; trial < 10; trial++) {
    const set = buildCheckpointSet(lesson, seededRng)
    assert.equal(set.choices.length, 3, `Lesson ${lesson.no} choices`)
    assert.ok(set.choices.includes(set.target), `Lesson ${lesson.no} target in choices`)
    assert.ok(set.parts.length >= 2, `Lesson ${lesson.no} parts >= 2`)
    assert.equal(set.tiles.length, set.parts.length, `Lesson ${lesson.no} tiles length`)
    assert.deepEqual([...set.tiles].sort(), [...set.parts].sort(), `Lesson ${lesson.no} tiles permutation`)
    if (new Set(set.parts).size > 1) {
      assert.notEqual(
        set.tiles.join('\u0000'),
        set.parts.join('\u0000'),
        `Lesson ${lesson.no} tiles must be shuffled`
      )
    }

    const candidatesOtherThanTarget = [...lesson.examples, ...lesson.dialogue].filter(
      ([ko]) => ko !== set.target[0]
    )
    const has3WordCandidate = candidatesOtherThanTarget.some(
      ([ko]) => ko.includes(' ') && splitSentence(ko).length >= 3
    )
    if (has3WordCandidate) {
      assert.ok(
        set.sentence[0].includes(' ') && set.parts.length >= 3,
        `Lesson ${lesson.no} must prefer 3+ word sentence`
      )
    }
  }
  const sampleSet = buildCheckpointSet(lesson, seededRng)
  if (sampleSet.parts.length >= 3) threeOrMoreCount++
}

assert.ok(threeOrMoreCount >= 55, `Expected most lessons to yield 3+ tiles, got ${threeOrMoreCount}`)
assert.equal(arrangementFeedback(['저는', '학생', '입니다'], ['저는', '학생', '입니다']), '')
assert.match(arrangementFeedback(['저는', '학생', '입니다'], ['학생', '저는', '입니다']), /最初は「저는」/)
assert.match(arrangementFeedback(['저는', '학생', '입니다'], ['저는', '입니다', '학생']), /1番目までは合っています.*2番目/)

// 3. Smart Katakana graduation policy tests
assert.equal(KANA_GRADUATION_LESSON, 21)
assert.equal(parseKanaPreference('on'), 'on')
assert.equal(parseKanaPreference('off'), 'off')
assert.equal(parseKanaPreference(null), 'auto')
assert.equal(parseKanaPreference('invalid'), 'auto')

assert.equal(hasGraduatedKana([]), false)
assert.equal(hasGraduatedKana([1, 10, 20]), false)
assert.equal(hasGraduatedKana([1, 20, 21]), true)
assert.equal(hasGraduatedKana([45]), true)

assert.equal(resolveKanaVisibility('auto', []), true)
assert.equal(resolveKanaVisibility('auto', [1, 15, 20]), true)
assert.equal(resolveKanaVisibility('auto', [1, 21]), false)
assert.equal(resolveKanaVisibility('on', [1, 21, 60]), true)
assert.equal(resolveKanaVisibility('off', []), false)

// 4. SRS spaced repetition scheduler & backup round-trip tests
assert.equal(addDays('2026-12-18', 1), '2026-12-19')
assert.equal(addDays('2026-12-31', 3), '2027-01-03')

let srs = enrollLessonSrs({}, 1, '2026-12-18')
assert.deepEqual(srs[1], { no: 1, stage: 0, due: '2026-12-19' })
assert.equal(countDueLessons(srs, [1], [], '2026-12-18'), 0)
assert.equal(countDueLessons(srs, [1], [], '2026-12-19'), 1)

// Missed lesson immediately becomes due even before scheduled date
assert.equal(countDueLessons(srs, [1], [1], '2026-12-18'), 1)
assert.deepEqual(selectDueLessons(srs, [1], [1], '2026-12-18'), [1])

// Remembering advances intervals: stage 1 (3d) -> stage 2 (7d) -> stage 3 (14d) -> stage 4 (30d)
srs = gradeSrsItem(srs, 1, true, '2026-12-19')
assert.deepEqual(srs[1], { no: 1, stage: 1, due: '2026-12-22' })
srs = gradeSrsItem(srs, 1, true, '2026-12-22')
assert.deepEqual(srs[1], { no: 1, stage: 2, due: '2026-12-29' })
srs = gradeSrsItem(srs, 1, false, '2026-12-29')
assert.deepEqual(srs[1], { no: 1, stage: 0, due: '2026-12-30' })

const synced = syncSrsWithLessons(srs, [1, 2, 3], '2026-12-30')
assert.equal(synced[2].due, '2026-12-30')
assert.equal(synced[3].due, '2026-12-30')

const backupWithSrs = buildBackup(
  {
    lessons: [1, 2],
    bookmarks: [],
    missed: [],
    scenes: [],
    resume: null,
    srs: synced,
  },
  fixedDate
)
const parsedWithSrs = parseBackup(JSON.stringify(backupWithSrs))
assert.deepEqual(parsedWithSrs?.srs, synced)

// 5. 1-minute Placement Quiz audio integrity & recommendation tests
assert.equal(PLACEMENT_QUESTIONS.length, 6)
for (const q of PLACEMENT_QUESTIONS) {
  const mp3Path = 'public/voice/' + q.audioKey + '.mp3'
  assert.ok(statSync(mp3Path).size > 1024, `Placement audio missing: ${mp3Path}`)
}
// flags: 1 = correct answer for that question (answer positions are shuffled, so derive from `correct`)
const answersFor = flags => flags.map((f, i) => (f ? PLACEMENT_QUESTIONS[i].correct : (PLACEMENT_QUESTIONS[i].correct + 1) % 3))
assert.equal(evaluatePlacement(answersFor([0, 0, 0, 0, 0, 0])).startLesson, 1)
assert.equal(evaluatePlacement(answersFor([1, 1, 0, 0, 0, 0])).startLesson, 11)
assert.equal(evaluatePlacement(answersFor([1, 1, 1, 1, 0, 0])).startLesson, 21)
assert.equal(evaluatePlacement(answersFor([1, 1, 1, 1, 1, 1])).startLesson, 31)

// 6. Pattern Substitution & Application Drill across all 60 lessons
let distractorRounds = 0
for (const lesson of lessons) {
  const rounds = buildPatternDrill(lesson, seededRng)
  assert.equal(rounds.length, 3, `Lesson ${lesson.no} drill must have 3 rounds`)
  for (const r of rounds) {
    assert.ok(r.ko && r.ja, `Lesson ${lesson.no} drill ko/ja`)
    const mp3Path = 'public/voice/' + r.audioKey + '.mp3'
    assert.ok(statSync(mp3Path).size > 512, `Drill audio missing: ${mp3Path}`)
    assert.ok(r.bank.length >= r.parts.length, `Lesson ${lesson.no} bank >= parts`)
    for (const p of r.parts) {
      assert.ok(r.bank.includes(p), `Lesson ${lesson.no} bank includes ${p}`)
    }
    if (r.bank.length > r.parts.length) distractorRounds++
  }
}
assert.equal(distractorRounds, 180, 'All 180 drill rounds across 60 lessons must include distractors')

// 7. Phase 3 Practical Specials (6 packs, 24 clinic cards, 18 quizzes) & Native Tempo verification
assert.ok(NATIVE_TEMPO_RATE > 1.1 && NATIVE_TEMPO_RATE <= 1.25, 'Native tempo rate must be natural fast speed')
assert.equal(SPECIAL_PACKS.length, 6)
assert.deepEqual(cleanIds([1, 6, 7, 0, -1], 'specials'), [1, 6])

for (const pack of SPECIAL_PACKS) {
  assert.equal(pack.guides.length, 3, `Special pack ${pack.id} must have 3 Japanese audio guide topics`)
  assert.equal(pack.cards.length, 4, `Special pack ${pack.id} cards count`)
  assert.equal(pack.quizzes.length, 3, `Special pack ${pack.id} quizzes count`)
  for (const g of pack.guides) {
    assert.ok(g.label && g.lessonNo >= 1 && g.lessonNo <= 60, `Pack ${pack.id} guide meta`)
    const guideMp3 = 'public/guides/lesson-' + String(g.lessonNo).padStart(2, '0') + '.mp3'
    assert.ok(statSync(guideMp3).size > 1024, `Pack ${pack.id} Japanese guide audio missing: ${guideMp3}`)
  }
  for (const c of pack.cards) {
    assert.ok(c.ko && c.ja && c.tip, `Pack ${pack.id} card text`)
    assert.ok(c.lessonNo >= 1 && c.lessonNo <= 60, `Pack ${pack.id} lessonNo`)
    assert.ok(
      pack.guides.some(g => g.lessonNo === c.lessonNo),
      `Pack ${pack.id} card lesson ${c.lessonNo} must match one of pack.guides`
    )
    const mp3 = 'public/voice/' + c.audioKey + '.mp3'
    assert.ok(statSync(mp3).size > 512, `Pack ${pack.id} card audio missing: ${mp3} (${c.ko})`)
  }
  for (const q of pack.quizzes) {
    assert.ok(q.situation && q.why && q.modelKo, `Pack ${pack.id} quiz fields`)
    assert.equal(new Set(q.options).size, 3, `Pack ${pack.id} quiz unique options`)
    assert.ok([0, 1, 2].includes(q.correct), `Pack ${pack.id} quiz correct index`)
    const mp3 = 'public/voice/' + q.audioKey + '.mp3'
    assert.ok(statSync(mp3).size > 512, `Pack ${pack.id} quiz audio missing: ${mp3} (${q.modelKo})`)
  }
}

const backupWithSpecials = buildBackup(
  {
    lessons: [1, 21],
    bookmarks: [],
    missed: [],
    scenes: [1],
    specials: [1, 4, 6, 9],
    resume: null,
  },
  fixedDate
)
assert.deepEqual(backupWithSpecials.specials, [1, 4, 6])
assert.deepEqual(parseBackup(JSON.stringify(backupWithSpecials))?.specials, [1, 4, 6])

// 8. Waveform envelope extraction & rhythm similarity tests
const silentWave = extractWaveform(new Float32Array(2400), 2400)
assert.equal(silentWave.silent, true)
assert.equal(silentWave.bars.length, WAVEFORM_BINS)
assert.equal(compareWaveforms(silentWave, silentWave).score, 0)

const synthSamples = new Float32Array(24000) // 1.0s at 24kHz
for (let i = 2400; i < 21600; i++) {
  const env = 0.5 + 0.5 * Math.sin((i / 24000) * Math.PI * 4)
  synthSamples[i] = Math.sin(i * 0.2) * env * 0.6
}
const modelWave = extractWaveform(synthSamples, 24000)
assert.equal(modelWave.silent, false)
assert.ok(modelWave.durationSec >= 0.7 && modelWave.durationSec <= 0.9)
const selfMatch = compareWaveforms(modelWave, modelWave)
assert.ok(selfMatch.score >= 95, `Expected high self-similarity score, got ${selfMatch.score}`)

// 9. Bilingual vocabulary & 60-lesson sentence search tests
assert.equal(matchesBilingual('예약하다', '予約する', '', '予約'), true)
assert.equal(matchesBilingual('예약하다', '予約する', '', '예약'), true)
assert.equal(matchesBilingual('예약하다', '予約する', '', 'トイレ'), false)
const jaHits = searchLessonSentences(lessons, '予約')
assert.ok(jaHits.length >= 2, 'Expected Japanese sentence search hits for 予約')
const koHits = searchLessonSentences(lessons, '화장실')
assert.ok(koHits.length >= 1, 'Expected Korean sentence search hits for 화장실')

// 10. Study streak & 7-day stamp calculation + backup round-trip tests
assert.deepEqual(cleanStudyDays(['2026-12-18', 'bad', '2026-12-16', '2026-12-18']), [
  '2026-12-16',
  '2026-12-18',
])
let days = recordStudyDay(['2026-12-16', '2026-12-17'], '2026-12-18')
const activeStreak = computeStreak(days, '2026-12-18')
assert.equal(activeStreak.current, 3)
assert.equal(activeStreak.studiedToday, true)
assert.equal(activeStreak.recent7.length, 7)
assert.equal(activeStreak.recent7.at(-1)?.done, true)

// Yesterday's streak stays alive before today's first study
const carryStreak = computeStreak(['2026-12-16', '2026-12-17'], '2026-12-18')
assert.equal(carryStreak.current, 2)
assert.equal(carryStreak.studiedToday, false)

const backupWithDays = buildBackup(
  {
    lessons: [1],
    bookmarks: [],
    missed: [],
    scenes: [],
    studyDays: days,
    resume: null,
  },
  fixedDate
)
assert.deepEqual(parseBackup(JSON.stringify(backupWithDays))?.studyDays, days)

// 11. Zero accidental Hangul inside pure Japanese translation fields across all packs & lessons
for (const pack of SPECIAL_PACKS) {
  assert.ok(!/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(pack.title + pack.subtitle), `Pack ${pack.id} title Hangul typo`)
  for (const c of pack.cards) {
    assert.ok(!/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(c.ja), `Pack ${pack.id} ja Hangul typo: ${c.ja}`)
  }
}

// 12. Authentic '라떼' pronunciation (no '라테' anywhere) & complete illustration coverage across all 341 words
const sample10 = sampleWords.find(w => w.id === 10)
assert.equal(sample10?.ko, '라떼', 'Sample word 10 must be 라떼')
assert.equal(sample10?.answer, '라떼 두 잔', 'Sample word 10 answer must be 라떼 두 잔')
assert.ok(statSync('public/voice/word-10.mp3').size > 1024, 'word-10.mp3 must exist')
assert.ok(statSync('public/voice/example-10.mp3').size > 1024, 'example-10.mp3 must exist')

const scene4Reply = scenes.find(s => s.id === 4)?.turns[0]?.answers[0]
assert.equal(scene4Reply?.ko, '라떼 한 잔 주세요.', 'Scene 4 reply must use 라떼')
assert.equal(scene4Reply?.kana, 'ラッテ ハン ジャン ジュセヨ。', 'Scene 4 kana must be ラッテ')
assert.ok(statSync('public/voice/scene-401.mp3').size > 1024, 'scene-401.mp3 must exist')

const lesson43Reply = lessons.find(l => l.no === 43)?.dialogue.find(([ko]) => ko.includes('라떼'))
assert.ok(lesson43Reply, 'Lesson 43 must contain 라떼 dialogue line')
assert.ok(
  statSync('public/voice/' + courseKey(lesson43Reply[0]) + '.mp3').size > 1024,
  'Lesson 43 라떼 dialogue audio must exist'
)

for (const w of sampleWords) {
  assert.ok(!w.ko.includes('라테') && !w.answer.includes('라테'), `Found obsolete 라테 in sample ${w.id}`)
  assert.ok(statSync(`public/art/item-${w.id}.webp`).size > 512, `Missing WebP art for sample ${w.id}`)
}
for (const s of scenes) {
  for (const t of s.turns) {
    for (const line of [t.ask, ...t.answers]) {
      assert.ok(!line.ko.includes('라테'), `Found obsolete 라테 in scene ${s.id}`)
    }
  }
}

const uniqueCards = new Map()
for (const w of sampleWords) uniqueCards.set(`${w.ko}|${w.ja}`, { ko: w.ko, ja: w.ja, sampleId: w.id })
let courseArtCount = 0
for (const lesson of lessons) {
  for (const [ko] of lesson.examples) {
    assert.ok(!ko.includes('라테'), `Found obsolete 라테 in lesson ${lesson.no} example`)
  }
  for (const [ko] of lesson.dialogue) {
    assert.ok(!ko.includes('라테'), `Found obsolete 라테 in lesson ${lesson.no} dialogue`)
  }
  for (const [ko, ja] of lesson.words) {
    assert.ok(!ko.includes('라테'), `Found obsolete 라테 in lesson ${lesson.no} word`)
    const cardKey = `${ko}|${ja}`
    if (!uniqueCards.has(cardKey)) {
      uniqueCards.set(cardKey, { ko, ja })
      const artKey = courseKey(cardKey).slice(7)
      const webpPath = `public/art/words/${artKey}.webp`
      assert.ok(statSync(webpPath).size > 1500, `Missing or corrupt WebP art for ${ko} (${ja}): ${webpPath}`)
      courseArtCount++
    }
  }
}
assert.equal(courseArtCount, 329, `Expected 329 dedicated course WebP illustrations, got ${courseArtCount}`)
assert.equal(uniqueCards.size, 341, `Expected 341 total vocabulary cards, got ${uniqueCards.size}`)

console.log(
  `All checks passed: SRS, Placement, 180 Drills, 6 Specials, Waveform, Search, Streak, 라떼 Audio & ${uniqueCards.size} Authentic WebP Illustrated Cards (12 sample + ${courseArtCount} course WebPs) OK`
)
