import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import {puzzleClips, playgroundClips, isVowel, compose} from '../src/shared/hangul/puzzle.ts'
import {labs, onsets, nuclei, syllableFor, labKey, labClips, contrast} from '../src/features/step01-hangul/phonics.ts'
import {changes, examples, matchingExamples, ruleClips} from '../src/features/step02-pronunciation/changes.ts'

const existing={...puzzleClips,...playgroundClips()}
const extra=labClips()
const sounds={...existing,...extra}
assert.equal(Object.keys(labs).length,10)
assert.equal(new Set(onsets).size,19)
assert.equal(new Set(nuclei).size,21)
const glyphs=new Set()
for(const unit of Object.values(labs)){
  for(const fixed of unit.fixed+(unit.reverse??'')){
    for(const other of isVowel(fixed)?onsets:nuclei){
      const [c,v]=isVowel(fixed)?[other,fixed]:[fixed,other]
      const glyph=syllableFor(fixed,other)
      assert.equal(glyph,compose(c,v))
      const pronounced=v==='ㅢ' && c!=='ㅇ'?compose(c,'ㅣ'):glyph
      assert.equal(sounds[labKey(glyph)],pronounced,glyph)
      glyphs.add(glyph)
      const series=contrast(fixed,other)
      assert.ok(series.includes(glyph))
      assert.ok(series.every(g=>sounds[labKey(g)]))
    }
  }
}
assert.equal(glyphs.size,399)
assert.equal(Object.keys(extra).length,321)
assert.ok(Object.keys(extra).every(key=>!(key in existing)))
assert.equal(contrast('ㅏ','ㄴ').join(''),'가나다')
assert.equal(contrast('ㄱ','ㅏ').join(''),'가거고')
assert.equal(contrast('ㅋ','ㅏ').join(''),'가카까')
assert.equal(contrast('ㄲ','ㅏ').join(''),'가카까')
assert.deepEqual(Object.keys(changes),['17','18','19','20'])
assert.equal(examples.length,29)
assert.equal(new Set(examples.map(e=>e.key)).size,examples.length)
for(const e of examples){
  assert.ok(e.ja && e.why && e.kana && e.reading!==e.ko)
  assert.equal(ruleClips[e.key],e.reading)
  assert.deepEqual(matchingExamples(e.ko),[e])
}
for(const [text,readings] of [
  ['밥 먹어요.',['밤 머거요']], ['감사합니다!',['감사함니다']],
  ['좋아요. 같이 들어요!',['조아요','가치']], ['국물 신라',['궁물','실라']],
  ['저는 학생입니다.',['학쌩','임니다']], ['가방',[]],
])assert.deepEqual(matchingExamples(text).map(e=>e.reading),readings)
for(const key of [...new Set([...glyphs].map(labKey)),...Object.keys(ruleClips)]){
  assert.ok(statSync('public/voice/'+key+'.mp3').size>1024,key)
}
console.log('10 sound labs, 399 combinations, 4 pronunciation lessons, 29 examples and contextual hints OK')

// Reference pairs are independent of the composition table.
const referenceVowels='ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣㅐㅔㅒㅖㅘㅙㅚㅝㅞㅟㅢ'
const referenceSounds='아야어여오요우유으이애에얘예와왜외워웨위의'
for(const [i,v] of [...referenceVowels].entries()){
  const glyph=syllableFor(v,'ㅇ')
  assert.equal(glyph,referenceSounds[i],v)
  assert.equal(sounds[labKey(glyph)],referenceSounds[i],v+' recording')
}
