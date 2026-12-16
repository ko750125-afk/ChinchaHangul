import { useState } from 'react'
import { ArrowRight, AudioLines, CirclePlay, MessageCircle, RotateCcw, Square, Volume2 } from 'lucide-react'
import { practice } from '../../data/practice'
import type { Voice } from '../audio/use-voice'
import { Sound } from '../ui/tools'
import { Kana, KanaToggle } from '../ui/kana'
import { ChangeHint } from '../../features/step02-pronunciation/sound-changes'

function Phrase({text,emphasis}:{text:string;emphasis:string}){
  if(!emphasis) return <b lang="ko">{text}</b>
  const index=text.lastIndexOf(emphasis)
  return <b lang="ko">{text.slice(0,index)}<mark>{emphasis}</mark>{text.slice(index+emphasis.length)}</b>
}

type Props={no:number;voice:Voice;challenge:boolean;next:()=>void;finishText:string}

export function Dialogue({no,voice,challenge,next,finishText}:Props){
  const dialog=practice[no]
  const [shown,reveal]=useState(false)
  const ask=()=>voice.speak(no,'prompt')
  const show=()=>{
    reveal(true)
    voice.speak(no,'reply')
  }
  const retry=()=>{
    reveal(false)
    ask()
  }
  const playing=voice.active==='prompt-'+no
  const hidden=challenge&&!shown

  return <div className="dialogue">
    <div className="reading-options">
      <div className="scene-label"><MessageCircle size={16}/>{dialog.scene}</div>
      <KanaToggle/>
    </div>
    <h2>{challenge?'ヒントなしで答えよう':'ミニ会話'}</h2>
    <div className="exchange">
      <div className="turn partner">
        <img width="60" height="60" src="/art/hori-face.webp" alt="ホリ"/>
        <div className={'balloon'+(playing?' talking':'')}>
          {hidden?<button className="again-prompt" onClick={ask}>
            {playing?<AudioLines size={24}/>:<Volume2 size={23}/>}もう一度聞く
          </button>:<>
            <div className="speech">
              <Phrase text={dialog.prompt[0]} emphasis={no===1?'가':''}/>
              <Sound id={no} type="prompt" voice={voice} label="質問を聞く"/>
            </div>
            <Kana text={dialog.prompt[2]}/>
            <small>{dialog.prompt[1]}</small>
            <ChangeHint text={dialog.prompt[0]} voice={voice}/>
          </>}
        </div>
      </div>
      <div className="turn learner">
        <div aria-live="polite" className={'balloon'+(shown?' answered':' waiting')+(voice.active==='reply-'+no?' talking':'')}>
          <div className="you">あなた</div>
          {shown?<div className="speech">
            <Phrase text={dialog.reply[0]} emphasis={dialog.highlight}/>
            <Sound id={no} type="reply" voice={voice} label="答えを聞く"/>
          </div>:null}
          {shown && <Kana text={dialog.reply[2]}/>}
          {!hidden && <small>{dialog.reply[1]}</small>}
          {shown && <ChangeHint text={dialog.reply[0]} voice={voice}/>}
          {!shown && <span className="speak-hint">{challenge?'声に出して答えよう':'韓国語で言ってみよう'}</span>}
        </div>
        <img width="60" height="60" src="/art/bear.svg" alt="あなた"/>
      </div>
    </div>
    {shown && <div className="dialog-actions">
      <button className="both" onClick={()=>voice.together?voice.clear():voice.dialogue(no)}>
        {voice.together?<><Square size={15} fill="currentColor"/>停止</>:<><CirclePlay size={19}/>通して聞く</>}
      </button>
      <button className="retry-dialog" onClick={retry}><RotateCcw size={16}/>もう一度</button>
    </div>}
    <button className="primary advance" onClick={shown?next:show}>
      {shown?<>{challenge?finishText:'チャレンジへ'}<ArrowRight size={20}/></>:
        <><Volume2 size={20}/>{challenge?'答えを確認する':'お手本を聞く'}</>}
    </button>
  </div>
}
