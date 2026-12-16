import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { ArrowRight, Check, Eraser, Eye, Play, Puzzle, RotateCcw, Undo2 } from 'lucide-react'
import { lessonPuzzles } from '../hangul/puzzle'
import { PuzzleBoard } from '../../features/puzzle/puzzle'
import { distance, followsGuide, penPath, sampleGuide, type Point } from '../hangul/tracing'
import { guideWidth, letterId, practice, spokenName, strokes, type Letter } from '../../data/practice'
import type { Voice } from '../audio/use-voice'
import { Sound } from '../ui/tools'

type Lines = string[]
type Mode = 'trace'|'free'|'compare'
type Pages = Partial<Record<Letter,{trace:Lines;free:Lines}>>

function Grid(){
  return <path d="M100 0 V200 M0 100 H200" stroke="#dfe5e9" strokeWidth="1" strokeDasharray="4 4"/>
}

function Ink({lines,letter,kind='written'}:{lines:Lines;letter:Letter;kind?:'written'|'drawing'|'correct'|'example'}){
  const width=guideWidth(letter)
  return <g className={'ink '+kind} strokeWidth={kind==='example'?width:width-2} strokeLinecap="round" strokeLinejoin="round" fill="none">
    {lines.map((line,i)=><path key={i} d={line}/>)}
  </g>
}

// Draw each pen stroke in sequence. Measure its own length so curved strokes
// and corners follow the same coordinates as the pale tracing template.
function Model({letter,playing,completed,animate}:{letter:Letter;playing:boolean;completed:number;animate:(active:boolean)=>void}){
  const paths=strokes[letter]
  const group=useRef<SVGGElement>(null)
  const tip=useRef<SVGCircleElement>(null)

  useEffect(()=>{
    if(!playing || !group.current || !tip.current) return
    const pen=tip.current
    const tracks=Array.from(group.current.querySelectorAll('path'))
    const lengths=tracks.map(p=>p.getTotalLength())
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame=0
    let i=0
    let start=performance.now()+160
    function draw(now:number){
      const path=tracks[i]
      const distance=lengths[i]
      const duration=reduced ? 430 : Math.max(350,Math.min(880,distance*4.1))
      const t=Math.max(0,Math.min(1,(now-start)/duration))
      path.style.strokeDashoffset=String(reduced?0:1-t)
      const point=path.getPointAtLength(reduced?0:t*distance)
      pen.setAttribute('cx',String(point.x))
      pen.setAttribute('cy',String(point.y))
      pen.style.opacity=now<start?'0':'1'
      if(t===1){
        i++
        if(i===tracks.length){animate(false);return}
        start=now+160
      }
      frame=requestAnimationFrame(draw)
    }
    frame=requestAnimationFrame(draw)
    return ()=>cancelAnimationFrame(frame)
  },[playing,paths,animate])

  return <g className="guides" fill="none" strokeWidth={guideWidth(letter)} strokeLinecap="round" strokeLinejoin="round">
      {paths.map((d,i)=><path key={i} stroke={i===completed?'#b2cdc3':'#dfe5eb'} d={d}/>)}
      {playing && <g className="demo-ink" ref={group} stroke="var(--tone)">
        {paths.map((d,i)=><path pathLength="1" strokeDasharray="1" strokeDashoffset="1" key={i} d={d}/>)}
        <circle ref={tip} r="6" stroke="white" strokeWidth="2" fill="var(--accent)" opacity="0"/>
      </g>}
  </g>
}

// Some strokes share a starting point, as in ㅁ. Keep the marker above ink.
function StartPoint({letter,index}:{letter:Letter;index:number}){
  const pos=strokes[letter][index]?.match(/^M(\d+) (\d+)/)
  if(!pos) return null
  return <g className="stroke-index">
    <circle cx={pos[1]} cy={pos[2]} r="9" fill="var(--tone)" stroke="white" strokeWidth="1"/>
    <text x={pos[1]} y={pos[2]} textAnchor="middle" dy="3.5" fontSize="10" fontWeight="800" fill="white">{index+1}</text>
  </g>
}

function penPoint(e:PointerEvent<SVGSVGElement>):Point{
  const box=e.currentTarget.getBoundingClientRect()
  const scale=(value:number,max:number)=>Math.round(Math.min(200,Math.max(0,value*200/max))*10)/10
  return {x:scale(e.clientX-box.left,box.width),y:scale(e.clientY-box.top,box.height)}
}
function Pad({letter,trace,lines,update}:{letter:Letter;trace:boolean;lines:Lines;update:(v:Lines)=>void}){
  const surface=useRef<SVGSVGElement>(null)
  const current=useRef<{id:number;points:Point[]}|null>(null)
  const [draft,show]=useState('')
  const [animated,animate]=useState(trace)
  const [retryAt,retry]=useState<number|null>(null)
  const done=trace && lines.length===strokes[letter].length
  const name=spokenName(letter)

  // Keep touch gestures local to the pad. Otherwise a rapid stroke can
  // suppress the next button tap even with CSS touch-action: none.
  useEffect(()=>{
    const svg=surface.current
    if(!svg) return
    const drawOnly=(event:TouchEvent)=>{if(event.cancelable) event.preventDefault()}
    svg.addEventListener('touchstart',drawOnly,{passive:false})
    return ()=>svg.removeEventListener('touchstart',drawOnly)
  },[])

  function down(e:PointerEvent<SVGSVGElement>){
    if(done || current.current || e.button!==0 || !e.isPrimary) return
    const point=penPoint(e)
    e.currentTarget.setPointerCapture(e.pointerId)
    current.current={id:e.pointerId,points:[point]}
    animate(false)
    retry(null)
    show(penPath([point]))
  }
  function move(e:PointerEvent<SVGSVGElement>){
    const pen=current.current
    if(!pen || pen.id!==e.pointerId) return
    const point=penPoint(e)
    if(distance(point,pen.points[pen.points.length-1])<1.5) return
    pen.points.push(point)
    show(penPath(pen.points))
  }
  function finish(e:PointerEvent<SVGSVGElement>){
    const pen=current.current
    if(!pen || pen.id!==e.pointerId) return
    if(e.type==='pointerup') move(e)
    current.current=null
    show('')
    if(e.type!=='pointerup') return
    if(trace){
      const guide=surface.current?.querySelectorAll<SVGPathElement>('.guides > path')[lines.length]
      if(!guide || !followsGuide(pen.points,sampleGuide(guide))){
        retry(lines.length)
        return
      }
    }else if(pen.points.length<2) return
    update([...lines,penPath(pen.points)])
  }
  return <div className={'paper'+(done?' complete-ink':'')}>
    <svg ref={surface} viewBox="0 0 200 200" className="pad" role="img"
        aria-label={trace?letter+'をなぞる練習欄':'お手本なしの練習欄'}
        onPointerDown={down} onPointerMove={move} onPointerUp={finish}
        onPointerCancel={finish} onLostPointerCapture={finish}>
      <Grid/>
      {trace && <Model letter={letter} playing={animated} completed={lines.length} animate={animate}/>}
      {!animated && <Ink letter={letter} lines={lines} kind={done?'correct':'written'}/>}
      {draft && <Ink letter={letter} lines={[draft]} kind="drawing"/>}
      {trace && !animated && !draft && <StartPoint letter={letter} index={lines.length}/>}
    </svg>
    {trace && <span className="paper-info" role="status">
      {done?<><Check size={15} strokeWidth={3}/>できた！</>:
        retryAt===lines.length?<span className="retry-ink">もう一度</span>:
        <>{name!==letter && <span lang="ko">{name}</span>}{strokes[letter].length}画</>}
    </span>}
  </div>
}

function Comparison({letter,lines}:{letter:Letter;lines:Lines}){
  return <div className="compared">
    <figure><svg className="pad" viewBox="0 0 200 200" role="img" aria-label={letter+'のお手本'}>
      <Grid/><Ink letter={letter} lines={[...strokes[letter]]} kind="example"/></svg><figcaption>お手本</figcaption></figure>
    <figure><svg className="pad" viewBox="0 0 200 200" role="img" aria-label="書いた文字">
      <Grid/><Ink letter={letter} lines={lines}/></svg><figcaption>あなた</figcaption></figure>
  </div>
}

export function Writing({no,voice,next,learned,selection}:{selection?:{letters:Letter[];first:Letter};no:number;voice:Voice;next:()=>void;learned:boolean}){
  const set=selection??practice[no]
  const cards=lessonPuzzles[no]
  const [playing,play]=useState(false)
  const [letter,pick]=useState<Letter>(set.first)
  const [mode,switchMode]=useState<Mode>('trace')
  const [sheets,save]=useState<Pages>({})
  const [run,replay]=useState(0)
  const trace=mode==='trace'
  const compare=mode==='compare'
  const sheet=sheets[letter] ?? {trace:[],free:[]}
  const lines=trace?sheet.trace:sheet.free
  const id=letterId(letter)
  const hear=()=>voice.speak(id,'letter')

  function update(ink:Lines){
    const field=trace?'trace':'free'
    save(prev=>({...prev,[letter]:{...sheet,[field]:ink}}))
    if(trace && lines.length<ink.length && ink.length===strokes[letter].length) hear()
  }
  function select(key:Letter){
    pick(key)
    switchMode('trace')
    voice.speak(letterId(key),'letter')
  }
  function again(){
    switchMode('trace')
    replay(run+1)
    hear()
  }
  function advance(){
    if(compare) {next();return}
    switchMode(trace?'free':'compare')
    hear()
  }

  if(playing && cards)return <PuzzleBoard cards={cards} voice={voice} back={()=>play(false)} finish={next}/>
  return <div className="writing">
    <div className="write-top">
      <h2>{trace?'なぞって書こう':compare?'お手本と見比べよう':'ひとりで書こう'}</h2>
      {trace && cards && <button onClick={()=>{voice.clear();play(true)}}><Puzzle size={16}/>パズル</button>}
    </div>
    <div className="write-letters">
      {mode==='free'?<span>音を聞いて書いてみよう</span>:
        set.letters.map(value=><button lang="ko" key={value} aria-pressed={value===letter}
          onClick={()=>select(value)}>{value}</button>)}
      <Sound id={id} type="letter" voice={voice} label="文字の読み方を聞く"/>
    </div>
    {compare ? <Comparison letter={letter} lines={lines}/> :
      <Pad key={letter+mode+run} letter={letter} trace={trace} lines={lines} update={update}/>}
    <div className="pen-actions">
      {compare ? <>
        <button onClick={again}><Play size={16}/>書き順</button>
        <button onClick={()=>{update([]);switchMode('free')}}><RotateCcw size={17}/>書き直す</button>
      </> : <>
        <button onClick={again}>{trace?<Play size={16}/>:<Eye size={17}/>}{trace?'書き順':'お手本'}</button>
        <button disabled={!lines.length} onClick={()=>update(lines.slice(0,-1))}><Undo2 size={18}/>一画戻す</button>
        <button disabled={!lines.length} onClick={()=>update([])}><Eraser size={17}/>消す</button>
      </>}
    </div>
    <button className="primary advance" disabled={!trace&&!compare&&!lines.length} onClick={advance}>
      {trace?'ひとりで書く':compare?(learned?'聞き取りへ':'レッスンへ'):'お手本と比べる'}<ArrowRight size={20}/>
    </button>
    {!compare && <button className="later" onClick={next}>あとで書く</button>}
  </div>
}
