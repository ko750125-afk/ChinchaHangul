import { strict as assert } from 'node:assert'
import { statSync } from 'node:fs'
import { scenes, sceneClips, chapters } from '../src/features/speaking/scenes.ts'
import { arrange, emptyField } from '../src/features/playground/field.ts'
import { basics, consonants, compose, blocksFor, soundFor, deck, playgroundClips, puzzleClips } from '../src/shared/hangul/puzzle.ts'
import { clips } from '../src/data/samples.ts'
import { practice } from '../src/data/practice.ts'

const sounds={...clips,...puzzleClips,...playgroundClips()}
const seen=new Set()
function media(key){assert.ok(statSync('public/voice/'+key+'.mp3').size>1024,key)}
for(const file in playgroundClips())media(file)
for(const part of consonants+basics)assert.ok(sounds[soundFor(part)],part)
for(const [index,part] of [...consonants].entries()){
  const model='그느드르므브스으즈흐'[index]
  assert.equal(sounds[soundFor(part)],model,part)
  assert.equal(soundFor(part),soundFor(model))
  media(soundFor(part))
}
assert.equal([...basics].map(p=>sounds[soundFor(p)]).join(''),'아어오우으이')
for(const c of consonants)for(const v of basics)for(const end of ' '+consonants){
  const glyph=compose(c,v,end)
  const parts=blocksFor(glyph)[0].pieces
  assert.equal(parts.join(''),(c+v+end).trim())
  assert.equal(sounds[soundFor(glyph)],'ㅅㅈㅎ'.includes(end)?compose(c,v,'ㄷ'):glyph)
  seen.add(glyph)
}
assert.equal(seen.size,660)
const board={width:296,height:320,size:48}
let index=0
const place=(state,text,x=.4,y=.5,tap=false)=>arrange(state,{text,x,y,id:++index},board,tap)
for(const b of [board,{width:864,height:375,size:59},{width:228,height:148,size:42}]){
  let field=emptyField
  for(const card of deck){
    const parts=blocksFor(card.ko).flatMap(s=>s.pieces)
    for(const text of parts) field=arrange(field,{id:++index,text,x:0,y:0},b,true).state
    assert.ok(field.collected.includes(card.id),card.ko)
    assert.equal(field.pieces.length,0)
  }
  assert.equal(field.collected.length,8)
}
const na=place(place(emptyField,'ㅏ').state,'ㄴ').state
assert.equal(na.pieces[0].text,'나')
assert.equal(place(na,'ㅂ',.4,.66).placed.text,'납')
const split=place(na,'ㅂ',.58,.5).state
assert.equal(split.pieces.length,2)
assert.equal(place(split,'ㅣ',.70,.5).found.ko,'나비')
const far=place(na,'ㅂ',.88,.5).state
const two=place(far,'ㅣ',.88,.5).state
assert.equal(two.pieces.length,2)
assert.equal(two.collected.length,0)
const close=arrange(two,{...two.pieces[1],x:.575},board)
assert.equal(close.found.ko,'나비')
assert.equal(close.state.pieces.length,0)
assert.equal(place(na,'비',.22,.5).found,undefined)
assert.equal(place(na,'비',.56,.8).found,undefined)
const started=place(na,'한',.85,.79).state
assert.deepEqual(place(started,'비',.56,.5).state.pieces.map(p=>p.text),['한'])
assert.equal(scenes.length,chapters.length*3)
const keys=new Set()
const readings=new Map()
function checkKana(ko,kana){
  assert.match(kana,/^[ァ-ヺー 、。？！]+$/u,ko)
  assert.equal(kana.match(/[、。？！]/gu)?.join(''),ko.replace(/[^,.!?]/g,'').replaceAll(',','、')
    .replaceAll('.','。').replaceAll('!','！').replaceAll('?','？'),ko)
  if(readings.has(ko))assert.equal(readings.get(ko),kana,ko)
  readings.set(ko,kana)
}
for(const {prompt,reply} of Object.values(practice)){
  for(const [ko,,kana] of [prompt,reply])checkKana(ko,kana)
}
for(const [i,s] of scenes.entries()){
  assert.equal(s.id,i+1)
  assert.equal(s.turns.length,3)
  assert.ok(s.turns.some(t=>t.answers.length===2))
  for(const t of s.turns){
    assert.ok(t.answers.length===1||t.answers.length===2)
    for(const line of [t.ask,...t.answers]){
      assert.ok(line.ja.length)
      checkKana(line.ko,line.kana)
      assert.match(line.ko,/^[가-힣 .,!?]+$/)
      assert.equal(sceneClips[line.key],line.ko)
      assert.ok(!keys.has(line.key))
      keys.add(line.key)
      media(line.key)
    }
  }
}
assert.equal(readings.get('안녕하세요!'),'アンニョンハセヨ！')
assert.equal(readings.get('밥 먹어요.'),'パム モゴヨ。')
console.log('Kana checked for',keys.size+Object.keys(practice).length*2,'lines and 10 consonant sounds')
console.log(seen.size,'syllables, 8 free-play words, 3 sizes,',scenes.length,'scenes,',keys.size,'spoken lines OK')
