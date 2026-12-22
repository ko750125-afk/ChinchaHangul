import { AudioLines, Volume2 } from 'lucide-react'
import type { Voice } from './use-voice'
import { courseKey } from './course-key'

export function Hear({text,voice,label,rate}:{text:string;voice:Voice;label?:string;rate?:number}){
  const key=courseKey(text)
  const on=voice.active===key
  return <button type="button" className={'sound'+(on?' on':'')} aria-label={label??text+' を聞く'} onClick={()=>voice.play([key],rate)}>
    {on?<AudioLines/>:<Volume2/>}
  </button>
}
