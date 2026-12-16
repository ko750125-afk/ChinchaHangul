import { useEffect, useState } from 'react'
import { Check, Download } from 'lucide-react'

type Status={type:'voices';count:number;total:number;mb:string;busy:boolean;error:boolean}

export function OfflineAudio(){
  const [state,update]=useState<Status>()
  useEffect(()=>{
    const sw=navigator.serviceWorker
    if(!sw || !import.meta.env.PROD)return
    function receive(event:MessageEvent<Status>){
      if(event.data?.type==='voices')update(event.data)
    }
    function check(){sw.controller?.postMessage('voice-status')}
    sw.addEventListener('controllerchange',check)
    sw.addEventListener('message',receive)
    check()
    return ()=>{
      sw.removeEventListener('controllerchange',check)
      sw.removeEventListener('message',receive)
    }
  },[])
  if(!state)return null
  const {count,total,mb,busy,error}=state
  const saved=count===total
  return <aside className="offline-audio">
    <div><b>韓国語の音声</b>
      <p>{saved?'オフラインで練習できます。':'聞いた音声はこの端末に保存されます。'}</p>
      {error && <p role="alert">接続と空き容量を確認して、もう一度お試しください。</p>}
    </div>
    <button disabled={busy||saved} onClick={()=>navigator.serviceWorker.controller?.postMessage('voice-save')}>
      {saved?<><Check size={16}/>保存済み</>:busy?'保存中 '+Math.floor(100*count/total)+'%':<><Download size={16}/>{error?'保存を再開':'すべて保存'}（最大 {mb} MB）</>}
    </button>
  </aside>
}
