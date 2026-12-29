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
