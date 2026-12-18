import { useCallback, useEffect, useRef, useState } from 'react'

export type ClipKind = 'word'|'example'|'letter'|'prompt'|'reply'
type Track={key:string;onStart?:()=>void;preview?:boolean;rate?:number}
export const NATIVE_TEMPO_RATE = 1.18

export function useVoice(){
  const player = useRef<HTMLAudioElement | null>(null)
  const queue = useRef<Track[]>([])
  const current = useRef<Track|null>(null)
  const speedRef = useRef(1)
  const [active, setActive] = useState('')
  const [failed, setFailed] = useState(false)
  const [rate, setRate] = useState(1)
  const [together, setTogether] = useState(false)

  useEffect(() => {
    const audio = new Audio()
    player.current = audio
    return () => {
      audio.onended=null
      audio.onerror=null
      audio.pause()
      player.current=null
      current.current=null
      queue.current=[]
    }
  }, [])

  const clear = useCallback(()=>{
    current.current=null
    queue.current=[]
    if(player.current){
      player.current.onended=null
      player.current.onerror=null
      player.current.pause()
    }
    setActive('')
    setTogether(false)
    setFailed(false)
  },[])

  // Share a single audio element. Fast successive placements are queued,
  // whereas a new question or manual replay can interrupt the previous one.
  function drain(){
    const audio=player.current
    if(!audio || current.current) return
    const item=queue.current.shift()
    if(!item){
      setActive('')
      setTogether(false)
      return
    }
    current.current=item
    let started=false
    const begin=()=>{
      if(!started && current.current===item){
        started=true
        item.onStart?.()
      }
    }
    function finish(error:boolean){
      if(current.current!==item) return
      begin()
      if(error) setFailed(true)
      current.current=null
      drain()
    }
    setActive(item.key)
    audio.src=item.key.startsWith('blob:')?item.key:'/voice/'+item.key+'.mp3'
    audio.playbackRate=item.rate??speedRef.current
    audio.onended=()=>finish(false)
    audio.onerror=()=>finish(true)
    void audio.play().then(begin,()=>finish(true))
  }
  function enqueue(keys:string[],onLastStart?:()=>void,rateOverride?:number){
    queue.current.push(...keys.map((key,i)=>({key,rate:rateOverride,onStart:i===keys.length-1?onLastStart:undefined})))
    drain()
  }
  // A loose ㄱ and a completed 그 share a file. Only the preview may be
  // superseded by the next tile. Keep completed syllables and words in order.
  function placeSounds(keys:string[],preview:boolean){
    if(current.current?.preview)clear()
    if(queue.current.at(-1)?.preview)queue.current.pop()
    queue.current.push(...keys.map(key=>({key,preview})))
    drain()
  }
  function play(keys:string[],rateOverride?:number){
    clear()
    setTogether(keys.length>1)
    enqueue(keys,undefined,rateOverride)
  }
  function speak(id:number, type:ClipKind='example'){play([type+'-'+id])}
  function dialogue(no:number){play(['prompt-'+no,'reply-'+no])}
  function speed(value:number){
    speedRef.current=value
    setRate(value)
    if(player.current) player.current.playbackRate=value
  }
  return {active,rate,failed,speed,speak,clear,dialogue,together,enqueue,play,placeSounds}
}
export type Voice = ReturnType<typeof useVoice>
