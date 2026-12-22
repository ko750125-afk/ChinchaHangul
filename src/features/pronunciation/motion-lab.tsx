import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, X } from 'lucide-react'
import { courseKey } from '../../shared/audio/course-key'
import { duration, frameAt, timings, type Word } from './motion-model'
import { Front, Profile } from './motion-views'
import './motion.css'

type Props={word:Word;options:Word[];close:()=>void}

function poster(word:Word){
  const {segments,end}=timings[word]
  return segments.length===1?Math.round(end*.53):word==='나라'?244:
    segments[1][1]==='ㅏ' && segments.length===2?segments[0][0]+15:segments.at(-1)![0]+10
}

export function MotionLab({word,options,close}:Props){
  const dialog=useRef<HTMLDialogElement>(null)
  const player=useRef<HTMLAudioElement>(null)
  const [selected,select]=useState(word)
  const [ms,seek]=useState(()=>poster(word))
  const [rate,speed]=useState(.5)
  const [playing,setPlaying]=useState(false)
  const [failed,fail]=useState(false)
  const [resume,setResume]=useState(false)
  const limit=duration(selected)
  const {pose,caption,index}=frameAt(selected,ms)
  const {segments}=timings[selected]

  useEffect(()=>{
    const panel=dialog.current!
    const audio=player.current!
    panel.showModal()
    return ()=>{audio.pause();panel.close()}
  },[])

  useEffect(()=>{
    if(!playing)return
    const audio=player.current!
    let request=0
    function tick(){
      // Reading the media clock also handles buffering, seeks and rate changes.
      const now=Math.min(limit,Math.round(audio.currentTime*1000))
      seek(now)
      if(now>=limit || audio.ended){
        audio.pause()
        setPlaying(false)
        setResume(false)
      }else request=requestAnimationFrame(tick)
    }
    request=requestAnimationFrame(tick)
    return ()=>cancelAnimationFrame(request)
  },[playing,limit])

  function pause(){
    player.current!.pause()
    setPlaying(false)
    setResume(true)
  }
  function show(time:number){
    pause()
    seek(time)
    player.current!.currentTime=time/1000
  }
  function start(from:number){
    const audio=player.current!
    fail(false)
    audio.playbackRate=rate
    audio.currentTime=from/1000
    seek(from)
    setPlaying(true)
    void audio.play().catch(e=>{
      if(e.name!=='AbortError'){
        setPlaying(false)
        fail(true)
      }
    })
  }
  function choose(next:Word){
    pause()
    setResume(false)
    fail(false)
    select(next)
    seek(poster(next))
  }

  return <dialog className="motion-lab" ref={dialog} aria-label="発音の動き" onCancel={close} onClose={close}>
    <div className="motion-heading"><h3>発音の動き</h3>
      <button type="button" onClick={close} aria-label="閉じる"><X size={20}/></button>
    </div>
    <audio ref={player} src={'/voice/'+courseKey(selected)+'.mp3'} preload="auto" onError={()=>{fail(true);setPlaying(false)}}/>
    <div className="motion-options">{options.map(item=>
      <button lang="ko" key={item} aria-pressed={selected===item} onClick={()=>choose(item)}>{item}</button>)}
    </div>
    <div className="motion-display">
      <div className="motion-views">
        <div><Profile pose={pose} ms={ms}/><span>舌の位置</span></div>
        <div><Front pose={pose}/><span>唇の形</span></div>
      </div>
      <div className="motion-caption">
        <b lang="ko">{selected}</b><span>{caption}</span>
      </div>
    </div>
    <div className="motion-timeline">
      <input type="range" aria-label="発音の位置" value={ms} min={0} max={limit} step={1} onChange={e=>show(Number(e.target.value))}/>
      <div className="motion-points">{segments.map(([at,syllable],i)=>
        <button key={at} aria-pressed={index===i} onClick={()=>show(Math.round((at+(segments[i+1]?.[0]??timings[selected].end))/2))}>
          <span lang="ko">{syllable}</span></button>)}
      </div>
    </div>
    <div className="motion-buttons">
      <button className="motion-play" onClick={()=>playing?pause():start(resume&&ms<limit?ms:0)}>
        {playing?<Pause size={18}/>:<Play size={18}/>}{playing?'一時停止':resume&&ms<limit?'続きから':'再生'}
      </button>
      <button aria-label="最初から再生" onClick={()=>start(0)}><RotateCcw size={18}/></button>
      <div>{[.35,.5,1].map(r=><button key={r} aria-pressed={rate===r}
        onClick={()=>{speed(r);player.current!.playbackRate=r}}>{r}×</button>)}</div>
    </div>
    <p>{failed?'音声を読み込めませんでした。':'つまみを動かすと、舌と唇の動きをゆっくり確認できます。'}</p>
  </dialog>
}
