import { plates,contrasts,positions } from '../src/features/pronunciation/examples.ts'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { readLessons } from './lessons.mjs'
import { courseLines } from './course-lines.mjs'
import { courseKey } from '../src/shared/audio/course-key.ts'
import { onsets,nuclei,labs } from '../src/features/step01-hangul/phonics.ts'
import { finalModels } from '../src/features/step02-pronunciation/finals.ts'
import { strokes } from '../src/data/practice.ts'
import { words } from '../src/data/samples.ts'
import { unitTitle } from '../src/data/catalog.ts'

const lessons=await readLessons()
const rows=lessons.flatMap(l=>l.patterns)
function covers(start,end,letters){
  const forms=lessons.slice(start-1,end).flatMap(l=>l.patterns.map(p=>p[0]))
  for (const letter of letters) assert.ok(forms.includes(letter),'No explanation for '+letter)
}
covers(1,10,onsets+nuclei)
covers(12,13,'ㄱㄲㄴㄷㄹㅁㅂㅅㅆㅇㅈㅊㅋㅌㅍㅎ')
covers(14,14,'ㄳㄵㄶㄺㄻㄼㄽㄾㄿㅀㅄ')
for(const {patterns} of lessons.slice(11,14))for (const [form] of patterns){
  assert.ok(finalModels[form],form)
}
for (const letter of onsets+nuclei){
  assert.ok(Object.values(labs).some(l=>l.fixed.includes(letter)),letter)
  assert.ok(strokes[letter].length,letter)
}
const content=rows.flat().join(' ')
for(const term of ['이에요','아니에요','은 / 는','이 / 가','을 / 를','없어요','아요','었어요','ㅂ니다','않아요','한 / 두','부터','고 싶어요','고 있어요','거예요','수 있어요','세요','주세요','ㄹ까요','지만','면','돼요','마세요','듣다','덥다','모르다','짓다','그렇다','쓰다','살다']){
  assert.ok(content.includes(term),'No pattern for '+term)
}
const vocab=new Set(words.map(w=>w.ko+'|'+w.ja))
for(const l of lessons){
  assert.ok(unitTitle(l.no))
  for(const [ko,ja] of l.words)vocab.add(ko+'|'+ja)
  assert.ok(l.examples.filter(([ko])=>ko.includes(' ')).length>1 || l.dialogue.some(([ko])=>ko.includes(' ')), 'No ordering task '+l.no)
}
assert.equal(new Set([...vocab].map(courseKey)).size,vocab.size)
const clips=await courseLines()
for(const key of clips.keys())assert.ok(statSync('public/voice/'+key+'.mp3').size>1000,key)
for (const plate of plates)assert.ok(statSync('public/art/pronunciation/'+plate+'.webp').size>1000)
for (const word of Object.values(contrasts).flat())assert.ok(plates.includes(positions[word][1]))
console.log(rows.length,'patterns,',lessons.flatMap(l=>l.examples).length,'examples,',vocab.size,'cards,',lessons.length,'exchanges,',clips.size,'course and writing clips OK')

// The crossbars on ㅐ, ㅒ and ㅙ must touch the second stem.
for(const [letter,bars] of [['ㅐ',[1]],['ㅒ',[1,2]],['ㅙ',[3]]]){
  const guide=strokes[letter]
  const stem=guide.at(-1).match(/^M(\d+)/)[1]
  for(const bar of bars)assert.equal(guide[bar].match(/L(\d+)/)[1],stem,letter)
}
