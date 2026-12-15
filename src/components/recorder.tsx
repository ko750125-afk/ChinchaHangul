import { useEffect, useRef, useState } from 'react'
import { Mic, CirclePlay, Square } from 'lucide-react'
import type { Voice } from '../hooks/use-voice'

// One short take, scoped to the current reply. No upload or persistent storage.
export function Recorder({voice}:{voice:Voice}){
  const [status,set]=useState<'idle'|'asking'|'live'|'error'>('idle')
  const [take,save]=useState('')
  const live=useRef<MediaRecorder|null>(null)
  const session=useRef(0)
  const timer=useRef(0)
  const {clear,active}=voice
  function stop(){
    window.clearTimeout(timer.current)
    const recorder=live.current
    if(!recorder)return
    if(recorder.state!=='inactive')recorder.stop()
    recorder.stream.getTracks().forEach(t=>t.stop())
    live.current=null
  }
  useEffect(()=>{
    function discard(){session.current++;stop()}
    function hide(){if(document.hidden){discard();set('idle')}}
    document.addEventListener('visibilitychange',hide)
    return ()=>{
      document.removeEventListener('visibilitychange',hide)
      discard()
    }
  },[])
  useEffect(()=>()=>{if(take) URL.revokeObjectURL(take)},[take])
  useEffect(()=>{if(active)stop()},[active])
  if(!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)return null
  async function start(){
    const id=++session.current
    clear()
    set('asking')
    let stream:MediaStream|undefined
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:true})
      if(id!==session.current){stream.getTracks().forEach(t=>t.stop());return}
      clear()
      const recorder=new MediaRecorder(stream)
      live.current=recorder
      const parts:Blob[]=[]
      recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
      recorder.onstop=()=>{
        if(id!==session.current)return
        stop()
        set(parts.length?'idle':'error')
        if(parts.length)save(URL.createObjectURL(new Blob(parts,{type:recorder.mimeType})))
      }
      recorder.onerror=()=>{if(id===session.current){session.current++;stop();set('error')}}
      recorder.start()
      set('live')
      timer.current=window.setTimeout(stop,12000)
    }catch{
      stream?.getTracks().forEach(t=>t.stop())
      if(id===session.current){live.current=null;set('error')}
    }
  }
  return <div className="record-turn">
    {status==='live'?<button className="mic live" onClick={stop}><Square size={15} fill="currentColor"/>録音を止める</button>:
      <button className="mic" onClick={start} disabled={status==='asking'}><Mic size={16}/>{status==='asking'?'接続中…':take?'録り直す':'声を録音'}</button>}
    {take && status==='idle' && <button className="take" onClick={()=>active===take?clear():voice.play([take])}>
      {active===take?<><Square size={15}/>停止</>:<><CirclePlay size={17}/>自分の声</>}
    </button>}
    {status==='error' && <small role="status">録音なしでも練習できます</small>}
  </div>
}
