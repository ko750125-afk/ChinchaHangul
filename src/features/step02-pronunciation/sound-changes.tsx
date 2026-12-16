import { useState } from 'react'
import { AudioLines, ChevronDown, Ear, MoveRight, Volume2 } from 'lucide-react'
import { changes, matchingExamples, type examples } from './changes'
import type { Voice } from '../../shared/audio/use-voice'
import { Kana, KanaToggle } from '../../shared/ui/kana'

type Example=(typeof examples)[number]

function Reading({item,voice}:{item:Example;voice:Voice}){
  const active=voice.active===item.key
  return <button className={'spelling-sound'+(active?' now':'')} aria-label={item.ko+' の発音を聞く'}
    onClick={()=>voice.play([item.key])}>
    <span lang="ko">{item.ko}</span>
    <MoveRight size={19}/>
    <b lang="ko">[{item.reading}]</b>
    {active?<AudioLines size={19}/>:<Volume2 size={19}/>}
  </button>
}

// Keep the current turn and the learner's recording intact while they look
// up a sound. Challenge screens only mount this after revealing the answer.
export function ChangeHint({text,voice}:{text:string;voice:Voice}){
  const matches=matchingExamples(text)
  if(!matches.length)return null
  return <details className="change-hint" key={text}>
    <summary><Ear size={15}/>発音のヒント<ChevronDown size={14}/></summary>
    {matches.map(item=><div key={item.key}>
      <small>第{item.no}課 ・ {item.name}</small>
      <Reading item={item} voice={voice}/>
      <p>{item.why}</p>
    </div>)}
  </details>
}

export function ChangePractice({no,voice}:{no:number;voice:Voice}){
  const groups=changes[no]
  const [part,setPart]=useState(0)
  const [index,select]=useState(0)
  const group=groups[part]
  const item=group.examples[index]
  function choose(g:number,i:number){
    setPart(g)
    select(i)
    voice.play([groups[g].examples[i].key])
  }
  return <div className="change-practice">
    <div className="rule-tabs" role="group" aria-label="発音のルール">
      {groups.map((g,i)=><button key={g.name} aria-pressed={part===i} onClick={()=>choose(i,0)}>{g.name}</button>)}
    </div>
    <p className="rule-intro">{group.summary}</p>
    <div className="change-card" aria-live="polite">
      <div className="rule-caption">書き方 <MoveRight size={16}/> 実際の音</div>
      <Reading item={item} voice={voice}/>
      <Kana text={item.kana}/>
      <small>{item.ja}</small>
    </div>
    <div className="rule-detail"><img src="/art/hori-face.webp" width="40" height="40" alt=""/><p>{item.why}</p></div>
    <div className="examples-title"><span>例を聞く</span><KanaToggle/></div>
    <div className="example-chips">
      {group.examples.map((e,i)=><button key={e.key} aria-pressed={index===i} lang="ko"
        onClick={()=>choose(part,i)}>{e.ko}</button>)}
    </div>
  </div>
}
