import { Check, ChevronDown, Volume2, AudioLines, Bookmark } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Voice, ClipKind } from '../hooks/use-voice'

export type Tools = {
  voice: Voice
  flagged:number[]
  save:(id:number, value:boolean)=>void
}
export function Speed({voice}:{voice:Voice}){
  const root=useRef<HTMLDivElement>(null)
  const toggle=useRef<HTMLButtonElement>(null)
  const [open,show]=useState(false)
  useEffect(()=>{
    if(!open) return
    function dismiss(e:Event){ if(!root.current?.contains(e.target as Node)) show(false) }
    document.addEventListener('pointerdown',dismiss)
    document.addEventListener('focusin',dismiss)
    return ()=>{
      document.removeEventListener('pointerdown',dismiss)
      document.removeEventListener('focusin',dismiss)
    }
  },[open])
  const rateText = (n:number)=> (n === 1?'1.0':String(n)) + '×'
  return <div className="speed" ref={root} onKeyDown={e=>{if(e.key==='Escape'){show(false);toggle.current?.focus()}}}>
    <button ref={toggle} className="speed-toggle" aria-expanded={open} aria-label={'再生速度 '+rateText(voice.rate)} onClick={()=>show(!open)}>
      <Volume2 size={20}/>{rateText(voice.rate)}<ChevronDown size={15}/></button>
    {open && <div className="speeds"><small>再生速度</small>
      {[.75,1,1.25].map(n=><button key={n} aria-pressed={voice.rate===n} onClick={()=>{voice.speed(n); show(false);toggle.current?.focus()}}>{rateText(n)}{voice.rate===n && <Check size={17}/>}</button>)}
    </div>}
  </div>
}

export function Flag({id, tools}:{id:number; tools:Tools}){
  const marked=tools.flagged.includes(id)
  return <button className="flag" onClick={()=>tools.save(id,!marked)}
    aria-pressed={marked} aria-label={marked?'復習から外す':'復習に追加'}>
    <Bookmark size={22} fill={marked?'currentColor':'none'}/>
  </button>
}
export function Sound({voice,id,label='音声を聞く',type='example'}:{voice:Voice; id:number; label?:string; type?:ClipKind}){
  const speaking=voice.active===type+'-'+id
  return <button aria-label={label} className={'sound'+(speaking?' on':'')} onClick={()=>voice.speak(id,type)}>
    {speaking ? <AudioLines/> : <Volume2/>}
  </button>
}
