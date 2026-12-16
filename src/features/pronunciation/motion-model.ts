import type { Sample, vowels } from './examples.ts'

export type Word = Sample | typeof vowels[number][0]
export type Sound = 'ㅅ'|'ㄱ'|'ㄴ'|'ㄷ'|'ㄹ'|'ㅇ'|'ㅏ'|'ㅓ'|'ㅗ'|'ㅡ'|'ㅜ'
type Segment = [start:number,sound:Sound]
type Timing = {end:number;segments:Segment[]}

// Milliseconds in the bundled Korean recordings. Estimated from 10 ms energy
// and spectral changes. Initial stops include the closure before release.
// Keep the trailing silence outside the articulation.
export const timings:Record<Word,Timing>={
  산:{end:540,segments:[[100,'ㅅ'],[207,'ㅏ'],[348,'ㄴ']]},
  강:{end:540,segments:[[50,'ㄱ'],[158,'ㅏ'],[296,'ㅇ']]},
  국:{end:385,segments:[[50,'ㄱ'],[150,'ㅜ'],[312,'ㄱ']]},
  곧:{end:382,segments:[[50,'ㄱ'],[163,'ㅗ'],[303,'ㄷ']]},
  나:{end:709,segments:[[366,'ㄴ'],[418,'ㅏ']]},
  다:{end:405,segments:[[50,'ㄷ'],[166,'ㅏ']]},
  나라:{end:520,segments:[[105,'ㄴ'],[154,'ㅏ'],[282,'ㄹ'],[306,'ㅏ']]},
  달:{end:460,segments:[[50,'ㄷ'],[161,'ㅏ'],[286,'ㄹ']]},
  가:{end:479,segments:[[115,'ㄱ'],[260,'ㅏ']]},
  어:{end:450,segments:[[105,'ㅓ']]},오:{end:425,segments:[[110,'ㅗ']]},
  으:{end:485,segments:[[110,'ㅡ']]},우:{end:445,segments:[[110,'ㅜ']]}
}

export const tips:Record<Sound,string>={
  ㅅ:'歯のすき間から息を出す',ㄱ:'舌の奥で息を止める',
  ㄴ:'舌先をつけて鼻に響かせる',ㄷ:'舌先で息を止める',ㄹ:'舌先を保ち、舌の両側に息を通す',
  ㅇ:'舌の奥を上げて鼻に響かせる',ㅏ:'あごを下げ、舌を低くする',
  ㅓ:'唇を丸めず、あごを少し下げる',ㅗ:'唇を丸く前へ出す',
  ㅡ:'唇を平らにして舌の奥を上げる',ㅜ:'唇を小さくすぼめる'
}

// Values are controls for the jaw, lips, tongue and velum, not image coordinates.
export type Pose = {
  jaw:number; round:number; spread:number; tip:number; back:number
  body:number; nasal:number; hiss:number
}
const rest:Pose={jaw:0,round:0,spread:0,tip:0,back:0,body:.18,nasal:0,hiss:0}
const targets:Record<Sound,Pose>={
  'ㅏ':{...rest,jaw:1,body:0},
  'ㅓ':{...rest,jaw:.76,body:.32},
  'ㅗ':{...rest,jaw:.46,round:.79,body:.69},
  'ㅜ':{...rest,jaw:.24,round:1,body:.92},
  'ㅡ':{...rest,jaw:.21,spread:.94,body:.86},
  'ㄴ':{...rest,jaw:.36,tip:1,nasal:1},
  'ㄷ':{...rest,jaw:.26,tip:1},
  'ㄹ':{...rest,jaw:.44,tip:1,body:.28},
  'ㅅ':{...rest,jaw:.17,spread:.53,hiss:1,body:.57},
  'ㄱ':{...rest,jaw:.39,back:1,body:.85},
  'ㅇ':{...rest,jaw:.42,back:1,body:.85,nasal:1}
}

function smooth(value:number){
  const v=Math.max(0,Math.min(1,value))
  return v*v*(3-2*v)
}

function target(word:Word,i:number){
  const phonemes=timings[word].segments
  const sound=phonemes[i][1]
  const pose={...targets[sound]}
  // The lips begin rounding before the vowel; preserve most of that
  // rounding through the unreleased final consonant in 국 and 곧.
  if(word==='국'||word==='곧'){
    const nucleus=targets[phonemes[1][1]]
    if(i!==1){
      pose.round=nucleus.round*(i===0?.72:.82)
      pose.jaw=nucleus.jaw*.78
    }
  }
  return pose
}

export function duration(word:Word){return timings[word].end+145}

export function frameAt(word:Word,ms:number){
  const {segments,end}=timings[word]
  let pose={...rest}
  const index=segments.findLastIndex(([start])=>start<=ms)
  function move(to:Pose,t:number){
    for(const n of Object.keys(pose) as (keyof Pose)[])pose[n]+=(to[n]-pose[n])*smooth(t)
  }
  for(let i=0;i<segments.length;i++){
    const [start,sound]=segments[i]
    const prev=segments[i-1]?.[1]
    // Move towards a closure ahead of the acoustic change. For the short
    // tap between two vowels the contact lasts only a few frames.
    const closing='ㄱㄴㄷㄹㅇ'.includes(sound)
    const lead=i===0?start:prev==='ㄹ'?6:closing?(word==='나라'?35:54):37
    const settle=closing?1:i===0?5:prev==='ㄹ'?34:26
    if(ms>=start-lead)move(target(word,i),(ms-start+lead)/(lead+settle))
  }
  const last=segments.at(-1)![1]
  const hold='ㄱㄴㄷㄹㅇ'.includes(last)
  if(ms>end&&!hold)move(rest,(ms-end)/135)
  const sound=index>=0?segments[index][1]:null
  const caption=!sound?'準備':ms>end&&!hold?'力を抜く':
    word==='나라'&&sound==='ㄹ'?'舌先で一度だけはじく':tips[sound]
  return {pose,index:ms>end&&!hold?-1:index,caption}
}
