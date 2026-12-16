import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { ShoppingBasket, Undo2, Eraser, RotateCcw, X, Star, Volume2, Hand } from 'lucide-react'
import { basics, blocksFor, consonants, deck, soundFor, type Card } from '../../shared/hangul/puzzle'
import { arrange, emptyField, magnet, syllable, type Field, type Piece } from './field'
import type { Voice } from '../../shared/audio/use-voice'
import { Picture } from '../puzzle/puzzle-art'
import './playground.css'

type Drag={piece:Piece;pointer:number;startX:number;startY:number}
type Win={id:number;card:Card;pieces:Piece[]}
const corners=[[.075,.12],[.30,.04],[.67,.14],[.925,.32],[.03,.56],[.20,.92],[.56,.85],[.90,.95]]
const position=({x,y}:{x:number;y:number})=>({left:x*100+'%',top:y*100+'%'})
const rack=[...consonants,...basics]
const tileClass=(text:string)=>syllable(text)?'joined':basics.includes(text)?'vocal':'initial'

function chime(ctx:AudioContext){
  for(const [i,hz] of [659.25,830.61,987.77].entries()){
    const osc=ctx.createOscillator(),volume=ctx.createGain()
    const start=ctx.currentTime+.22+i*.09
    osc.frequency.value=hz
    volume.gain.setValueAtTime(.0001,start)
    volume.gain.exponentialRampToValueAtTime(.054,start+.02)
    volume.gain.exponentialRampToValueAtTime(.0001,start+.37)
    osc.connect(volume).connect(ctx.destination)
    osc.start(start)
    osc.stop(start+.4)
  }
}

export function Playground({voice}:{voice:Voice}){
  const [field,update]=useState<Field>(emptyField)
  const [hint,show]=useState<Card>()
  const [wins,celebrate]=useState<Win[]>([])
  const [round,shuffle]=useState(0)
  const [point,ghost]=useState<{x:number;y:number;piece:Piece;target?:number}>()
  const [history,remember]=useState<Field[]>([])
  const grid=useRef<HTMLDivElement>(null)
  const root=useRef<HTMLElement>(null)
  const drag=useRef<Drag|null>(null)
  const sequence=useRef(0)
  const ctx=useRef<AudioContext|null>(null)
  const timeouts=useRef(new Set<number>())
  const {pieces,collected,selected}=field
  const all=collected.length===deck.length
  const latest=wins.at(-1)?.card

  useEffect(()=>{
    const el=root.current
    const timers=timeouts.current
    function touch(e:TouchEvent){
      if(e.cancelable && e.target instanceof Element && e.target.closest('[data-tile]'))e.preventDefault()
    }
    el?.addEventListener('touchstart',touch,{passive:false})
    return ()=>{
      el?.removeEventListener('touchstart',touch)
      timers.forEach(id=>clearTimeout(id))
      void ctx.current?.close()
    }
  },[])

  function geometry(){
    const r=grid.current!.getBoundingClientRect()
    const size=grid.current!.parentElement!.clientWidth-r.width
    return {left:r.left,top:r.top,width:r.width,height:r.height,size}
  }
  function commit(state:Field){
    remember(previous=>[...previous.slice(-79),field])
    update(state)
  }
  function cancel(){
    voice.clear()
    celebrate([])
    show(undefined)
    drag.current=null
    ghost(undefined)
    timeouts.current.forEach(id=>clearTimeout(id))
    timeouts.current.clear()
  }
  function restart(){
    cancel()
    remember([])
    update(emptyField)
    shuffle(round+1)
  }
  function undo(){
    cancel()
    update(history.at(-1)??field)
    remember(history.slice(0,-1))
  }
  function reveal(card:Card){
    show(hint===card?undefined:card)
    voice.play([soundFor(card.ko)])
  }

  function place(input:Piece,tap:boolean){
    if(tap && input.id>0){
      update({...field,selected:input.id})
      voice.play([soundFor(input.text)])
      return
    }
    const fresh=input.id<0
    const change=arrange(field,fresh?{...input,id:++sequence.current}:input,geometry(),tap)
    const {placed,state,found,partner}=change
    commit(state)
    const loose=!syllable(placed.text)
    const tracks=fresh||loose||input.text!==placed.text?[soundFor(placed.text)]:[]
    if(found){
      if(hint===found)show(undefined)
      if(found.ko!==placed.text || !tracks.length)tracks.push(soundFor(found.ko))
      const win={id:++sequence.current,card:found,pieces:partner?[placed,partner]:[placed]}
      celebrate(prev=>[...prev,win])
      const id=window.setTimeout(()=>{
        celebrate(prev=>prev.filter(w=>w.id!==win.id))
        timeouts.current.delete(id)
      },1350)
      timeouts.current.add(id)
      if(ctx.current)chime(ctx.current)
    }
    if(tracks.length)voice.placeSounds(tracks,loose)
  }
  function warm(){
    if(!window.AudioContext)return
    try{
      ctx.current??=new AudioContext()
      if(ctx.current.state==='suspended') void ctx.current.resume().catch(()=>{})
    }catch{ /* Spoken clips still work when Web Audio is unavailable. */ }
  }
  function start(e:PointerEvent<HTMLButtonElement>,piece:Piece){
    if(e.button!==0||!e.isPrimary||drag.current)return
    warm()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current={piece,pointer:e.pointerId,startX:e.clientX,startY:e.clientY}
  }
  function locate(e:PointerEvent<HTMLButtonElement>,d:Drag){
    const b=geometry()
    const x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height
    const outside=Math.min(x,1-x)*b.width < -b.size*.65 || Math.min(y,1-y)*b.height < -b.size*.65
    if(!outside)return {...d.piece,x,y}
  }
  function travel(e:PointerEvent<HTMLButtonElement>){
    const d=drag.current
    if(!d || d.pointer!==e.pointerId || Math.hypot(e.clientX-d.startX,e.clientY-d.startY)<5)return
    const p=locate(e,d)
    ghost({x:e.clientX,y:e.clientY,piece:d.piece,target:p?magnet(pieces,p,geometry())?.id:undefined})
  }
  function release(e:PointerEvent<HTMLButtonElement>){
    const d=drag.current
    if(!d || d.pointer!==e.pointerId)return
    drag.current=null
    ghost(undefined)
    if(e.type!=='pointerup')return
    if(Math.hypot(e.clientX-d.startX,e.clientY-d.startY)<7)place(d.piece,true)
    else{
      const p=locate(e,d)
      if(p)place(p,false)
    }
  }
  function tile(piece:Piece){
    const loose=piece.id>0
    const state=point?.piece.id===piece.id?' lifted':point?.target===piece.id?' near':selected===piece.id?' selected':''
    return <button key={piece.id} data-tile={piece.text} lang="ko" style={loose?position(piece):undefined}
      aria-label={(loose?'紙の上の':'追加 ')+piece.text} aria-pressed={loose?selected===piece.id:undefined}
      className={'field-tile '+tileClass(piece.text)+state}
      onPointerDown={e=>start(e,piece)} onPointerMove={travel} onPointerUp={release}
      onPointerCancel={release} onLostPointerCapture={release}
      onClick={e=>{if(e.detail===0){warm();place(piece,true)}}}
      onKeyDown={e=>{
        if(!loose)return
        const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft')
        const dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp')
        if(!dx&&!dy)return
        e.preventDefault()
        const b=geometry()
        warm()
        place({...piece,x:piece.x+dx*b.size*.58/b.width,y:piece.y+dy*b.size*.58/b.height},false)
      }}>{piece.text}</button>
  }
  return <section className="playground" ref={root}>
    <div className="garden-title">
      <h1><img src="/art/hori-face.webp" width="40" height="40" alt=""/>ハングル広場</h1>
      <div>
        <button disabled={!history.length} title="ひとつ戻す" aria-label="ひとつ戻す" onClick={undo}><Undo2 size={19}/></button>
        <button title="選んだ文字を消す" aria-label="選んだ文字を消す" disabled={!selected}
          onClick={()=>commit({pieces:pieces.filter(p=>p.id!==selected),collected})}><Eraser size={19}/></button>
        <button title="最初から" aria-label="最初から" onClick={restart}><RotateCcw size={18}/></button>
        <a href="#home" aria-label="ホームに戻る"><X size={19}/></a>
      </div>
    </div>
    <div className="play-paper">
      <div className="garden-info">
        <div aria-live="polite" className="field-message">
          {latest?<span className="won"><Star size={17} fill="#ffd04d"/><b lang="ko">{latest.ko}</b>{latest.ja}</span>:
            hint?<button onClick={()=>reveal(hint)}><Volume2 size={16}/><b lang="ko">{hint.ko}</b>
              <span lang="ko">{blocksFor(hint.ko).map(b=>b.pieces.join(' + ')).join('　')}</span></button>:
            all?<button onClick={restart}><RotateCcw size={16}/>全部できた！ もう一度</button>:
            <span><Hand size={16}/>絵をタップして音を聞こう</span>}
        </div>
        <span className={'basket'+(latest?' catching':'')}><ShoppingBasket size={21}/>{collected.length} / {deck.length}</span>
      </div>
      <div className="play-area" onClick={e=>{
        if(e.target===e.currentTarget || e.target===grid.current){
          show(undefined)
          update({...field,selected:undefined})
        }
      }}>
        <div className="field-inner" ref={grid}>
          {deck.map((card,i)=>{
            const win=wins.find(w=>w.card===card)
            if(!win && collected.includes(card.id))return null
            const [x,y]=corners[(i+round*3)%deck.length]
            return <button className={'sticker'+(win?' packed solved':'')+(hint===card?' chosen':'')} key={card.id}
              aria-label={card.ja+'のヒント'} disabled={!!win} data-picture={card.id}
              style={{...position({x,y}),'--tx':(1-x)*100+'cqw','--ty':-y*100+'cqh','--tilt':(i%2?-7:6)+'deg'} as CSSProperties}
              onClick={()=>reveal(card)}>
              <Picture motif={card.id}/><small>{hint===card||win?<b lang="ko">{card.ko}</b>:card.ja}</small>
              {win && Array.from({length:9},(_,k)=><i key={k} style={{'--angle':k*40+'deg'} as CSSProperties}><Star size={14} fill="currentColor"/></i>)}
            </button>
          })}
          {!pieces.length && !wins.length && !hint && !all && <div className="paper-example" aria-hidden="true">
            <div lang="ko"><i>ㄱ</i> + <i>ㅏ</i> → <i>가</i></div>
            <span>文字を重ねて絵を片づけよう</span>
          </div>}
          {all && !pieces.length && !wins.length && <div className="tidy-done" aria-hidden="true">
            <Star fill="#ffdc65" size={19}/><img src="/art/hori-face.webp" width="82" height="82" alt=""/><Star fill="#ffdc65" size={22}/>
          </div>}
          {pieces.map(tile)}
          {wins.map(w=>w.pieces.map(p=><span className="field-tile joined collected" key={w.id+'-'+p.id} style={position(p)} lang="ko">{p.text}</span>))}
        </div>
      </div>
      <div className="piece-bank">
        {[rack.slice(0,consonants.length),rack.slice(consonants.length)].map((group,i)=>
          <div key={i} aria-label={i?'母音':'子音'}>{group.map((text,k)=>tile({text,id:-(1+i*10+k),x:0,y:0}))}</div>)}
      </div>
    </div>
    {point && <span className={'field-tile carrying '+tileClass(point.piece.text)} lang="ko" style={{left:point.x,top:point.y}}>{point.piece.text}</span>}
  </section>
}
