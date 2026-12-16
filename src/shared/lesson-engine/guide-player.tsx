import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react'
import type { GuideProps } from './lesson-guide'
import './guide-player.css'

type Props=GuideProps & {
  source:string;duration:number;starts:number[];names:string[]
  render:(ms:number,reduced:boolean)=>{picture:ReactNode;caption:string;lang:string}
}
const time=(ms:number)=>Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')

export function GuidePlayer({source,duration,starts,names,render,active,voice,autoStart}:Props){
  const player=useRef<HTMLAudioElement>(null)
  const [ms,setTime]=useState(0)
  const [playing,setPlaying]=useState(false)
  const [error,setError]=useState(false)
  const chapter=starts.findLastIndex(start=>start<=ms)
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const ended=ms>=duration-1
  const {picture,caption,lang}=render(ms,reduced)
  useEffect(()=>{
    const audio=player.current
    if(autoStart && audio)void audio.play().catch(err=>{
      // Some browsers require another tap after loading a lazy module.
      if(err.name!=='AbortError' && err.name!=='NotAllowedError')setError(true)
    })
    return ()=>audio?.pause()
  },[autoStart])
  useEffect(()=>{
    if(!active||voice.active)player.current?.pause()
  },[active,voice.active])
  useEffect(()=>{
    if(player.current)player.current.playbackRate=voice.rate
  },[voice.rate])
  useEffect(()=>{
    if(!playing)return
    const audio=player.current!
    let request=0
    const update=()=>{
      setTime(Math.min(duration,Math.round(audio.currentTime*1000)))
      request=requestAnimationFrame(update)
    }
    request=requestAnimationFrame(update)
    return ()=>cancelAnimationFrame(request)
  },[playing,duration])
  function seek(at:number){
    setTime(at)
    player.current!.currentTime=at/1000
  }
  function toggle(){
    const audio=player.current!
    if(playing){audio.pause();return}
    voice.clear()
    if(error)audio.load()
    setError(false)
    if(ended)seek(0)
    audio.playbackRate=voice.rate
    void audio.play().catch(err=>{if(err.name!=='AbortError')setError(true)})
  }
  return <section className="intro-guide" aria-label="音声レッスン">
    <audio ref={player} preload="none" src={source}
      onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
      onError={()=>{setPlaying(false);setError(true)}}
      onEnded={()=>{setTime(duration);setPlaying(false)}}/>
    <div className="guide-meta">
      <img src="/art/hori-face.webp" width="38" height="38" alt=""/>
      <b>音声レッスン</b><span>{chapter+1} / {starts.length}　{names[chapter]}</span>
    </div>
    <div className="guide-picture">
      {picture}
      <div className="guide-caption" lang={lang}>{caption}</div>
    </div>
    <div className="guide-controls">
      <button className="guide-start" onClick={toggle}>
        {playing?<Pause size={17}/>:ended?<RotateCcw size={17}/>:<Play size={17}/>}
        {playing?'一時停止':ended?'もう一度':ms?'再開':'授業を聞く'}
      </button>
      <button aria-label="前の説明" onClick={()=>seek(starts[Math.max(0,chapter-1)])}><SkipBack size={17}/></button>
      <input type="range" aria-label="授業の位置" min="0" max={duration} step="1" aria-valuetext={names[chapter]+' '+time(ms)} value={ms} onChange={e=>seek(Number(e.target.value))}/>
      <button aria-label="次の説明" disabled={chapter===starts.length-1} onClick={()=>seek(starts[chapter+1])}><SkipForward size={17}/></button>
      <small>{time(ms)} / {time(duration)}</small>
    </div>
    {error && <p role="alert">音声を読み込めませんでした。接続を確認して、再生し直してください。</p>}
  </section>
}
