import { strict as assert } from 'node:assert'
import { statSync, readFileSync } from 'node:fs'
import { courses, extra, unitHeading, unitTitle } from '../src/data/catalog.ts'
import { clips, samples, words, picture } from '../src/data/samples.ts'
import { practice, strokes, letters, newClips } from '../src/data/practice.ts'
import { blocksFor, clipFor, deck, lessonPuzzles, puzzleClips, shuffledTiles } from '../src/shared/hangul/puzzle.ts'

function media(name){assert.ok(statSync('public'+name).size>0,name)}
assert.equal(courses.length,6)
assert.deepEqual(unitHeading(10),{title:'母音の組み合わせ②',detail:'ㅘ・ㅙ・ㅚ・ㅝ・ㅞ・ㅟ・ㅢ',lang:'ko'})
assert.deepEqual(unitHeading(18),{title:'子音同化',detail:'鼻音化・流音化',lang:'ja'})
assert.deepEqual(unitHeading(20),{title:'口蓋音化と ㅎ の脱落'})
assert.equal(samples.length,courses.length)
assert.deepEqual(extra.map(group=>group.topics.length),[20,20,10])
for(const [i,course] of courses.entries()){
  assert.equal(course.units.length,10)
  const lesson=samples[i]
  assert.equal(Math.floor((lesson.no-1)/10),i)
  assert.ok(unitTitle(lesson.no))
  media('/art/unit-'+(i+1)+'.webp')
  assert.equal(lesson.items.length,2)
  for(const item of lesson.items){
    assert.ok(item.ko && item.ja && item.tip)
    assert.equal(item.parts.length,lesson.labels.length)
    assert.equal(new Set(item.parts).size,item.parts.length)
    if(i>1) assert.equal(item.parts.join(''),item.answer.replaceAll(/[. ]/g,''))
    else if(i===0) assert.equal(item.parts[0]==='ㄱ'?'가':'나',item.answer)
    else assert.equal(item.parts[1]==='ㄹ'?'물':'문',item.answer)
    media(picture(item))
  }
}
media('/art/class.webp')
media('/art/class-mobile.webp')
media('/art/hori-face.webp')
function checkIcon(path,size){
  const png=readFileSync('public'+path)
  assert.equal(png.toString('ascii',1,4),'PNG',path)
  assert.equal(png.readUInt32BE(16),size,path)
  assert.equal(png.readUInt32BE(20),size,path)
}
const manifest=JSON.parse(readFileSync('public/manifest.webmanifest','utf8'))
for(const icon of manifest.icons) checkIcon(icon.src,parseInt(icon.sizes,10))
for(const size of [192,512]){
  assert.ok(manifest.icons.some(icon=>icon.purpose==='any' && icon.sizes===size+'x'+size))
}
const masked=manifest.icons.find(icon=>icon.purpose==='maskable' && icon.sizes==='512x512')
assert.ok(masked && manifest.icons.every(icon=>icon===masked || icon.src!==masked.src))
const html=readFileSync('index.html','utf8')
for(const size of [48,180,192]){
  const rel=size===180?'apple-touch-icon':'icon'
  const tag=html.match(new RegExp('<link rel="'+rel+'"[^>]*sizes="'+size+'x'+size+'"[^>]*>'))?.[0]
  assert.ok(tag,rel+' '+size)
  checkIcon(tag.match(/href="([^"]+)"/)[1],size)
}
assert.equal(words.length,12)
assert.equal(Object.keys(clips).length,24)
for(const file in clips) media('/voice/'+file+'.mp3')
media('/art/bear.svg')
assert.equal(Object.keys(practice).length,samples.length)
const covered=new Set()
for(const sample of samples){
  const p=practice[sample.no]
  assert.ok(p.letters.includes(p.first))
  assert.ok(p.reply[0].includes(p.highlight))
  assert.ok(p.prompt[1] && p.reply[1] && p.scene)
  for(const glyph of p.letters){
    assert.ok(strokes[glyph].length>0)
    assert.ok(strokes[glyph].every(d=>/^M\d+ \d+/.test(d)))
    covered.add(glyph)
  }
}
assert.equal(covered.size,19)
for (const glyph of 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ') {
  assert.ok(strokes[glyph]?.length && strokes[glyph].every(d=>/^M\d+ \d+/.test(d)),glyph)
  covered.add(glyph)
}
assert.equal(covered.size,letters.length)
assert.equal(Object.keys(newClips).length,letters.length+samples.length*2)
for(const [name,ko] of Object.entries(newClips)){
  assert.match(ko,/^[가-힣 .,!?]+$/)
  media('/voice/'+name+'.mp3')
}
const puzzleParts=['ㄴㅏㅂㅣ','ㄴㅏㅁㅜ','ㅇㅗㄹㅣ','ㄷㅏㄹ','ㅁㅜㄹ','ㄱㅗㅁ','ㅁㅜㄴ','ㄱㅏㅂㅏㅇ']
assert.equal(deck.length,puzzleParts.length)
const audio={...clips,...newClips,...puzzleClips}
const pieceNames={'ㄴ':'니은','ㅏ':'아','ㅂ':'비읍','ㅣ':'이','ㅁ':'미음','ㅜ':'우','ㅇ':'이응','ㅗ':'오','ㄹ':'리을','ㄷ':'디귿','ㄱ':'기역'}
for(const [index,card] of deck.entries()){
  const blocks=blocksFor(card.ko)
  const required=blocks.flatMap(b=>b.pieces)
  assert.equal(required.join(''),puzzleParts[index])
  for(const block of blocks){
    assert.equal(block.stacked,'ㅗㅜ'.includes(block.pieces[1]))
    assert.deepEqual(required.slice(block.start,block.start+block.pieces.length),block.pieces)
  }
  for(const glyph of [card.ko,...blocks.map(b=>b.glyph),...required]){
    const key=clipFor(glyph)
    assert.equal(audio[key],pieceNames[glyph]??glyph)
    media('/voice/'+key+'.mp3')
  }
  for(let pass=0;pass<25;pass++){
    const pool=shuffledTiles(card.ko)
    assert.equal(pool.length,6)
    for(const part of required){
      assert.ok(pool.includes(part))
      pool.splice(pool.indexOf(part),1)
    }
    assert.ok(pool.every(p=>!required.includes(p)))
  }
}
for(const lesson of samples.slice(0,2)){
  assert.deepEqual(lessonPuzzles[lesson.no].map(c=>c.ko).sort(),lesson.items.map(i=>i.ko).sort())
}
console.log('60 lesson titles, 50 planned extras, 6 picture workshops, 12 illustrated cards,',covered.size,'letters, 6 dialogues,',deck.length,'puzzles,',Object.keys(audio).length,'workshop and quiz audio files OK')
