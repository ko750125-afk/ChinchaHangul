import { useState } from 'react'
import { ArrowRight, Check, Undo2, Volume2 } from 'lucide-react'
import type { StudyLesson } from '../types/lesson'
import type { Voice } from '../audio/use-voice'
import { courseKey } from '../audio/course-key'

function shuffle<T>(items:T[]){
  const result=[...items]
  for(let i=result.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[result[i],result[j]]=[result[j],result[i]]
  }
  return result
}

type Props={lesson:StudyLesson;voice:Voice;finish:()=>void;review:(add:boolean)=>void}

function questions(lesson:StudyLesson){
  const pool=shuffle(lesson.examples)
  const choices=pool.slice(0,3)
  const target=choices[Math.floor(Math.random()*choices.length)]
  const sentence=pool.find(([ko])=>ko!==target[0] && ko.includes(' '))??lesson.dialogue.find(([ko])=>ko.includes(' '))??pool[1]
  const text=sentence[0].replace(/[.!?]$/,'')
  const parts=text.includes(' ')?text.split(' '):[...text]
  const tiles=shuffle(parts)
  if(tiles.join()===parts.join())tiles.push(tiles.shift()!)
  return {choices,target,sentence,parts,tiles}
}

export function Checkpoint({lesson,voice,finish,review}:Props){
  const [{choices,target,sentence,parts,tiles}]=useState(()=>questions(lesson))
  const [step,move]=useState(0)
  const [picked,pick]=useState(-1)
  const [order,arrange]=useState<number[]>([])
  const [heard,listen]=useState(false)
  const [missed,miss]=useState(false)
  const q=lesson.quiz
  const listening=step===0
  const assembling=step===1
  const correct=listening?choices.indexOf(target):q.correct
  const options=listening?choices.map(pair=>pair[1]):q.options
  const pass=assembling?order.length===parts.length && order.every((id,i)=>tiles[id]===parts[i]):picked===correct
  const tried=assembling?order.length===parts.length:picked!==-1
  function wrong(){
    miss(true)
    review(true)
  }
  function choose(i:number){
    if(assembling){
      const ids=[...order,i]
      arrange(ids)
      if(ids.length===parts.length && ids.some((id,n)=>tiles[id]!==parts[n]))wrong()
    } else {
      pick(i)
      if(i!==correct)wrong()
    }
  }
  function next(){
    voice.clear()
    if(step===2){
      if(!missed)review(false)
      finish()
    }else{
      pick(-1)
      move(step+1)
      window.scrollTo(0,0)
    }
  }
  return <div className="checkpoint">
    <small>{['聞き取り','並べ替え','ポイント確認'][step]} ・ {step+1} / 3</small>
    <h2>{listening?'聞こえた文の意味は？':assembling?'韓国語の順に並べよう':q.question}</h2>
    {listening && <button className="course-hear" onClick={()=>{voice.play([courseKey(target[0])]);listen(true)}}>
      <Volume2 size={21}/>{heard?'もう一度聞く':'音声を聞く'}
    </button>}
    {assembling?<div className="arrange">
      <p>{sentence[1]}</p>
      <div className="placed" lang="ko">{order.map(i=>tiles[i]).join(' ')||'…'}</div>
      <div>{tiles.map((part,i)=><button lang="ko" key={i} disabled={pass||order.includes(i)} onClick={()=>choose(i)}>{part}</button>)}</div>
      <button className="remove-part" disabled={pass||!order.length} onClick={()=>arrange(order.slice(0,-1))}><Undo2 size={16}/>一つ戻す</button>
    </div>:<div className="answers">
      {options.map((item,i)=><button key={item} aria-pressed={picked===i} disabled={pass||(listening&&!heard)}
        onClick={()=>choose(i)}><span>{i+1}</span>{item}{pass&&picked===i&&<Check size={20}/>}</button>)}
    </div>}
    <div aria-live="polite">
      {tried && <p className={pass?'passed':'retry'}>
        {pass?'正解！ ':'もう一度挑戦。 '}
        {listening?(pass?target[0]:'音声をもう一度聞いてみましょう。'):assembling?(pass?sentence[0]:'最後の言葉を一つずつ戻せます。'):q.why}
      </p>}
    </div>
    {pass && <button className="primary advance" onClick={next}>{step===2?'学習を終える':'次の問題へ'}<ArrowRight size={19}/></button>}
    {missed && <small>この課を復習に追加しました。次に全問一回で正解すると復習から外れます。</small>}
  </div>
}
