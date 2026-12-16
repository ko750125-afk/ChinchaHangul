import { useId } from 'react'
import { strokes } from '../../shared/hangul/handwriting'
import { frameAt, timings, type Pose, type Word } from '../pronunciation/motion-model'
import { Front, Profile } from '../pronunciation/motion-views'
import { blue, green, ink, orange, progress } from './frame'

type Board = {kind:string; a:string; b:string; c:string; t:number; reduced:boolean}
type Scene = Omit<Board, 'kind'>
type Box = [x:number,y:number,width:number,height:number]

// Ink bounds in the 200 × 200 writing models. Keep pen width constant
// while compressing a vowel or a final cluster into its syllable.
const bounds:Record<string,Box>={
  ㅇ:[40,39,120,122],ㅏ:[83,27,59,146],ㅅ:[34,41,131,113],ㅗ:[24,54,152,68],
  ㄹ:[50,42,106,117],ㅖ:[53,27,93,146],ㅁ:[45,47,110,105],ㅜ:[24,77,152,71],
  ㄴ:[48,46,107,106],ㅣ:[100,27,1,146],ㄱ:[47,49,106,104]
}
type Part = [letter:keyof typeof strokes, side:0|1, from:Box, to:Box]
const circle:Box=[64,52,72,74]
const vowel:Part=['ㅏ',1,[282,45,36,88],[225,30,40,118]]
const assemblies:Record<string,Part[]>={
  아:[['ㅇ',0,circle,[139,53,62,72]],vowel],
  소:[['ㅅ',0,[62,55,76,68],[153,29,94,51]],['ㅗ',1,[251,68,98,42],[139,94,122,43]]],
  라:[['ㄹ',0,[66,48,68,82],[138,48,64,82]],vowel],
  예:[['ㅇ',0,circle,[134,55,52,66]],['ㅖ',1,[273,45,54,88],[206,31,56,117]]],
  문:[['ㅁ',0,[74,47,52,34],[164,27,72,34]],['ㅜ',0,[54,97,92,37],[142,78,116,30]],
    ['ㄴ',1,[264,52,72,74],[161,102,84,42]]],
  읽:[['ㅇ',0,[55,61,57,58],[151,36,60,54]],['ㅣ',0,[137,45,1,89],[239,26,1,70]],
    ['ㄹ',1,[250,64,40,52],[148,113,43,36]],['ㄱ',1,[310,64,40,52],[211,113,43,36]]]
}

function ease(t:number,start:number,end:number){
  return progress({ms:t,step:0,reduced:false},start,end-start)
}

function Assemble({a,b,c,t,reduced}:Scene){
  const parts=assemblies[c]
  if(!parts)return <text x="200" y="106" lang="ko" fill={green} fontSize="86">{c}</text>
  const p=reduced?1:ease(t,.2,.77)
  const tail=a>='가' && a<='힣'
  const second=tail?blue:orange
  const lift=tail||c==='소'?Math.sin(p*Math.PI)*18:0
  return <g aria-label={a+' ＋ '+b+' → '+c}>
    <g opacity={1-ease(p,0,.6)}>
      {[green,second].map((color,i)=><g key={i} transform={'translate('+(100+i*200)+' 89)'}>
        <rect x="-63" y="-63" width="126" height="126" rx="20" fill="white" stroke={color} strokeOpacity=".35" strokeWidth="1.6"/>
        <text y="92" fill={color} fontSize="18">{(tail?['文字','パッチム']:['子音','母音'])[i]}</text>
      </g>)}
      <path d="M188 89h24M200 77v24" stroke={ink} strokeWidth="4" strokeLinecap="round"/>
    </g>
    <rect x="115" y="6" width="170" height="162" rx="22" fill="white" stroke="#bfd8ca" strokeWidth="1.6" opacity={p}/>
    <g fill="none" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
      {parts.map(([letter,side,from,to],i)=>{
        const [x,y,w,h]=from.map((v,j)=>v+(to[j]-v)*p)
        const [left,top,width,height]=bounds[letter]
        const path=strokes[letter].join(' ').replace(/(\d+) (\d+)/g,(_,u,v)=>
          (x+(Number(u)-left)*w/width).toFixed(2)+' '+(y+(Number(v)-top)*h/height+(side?lift:-lift)).toFixed(2))
        return <path key={i} d={path} stroke={side?second:green}/>
      })}
    </g>
    <text x="200" y="190" fontSize="23" lang="ko" fill={ink} opacity={ease(p,.62,1)}>
      <tspan fill={green}>{a}</tspan> ＋ <tspan fill={second}>{b}</tspan> → {c}
    </text>
  </g>
}

// Stretch the articulation across one explanation. Final stops are held
// without releasing a vowel. Initials release into the open vowel instead.
function samplePose(word:Word,index:number){
  const {segments,end}=timings[word]
  const start=segments[index][0]
  const stop=segments[index+1]?.[0]??end
  return frameAt(word,(start+stop)/2).pose
}

const rest=frameAt('가',0).pose
const open=samplePose('가',1)
const consonants:Record<string,Pose>={
  'ㅋ':samplePose('가',0),
  'ㄸ':samplePose('다',0),
  'ㅉ':{...samplePose('다',0),body:.62,spread:.34},
}
function blend(from:Pose,to:Pose,p:number){
  const result={...from}
  for(const key of Object.keys(result) as (keyof Pose)[])result[key]+=(to[key]-from[key])*p
  return result
}

function mouthPose(a:string,b:string,t:number,reduced:boolean){
  const onset=consonants[b]
  if(onset){
    if(reduced)return onset
    const closed=blend(rest,onset,ease(t,.04,.32))
    const release=b==='ㅉ'?blend(closed,samplePose('산',0),ease(t,.48,.58)):closed
    return blend(release,open,ease(t,b==='ㅉ'?.57:.49,.76))
  }
  const p=reduced?1:ease(t,.12,.74)
  if(a==='국')return blend(samplePose('국',1),samplePose('국',2),p)
  if(a==='물')return blend(samplePose('우',0),samplePose('달',2),p)
  if(a==='밥')return blend(open,rest,p)
  return blend(rest,samplePose(a==='오'?'오':'어',0),p)
}

function Mouth({a,b,c,t,reduced}:Scene){
  const id=useId()
  const pose=mouthPose(a,b,t,reduced)
  const puff=b==='ㅋ'&&!reduced?ease(t,.48,.6)*(1-ease(t,.66,.86)):0
  const closed=b==='ㅂ'?(reduced?1:ease(t,.6,.76)):0
  return <g aria-label={a+'・'+b+'　'+c}>
    <defs>
      <clipPath id={id+'p'}><rect width="400" height="300" rx="28"/></clipPath>
      <clipPath id={id+'f'}><rect width="280" height="210" rx="34"/></clipPath>
    </defs>
    <svg x="6" y="4" width="244" height="183" viewBox="0 0 400 300">
      <g clipPath={'url(#'+id+'p)'}>
        <Profile pose={pose} ms={reduced?0:Math.round(t*3000)}/>
        {puff>0&&<path d="M46 143 15 129M43 155 4 155M46 167 15 181" fill="none" stroke={blue}
          strokeWidth="5" strokeLinecap="round" opacity={puff}/>}
      </g>
    </svg>
    <svg x="260" y="4" width="134" height="100.5" viewBox="0 0 280 210">
      <g clipPath={'url(#'+id+'f)'}>
        <Front pose={pose}/>
        {closed>0&&<path d="M97 100h86" stroke={green} strokeWidth="6" strokeLinecap="round" opacity={closed}/>}
      </g>
    </svg>
    <g transform="translate(128 188)">
      <path d="M-94-19H-39L-50-31L-17-19H94Q110-19 110-3V3Q110 19 94 19H-94Q-110 19-110 3V-3Q-110-19-94-19Z" fill={green}/>
      <text fill="white" fontSize={Math.min(18,198/c.length)}>{c}</text>
    </g>
    <text x="327" y="139" lang="ko" fontSize="52" fill={ink}>{a}</text>
    <rect x="268" y="174" width="118" height="32" rx="16" fill="#fff0dd"/>
    <text x="327" y="190" fontSize="15" fill={orange}>
      {consonants[b]?'子音':b==='ㅗ'||b==='ㅓ'?'母音':'パッチム'} <tspan lang="ko" fontSize="19">{b}</tspan>
    </text>
  </g>
}

export function LetterBoard({kind,...scene}:Board){
  if(kind==='mouth')return <Mouth {...scene}/>
  if(kind==='join')return <Assemble {...scene}/>
  return null
}
