import assert from 'node:assert/strict'
import { statSync, readFileSync } from 'node:fs'
import { GRAMMAR_LESSONS } from '../src/nobinobi/modules/grammar-scene/grammar-lessons.ts'
import { BEGINNER_12_LESSONS } from '../src/nobinobi/modules/beginner-lab/beginner-curriculum.ts'
import { BASIC_VOCA_18_SCENES } from '../src/nobinobi/modules/real-voca/basic-voca-scenes.ts'
import { GRAMMAR_02_24_VOCA_SETS } from '../src/nobinobi/modules/grammar-scene/grammar-voca.ts'
import { ANI_DRAMA_EP02_12_VOCA_SETS } from '../src/nobinobi/modules/ani-drama/ep02-12-voca.ts'
import { KDRAMA_EP02_12_VOCA_SETS } from '../src/nobinobi/modules/kdrama-nuance/kdrama-ep02-12-voca.ts'

const media = path => assert.ok(statSync('public' + path).size > 500, path)
const sentences = new Map()
assert.equal(GRAMMAR_LESSONS.length, 24)
for (const lesson of GRAMMAR_LESSONS) {
  media('/audio/step03-ko/g' + String(lesson.id).padStart(2, '0') + '-lecture.mp3')
  assert.equal(lesson.sentences.length, 3)
  assert.equal(lesson.extraExamples.length, 2)
  for (const line of [...lesson.sentences, ...lesson.extraExamples]) {
    if (line.image) media(line.image)
    media(line.audioSrc)
    sentences.set(line.audioSrc, line.koreanAnswer ?? line.ko)
  }
}
for (const pack of GRAMMAR_02_24_VOCA_SETS) {
  for (const w of pack.words) {
    media(w.audioSrc)
    assert.equal(sentences.get(w.episodeAudioSrc), w.episodeLineKo, w.id)
  }
}
for (const [folder, packs] of [['ani-drama/hana-ep', ANI_DRAMA_EP02_12_VOCA_SETS], ['kdrama/ep', KDRAMA_EP02_12_VOCA_SETS]]) {
  assert.equal(packs.length, 11)
  for (const [i, pack] of packs.entries()) {
    const path = 'public/' + folder + String(i + 2).padStart(2, '0') + '/episode.json'
    const script = JSON.parse(readFileSync(path, 'utf8'))
    for (const w of pack.words) {
      media(w.audioSrc)
      media(w.episodeAudioSrc)
      assert.ok(script.lines.some(line => line.ko === w.episodeLineKo && line.ja === w.episodeLineJa), w.id)
    }
  }
}
assert.equal(BASIC_VOCA_18_SCENES.length, 18)
for (const scene of BASIC_VOCA_18_SCENES) {
  media(scene.imageSrc)
  assert.equal(scene.items.length, 10)
  for (const w of scene.items) {
    media(w.wordAudioSrc)
    media(w.phraseAudioSrc)
    for (const other of scene.items) {
      if (w.widthPct * w.heightPct <= other.widthPct * other.heightPct) continue
      assert.ok(Math.abs(w.xPct - other.xPct) > other.widthPct / 2 ||
        Math.abs(w.yPct - other.yPct) > other.heightPct / 2, w.id + ' covered by ' + other.id)
    }
  }
}
for (const lesson of BEGINNER_12_LESSONS) {
  assert.equal(lesson.quizzes.length, 5)
  const clips = new Map(lesson.slides.flatMap(s => s.cards.map(c => [c.audioSrc, c.ko])))
  for (const q of lesson.quizzes) {
    media(q.audioSrc)
    assert.equal(q.choices.filter(c => c === q.correctChoice).length, 1)
    if (clips.has(q.audioSrc)) assert.equal(clips.get(q.audioSrc), q.spokenKo, q.id)
  }
}
console.log('Grammar scenes, chapter previews, drama expansions, object targets and beginner quizzes OK')

// Load the same course modules as the client, including Vite's extensionless imports.
const { createServer } = await import('vite')
const server = await createServer({
  configFile: false, appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
try {
  const { parseStudioBackup, restoreStudioBackup } = await server.ssrLoadModule('/src/nobinobi/lib/studio-backup.ts')
  const { DEFAULT_STUDIO_PROGRESS } = await server.ssrLoadModule('/src/nobinobi/lib/studio-progress.ts')
  const progress = structuredClone(DEFAULT_STUDIO_PROGRESS)
  progress.courses['grammar-scene'].done = 2
  const data = {
    format: 'chincha-studio', version: 1, createdAt: new Date().toISOString(),
    progress, lessons: [], glyphs: [], basic: [], preview: [], grammar: [1, 24],
  }
  const parse = patch => parseStudioBackup(JSON.stringify({...data, ...patch}))
  assert.deepEqual(parse({}), data)
  for (const patch of [{version: 2}, {grammar: [0]}, {grammar: [1, 1]}, {progress: null}, {preview: ['unknown']}, {unexpected: true}]) {
    assert.throws(() => parse(patch))
  }
  const previous = new Map([['unrelated', 'keep'], ['chincha_grammar_done_v1', '[5]']])
  const store = new Map(previous)
  let simulateFull = true
  const storage = {
    getItem: key => store.get(key) ?? null,
    removeItem: key => store.delete(key),
    setItem(key, value) {
      if (simulateFull && key === 'chincha_voca_basic_v2') throw new Error('quota')
      store.set(key, value)
    },
  }
  assert.throws(() => restoreStudioBackup(data, storage))
  assert.deepEqual(store, previous)
  simulateFull = false
  restoreStudioBackup(data, storage)
  assert.equal(store.get('chincha_grammar_done_v1'), '[1,24]')
  assert.equal(store.get('unrelated'), 'keep')
  assert.equal(store.size, 7)
  const { questions, reviewChoices, updateReviews, REVIEW_KEY } = await server.ssrLoadModule('/src/nobinobi/lib/review.ts')
  assert.equal(questions.size, 764)
  for (const [id, question] of questions) {
    const choices = reviewChoices(question)
    assert.ok(choices.length >= 2 && choices.length <= 4, id)
    assert.equal(choices.length, new Set(choices).size, id)
    assert.ok(choices.includes(question.answer), id)
    media(question.audio)
  }
  const id = 'q01-1'
  const reviews = updateReviews(updateReviews([], id, 'miss'), id, 'miss')
  assert.deepEqual(reviews, [{id, misses: 2}])
  assert.deepEqual(updateReviews(reviews, id, 'remove'), [])
  const current = parse({version: 2, reviews})
  for (const invalid of [[...reviews, ...reviews], [{id, misses: -1}], [{id: 'unknown', misses: 1}]]) {
    assert.throws(() => parse({version: 2, reviews: invalid}))
  }
  simulateFull = true
  assert.throws(() => restoreStudioBackup(current, storage))
  assert.equal(store.has(REVIEW_KEY), false)
  simulateFull = false
  restoreStudioBackup(current, storage)
  restoreStudioBackup(data, storage)
  assert.deepEqual(JSON.parse(store.get(REVIEW_KEY)), reviews)
  console.log('764 review questions, audio, retry counts and backup migration OK')
  console.log('Studio backup validation, replacement and rollback OK')
} finally {
  await server.close()
}
