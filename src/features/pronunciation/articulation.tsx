import { lazy, Suspense, useRef, useState } from 'react'
import { Play, Headphones, Volume2, X, ZoomIn, Eye, EyeOff } from 'lucide-react'
import { courseKey } from '../../shared/audio/course-key'
import type { Voice } from '../../shared/audio/use-voice'
import { vowels, positions, contrasts, type Sample } from './examples'
import './articulation.css'

const MotionLab=lazy(()=>import('./motion-lab').then(({MotionLab})=>({default:MotionLab})))

type Panel='motion'|'zoom'|null
type Props={voice:Voice;no:number;panel:Panel;setPanel:(panel:Panel)=>void}
const plate=(name:string)=>'/art/pronunciation/'+name+'.webp'

function Lips({voice,pair,setPair}:{voice:Voice;pair:number;setPair:(n:number)=>void}){
  const src=plate(pair?'eu-u':'eo-o')
  const rows=vowels.slice(2*pair,2*pair+2)
  return <>
    <div className="pron-keys">{['어 · 오','으 · 우'].map((label,i)=>
      <button key={label} aria-pressed={i===pair} onClick={()=>{voice.clear();setPair(i)}}><b lang="ko">{label}</b></button>)}</div>
    <div className="lip-head"><span>正面</span><span>横から</span></div>
    <div className="lip-grid">
      {rows.map(([ko,hint,detail],i)=><div key={ko}>
        <button onClick={()=>voice.play([courseKey(ko)])} className={voice.active===courseKey(ko)?'heard':''} aria-label={ko+' を聞く'}>
          <span className="oral-frame"><span className="mouth-pair"><img src={src} className={i?'bottom':''} alt={hint+'。正面と横から見た唇の形'}/></span></span>
          <span className="lip-caption"><b lang="ko">{ko}</b><Volume2 size={17}/><strong>{hint}</strong></span>
        </button>
        <p>{detail}</p>
      </div>)}
    </div>
    <button className="compare-sounds" onClick={()=>voice.together?voice.clear():voice.play(rows.map(([ko])=>courseKey(ko)))}>
      <Headphones size={16}/>{voice.together?'停止':'続けて聞き比べる'}
    </button>
  </>
}

type Pose=typeof positions[Sample][1]|'a'
function SideView({pose,marks}:{pose:Pose;marks:boolean}){
  const back=pose==='k'||pose==='ng'
  const nasal=pose==='n'||pose==='ng'
  const open=pose==='a'
  // Positions are in the same 4:3 frame as the five textbook illustrations.
  const [x,y]=back?[251,pose==='k'?97:103]:[114,109]
  return <div className="oral-view">
    <img src={plate(pose)} alt={open?'아 のときは舌を低くする':(back?'舌の奥':'舌先')+'が上あごに触れる様子'+(nasal?'。鼻に息が通ります':'')}/>
    {marks && <svg viewBox="0 0 400 300" aria-hidden="true">
      {nasal && <g fill="none" stroke="#176599" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
        <path strokeDasharray="6 7" d="M298 227 C292 163 316 103 290 76 C266 52 203 57 165 43 Q124 30 99 72"/>
        <path d="M98 60 L97 75 L111 69"/>
      </g>}
      {!open && <g>
        <path d={back?'M251 '+y+' L208 111 H175':'M114 109 L148 83 H180'} stroke="#16624f" strokeWidth="2.4" fill="none"/>
        <circle cx={x} cy={y} r="14" fill="#186650" opacity=".2"/>
        <circle cx={x} cy={y} r="7" fill="#14604d" stroke="white" strokeWidth="3"/>
        <g transform={back?'translate(124 95)':'translate(148 67)'}>
          <rect width="76" height="31" rx="10" fill="#165948"/>
          <text x="38" y="21" textAnchor="middle" fontSize="16" fill="white" fontWeight="750">{back?'舌の奥':'舌先'}</text>
        </g>
      </g>}
      <text x={open?191:202} y={open?190:174} textAnchor="middle" fontSize="17" fontWeight="750" fill="#7d3d32">舌</text>
    </svg>}
  </div>
}

type TongueProps={
  options:Sample[];voice:Voice;sample:Sample;select:(s:Sample)=>void
  reference:boolean;compare:(on:boolean)=>void;marks:boolean;toggle:(on:boolean)=>void
}
function Tongue({options,voice,sample,select,reference,compare,marks,toggle}:TongueProps){
  const [letter,pose,where,how]=positions[sample]
  const nasal=pose==='n'||pose==='ng'
  return <>
    <div className="pron-keys tongue-keys">{options.map(ko=><button key={ko} aria-pressed={sample===ko&&!reference}
      onClick={()=>{select(ko);compare(false);voice.play([courseKey(ko)])}}>
      <b lang="ko">{positions[ko][0]}</b><span lang="ko">{ko}</span><Volume2 size={15}/>
    </button>)}</div>
    <div className="tongue-detail">
      <div>
        <div className="oral-frame"><SideView pose={reference?'a':pose} marks={marks}/></div>
        <div className="oral-actions">
          <button aria-pressed={reference} onClick={()=>compare(!reference)}>{reference?letter+' の位置に戻す':'아 の口と比較'}</button>
          <button aria-pressed={marks} onClick={()=>toggle(!marks)}>{marks?<EyeOff size={15}/>:<Eye size={15}/>}{marks?'印を隠す':'印を表示'}</button>
        </div>
      </div>
      <div className="oral-copy" aria-live="polite">
        {reference?<><strong>아 のとき</strong><p>あごを下げ、舌を低くします。舌先も舌の奥も、上あごから離れています。</p></>:
          <><strong>{letter} のとき</strong><p>{where}</p><p>{how}</p>
          {marks && <small><i/>舌が触れる位置{nasal && <span>　↗ 鼻に通る息</span>}</small>}</>}
      </div>
    </div>
  </>
}

export function Articulation({no,voice,panel,setPanel}:Props){
  const dialog=useRef<HTMLDialogElement>(null)
  const [pair,setPair]=useState(0)
  const [sample,select]=useState<Sample>(contrasts[no]?.[0]??'나')
  const [reference,compare]=useState(false)
  const [marks,toggle]=useState(true)
  const lips=no===2||no===15
  if(!lips && !contrasts[no])return null
  const title=lips?'唇の形を見比べよう':'舌はどこにつく？'
  const guide=lips?<Lips voice={voice} pair={pair} setPair={setPair}/>:
    <Tongue options={contrasts[no]} {...{voice,sample,select,reference,compare,marks,toggle}}/>
  return <section className="articulation">
    <div className="pron-head"><h3>{title}</h3>
      <button className="motion-open" onClick={()=>{voice.clear();setPanel('motion')}}><Play size={15}/>動きを見る</button>
      <button aria-label="拡大" onClick={()=>{voice.clear();setPanel('zoom');dialog.current?.showModal()}}><ZoomIn size={16}/>拡大</button></div>
    {panel==='motion' && <Suspense fallback={<p>読み込み中…</p>}><MotionLab word={lips?vowels[pair*2][0]:sample}
      options={lips?vowels.map(v=>v[0]):contrasts[no]} close={()=>setPanel(null)}/></Suspense>}
    {guide}
    <dialog ref={dialog} aria-label={title} onClose={()=>{voice.clear();setPanel(null)}}>
      <div className="pron-head"><h3>{title}</h3><button onClick={()=>dialog.current?.close()}><X size={17}/>閉じる</button></div>
      {guide}
    </dialog>
  </section>
}
