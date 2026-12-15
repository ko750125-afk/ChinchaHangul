import { useState } from 'react'
import { ArrowRight, AudioLines, Check, ChevronLeft, RotateCcw, Volume2, X } from 'lucide-react'
import { samples, picture, type Item, type Lesson } from '../data/samples'
import { unitTitle, digits } from '../data/catalog'
import { Flag, Sound, type Tools } from './tools'
import { letterId, practice } from '../data/practice'
import { Writing } from './writing'
import { Dialogue } from './dialogue'
import { SoundLab } from './phonics'
import { ChangeHint } from './sound-changes'
import '../practice.css'

type ClassProps = Tools & { lesson:Lesson; start?:string; complete:()=>void }
type StepProps = Tools & {lesson:Lesson; next:()=>void}

function randomOrder<T>(data:T[]) {
  const arr=[...data]
  for(let n=arr.length-1;n>0;n--){
    const j=Math.floor(Math.random()*(n+1))
    const swap=arr[n]
    arr[n]=arr[j]
    arr[j]=swap
  }
  return arr
}

function Next({text,advance,disabled=false}:{text:string;advance:()=>void;disabled?:boolean}){
  return <button className="primary advance" disabled={disabled} onClick={advance}>{text}<ArrowRight size={21}/></button>
}

function Formation({lesson,item,tools}:{lesson:Lesson;item:Item;tools:Tools}){
  return <div className="formation">
    <div className="elements">
      {item.parts.map((part,i)=><div className="element" key={i}>
        {i>0 && <span className="sign">＋</span>}
        <div><b lang="ko">{part}</b><small>{lesson.labels[i]}</small></div>
      </div>)}
    </div>
    <span className="sign arrow">{lesson.no<=11?'＝':'→'}</span>
    <div className="reading">
      <b lang="ko">{item.answer}</b>
      <Sound id={item.id} voice={tools.voice} label="お手本を聞く"/>
    </div>
  </div>
}

function Discover({lesson,next,...tools}:StepProps){
  const [selected,choose]=useState(lesson.items[0])
  const [explored,explore]=useState(false)
  const [playing,showSounds]=useState(false)
  function switchMode(open:boolean){
    tools.voice.clear()
    showSounds(open)
    window.scrollTo(0,0)
  }
  function select(item:Item){
    choose(item)
    if(item.id===lesson.items[1].id) explore(true)
    tools.voice.speak(item.id,'word')
  }
  if(playing)return <>
    <SoundLab no={lesson.no} voice={tools.voice} initial={selected.parts[0]}/>
    <div className="sound-footer">
      <button onClick={()=>switchMode(false)}><ChevronLeft size={16}/>例に戻る</button>
      <a href="#lesson/2">第2課の音へ<ArrowRight size={16}/></a>
    </div>
  </>
  return <>
    <div className="lesson-title"><h2>{lesson.prompt}</h2><Flag id={selected.id} tools={tools}/></div>
    <Formation lesson={lesson} item={selected} tools={tools}/>
    <p className="tip" aria-live="polite">{selected.tip}</p>
    <ChangeHint text={selected.ko+' '+selected.answer} voice={tools.voice}/>
    <div className="comparisons">
      {lesson.items.map(item=><button className="choice" key={item.id} aria-pressed={selected.id===item.id} onClick={()=>select(item)}>
        <img alt="" width="76" height="76" src={picture(item)}/>
        <span><b lang="ko">{lesson.no===1?<><mark>{item.ko[0]}</mark>{item.ko.slice(1)}</>:item.ko}</b><small>{item.ja}</small></span>
        <Volume2 size={20} className={tools.voice.active==='word-'+item.id?'speaking':''}/>
      </button>)}
    </div>
    {lesson.no===1 && <button className="sound-entry" onClick={()=>switchMode(true)}>
      <AudioLines size={19}/>文字を入れ替えて聞く
    </button>}
    {lesson.no===11 && <a href="#lesson/17" className="sound-entry"><AudioLines size={19}/>発音の変化を聞く</a>}
    <Next text={explored?'書いてみよう':'次の例を見る'} advance={()=>explored?next():select(lesson.items[1])}/>
  </>
}

function Listening({lesson,next,...tools}:StepProps & {target:Item; count:number}){
  const [pick,choose]=useState<Item>()
  const ok=pick===tools.target
  const [answers]=useState(()=>randomOrder(lesson.items))
  function answer(item:Item){
    choose(item)
    if(item!==tools.target) tools.save(tools.target.id,true)
  }
  return <>
    <div className="lesson-title"><h2>{lesson.no===1?'この音で始まる言葉は？':'聞こえた音に合う絵は？'}</h2></div>
    <div className="hear"><Sound voice={tools.voice} id={tools.target.id} label="問題をもう一度聞く"/><small>{tools.count} / 2</small></div>
    <div className="comparisons answers">
      {answers.map(item=><button key={item.id} disabled={ok} className={'choice'+(pick===item?(ok?' good':' bad'):'')} onClick={()=>answer(item)}>
        <img src={picture(item)} width="102" height="102" alt=""/>
        <span><b lang="ko">{item.ko}</b><small>{item.ja}</small></span>
        {pick===item && (ok ? <Check/>:<X/>)}
      </button>)}
    </div>
    <div className="feedback" role="status">
      {ok?<><Check size={18}/>正解！<b lang="ko">{tools.target.answer}</b></>:pick?<span>もう一度聞いてみよう</span>:null}
    </div>
    <Next text={tools.count===1?'次の問題へ':'組み立てへ'} disabled={!ok} advance={next}/>
  </>
}

function Compose({lesson,next,...tools}:StepProps & {target:Item}){
  const target=tools.target
  const [tiles]=useState(()=>{
    const variants=Array.from(new Set(lesson.items.flatMap(i=>i.parts)))
    const random=randomOrder(variants)
    return target.parts.every((t,i)=>t===random[i])?random.reverse():random
  })
  const [selected,set]=useState<string[]>([])
  const full=selected.length===target.parts.length
  const ok=full && selected.every((t,i)=>t===target.parts[i])
  function append(t:string){
    const data=selected.concat(t)
    set(data)
    if(data.length<target.parts.length) return
    if(target.parts.every((x,i)=>x===data[i])) tools.voice.speak(target.id)
    else tools.save(target.id,true)
  }
  return <>
    <div className="lesson-title"><h2>{lesson.combine}</h2></div>
    <div className="cue"><img width="72" height="72" alt="" src={picture(target)}/><b>{target.ja}</b>
      <Sound id={target.id} voice={tools.voice} label="もう一度聞く"/></div>
    <div className={'slots'+(ok?' good':full?' bad':'')}>
      {target.parts.map((_t,i)=>selected[i]?
        <button lang="ko" key={i} className="tile" disabled={ok} onClick={()=>set(selected.filter((_value,k)=>k!==i))}>{selected[i]}</button>:
        <span className="slot" key={i}/>)}
    </div>
    <div className="bank">
      {tiles.map(t=><button key={t} lang="ko" className="tile" disabled={full||selected.includes(t)} onClick={()=>append(t)}>{t}</button>)}
    </div>
    <div className="feedback" role="status">{ok?<><Check size={18}/>正解！<b lang="ko">{target.answer}</b></>
      : <>{full && <span>もう一度！</span>}<button className="undo" disabled={!selected.length} onClick={()=>set([])}><RotateCcw size={16}/>やり直す</button></>}
    </div>
    <Next text="ミニ会話へ" advance={next} disabled={!ok}/>
  </>
}

const phases = [
  {label:'覚える', step:0}, {label:'書く', step:1}, {label:'聞く', step:2},
  {label:'作る', step:4}, {label:'会話', step:5}, {label:'挑戦', step:6}
]

export function Classroom({lesson,start,complete,...tools}:ClassProps){
  const [step,go]=useState(start==='write'?1:start==='talk'?5:0)
  const [done,record]=useState<number[]>([])
  const [listen,setListen]=useState(()=>randomOrder(lesson.items))
  const index=samples.indexOf(lesson)
  const nextLesson=samples[index+1]
  const section=step===3?2:step
  const last=7
  const ready=phases.slice(0,-1).every(p=>done.includes(p.step))

  function move(n:number){
    tools.voice.clear()
    if(n===1) tools.voice.speak(letterId(practice[lesson.no].first),'letter')
    if(n===2 || n===3) tools.voice.speak(listen[n-2].id)
    if(n===4) tools.voice.speak(listen[0].id)
    if(n===5 || n===6) tools.voice.speak(lesson.no,'prompt')
    if(n===last && ready) complete()
    if(n===0) setListen(randomOrder(lesson.items))
    go(n)
    window.scrollTo(0,0)
  }
  function next(){
    if(step!==2 && !done.includes(section)) record([...done,section])
    // A writing-only shortcut can precede the introduction. Never start
    // the listening quiz until both example cards have been shown.
    move(step===1 && !done.includes(0) ? 0 : step+1)
  }
  function available(s:number){
    if(s===2 || s===4) return done.includes(0)
    if(s===6) return done.includes(5)
    return true
  }
  const props={...tools,lesson,next}
  return <section className={'classroom color-'+(index+1)}>
    <div className="lesson-bar">
      {step>0 && step<last ? <button aria-label="一つ戻る" onClick={()=>move(step===5 && !done.includes(0)?0:step-1)}><ChevronLeft/></button>:<span/>}
      <div><small>LEVEL {digits(index+1)} ・ 第{lesson.no}課</small><h1>{unitTitle(lesson.no)}</h1></div>
      <a href="#home" aria-label="ホームに戻る"><X/></a>
    </div>
    {step<last && <ol className="stepper" aria-label="レッスンのステップ">
      {phases.map(p=><li key={p.step} className={section===p.step||done.includes(p.step)?'filled':''}>
        <button aria-current={section===p.step?'step':undefined} disabled={!available(p.step)}
          onClick={()=>{if(section!==p.step)move(p.step)}}>{p.label}</button>
      </li>)}
    </ol>}
    <article className={'stage'+(lesson.no<=11?' letters':'')} key={step}>
      {step===0?<Discover {...props}/>:
       step===1?<Writing no={lesson.no} voice={tools.voice} next={next} learned={done.includes(0)}/>:
       step<4?<Listening {...props} target={listen[step-2]} count={step-1}/>:
       step===4?<Compose {...props} target={listen[0]}/>:
       step<last?<Dialogue no={lesson.no} voice={tools.voice} challenge={step===6} next={next} finishText={ready?'レッスンを終える':'会話を終える'}/>:
       <div className="complete">
         <img src="/art/hori-face.webp" width="80" height="80" alt=""/>
         <h2>{ready?'よくできました！':'ミニ会話クリア！'}</h2>
         {lesson.items.map(item=><div className="recap" key={item.id}>
           <img src={picture(item)} width="58" height="58" alt=""/><b lang="ko">{item.answer}</b>
           <Sound voice={tools.voice} id={item.id}/><Flag tools={tools} id={item.id}/>
         </div>)}
         {ready?<a className="primary advance" href={nextLesson?'#lesson/'+nextLesson.no:'#home'}>{nextLesson?'次の体験レッスンへ':'ホームに戻る'}<ArrowRight size={20}/></a>:
           <Next text="レッスンに戻る" advance={()=>move(phases.find(p=>!done.includes(p.step))?.step??0)}/>}
         <a className="more-scenes" href="#speak">もっと会話を練習する<ArrowRight size={16}/></a>
         <button className="undo" onClick={()=>{if(ready)record([]);move(ready?0:5)}}><RotateCcw size={16}/>もう一度</button>
       </div>}
    </article>
  </section>
}
