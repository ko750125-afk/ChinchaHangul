import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Pause, Play, RotateCcw, Volume2 } from 'lucide-react'
import { RECORDING_START_EVENT, type Voice } from '../../shared/audio/use-voice'
import { demonstrations, motionPlan, type Demonstration } from './change-motion'
import narrations from './narrations.json'
import './change-guide.css'

const paths:Record<string,string>={
  ㄱ:'M0 0 H100 V100', ㄴ:'M0 0 V100 H100', ㄹ:'M0 0 H100 V50 H0 V100 H100',
  ㅁ:'M0 0 H100 V100 H0 Z', ㅅ:'M52 0 Q48 63 0 100 M43 40 Q62 78 100 100',
  ㅈ:'M0 0 H100 M83 0 Q67 68 0 100 M51 61 Q74 87 100 100',
  ㅊ:'M34 0 H66 M0 29 H100 M80 29 Q65 76 0 100 M48 72 Q72 92 100 100',
  ㅋ:'M0 0 H100 V100 M0 49 H100', ㅌ:'M100 0 H0 V100 H100 M0 50 H100',
  ㄲ:'M0 0 H39 V100 M61 0 H100 V100',
  ㅎ:'M33 0 H67 M0 30 H100 M50 56 A36 22 0 1 1 50 100 A36 22 0 1 1 50 56',
  ㅇ:'M50 0 A50 50 0 1 1 50 100 A50 50 0 1 1 50 0',
  ㅏ:'M0 0 V100 M0 47 H100',ㅓ:'M100 0 V100 M0 47 H100',ㅣ:'M0 0 V100',
  ㅗ:'M0 100 H100 M50 0 V100',ㅜ:'M0 0 H100 M50 0 V100',
  ㅛ:'M0 100 H100 M30 0 V100 M70 0 V100'
}
const length=3600
function ramp(t:number){
  const x=Math.max(0,Math.min(1,t))
  return x*x*(3-2*x)
}

function Diagram({item,progress:t,focus}:{item:Demonstration;progress:number;focus:string}){
  const {cells,parts}=useMemo(()=>motionPlan(item),[item])
  const mix=(a:number,b:number)=>a+(b-a)*t
  return <svg className="change-board" viewBox="0 0 366 148" aria-hidden="true">
    {cells.map(x=><rect key={x} x={x-53} y="5" width="106" height="136" rx="18" fill="white" stroke="#d6dfd7" strokeWidth="1.5"/>)}
    {parts.map(({id,piece:p,end:q,exit,moving,highlight})=>{
      const switchAt=ramp((t-.43)/.24)
      const x=mix(p.x,q.x),y=mix(p.y,q.y)+(moving?24*Math.sin(t*Math.PI):0)
      const w=mix(p.w,q.w),h=mix(p.h,q.h)
      const bend=ramp((h-w)/15)
      const selected=focus?id===focus:highlight
      const color=selected?'#b75516':'#23594f'
      return <g key={id} className={p.h<=32 && h<=34?'compact-strokes':''} opacity={exit?1-ramp(t*2):1}>
        {selected && <rect x={x-w/2-6} y={y-h/2-6} width={w+12} height={h+12} rx="10" fill="#ffead1"/>}
        <g transform={'translate('+(x-w/2)+' '+(y-h/2)+') scale('+((w||h)/100)+' '+h/100+')'}
           stroke={color} strokeLinecap="round" strokeLinejoin="round" fill="none">
          {[...new Set([p.letter,q.letter])].map(letter=>
            <path key={letter} d={letter==='ㄱ'?'M0 0 H100 Q'+(100-8*bend)+' 70 '+(100-100*bend)+' 100':paths[letter]}
              opacity={p.letter===q.letter?1:letter===p.letter?1-switchAt:switchAt}/>)}
        </g>
      </g>
    })}
  </svg>
}

type DemoProps={item:Demonstration;voice:Voice;active:boolean;autoStart?:boolean}

function Player({item,voice,active,autoStart}:DemoProps){
  const narration=narrations.find(row=>row.key===item.key)
  const [ms,seek]=useState(0)
  const [playing,play]=useState(false)
  const [failed,fail]=useState(false)
  const player=useRef<HTMLAudioElement>(null)
  const position=useRef(0)
  const rate=useRef(voice.rate)
  const startClip=useRef(voice.play)
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const heard=voice.active===item.key
  const limit=narration?.duration??length
  const ended=ms>=limit
  const [begin,finish]=narration?.move??[1460,2860]
  const progress=reduced?Number(ms>=(begin+finish)/2):ramp((ms-begin)/(finish-begin))
  const line=narration?.starts.findLastIndex(start=>start<=ms)??-1
  const focus=narration && line===1?narration.focus:''
  const model=narration && ms>=narration.readAt
  const caption=narration && ms>0?narration.captions[line]:ms<begin?item.cue:item.caption

  useEffect(()=>{
    const audio=player.current
    if(autoStart && audio)void audio.play().catch(err=>{
      // Some browsers require another tap after loading a lazy module.
      if(err.name!=='AbortError' && err.name!=='NotAllowedError')fail(true)
    })
    return ()=>audio?.pause()
  },[autoStart])
  useEffect(()=>{
    rate.current=voice.rate
    startClip.current=voice.play
    if(player.current)player.current.playbackRate=voice.rate
  },[voice.rate,voice.play])
  useEffect(()=>{
    if(!active||voice.active)player.current?.pause()
  },[active,voice.active])
  useEffect(()=>{
    const stopGuide=()=>{player.current?.pause();play(false)}
    window.addEventListener(RECORDING_START_EVENT,stopGuide)
    return ()=>window.removeEventListener(RECORDING_START_EVENT,stopGuide)
  },[])
  if(playing && (!active||voice.active))play(false)

  useEffect(()=>{
    if(!playing||!active)return
    const audio=player.current
    let previous=performance.now()
    let frame=0
    function update(now:number){
      if(audio){
        // One clock for narration, the example, pausing, seeking and rate changes.
        seek(Math.min(limit,Math.round(audio.currentTime*1000)))
      }else{
        const change=document.hidden?0:Math.max(0,Math.min(100,now-previous))
        previous=now
        position.current=Math.min(limit,position.current+change*rate.current)
        seek(position.current)
        if(position.current>=limit){
          play(false)
          startClip.current([item.key])
          return
        }
      }
      frame=requestAnimationFrame(update)
    }
    frame=requestAnimationFrame(update)
    return ()=>cancelAnimationFrame(frame)
  },[playing,active,item,limit])

  function jump(at:number){
    if(heard)voice.clear()
    position.current=at
    seek(at)
    if(player.current)player.current.currentTime=at/1000
  }
  function toggle(){
    const audio=player.current
    if(playing){audio?.pause();play(false);return}
    voice.clear()
    if(ended)jump(0)
    if(!audio){play(true);return}
    if(failed)audio.load()
    fail(false)
    audio.playbackRate=voice.rate
    void audio.play().catch(e=>{
      if(e.name!=='AbortError'){fail(true);play(false)}
    })
  }
  function listen(){
    player.current?.pause()
    play(false)
    // The direct-listen button must not request a second file.
    position.current=limit
    seek(limit)
    if(heard)voice.clear()
    else voice.play([item.key])
  }
  return <>
    {narration && <audio ref={player} src={'/guides/'+item.key+'.mp3'} preload="none"
      onPlaying={()=>play(true)} onPause={()=>play(false)}
      onEnded={()=>{play(false);seek(limit)}} onError={()=>{play(false);fail(true)}}/>}
    <div className="change-picture"
      onClick={listen}
      style={{cursor:'pointer'}}>
      <div className="change-pair">
        <div><small>書き方</small><b lang="ko">{item.ko}</b></div>
        <ArrowRight size={18}/>
        <div><small>実際の音</small><b lang="ko">[{item.reading}]</b></div>
      </div>
      <Diagram item={item} progress={progress} focus={focus}/>
      {model?<p className="change-reading" lang="ko">[{item.reading}]</p>:<p aria-live="polite">{caption}</p>}
    </div>
    {narration && <label className="change-timeline">
      <input type="range" aria-label="解説の再生位置" min="0" max={limit} step="1" value={ms}
        aria-valuetext={Math.floor(ms/1000)+'秒'} onChange={event=>jump(Number(event.target.value))}/>
      <small>{Math.floor(ms/1000)} / {Math.floor(limit/1000)} 秒</small>
    </label>}
    <div className="change-control">
      <button type="button" onClick={toggle}>
        {playing?<Pause/>:ended?<RotateCcw/>:<Play/>}
        {playing?'一時停止':ended?'もう一度':ms?'再開':narration?'解説を聞く':'動きと音で確認'}
      </button>
      <button type="button" onClick={listen} aria-label={item.ko+(heard?' の音を停止':' の音だけを聞く')} aria-pressed={heard}>
        <Volume2/>{heard?'停止':'音だけ'}
      </button>
    </div>
    {failed && <p role="alert">解説を読み込めませんでした。接続を確認して再生し直してください。</p>}
  </>
}

export function ChangeGuide({no,voice,active,autoStart}:{no:number;voice:Voice;active:boolean;autoStart?:boolean}){
  const list=demonstrations[no]
  const [index,select]=useState(0)
  const item=list[index]
  return <section className="change-guide" aria-label="音の変化">
    <div className="change-title"><h3>{item.name}</h3><span>{item.ja}</span></div>
    {!autoStart && <div className="change-words" role="group" aria-label="例を選ぶ">
      {list.map((row,i)=><button key={row.key} lang="ko" aria-pressed={i===index}
        onClick={()=>{if(i!==index){voice.clear();select(i)}}}>{row.ko}</button>)}
    </div>}
    <Player key={item.key} {...{item,voice,active}} autoStart={autoStart && index===0}/>
  </section>
}
