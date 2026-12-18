import { GuidePlayer } from '../../shared/lesson-engine/guide-player'
import type { GuideProps } from '../../shared/lesson-engine/lesson-guide'
import './intro.css'
import script from './intro-script.json'
import timeline from './intro-timing.json'

const {cues,duration}=timeline
// Offsets within the Lumi take: split only as the narrator mentions the two blocks.
const delay=[0,0,1980,580,0,50,0,880,0]
const chapters=[0,4,9,14,17,20,26]
const names=['かばん','左右に並べる','子音を替える','上下に並べる','母音だけの音','パッチム','言ってみよう']
const sounds:Record<string,string[]>={
  가:['ㄱ','ㅏ'],나:['ㄴ','ㅏ'],고:['ㄱ','ㅗ'],아:['ㅇ','ㅏ'],방:['ㅂ','ㅏ','ㅇ']
}
const wordClips:Record<string,string>={
  가방:'word-1',나무:'word-2',가:'example-1',나:'example-2',
  고:'piece-44256',아:'piece-50500',바:'piece-48148',방:'piece-48169'
}
const strokes:Record<string,string>={
  'ㄱ':'M14 18 H84 Q83 60 17 84',
  'ㄴ':'M15 15 V82 H87',
  'ㅂ':'M15 12 V86 H85 V12 M16 48 H84',
  'ㅇ':'M50 12 A38 38 0 1 0 50 88 A38 38 0 1 0 50 12',
  'ㅏ':'M32 5 V95 M32 47 H83',
  'ㅗ':'M50 9 V73 M7 73 H93'
}
const ink=['#167861','#c96625','#4b64a4']
const parts=['子音','母音','パッチム']
function progress(t:number){
  const k=Math.max(0,Math.min(1,t))
  return k*k*(3-2*k)
}

function Formation({word,stage,elapsed}:{word:string;stage:string;elapsed:number}){
  const tiles=sounds[word]
  const stack=word==='고',tail=word==='방'
  // Travel between the spaced-out trays and the actual syllable's writing box.
  const join=stage==='join'?progress((elapsed-180)/760):
    stage==='base'||stage==='tail'||stage==='say'||stage==='hold'?1:0
  const lower=stage==='tail'?progress((elapsed-80)/820):stage==='say'||stage==='hold'?1:0
  const focus=['left','right','tail'].indexOf(stage)
  const layout=stack?[[143,14,114,73],[133,86,134,78]]:
    tail?[[137,11,72,82],[208,5,66,97],[164,98,75,70]]:
    [[114,32,91,106],[201,14,88,144]]
  return <svg className="guide-board" viewBox="0 0 400 194" role="img" aria-label={tiles.join(' と ')+' を合わせて '+word}>
    <rect x="111" y="4" width="178" height="167" rx="23" fill="white" stroke="#c8dacf" opacity={join}/>
    {tiles.map((letter,i)=>{
      const offset=tail?27+i*124:67+i*164
      const [x,y,w,h]=layout[i]
      const travel=i===2?lower:join
      const blend=(a:number,b:number)=>a+(b-a)*travel
      const active=focus===i
      const pulse=active?Math.sin(Math.PI*progress(elapsed/900)):0
      return <g key={i} opacity={i===2&&stage==='base'?0:1}>
        <g opacity={1-travel}>
          <rect x={offset-5} y={29-pulse*5} width="112" height="115" rx="19" fill="white" stroke={ink[i]} strokeOpacity={active?1:.32} strokeWidth={active?3:1.5}/>
          <text x={offset+51} y="170" textAnchor="middle" fontSize="15" fontWeight="750" fill={ink[i]}>{parts[i]}</text>
        </g>
        <g transform={'translate('+blend(offset,x)+' '+(blend(35,y)-pulse*5)+') scale('+blend(1,w/100)+' '+blend(1,h/100)+')'}>
          <path d={strokes[letter]} fill="none" strokeWidth={(11+pulse)/blend(1,Math.min(w,h)/96)}
            stroke={ink[i]} strokeLinecap="round" strokeLinejoin="round"/>
        </g>
      </g>
    })}
  </svg>
}

function WordScene({word,stage,elapsed}:{word:string;stage:string;elapsed:number}){
  const split=stage==='split'?progress(elapsed/650):stage==='word'?0:1
  return <div className="guide-word">
    <img src={'/art/item-'+(word==='나무'?2:1)+'.webp'} alt={word==='나무'?'木':'かばん'}/>
    <div style={{gap:(split*7)+'px'}}>{[...word].map((letter,i)=>{
      const active=stage===(i?'last':'first')
      return <span lang="ko" key={i} className={active?'selected':''}
        style={{transform:'scale('+(active?1+.1*progress(elapsed/400):1)+')',borderColor:active?'var(--accent)':split?'#b1ccbf':'transparent'}}>{letter}</span>
    })}</div>
  </div>
}

function render(ms:number,reduced:boolean){
  const cue=Math.max(0,cues.findLastIndex(([start])=>start<=ms))
  const [word,stage,line,clip]=script[cue]
  const local=ms-cues[cue][0]
  const elapsed=reduced?1200:Math.max(0,local-(delay[cue]??0))
  const focus=cue===4?(local<3160?'left':'right'):stage
  const movement=cue===4 && local>=3160 && !reduced?local-3160:elapsed
  const picture=sounds[word]?<Formation word={word} stage={focus} elapsed={movement}/>:<WordScene {...{word,stage,elapsed}}/>
  const koreanKey=clip??wordClips[word]
  const koreanLabel=clip?line:word
  return {picture,lang:clip?'ko':'ja',caption:ms===0?'音声に合わせて文字が動きます。':line,koreanKey,koreanLabel}
}

const starts=chapters.map(i=>cues[i][0])
export function IntroGuide(props:GuideProps){
  return <GuidePlayer {...props} source="/guides/lesson-01.mp3" {...{duration,starts,names,render}}/>
}
