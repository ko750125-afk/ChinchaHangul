import { blocksFor } from '../../shared/hangul/puzzle'
import soundCues from './sound-cues.json'
import { digits } from '../../data/catalog'
import { lessons } from '../../data/course'
import { courseKey } from '../../shared/audio/course-key'
import { GuidePlayer } from '../../shared/lesson-engine/guide-player'
import type { GuideProps } from '../../shared/lesson-engine/lesson-guide'
import { ContrastBoard } from './contrast-board'
import { GrammarBoard } from './grammar-board'
import { LetterBoard } from './letter-board'
import { SituationBoard } from './situation-board'
import { green, ink, orange } from './frame'
import './mini-guide.css'

type SoundCue={caption:string;until:number;sounds:{ko:string;start:number;end:number}[]}
const demonstrations:Partial<Record<number,SoundCue[]>>=soundCues

function SoundCards({cue,ms,reduced,onset,onPick}:{cue:SoundCue;ms:number;reduced:boolean;onset:boolean;onPick:(ko:string)=>void}){
  const pitch=Math.min(148,378/cue.sounds.length)
  return <g lang="ko">{cue.sounds.map(({ko,start,end},i)=>{
    const active=!reduced&&ms>=start&&ms<end
    const [initial,vowel]=blocksFor(ko)[0].pieces
    return <g key={i} transform={`translate(${200+(i-(cue.sounds.length-1)/2)*pitch} 107)`}
      style={{cursor:'pointer'}}
      onClick={e=>{e.stopPropagation();onPick(ko)}}>
      <rect x="-56" y="-76" width="112" height="152" rx="18" fill={active?'#ffebd1':'#edf6f0'}
        stroke={active?orange:'#b7d3c5'} strokeWidth={active?3:1.5}/>
      <text y="-17" fontSize="64" fill={active?orange:green}>{ko}</text>
      <text y="42" fontSize="29" fill={ink}>{onset?initial:vowel}</text>
    </g>
  })}</g>
}

const chapters={
  mouth:'口の形',join:'組み立て',change:'形の変化',focus:'注目する部分',
  row:'順番に読もう',compare:'比べてみよう',count:'数え方',price:'値段',
  dialogue:'会話',card:'言葉の意味',
}
type Kind=keyof typeof chapters
type Script={no:number;example:string;scenes:[string,Kind,string,string,string][]}
type Track={no:number;starts:number[];duration:number;spoken:number[]}
const scripts=Object.values(import.meta.glob<Script[]>('../step*/lectures.json',{eager:true,import:'default'})).flat()
const tracks=Object.values(import.meta.glob<Track[]>('../step*/lecture-timing.json',{eager:true,import:'default'})).flat()

function boardFor(kind:Kind,no:number){
  if(kind==='mouth'||(kind==='join'&&no<17))return LetterBoard
  if(kind==='join'||kind==='change'||kind==='focus')return GrammarBoard
  if(kind==='row'||kind==='compare')return ContrastBoard
  return SituationBoard
}

// Split long examples at a word boundary and keep both lines at the same font size.
function sentenceLayout(example:string,spoken:number[]){
  const words=example.split(' ').map(text=>{
    const syllables=text.replace(/[^가-힣]/g,'').length
    const width=syllables*.94+(text.length-syllables)*.4
    return {text,width}
  })
  const gap=.39
  const span=(row:typeof words)=>row.reduce((n,w)=>n+w.width+gap,-gap)
  const total=span(words)
  let split=words.length, longest=total
  if(total>12){
    for(let i=1;i<words.length;i++){
      const length=Math.max(span(words.slice(0,i)),span(words.slice(i)))
      // Keep each item with its count, as in "빵 두 개하고 / 물 한 병 주세요."
      const betweenItems=words[i-1].text.endsWith('하고') && length<=10
      if(betweenItems||length<longest-.01){split=i;longest=length}
      if(betweenItems)break
    }
  }
  const rows=split===words.length?[words]:[words.slice(0,split),words.slice(split)]
  const size=Math.min(rows.length===1?49:40,348/longest)
  let word=0
  const pieces=rows.flatMap((row,index)=>{
    const y=rows.length===1?121:87+index*67
    let left=200-span(row)*size/2
    return row.map(({text,width})=>{
      const w=width*size
      const part={text,y,w,x:left+w/2,start:spoken[word],end:spoken[word+1]}
      left+=w+gap*size
      word++
      return part
    })
  })
  return {pieces,size}
}

function Example({pieces,size,ms,reduced}:ReturnType<typeof sentenceLayout> & {ms:number;reduced:boolean}){
  return <g>
    <g transform="translate(200 31)" strokeLinecap="round" strokeLinejoin="round">
      <path d="M-79 0H-34M34 0H79" stroke="#c3d6c9" strokeWidth="2"/>
      <path d="M-16 -5H-10L-2 -12V12L-10 5H-16Z" fill={green} stroke={green} strokeWidth="2"/>
      <path d="M5 -6Q11 0 5 6M11 -11Q22 0 11 11" fill="none" stroke={green} strokeWidth="2.8"/>
    </g>
    {pieces.map(({text,x,y,w,start,end},i)=>{
      const active=!reduced && ms>=start && ms<end
      const amount=fraction(ms,start,end)
      return <g key={i}>
        {active && <rect x={x-w/2-5} y={y-size*.64} width={w+10} height={size*1.28} rx="10" fill="#ffe8cc"/>}
        <text x={x} y={y} lang="ko" fontSize={size} fill={active?orange:reduced||ms>=end?green:ink}
          textLength={w} lengthAdjust="spacingAndGlyphs">{text}</text>
        {active && <path d={`M${x-w/2} ${y+size*.67}h${w*amount}`} stroke={orange}
          strokeWidth="3.5" strokeLinecap="round"/>}
      </g>
    })}
  </g>
}

const fraction=(ms:number,start:number,end:number)=>Math.min(1,Math.max(0,(ms-start)/Math.max(1,end-start)))

export function Lecture({no,...props}:GuideProps & {no:number}){
  const script=scripts.find(s=>s.no===no)
  const track=tracks.find(t=>t.no===no)
  const meaning=lessons.find(l=>l.no===no)?.examples.find(([ko])=>ko===script?.example)?.[1]
  if(!script||!track||!meaning)return <p role="status">音声レッスンを読み込めませんでした。</p>
  const {duration,starts}=track
  const {example,scenes}=script
  const layout=sentenceLayout(example,track.spoken)
  const names=[...scenes.map(([,kind])=>chapters[kind]),'韓国語の例文']
  const exampleKey=courseKey(example)
  return <GuidePlayer {...props} source={'/guides/lesson-'+digits(no)+'.mp3'}
    koreanKey={exampleKey} koreanLabel={example}
    duration={duration} starts={starts} names={names} render={(ms,reduced)=>{
      const step=starts.findLastIndex(start=>ms>=start)
      if(step===scenes.length){
        return {lang:'ja',caption:meaning,picture:
          <svg className="mini-board" viewBox="0 0 400 214" role="img" lang="ko" aria-label={example}>
            <Example {...layout} ms={ms} reduced={reduced}/>
          </svg>}
      }
      const [narration,kind,a,b,c]=scenes[step]
      const cue=demonstrations[no]?.[step]
      const caption=cue?.caption??narration
      const Board=boardFor(kind,no)
      const t=fraction(ms,starts[step],cue?.until??starts[step+1])
      return {lang:'ja',caption,picture:
        <svg className="mini-board" viewBox="0 0 400 214" role="img" aria-label={caption}>
          {cue&&ms>=cue.until
            ? <SoundCards onset={no===5&&kind==='compare'} cue={cue} ms={ms} reduced={reduced}
                onPick={ko=>props.voice.play(['piece-'+ko.charCodeAt(0)])}/>
            : <Board kind={kind} a={a} b={b} c={c} t={t} reduced={reduced||!!cue&&kind==='row'}/>}
        </svg>}
    }}/>
}
