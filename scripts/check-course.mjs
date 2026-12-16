import assert from 'node:assert/strict'
import { readLessons } from './lessons.mjs'

const step = Number(process.argv[2] ?? 0)
assert.ok(Number.isInteger(step) && step>=0 && step<=6)
const lessons = await readLessons(step)
assert.equal(lessons.length, step ? 10 : 60)
for (const [i,l] of lessons.entries()) {
  assert.equal(l.no,(step ? step-1 : 0)*10+i+1)
  const msg = '第'+l.no+'課'
  const filled = text => typeof text === 'string' && text.trim() && !/TODO|TBD|準備中/.test(text)
  assert.ok(filled(l.goal) && filled(l.note),msg)
  assert.ok(l.patterns.length>=2 && l.patterns.every(row=>row.length===3 && row.every(filled)),msg+' patterns')
  assert.ok(l.examples.length>=3 && l.words.length>=3 && l.dialogue.length===2,msg+' counts')
  for (const rows of [l.examples,l.words,l.dialogue]) {
    assert.equal(new Set(rows.map(row=>row[0])).size,rows.length,msg+' duplicate Korean')
    for (const row of rows) {
      assert.ok(row.length===2 && row.every(filled),msg)
      assert.match(row[0],/^[가-힣][가-힣 .,!?]*$/,msg+' audio '+row[0])
    }
  }
  assert.equal(new Set(l.examples.map(row=>row[1])).size,l.examples.length,msg+' listening options')
  const q=l.quiz
  assert.ok(filled(q.question) && filled(q.why) && q.options.length===3 && new Set(q.options).size===3 && q.options.every(filled),msg+' quiz')
  assert.ok([0,1,2].includes(q.correct),msg+' answer')
}
console.log(lessons.length,'lessons OK',lessons[0].no,'to',lessons.at(-1).no)
