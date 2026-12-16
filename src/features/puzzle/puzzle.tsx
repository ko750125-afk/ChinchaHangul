import { useEffect, useEffectEvent, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { ArrowRight, AudioLines, Check, Hand, Lightbulb, Pencil, Puzzle, RotateCcw, Shuffle, Star, Volume2, X } from 'lucide-react'
import { blocksFor, clipFor, deck, isVowel, shuffledTiles, type Card } from '../../shared/hangul/puzzle'
import type { Voice } from '../../shared/audio/use-voice'
import { Landscape, Picture } from './puzzle-art'
import './puzzle.css'

type Drag={id:number;pointer:number;x:number;y:number;dx:number;dy:number}
type RoundProps={voice:Voice;card:Card;index:number;total:number;hints:boolean;toggle:()=>void;next:()=>void}

function Stage({card,voice,locked}:{card:Card;voice:Voice;locked:boolean}){
  const wordKey=clipFor(card.ko)
  const pond=card.id==='water'||card.id==='duck'
  const night=card.id==='moon'
  return <div className={'habitat'+(night?' night':'')+(pond?' pond':'')}>
    <Landscape pond={pond} night={night}/>
    <div className="twinkles" aria-hidden="true">{[0,1,2,3,4,5].map(i=><i key={i}/>)}</div>
    <div className="toy-shadow"/>
    <div className="traveller"><div className="greeting"><Picture motif={card.id}/></div></div>
    <div className="star-burst" aria-hidden="true">
      {Array.from({length:12},(_,i)=><i key={i} style={{'--angle':(i*30)+'deg'} as CSSProperties}><Star fill="currentColor" size={i%2?11:17}/></i>)}
    </div>
    <button className="say-word" aria-label={card.ko+'を聞く'} disabled={locked} onClick={()=>voice.play([wordKey])}>
      <strong lang="ko">{card.ko}</strong><span>{card.ja}</span>
      {voice.active===wordKey?<AudioLines size={19}/>:<Volume2 size={19}/>}
    </button>
  </div>
}

function Round({card,voice,index,total,hints,toggle,next}:RoundProps){
  const blocks=blocksFor(card.ko)
  const answer=blocks.flatMap(block=>block.pieces)
  const [tiles,deal]=useState(()=>shuffledTiles(card.ko))
  const [placed,fill]=useState<number[]>(()=>answer.map(()=>-1))
  const [drag,move]=useState<Drag|null>(null)
  const [hover,aim]=useState(-1)
  const [bumped,bump]=useState(-1)
  const [flying,fly]=useState(false)
  const board=useRef<HTMLDivElement>(null)
  const rack=useRef<HTMLDivElement>(null)
  const active=useRef<Drag|null>(null)
  const solved=placed.every(n=>n!==-1)
  const complete=useEffectEvent(()=>{voice.clear();next()})
  useEffect(()=>{
    const el=rack.current
    // Block browser gesture synthesis only on the draggable tiles. Pointer
    // events still provide both taps and drags without a second click.
    function touch(e:TouchEvent){
      if(e.cancelable && e.target instanceof Element && e.target.closest('.mahjong'))e.preventDefault()
    }
    el?.addEventListener('touchstart',touch,{passive:false})
    return ()=>el?.removeEventListener('touchstart',touch)
  },[])
  // If a browser cannot start audio, never strand the player on a solved word.
  useEffect(()=>{
    if(!solved) return
    const timer=window.setTimeout(()=>{if(flying)complete();else fly(true)},flying?2200:7500)
    return ()=>window.clearTimeout(timer)
  },[solved,flying])
  useEffect(()=>{
    if(bumped<0)return
    const timer=window.setTimeout(()=>bump(-1),480)
    return ()=>window.clearTimeout(timer)
  },[bumped])

  function place(id:number,slot:number){
    if(solved || placed.includes(id)) return
    if(slot<0 || placed[slot]!==-1 || answer[slot]!==tiles[id]){
      bump(id)
      return
    }
    const updated=placed.slice()
    updated[slot]=id
    fill(updated)
    const block=blocks.find(b=>slot>=b.start && slot<b.start+b.pieces.length)!
    const tracks=[clipFor(tiles[id])]
    const won=updated.every(n=>n!==-1)
    if(block.pieces.every((_,i)=>updated[block.start+i]!==-1) && blocks.length>1){
      tracks.push(clipFor(block.glyph))
    }
    if(won)tracks.push(clipFor(card.ko))
    voice.enqueue(tracks,won?()=>fly(true):undefined)
  }

  function tap(id:number){
    place(id,answer.findIndex((v,i)=>v===tiles[id] && placed[i]===-1))
  }
  // Prefer a matching socket near the finger. An identical tile can fill either
  // syllable, and a small drop outside the outline still snaps into its socket.
  function nearest(id:number,x:number,y:number){
    let best=-1, score=Infinity
    for(const cell of board.current?.querySelectorAll<HTMLElement>('[data-socket]')??[]){
      const i=Number(cell.dataset.socket)
      if(placed[i]!==-1) continue
      const r=cell.getBoundingClientRect()
      const gap=Math.hypot(Math.max(0,r.left-x,x-r.right),Math.max(0,r.top-y,y-r.bottom))
      if(gap>17)continue
      const cost=(answer[i]===tiles[id]?0:1000)+Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2)
      if(cost<score){score=cost;best=i}
    }
    return best
  }
  function down(e:PointerEvent<HTMLButtonElement>,id:number){
    if(solved || active.current || e.button!==0 || !e.isPrimary) return
    e.currentTarget.setPointerCapture(e.pointerId)
    active.current={id,pointer:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0}
    bump(-1)
  }
  function travel(e:PointerEvent<HTMLButtonElement>){
    const d=active.current
    if(!d||e.pointerId!==d.pointer) return
    const dx=e.clientX-d.x,dy=e.clientY-d.y
    if(Math.hypot(dx,dy)<5 && !d.dx && !d.dy) return
    active.current={...d,dx,dy}
    move(active.current)
    aim(nearest(d.id,e.clientX,e.clientY))
  }
  function drop(e:PointerEvent<HTMLButtonElement>){
    const d=active.current
    if(!d||d.pointer!==e.pointerId)return
    active.current=null
    move(null)
    aim(-1)
    if(e.type!=='pointerup')return
    if(!d.dx && !d.dy && Math.hypot(e.clientX-d.x,e.clientY-d.y)<8)tap(d.id)
    else place(d.id,nearest(d.id,e.clientX,e.clientY))
  }
  function reset(){
    if(active.current)return
    voice.clear()
    fill(answer.map(()=>-1))
    deal(shuffledTiles(card.ko))
    bump(-1)
  }

  return <div className={'puzzle-round motif-'+card.id+(solved?' solved':'')+(flying?' departing':'')}>
    <Stage card={card} voice={voice} locked={solved}/>
    <div className="game-tools">
      <span className="game-counter"><Star size={16} fill="#ffca53"/>{index+1} / {total}</span>
      <button className="hint-switch" aria-label="文字のヒント" aria-pressed={hints} onClick={toggle} disabled={solved}>
        <Lightbulb size={17} fill={hints?'#ffe183':'none'}/>ヒント
      </button>
    </div>
    <div className="block-row" ref={board}>
      {blocks.map(({pieces,start,stacked,glyph})=>{
        const joined=pieces.every((_,i)=>placed[start+i]!==-1)
        return <div key={start} className={'jamo-block'+(stacked?' stacked':'')+(pieces.length===3?' final':'')+(joined?' joined':'')}>
          {joined?<button className="merged" lang="ko" aria-label={glyph+'を聞く'} disabled={solved} onClick={()=>voice.enqueue([clipFor(glyph)])}>{glyph}</button>:
          pieces.map((part,i)=>{
            const slot=start+i
            const occupied=placed[slot]!==-1
            const over=hover===slot
            return <div key={i} data-socket={slot} lang="ko"
              className={'socket'+(occupied?' docked':'')+(isVowel(part)?' vowel':'')+(over?' over':'')}>
              {(occupied||hints)?part:null}
            </div>
          })}
        </div>
      })}
    </div>
    <div className="play-note" role="status">
      {solved?<><Check size={17}/>できた！</>:bumped>=0?'もう一度！':<><Hand size={15}/>ドラッグかタップではめよう</>}
    </div>
    <div className="tile-tray">
      <div className="tile-pack" ref={rack}>
        {tiles.map((part,i)=>{
          const held=drag?.id===i
          const spent=placed.includes(i)
          return <div className="tile-spot" key={i}>
            <button lang="ko" disabled={spent||solved} aria-label={part}
              className={'mahjong'+(isVowel(part)?' vowel':'')+(spent?' spent':'')+(held?' held':'')+(bumped===i?' bump':'')}
              style={held?{translate:drag.dx+'px '+drag.dy+'px',transform:'scale(1.12)'}:undefined}
              onPointerDown={e=>down(e,i)} onPointerMove={travel} onPointerUp={drop}
              onPointerCancel={drop} onLostPointerCapture={drop}
              onClick={e=>{if(e.detail===0 && !active.current)tap(i)}}>{part}</button>
          </div>
        })}
      </div>
      <button className="mix-tiles" aria-label="最初から並べ直す" disabled={solved} onClick={reset}><Shuffle size={17}/></button>
    </div>
  </div>
}

type PuzzleProps={voice:Voice;cards?:readonly Card[];back?:()=>void;finish?:()=>void}
export function PuzzleBoard({voice,cards=deck,back,finish}:PuzzleProps){
  const [index,setIndex]=useState(0)
  const [hints,toggle]=useState(true)
  const card=cards[index]
  const clear=voice.clear
  function next(){
    if(index+1===cards.length && finish)finish()
    else setIndex(i=>i+1)
  }
  return <section className={'puzzle'+(back?' embedded':'')} aria-label="ハングルパズル">
    <div className="puzzle-title">
      <h2><Puzzle size={23}/>ハングルパズル</h2>
      {back?<button onClick={()=>{clear();back()}}><Pencil size={15}/>手書き</button>:
        <a href="#home" aria-label="ホームに戻る"><X size={23}/></a>}
    </div>
    {card?<Round key={index} card={card} index={index} total={cards.length} voice={voice} hints={hints} toggle={()=>toggle(!hints)} next={next}/>:
      <div className="puzzle-result">
        <h2><Star fill="#ffce59" color="#cd8a24"/>全部できたね！</h2>
        <div>{cards.map(c=><button key={c.id} onClick={()=>voice.play([clipFor(c.ko)])}>
          <Picture motif={c.id}/><strong lang="ko">{c.ko}</strong><small>{c.ja}</small></button>)}</div>
        <button className="primary" onClick={()=>{clear();setIndex(0)}}><RotateCcw size={17}/>もう一度</button>
        <a href="#home">ホームに戻る<ArrowRight size={16}/></a>
      </div>}
  </section>
}
