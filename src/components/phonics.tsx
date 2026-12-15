import { useRef, useState, type PointerEvent } from 'react'
import { AudioLines, ChevronLeft, ChevronRight, Equal, Headphones, List, LockKeyhole, Plus, Square, Volume2 } from 'lucide-react'
import type { Voice } from '../hooks/use-voice'
import { digits } from '../data/catalog'
import { isVowel, compose, blocksFor } from '../data/puzzle'
import { labs, onsets, nuclei, contrast, labKey, syllableFor, sounding } from '../data/phonics'
import { changes } from '../data/changes'
import { ChangePractice } from './sound-changes'
import '../phonics.css'

type Props={no:number;voice:Voice}
type Move={pointer:number;letter:string;x:number;y:number;over?:boolean}
const route=(n:number)=>'#lesson/'+n+(n===1?'/sound':'')

export function SoundLesson({no,voice}:Props){
  const lab=labs[no]
  const level=lab?1:2
  const previous=no===(lab?1:17)?0:no-1
  const following=no===(lab?10:20)?0:no+1
  const index='#courses/'+level
  return <section className={'sound-lesson classroom color-'+level}>
    <div className="sound-path">
      <a href={index}><List size={17}/>コースの目次</a>
      <small>LEVEL {digits(level)} ・ 第{no}課</small>
    </div>
    <article className="stage">
      <header className="sound-head">
        {previous?<a href={route(previous)} aria-label="前の課"><ChevronLeft size={20}/></a>:<span/>}
        <h1>{lab?.title??(no===18?'子音同化':changes[no].map(g=>g.name).join('・'))}</h1>
        {following?<a href={route(following)} aria-label="次の課"><ChevronRight size={20}/></a>:<span/>}
      </header>
      {lab?<SoundLab no={no} voice={voice}/>:<ChangePractice no={no} voice={voice}/>}
    </article>
    <div className="sound-footer">
      <a href={lab?'#lesson/1':'#lesson/11'}>{lab?'第1課のレッスン':'パッチムの復習'}</a>
      <a href={following?route(following):lab?'#lesson/11':index}>
        {following?'第'+following+'課へ':lab?'パッチムへ':'目次に戻る'}<ChevronRight size={17}/>
      </a>
    </div>
  </section>
}

export function SoundLab({no,voice,initial}:Props & {initial?:string}){
  const unit=labs[no]
  const [focus,setFocus]=useState(unit.fixed)
  const [fixed,pin]=useState(unit.fixed[0])
  const [other,pick]=useState(initial??unit.first)
  const vowel=isVowel(fixed)
  const tray=vowel?onsets:nuclei
  const written=syllableFor(fixed,other)
  const [c,v]=blocksFor(written)[0].pieces
  const spoken=sounding(c,v)
  const key=labKey(written)
  const comparisons=contrast(fixed,other)
  const zone=useRef<HTMLDivElement>(null)
  const holding=useRef<Move|null>(null)
  const [drag,move]=useState<Move>()
  const hit=(x:number,y:number)=>{
    const r=zone.current!.getBoundingClientRect()
    return x>=r.left-12 && x<=r.right+12 && y>=r.top-12 && y<=r.bottom+12
  }

  function changeFocus(letter:string){
    pin(letter)
    voice.play([labKey(syllableFor(letter,other))])
  }
  function swap(){
    if(!unit.reverse)return
    const pool=vowel?unit.reverse:unit.fixed
    // Keep the current syllable, even if it uses a tile from a later lesson.
    setFocus(pool.includes(other)?pool:pool+other)
    pin(other)
    pick(fixed)
    voice.play([key])
  }
  function choose(letter:string){
    pick(letter)
    voice.play([labKey(syllableFor(fixed,letter))])
  }
  function down(e:PointerEvent<HTMLButtonElement>,letter:string){
    if(holding.current || e.button!==0 || !e.isPrimary)return
    e.currentTarget.setPointerCapture(e.pointerId)
    holding.current={pointer:e.pointerId,letter,x:e.clientX,y:e.clientY}
  }
  function travel(e:PointerEvent<HTMLButtonElement>){
    const d=holding.current
    if(!d||e.pointerId!==d.pointer||Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)return
    move({...d,x:e.clientX,y:e.clientY,over:hit(e.clientX,e.clientY)})
  }
  function release(e:PointerEvent<HTMLButtonElement>){
    const d=holding.current
    if(!d||e.pointerId!==d.pointer)return
    holding.current=null
    move(undefined)
    if(e.type!=='pointerup')return
    if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<7||hit(e.clientX,e.clientY))choose(d.letter)
  }
  const fixedName=vowel?'母音':'子音'
  const otherName=vowel?'子音':'母音'
  function cell(letter:string,pinned:boolean){
    const sample=pinned?(vowel?compose('ㅇ',fixed):compose(fixed,'ㅡ')):written
    return <button className={pinned?'pin-face':'replace-face'} onClick={()=>voice.play([labKey(sample)])}
      aria-label={pinned?fixed+' の音を聞く':written+' を聞く'}>
      {pinned && <LockKeyhole size={14}/>}<b lang="ko">{letter}</b>
    </button>
  }
  return <div className="sound-lab">
    <div className="lock-prompt">
      <LockKeyhole size={15}/>{fixedName}を固定
      {unit.reverse && <button onClick={swap}>{otherName}を固定する</button>}
    </div>
    <div className="focus-row" role="group" aria-label={'固定する'+fixedName}>
      {[...focus].map(t=><button lang="ko" key={t} aria-pressed={fixed===t} onClick={()=>changeFocus(t)}>{t}</button>)}
    </div>
    <div ref={zone} className={'sound-equation'+(drag?.over?' aiming':'')}>
      {cell(c,!vowel)}<Plus size={19}/>{cell(v,vowel)}<Equal size={19}/>
      <button className={'syllable-result'+(voice.active===key?' sounding':'')} onClick={()=>voice.play([key])} aria-label={written+' をもう一度聞く'}>
        <b key={written} aria-live="polite" lang="ko">{written}</b>
        {voice.active===key?<AudioLines size={19}/>:<Volume2 size={19}/>}
      </button>
    </div>
    {spoken!==written?<p className="lab-note">子音の後の <b lang="ko">ㅢ</b> は <b lang="ko">ㅣ</b> と読みます。<b lang="ko">{written} → [{spoken}]</b></p>:
      c==='ㅇ'?<p className="lab-note">最初の <b lang="ko">ㅇ</b> は発音せず、母音だけを読みます。</p>:
      <p className="lab-note">{otherName}をタップするか、上の枠にドラッグ</p>}
    <div className="sound-tray" role="group" aria-label={'入れ替える'+otherName}>
      {[...tray].map(t=><button key={t} lang="ko" aria-pressed={other===t}
        onPointerDown={e=>down(e,t)} onPointerMove={travel}
        onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
        onClick={e=>{if(!e.detail)choose(t)}}>{t}</button>)}
    </div>
    <button className="listen-set" onClick={()=>voice.together?voice.clear():voice.play(comparisons.map(labKey))}>
      {voice.together?<><Square size={15} fill="currentColor"/>停止</>:<><Headphones size={18}/>聞き比べ</>}
      <span lang="ko">{comparisons.map(letter=><b key={letter} className={voice.active===labKey(letter)?'heard':''}>{letter}</b>)}</span>
    </button>
    {drag && <span className="held-sound" lang="ko" style={{left:drag.x,top:drag.y}}>{drag.letter}</span>}
  </div>
}
