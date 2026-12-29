import { readLessons } from './lessons.mjs'
import { levelGuides, hasGuide } from '../src/shared/lesson-engine/guide-catalog.ts'
import pilot3 from '../src/features/step03-basics/mini-lesson.json' with {type:'json'}
import pilot4 from '../src/features/step04-verbs/mini-lesson.json' with {type:'json'}
import pilot5 from '../src/features/step05-daily/mini-lesson.json' with {type:'json'}
import pilot6 from '../src/features/step06-conversation/mini-lesson.json' with {type:'json'}
import narrations from '../src/features/step02-pronunciation/narrations.json' with {type:'json'}
import { checkAsset, checkInstall, installAsset, streamedEpisode } from './asset-budget.mjs'
import { demonstrations, motionPlan, layout } from '../src/features/step02-pronunciation/change-motion.ts'
import { strict as assert } from 'node:assert'
import { readdirSync,readFileSync,statSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { blocksFor, compose } from '../src/shared/hangul/puzzle.ts'
import { timings, duration, frameAt } from '../src/features/pronunciation/motion-model.ts'
import { positions,vowels } from '../src/features/pronunciation/examples.ts'
import { courseKey } from '../src/shared/audio/course-key.ts'
import script from '../src/features/step01-hangul/intro-script.json' with {type:'json'}
import timing from '../src/features/step01-hangul/intro-timing.json' with {type:'json'}
import fingerprints from './motion-clips.json' with {type:'json'}
import recordings from './lesson-voices.json' with {type:'json'}
import { clips } from '../src/data/samples.ts'
import { puzzleClips, playgroundClips } from '../src/shared/hangul/puzzle.ts'
import { labClips } from '../src/features/step01-hangul/phonics.ts'
import { sceneClips } from '../src/features/speaking/scenes.ts'
import { examples as changes } from '../src/features/step02-pronunciation/changes.ts'
import { courseLines } from './course-lines.mjs'

// The general-purpose voice generator must leave reviewed takes intact.
const approvedKeys=new Set()
const phrases={...clips,...puzzleClips,...playgroundClips(),...labClips(),...sceneClips,
  ...Object.fromEntries(await courseLines()),...Object.fromEntries(changes.map(item=>[item.key,item.ko]))}
const lumiHashes=new Set()
for(const [line,{sha256,keys,voice}] of Object.entries(recordings)){
  if(voice!==undefined){
    assert.equal(voice,'Lumi','Unexpected voice: '+line)
    assert.match(line,/^[가-힣]$/u)
    assert.deepEqual(keys,['piece-'+line.charCodeAt(0)],'Unexpected Lumi playback key for '+line)
    assert.ok(!lumiHashes.has(sha256),'Duplicate Lumi recording: '+line)
    lumiHashes.add(sha256)
  }
  for(const key of keys){
    assert.equal(phrases[key],line,'Recording text changed for '+key)
    assert.ok(!approvedKeys.has(key),'Duplicate recording key '+key)
    approvedKeys.add(key)
    const audio=readFileSync('public/voice/'+key+'.mp3')
    assert.equal(createHash('sha256').update(audio).digest('hex'),sha256,'Reviewed recording replaced: '+line)
  }
}
// 훙 now uses the Korean 후 onset and 웅 ending, replacing the ambiguous 홍-like take.
assert.equal(lumiHashes.size,116,'Expected 116 independent Lumi syllables')
assert.equal(recordings['훙'].voice,undefined)
assert.deepEqual(recordings['훙'].keys,['piece-55001'])
assert.notEqual(recordings['훙'].sha256,recordings['홍'].sha256)
for(const [target,other] of [['놔','나'],['둬','더'],['뭐','머']]){
  assert.notEqual(recordings[target].sha256,recordings[other].sha256)
}
// Include every way a student can hear a clip, even single-letter drills.
// The offline pack also ships every MP3 in public/voice, including stale files.
for(const [key,line] of Object.entries(phrases)){
  assert.ok(approvedKeys.has(key),'Missing reviewed recording: '+key+' '+line)
}
for(const file of readdirSync('public/voice',{recursive:true})){
  if(!file.endsWith('.mp3'))continue
  const key=file.replaceAll('\\','/').slice(0,-4)
  assert.ok(approvedKeys.has(key),'Unregistered Korean MP3 in the offline pack: '+file)
}
console.log(Object.keys(recordings).length,'reviewed Korean recordings checked at',approvedKeys.size,'locations')

assert.equal(Object.keys(timings).length,Object.keys(positions).length+vowels.length)
for(const text of [...Object.keys(positions),...vowels.map(row=>row[0])]){
  const audio=readFileSync('public/voice/'+courseKey(text)+'.mp3')
  assert.equal(createHash('sha256').update(audio).digest('hex'),fingerprints[text],text+' audio changed. Re-align and update fingerprint.')
  const {segments,end}=timings[text]
  for(const [i,[start]] of segments.entries()){
    const next=segments[i+1]?.[0]??end
    assert.ok(next>start && end<duration(text))
    assert.equal(frameAt(text,(start+next)/2).index,i)
  }
  for(let ms=0;ms<=duration(text);ms+=4){
    const {pose}=frameAt(text,ms)
    for(const value of Object.values(pose))assert.ok(value>=0 && value<=1)
  }
}
assert.ok(frameAt('산',405).pose.tip>.95 && frameAt('산',405).pose.nasal>.95)
assert.ok(frameAt('강',375).pose.back>.95 && frameAt('강',375).pose.tip<.1)
assert.ok(frameAt('나라',294).pose.tip>.95 && frameAt('나라',390).pose.tip<.15)
assert.ok(frameAt('달',450).pose.tip>.95)
assert.ok(frameAt('어',156).pose.round<frameAt('오',156).pose.round)
assert.ok(frameAt('우',156).pose.round>frameAt('으',156).pose.round)
assert.equal(script.length,timing.cues.length)
assert.equal(timing.cues[0][0],0)
for(const [i,[begin,speak,stop]] of timing.cues.entries()){
  assert.ok(begin<speak && speak<stop && stop<(timing.cues[i+1]?.[0]??timing.duration))
  if(script[i][3])assert.ok(statSync('public/voice/'+script[i][3]+'.mp3').size>0)
}
const guide=readFileSync('public/guides/lesson-01.mp3')
assert.equal(createHash('sha256').update(guide).digest('hex'),timing.sha256,'Align the lesson cues when replacing its audio')
assert.equal(timing.cues[9][0],36040)
assert.deepEqual([script[1][2],script[8][2]],['가방','가'])
console.log('13 articulations, '+script.length+' narration segments OK')


for (const bad of ['film.mp4','movie.MOV','backup.webm','preview.gif','demo.m4v','video.m3u8']){
  assert.throws(()=>checkAsset('/art/'+bad,50))
}
assert.throws(()=>checkAsset('/guides/lesson-02.mp3',800001))
assert.throws(()=>checkInstall(3500001))
assert.ok(streamedEpisode('/ani-drama/hana-ep01/video.mp4'))
assert.ok(streamedEpisode('/kdrama/ep12/video.mp4'))
assert.ok(!streamedEpisode('/ani-drama/preview.mp4'))
assert.ok(!installAsset('/audio/roleplay-ko/travel-ep10-t01-male.mp3',[]))
assert.ok(!installAsset('/nb/roleplay/ep03-customer.webp',[]))
assert.ok(!installAsset('/guides/lesson-01.mp3',[]))
assert.ok(!installAsset('/assets/noto-sans-kr-91-hash.woff2',[]))
assert.ok(!installAsset('/voice/rule-1700.mp3',[]))
assert.ok(installAsset('/assets/intro-guide-hash.js',[]))
checkAsset('/guides/lesson-01.mp3',guide.length)
const seen=new Set()
for(const [n,items] of Object.entries(demonstrations)){
  for (const item of items){
    assert.equal(item.no,Number(n))
    assert.ok(!seen.has(item.ko))
    seen.add(item.ko)
    const {parts}=motionPlan(item)
    assert.ok(statSync('public/voice/'+item.key+'.mp3').size>1000)
    const letters=parts.filter(p=>!p.exit).map(p=>p.end)
    const order=(a,b)=>a.x-b.x || a.y-b.y
    assert.deepEqual(letters.sort(order),Object.values(layout(item.reading).pieces).sort(order),item.ko)
    assert.ok(parts.some(p=>p.highlight))
    if(item.action==='carry'){
      const moving=parts.filter(p=>p.moving)
      assert.equal(moving.length,1)
      assert.equal(moving[0].piece.letter,moving[0].end.letter)
      assert.ok(moving[0].piece.x<moving[0].end.x && moving[0].piece.y>moving[0].end.y)
    }
  }
}
assert.ok(seen.has('먹어요') && seen.has('옷이') && seen.has('앉아요'))
console.log(seen.size,'sound changes, app media and transfer limits OK')

const allLessons=await readLessons(0)
const pilots=[pilot3,pilot4,pilot5,pilot6]
const kinds=new Set(['join','row','compare','change','card','focus','dialogue','count','price','mouth'])
const lectures=readLectureSources(allLessons)

const byRule=new Map(Object.values(demonstrations).flat().map(item=>[item.key,item]))
assert.equal(byRule.size,10,'Expected ten pronunciation demonstration keys')
assert.deepEqual(narrations.map(g=>g.key).sort(),[...byRule.keys()].sort(),'Missing or duplicate pronunciation narration')
for(const track of narrations){
  const example=byRule.get(track.key)
  assert.equal(track.word,example.ko)
  assert.equal(track.reading,example.reading)
  assert.ok(track.captions.every(s=>typeof s==='string' && s.trim()),track.key+' empty caption')
  assert.equal(track.captions.length,track.starts.length)
  assert.equal(track.starts[0],0)
  assert.ok(track.starts.every((s,i)=>s<(track.starts[i+1]??track.readAt)))
  assert.ok(track.move[0]>0 && track.move[0]<track.move[1] && track.move[1]<track.readAt && track.readAt<track.duration)
  if(track.focus)assert.ok(layout(track.word).pieces[track.focus])
  const name=track.key+'.mp3'
  const narration=readFileSync('public/guides/'+name)
  checkAsset('/guides/'+name,narration.length)
  assert.equal(createHash('sha256').update(narration).digest('hex'),track.sha256,'Re-align Japanese narration for '+track.word)
  assert.equal(createHash('sha256').update(readFileSync('public/voice/'+name)).digest('hex'),track.exampleHash,'Replace Korean reading in narrated clip for '+track.word)
}
console.log(narrations.length,'Japanese guides with matching Korean examples OK')

// Each level has one featured lesson. Keep the narration, Korean example and timeline in sync.
assert.equal(levelGuides.length,6)
assert.deepEqual(levelGuides.map(g=>g.no),[1,17,...pilots.map(t=>t.no)])
for(const [i,{no,topic}] of levelGuides.entries()){
  assert.equal(Math.ceil(no/10),i+1)
  assert.ok(topic && hasGuide(no))
}
for(const track of pilots){
  const {no,captions,starts,duration}=track
  assert.equal(captions.length,6)
  assert.equal(starts.length,captions.length)
  assert.equal(starts[0],0)
  assert.ok(starts.every((s,i)=>s<(starts[i+1]??duration)))
  assert.ok(captions.slice(0,-1).every(t=>t.trim() && !/[가-힣]/.test(t)))
  const ko=captions.at(-1)
  assert.ok(allLessons.find(l=>l.no===no).examples.some(([s])=>s===ko))
  const path='/guides/lesson-'+no+'.mp3'
  const voice=readFileSync('public/voice/'+courseKey(ko)+'.mp3')
  const mix=readFileSync('public'+path)
  checkAsset(path,mix.length)
  assert.equal(installAsset(path,[]),false)
  assert.equal(createHash('sha256').update(mix).digest('hex'),track.sha256,'Check timing of lesson '+no)
  assert.equal(createHash('sha256').update(voice).digest('hex'),track.exampleHash,'Replace the model sentence in lesson '+no)
}
console.log('6 level guides, 4 new mini lessons and their Korean audio checked')

function checkScene(scene,label){
  assert.ok(Array.isArray(scene) && scene.length===5 && scene.every(v=>typeof v==='string'),label+' expected five text fields')
  const [caption,kind,a,b,c]=scene
  assert.ok(kinds.has(kind),label+' unknown scene '+kind)
  assert.match(caption,/^[^。？！.!?\r\nA-Za-zㄱ-ㅎㅏ-ㅣ가-힣]+[。？]$/u,label+' expected one Japanese sentence')
  assert.ok(/[ぁ-んァ-ヺ一-龯]/u.test(caption) && caption===caption.trim(),label+' expected Japanese narration')
  assert.ok(b.trim() && (kind==='focus' || a.trim()) && (kind==='focus' || kind==='row' || c.trim()),label+' empty scene field')
  if(kind==='focus'){
    assert.match(a+b+c,/^[가-힣][가-힣 .,!?]*$/,label+' Korean focus text')
    return
  }
  assert.ok([a,b,c].every(v=>v===v.trim()),label+' stray space')
  if(kind==='count')assert.match(a,/^([1-9]|10)$/,label+' count range')
  if(kind==='price')assert.match(a,/^[1-9][0-9]*$/,label+' won amount')
  if(kind==='row' || kind==='join'){
    assert.ok([a,b,c].every(v=>/^[ㄱ-ㅎㅏ-ㅣ가-힣 .,!?]*$/.test(v)),label+' expected Korean text')
  }else{
    assert.ok(c.length<=12 && /[ぁ-んァ-ヺ一-龯]/u.test(c),label+' expected a short Japanese hint')
    if(kind!=='count' && kind!=='price')assert.match(a,/[ㄱ-ㅎㅏ-ㅣ가-힣]/,label+' Korean field A')
    assert.match(b,kind==='card'?/[ぁ-んァ-ヺ一-龯]/u:/[ㄱ-ㅎㅏ-ㅣ가-힣]/,label+' field B')
  }
  if(kind==='mouth'){
    assert.match(a,/^[가-힣]$/,label)
    assert.ok(blocksFor(a)[0].pieces.includes(b),label+' mouth cue must belong to the syllable')
  }
  // Letter assembly joins two jamo or attaches a final. Word assembly concatenates text.
  if(kind==='join' && a+b!==c){
    assert.match(c,/^[가-힣]$/,label+' joined result')
    const [onset,vowel,final]=blocksFor(c)[0].pieces
    assert.deepEqual([a,b],final?[compose(onset,vowel),final]:[onset,vowel],label+' letter assembly')
  }
}

function readLectureSources(lessons){
  const special=new Set([1,17,18,19,20,22,35,44,51])
  const folders=readdirSync('src/features').filter(name=>/^step0[1-6]-/.test(name)).sort()
  assert.deepEqual(folders.map(name=>Number(name[5])),[1,2,3,4,5,6],'Expected one folder per level')
  const selected=[]
  for(const folder of folders){
    const base='src/features/'+folder+'/'
    const list=JSON.parse(readFileSync(base+'lectures.json','utf8'))
    const expected=Array.from({length:10},(_,i)=>(Number(folder[5])-1)*10+i+1).filter(no=>!special.has(no))
    assert.ok(Array.isArray(list),folder+' lectures must be an array')
    assert.deepEqual(list.map(l=>l.no).sort((a,b)=>a-b),expected,folder+' missing, duplicate or misplaced lecture')
    for(const source of list){
      const {no,example,scenes}=source
      const label='Lesson '+no
      assert.ok(lessons.find(l=>l.no===no)?.examples.some(([ko])=>ko===example),label+' example must match its own lesson')
      assert.ok(Array.isArray(scenes) && scenes.length===4,label+' expected four narrated scenes')
      for(const [i,scene] of scenes.entries())checkScene(scene,label+' scene '+(i+1))
      const [,kind,a,b,c]=scenes.at(-1)
      const finale=kind==='focus'?a+b+c:[a,b,c].filter(Boolean).join(' ')
      assert.ok(kind==='focus' || kind==='row',label+' expected a final sentence')
      assert.equal(finale,example,label+' final picture must match the spoken example')
    }
    selected.push({base,list,expected})
  }
  assert.equal(selected.flatMap(level=>level.list).length,51)
  console.log('51 lecture scripts, 204 scenes and Korean example sentences checked')
  return selected
}

for(const {base,list,expected} of lectures){
  const tracks=JSON.parse(readFileSync(base+'lecture-timing.json','utf8'))
  assert.ok(Array.isArray(tracks),base+' timing must be an array')
  assert.deepEqual(tracks.map(t=>t.no).sort((a,b)=>a-b),expected,base+' missing, duplicate or misplaced timing')
  for(const {no,starts,duration,spoken,sourceHash,sha256,exampleHash} of tracks){
    const label='Lesson '+no
    const source=list.find(item=>item.no===no)
    assert.equal(hasGuide(no),true,label+' missing guide')
    assert.equal(spoken.length,source.example.split(' ').length+1,label+' Korean word cues')
    assert.ok(spoken.every((s,i)=>Number.isSafeInteger(s) && s>starts.at(-1) && s<(spoken[i+1]??duration)),label+' invalid word timing')
    const model=readFileSync('public/voice/'+courseKey(source.example)+'.mp3')
    assert.equal(createHash('sha256').update(model).digest('hex'),exampleHash,label+' Korean example changed. Replace it in the guide.')
    assert.ok(Array.isArray(starts) && starts.length===source.scenes.length+1,label+' expected four captions and one Korean example')
    assert.equal(starts[0],0,label+' first cue')
    assert.ok(Number.isSafeInteger(duration) && duration>0,label+' duration in milliseconds')
    assert.ok(starts.every((s,i)=>Number.isSafeInteger(s) && s<(starts[i+1]??duration)),label+' cues must increase and end before the duration')
    assert.equal(createHash('sha256').update(JSON.stringify(source),'utf8').digest('hex'),sourceHash,label+' source changed. Regenerate the guide.')
    const path='/guides/lesson-'+String(no).padStart(2,'0')+'.mp3'
    const audio=readFileSync('public'+path)
    assert.ok(audio.length>1000,path+' empty or truncated audio')
    checkAsset(path,audio.length)
    assert.equal(installAsset(path,[]),false,path+' keep guides out of the initial install')
    assert.equal(createHash('sha256').update(audio).digest('hex'),sha256,label+' audio changed. Check the cues.')
  }
}
console.log('51 lecture timelines, source hashes and complete audio files checked')

// The written Korean targets must remain distinct even when kana overlap.
const demos=JSON.parse(readFileSync('src/features/mini-lessons/sound-cues.json','utf8'))
const expectedDemos={2:['아어','어오','우으이','오이'],3:['아야','여요','우유'],5:['바사','아','아하'],9:['애에','얘예','예'],10:['왜외웨','와워','의위'],15:['으우','오','어','커코']}
assert.deepEqual(Object.keys(demos),Object.keys(expectedDemos))
for(const [id,groups] of Object.entries(expectedDemos)){
  const base=+id<11?'step01-hangul':'step02-pronunciation'
  const {starts}=JSON.parse(readFileSync('src/features/'+base+'/lecture-timing.json','utf8')).find(t=>t.no===+id)
  assert.equal(demos[id].length,groups.length)
  for(const [i,group] of groups.entries()){
    const {caption,until,sounds}=demos[id][i]
    assert.equal(sounds.map(s=>s.ko).join(''),group)
    assert.ok(until>starts[i])
    for(const [j,{ko,start,end}] of sounds.entries()){
      assert.ok(caption.includes(ko))
      assert.ok(start>(sounds[j-1]?.end??until)&&start<end&&end<starts[i+1])
      assert.ok(readFileSync('public/voice/piece-'+ko.charCodeAt(0)+'.mp3').length>0)
    }
  }
}
assert.match(demos[2][0].caption,/右.*ㅏ（아）.*左.*ㅓ（어）/)
assert.match(demos[2][1].caption,/上.*ㅗ（오）/)
assert.match(demos[2][2].caption,/ㅜ（우）.*ㅡ（으）.*ㅣ（이）/)
console.log('20 Korean demonstration sequences checked')

