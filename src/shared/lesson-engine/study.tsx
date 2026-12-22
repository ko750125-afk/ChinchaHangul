import { pages, stages, rememberStudy } from '../progress/study-position'
import { useEffect, useRef, useState } from 'react'
import { List, ArrowRight, Headphones, BookOpen, PenLine, ChevronLeft, ChevronRight, Gauge, MessageCircle, Eye, RotateCcw, Sparkles, Volume2 } from 'lucide-react'
import { UnitTitle } from '../ui/unit-title'
import { digits } from '../../data/catalog'
import { wordId } from '../../data/course'
import { samples } from '../../data/samples'
import { practice, type Letter } from '../../data/practice'
import { Articulation } from '../../features/pronunciation/articulation'
import { labs, labKey } from '../../features/step01-hangul/phonics'
import { finalModels } from '../../features/step02-pronunciation/finals'
import { changes } from '../../features/step02-pronunciation/changes'
import { ChangeHint } from '../../features/step02-pronunciation/sound-changes'
import { compose, isVowel } from '../hangul/puzzle'
import { Classroom } from './classroom'
import { DrillStage } from './drill-stage'
import { SoundLesson } from '../../features/pronunciation/sound-lesson'
import { Writing } from './writing'
import { Checkpoint } from './checkpoint'
import { Flag, type Tools } from '../ui/tools'
import { Hear } from '../audio/hear'
import { Recorder } from '../audio/recorder'
import { NATIVE_TEMPO_RATE } from '../audio/use-voice'
import { courseKey } from '../audio/course-key'
import type { StudyLesson } from '../types/lesson'
import { hasGuide } from './guide-catalog'
import { LessonGuide } from './lesson-guide'
import './study.css'

type Props=Tools & {lesson:StudyLesson;complete:()=>void;review:(add:boolean)=>void;done:boolean;start?:string}

function Explanation({lesson,tools,active,remember}:{lesson:StudyLesson;tools:Tools;active:boolean;remember:(el:HTMLElement)=>void}){
  const {no}=lesson
  const path='#lesson/'+no
  const [panel,setPanel]=useState<'motion'|'zoom'|null>(null)
  const notes=<Notes lesson={lesson} tools={tools}/>
  return <div className="lesson-intro">
    <h2>{lesson.goal}</h2>
    {hasGuide(no) && <LessonGuide no={no} voice={tools.voice} active={active && !panel}/>}
    <Articulation no={no} voice={tools.voice} panel={panel} setPanel={setPanel}/>
    <details className="study-summary" open><summary>{no<=20?'説明と発音のポイント':'説明と文型を見る'}</summary>{notes}</details>
    <ExtraLinks no={no} path={path} remember={remember}/>
  </div>
}

function ExtraLinks({no,path,remember}:{no:number;path:string;remember:(el:HTMLElement)=>void}){
  const options=[{id:"sound",Icon:Headphones},{id:"write",Icon:PenLine},{id:"practice",Icon:BookOpen},{id:"drill",Icon:Sparkles}]
  if(!options.some(o=>lessonAction(no,o.id)))return null
  return <aside className="extra-lessons">
    <h3>補足練習 <small>必要なときだけ</small></h3>
    <div className="study-actions">
      {options.map(({id,Icon})=>lessonAction(no,id) && <a key={id} href={path+"/"+id}
        onClick={event=>{if(!event.metaKey&&!event.ctrlKey&&!event.shiftKey)remember(event.currentTarget)}}>
        <Icon size={17}/>{lessonAction(no,id)}<ChevronRight size={16}/>
      </a>)}
    </div>
  </aside>
}

function Notes({lesson,tools}:{lesson:StudyLesson;tools:Tools}){
  const {no}=lesson
  return <div>
    <p className="study-note">{lesson.note}</p>
    {lesson.patterns.map(([form,meaning,hint],i)=>{
      const jamo=no<=10 && /^[ㄱ-ㅎㅏ-ㅣ]$/.test(form)
      const glyph=jamo?(isVowel(form)?compose('ㅇ',form):compose(form,'ㅏ')):''
      const final=no>=12&&no<=14?finalModels[form]:undefined
      const sound=final?courseKey(final[1]):glyph?labKey(glyph):''
      const text=final?.[0]??glyph
      return <div key={i} className="pattern-row">
        <div><b lang={/[ぁ-ゟ一-龯]/.test(form)?'ja':'ko'}>{form}</b><strong>{meaning}</strong>
          {sound && <button type="button" className="model-sound" onClick={()=>tools.voice.play([sound])} aria-label={text+' の発音'}>
            <Headphones size={16}/><span lang="ko">{text}</span></button>}
        </div>
        <p>{hint}</p>
      </div>
    })}
  </div>
}

function Examples({lesson,tools}:{lesson:StudyLesson;tools:Tools}){
  return <div className="example-sheet">
    <h2>例文を聞いてみよう</h2>
    {lesson.examples.map(([ko,ja])=><div className="study-line" key={ko}>
      <Hear voice={tools.voice} text={ko}/><div><b lang="ko">{ko}</b><p>{ja}</p></div>
    </div>)}
    <h2>この課の単語</h2>
    {lesson.words.map(([ko,ja])=><div className="study-line" key={ko}>
      <Hear voice={tools.voice} text={ko}/><div><b lang="ko">{ko}</b><p>{ja}</p></div>
      <Flag id={wordId(ko,ja)} tools={tools}/>
    </div>)}
  </div>
}

function Exchange({lesson,tools,remember}:{lesson:StudyLesson;tools:Tools;remember:(el:HTMLElement)=>void}){
  const [challenge,setChallenge]=useState(false)
  const [visible,show]=useState(false)
  const [nativeTempo,setNativeTempo]=useState(false)
  const {voice}=tools
  const [ask,reply]=lesson.dialogue
  const blind=challenge && !visible
  const askRate=nativeTempo?NATIVE_TEMPO_RATE:undefined
  const playingDialogue=voice.together && voice.groupTag==='lesson-dialogue'

  function selectMode(nextChallenge:boolean){
    setChallenge(nextChallenge)
    show(false)
    if(nextChallenge) voice.play([courseKey(ask[0])],askRate)
    else voice.clear()
  }
  function toggleTempo(){
    const next=!nativeTempo
    setNativeTempo(next)
    voice.play([courseKey(ask[0])],next?NATIVE_TEMPO_RATE:undefined)
  }
  function checkReply(){
    show(true)
    voice.play([courseKey(reply[0])])
  }
  function retryBlind(){
    show(false)
    voice.play([courseKey(ask[0])],askRate)
  }

  return <div className="exchange">
    <div className="exchange-head">
      <h2>声に出して答えよう</h2>
      <button type="button" className={'tempo-chip'+(nativeTempo?' on':'')} aria-pressed={nativeTempo} onClick={toggleTempo} title="相手の声を現地の自然な速さ（1.2倍）で聞く">
        <Gauge size={14}/>現地スピード{nativeTempo?' 1.2×':''}
      </button>
    </div>
    <div className="exchange-modes" role="group" aria-label="会話の練習モード">
      <button type="button" aria-pressed={!challenge} onClick={()=>selectMode(false)}>まねして話す</button>
      <button type="button" aria-pressed={challenge} onClick={()=>selectMode(true)}>ヒントなしで話す</button>
    </div>
    <p>{challenge?'相手の韓国語を聞いて、日本語の意味に合う返事を声に出してみましょう。':'日本語をヒントに、B の返事を声に出して言ってみましょう。'}</p>
    <div className="study-line">
      <strong>A</strong>
      <div>
        {blind?<button type="button" className="reveal-reply" onClick={()=>voice.play([courseKey(ask[0])],askRate)}>
          <Volume2 size={18}/>相手の声をもう一度聞く{nativeTempo?'（1.2×）':''}
        </button>:<>
          <b lang="ko">{ask[0]}</b>
          <p>{ask[1]}</p>
          <ChangeHint text={ask[0]} voice={voice}/>
        </>}
      </div>
      <Hear voice={voice} text={ask[0]} rate={askRate} label="話しかける声を聞く"/>
    </div>
    <div className="study-line reply-turn">
      <strong>B</strong>
      <div>
        {!visible?<button type="button" className="reveal-reply" onClick={checkReply}>
          <Eye size={18}/>{challenge?'お手本を確認する':'返事を見て聞く'}
        </button>:<>
          <b lang="ko">{reply[0]}</b>
        </>}
        <p>{reply[1]}</p>
        {visible && <ChangeHint text={reply[0]} voice={voice}/>}
      </div>
      <Hear voice={voice} text={reply[0]} label="返事を聞く"/>
    </div>
    <div className="exchange-tools">
      <Recorder key={`${lesson.no}-${challenge}`} voice={voice} modelKey={courseKey(reply[0])}/>
      <button type="button" className="course-hear" onClick={()=>playingDialogue?voice.clear():voice.play([
        {key:courseKey(ask[0]),rate:askRate},
        {key:courseKey(reply[0])}
      ],undefined,'lesson-dialogue')}>
        <MessageCircle size={19}/>{playingDialogue?'停止':'会話を続けて聞く'}
      </button>
      {visible && <button type="button" className="retry-exchange" onClick={challenge?retryBlind:()=>show(false)}>
        <RotateCcw size={16}/>隠してもう一度
      </button>}
      <a className="retry-exchange drill-link" href={'#lesson/'+lesson.no+'/drill'}
        onClick={event=>{if(!event.metaKey&&!event.ctrlKey&&!event.shiftKey)remember(event.currentTarget)}}>
        <Sparkles size={16}/>応用ドリル（3問）
      </a>
    </div>
  </div>
}

function writingSet(no:number){
  if(no===1||!labs[no])return practice[no]
  const letters=[...labs[no].fixed] as Letter[]
  return {letters,first:letters[0]}
}


function lessonAction(no:number,section?:string){
  if(section==='sound' && (labs[no]||changes[no]))return labs[no]?'音を組み合わせる':'発音練習'
  if(section==='write' && (practice[no]||labs[no]))return '書いてみる'
  if((section==='practice'||section==='talk') && samples.some(s=>s.no===no))return 'イラスト練習'
  if(section==='drill')return '応用ドリル'
}

export function Study({lesson,complete,review,done,start,...tools}:Props){
  const {no}=lesson, level=Math.ceil(no/10)
  const path='#lesson/'+no
  const lastInLevel=no===level*10
  const action=lessonAction(no,start)
  const step=Math.max(0,pages.indexOf('/'+start))
  const sample=samples.find(s=>s.no===no)
  const origin=useRef<{source:HTMLElement;top:number;returnStep:number}|null>(null)
  const header=useRef<HTMLElement>(null)
  const [finished,finish]=useState(false)
  function remember(source:HTMLElement){
    origin.current={source,top:window.scrollY,returnStep:step}
  }
  function back(){
    if(origin.current)history.back()
    else location.replace(path)
  }
  useEffect(()=>{
    if(action){
      header.current?.focus({preventScroll:true})
      return
    }
    if(!done)rememberStudy(no,step)
    const previous=origin.current
    origin.current=null
    const request=requestAnimationFrame(()=>{
      if(previous && step===previous.returnStep){
        if(previous.source.isConnected)previous.source.focus({preventScroll:true})
        else header.current?.focus({preventScroll:true})
        window.scrollTo(0,previous.top)
      }else{
        header.current?.focus({preventScroll:true})
        window.scrollTo(0,0)
      }
    })
    return ()=>cancelAnimationFrame(request)
  },[action,step,no,done])
  useEffect(()=>{
    if(start!=='check' && finished)finish(false)
  },[start,finished])
  const clear=finished && step===3
  return <section className={'classroom study color-'+level}>
    <header className="study-location" tabIndex={-1} ref={header}>
      <div className="study-title">
        {action?<button type="button" onClick={back}><ChevronLeft size={18}/>本編に戻る</button>:
         <a href={'#courses/'+level}><List size={18}/>目次</a>}
        <div><small>LEVEL {digits(level)} ・ 第{no}課{done && ' ・ 学習済み'}</small><h1><UnitTitle no={no}/></h1></div>
        {!action && <span>{clear?'完了':(step+1)+' / 4'}</span>}
      </div>
      {action?<div className="activity-path"><span>ポイント</span><ChevronRight size={15}/>補足練習<ChevronRight size={15}/><strong>{action}</strong></div>:
        !clear && <ol className="study-path" aria-label="この課の進め方">
          {stages.map((name,i)=><li key={name}>
            <a href={path+pages[i]} aria-current={step===i?'step':undefined}>{name}</a>
          </li>)}
        </ol>}
    </header>
    {step===0 && <article className="stage" hidden={!!action}>
      <Explanation lesson={lesson} tools={tools} active={!action} remember={remember}/>
      <a className="primary advance" href={path+pages[1]}>次へ　{stages[1]}<ArrowRight size={19}/></a>
    </article>}
    {action && <>
      {start==='sound'?<SoundLesson no={no} voice={tools.voice}/>:
       start==='write'?<article className="stage"><Writing voice={tools.voice} no={no} selection={writingSet(no)} learned={false} next={back}/></article>:
       start==='drill'?<DrillStage lesson={lesson} voice={tools.voice} done={back}/>:
       sample && <Classroom {...tools} lesson={sample} start={start} leave={back}/>}
      {start==='sound' && <button type="button" className="primary advance" onClick={back}>ポイントに戻る<ArrowRight size={18}/></button>}
    </>}
    {step>0 && <article className="stage" key={step}>
      {step===1?<Examples lesson={lesson} tools={tools}/>:
       step===2?<Exchange lesson={lesson} tools={tools} remember={remember}/>:
       !clear?<Checkpoint lesson={lesson} voice={tools.voice} finish={()=>{
         complete();tools.voice.clear();finish(true);window.scrollTo(0,0)
       }} review={review}/>:
       <div className="complete">
         <img src="/art/hori-face.webp" width="88" height="88" alt=""/>
         <h2>第{no}課 クリア！</h2>
         <p>{lesson.note}</p>
         <a className="primary advance" href={lastInLevel?'#courses/'+level:'#lesson/'+(no+1)}>{lastInLevel?'このレベルの目次へ':'第'+(no+1)+'課へ'}<ArrowRight size={20}/></a>
         <a className="more-scenes" href={path}>もう一度学ぶ</a>
       </div>}
      {step<3 && <a className="primary advance" href={path+pages[step+1]}>次へ　{stages[step+1]}<ArrowRight size={19}/></a>}
      {!clear && <a className="study-back" href={path+pages[step-1]}><ChevronLeft size={17}/>{stages[step-1]}に戻る</a>}
    </article>}
  </section>
}
