import { createContext, useContext, useState, type ReactNode } from 'react'
import '../kana.css'

const Guide=createContext<{visible:boolean;toggle:()=>void}|null>(null)

// This preference survives changes of scene, but isn't saved on the device.
export function KanaGuide({children}:{children:ReactNode}){
  const [visible,setVisible]=useState(true)
  return <Guide value={{visible,toggle:()=>setVisible(was=>!was)}}>{children}</Guide>
}

export function KanaToggle(){
  const guide=useContext(Guide)!
  return <button type="button" className="kana-toggle" role="switch" aria-checked={guide.visible}
    onClick={guide.toggle} title={guide.visible?'カタカナを隠す':'カタカナを表示'}>
    カタカナ<span aria-hidden="true"/>
  </button>
}

export function Kana({text}:{text:string}){
  return useContext(Guide)?.visible?<span className="kana" lang="ja">{text}</span>:null
}
