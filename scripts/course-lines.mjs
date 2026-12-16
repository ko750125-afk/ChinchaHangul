import assert from 'node:assert/strict'
import { readLessons } from './lessons.mjs'
import { vowels, positions } from '../src/features/pronunciation/examples.ts'
import { finalModels } from '../src/features/step02-pronunciation/finals.ts'
import { newClips } from '../src/data/practice.ts'
import { courseKey } from '../src/shared/audio/course-key.ts'

export async function courseLines(step=0){
  const clips = new Map(Object.entries(newClips))
  function add(ko) {
    const key=courseKey(ko)
    assert.match(ko,/^[가-힣][가-힣 .,!?]*$/)
    if(clips.has(key)) assert.equal(clips.get(key),ko,'Audio key collision')
    clips.set(key,ko)
  }
  Object.keys(positions).forEach(add)
  vowels.forEach(([ko])=>add(ko))
  Object.values(finalModels).forEach(([,reading])=>add(reading))
  for (const lesson of await readLessons(step)) {
    for (const [ko] of [...lesson.examples,...lesson.words,...lesson.dialogue]) add(ko)
  }
  return clips
}
