import { blocksFor } from '../../shared/hangul/puzzle'
import { strokes } from '../../shared/hangul/handwriting'
import { blue, green, ink, orange, progress } from './frame'

type Board = { kind:string; a:string; b:string; c:string; t:number; reduced:boolean }
const colors=[green,orange,blue]
const fills=['#e2f4e9','#ffeedb','#e9f1ff']

function width(value:string){
  return [...value].reduce((sum,ch)=>sum+(ch===' '||ch==='.'?.32:ch==='?'?.55:.94),0)
}

// Break long phrases only between words. Both columns share a type size.
function wrap(text:string,limit:number){
  const words=text.split(' ')
  if(width(text)<=limit||words.length===1)return [text]
  return words.slice(1).map((_,i)=>[words.slice(0,i+1).join(' '),words.slice(i+1).join(' ')])
    .sort((a,b)=>Math.max(...a.map(width))-Math.max(...b.map(width)))[0]
}

// A one-syllable contrast needs a letter-level cue, not a whole-word highlight.
function cues(items:string[]){
  if(items[0]==='ㅐ')return ['ㅏ ＋ ㅣ','ㅓ ＋ ㅣ']
  if(items[0]==='ㅒ')return ['ㅑ ＋ ㅣ','ㅕ ＋ ㅣ']
  if(items[0]==='옷')return ['ㅅ → [ㄷ]','ㅊ → [ㄷ]']
  if(items[0]==='사요')return ['ㅅ','ㅆ']
  if(!items.every(s=>/^[가-힣]$/.test(s)))return null
  const letters=items.map(s=>blocksFor(s)[0].pieces)
  const changes=[0,1,2].filter(i=>new Set(letters.map(row=>row[i])).size>1)
  return changes.length===1?letters.map(row=>row[changes[0]]):null
}

function phase({t,reduced}:Board,start:number,end:number){
  return reduced?1:progress({ms:t,step:0,reduced},start,end-start)
}

function ShortLines({letter,p,color}:{letter:'ㅐ'|'ㅔ'|'ㅒ'|'ㅖ';p:number;color:string}){
  const right=letter==='ㅐ'||letter==='ㅒ'
  const bars=letter==='ㅐ'||letter==='ㅔ'?1:2
  return <g transform="translate(-51 -51) scale(.51)" fill="none" strokeLinecap="round" strokeWidth="13">
    {strokes[letter].map((d,i)=>{
      const cross=i>=Number(right)&&i<Number(right)+bars
      return <g key={i}>
        <path d={d} stroke={cross?'#c1cec6':ink}/>
        {cross&&<path d={d} stroke={color} pathLength="1" strokeDasharray="1" strokeDashoffset={1-p}/>}
      </g>
    })}
  </g>
}

function ContrastText({text,other,size,color}:{text:string;other:string;size:number;color:string}){
  let start=0,end=0
  while(start<text.length&&text[start]===other[start])start++
  while(end<Math.min(text.length,other.length)-start&&text.at(-1-end)===other.at(-1-end))end++
  return <text lang="ko" fontSize={size} fill={ink} textLength={width(text)*size} lengthAdjust="spacingAndGlyphs">
    {text.slice(0,start)}<tspan fill={color}>{text.slice(start,text.length-end)}</tspan>{text.slice(text.length-end)}
  </text>
}

export function ContrastBoard(board:Board){
  const {kind,a,b,c}=board
  const compare=kind==='compare'
  const items=compare||!c?[a,b]:[a,b,c]
  const n=items.length
  const pitch=396/n,w=pitch-15
  const hints=cues(items)
  const lines=items.map(item=>wrap(item,n===2?5:3.9))
  const size=Math.min(hints?65:48,(w-14)/Math.max(...lines.flat().map(width)),lines.some(l=>l.length>1)?38:70)
  const sentence=items.join(a==='소'?'':' ')
  const font=Math.min(36,358/width(sentence))
  const join=phase(board,.63,.96)
  const mid=compare?76:79
  return <g aria-label={items.join('・')+(compare?'　'+c:'')}>
    {items.map((value,i)=>{
      const x=200+(i-(n-1)/2)*pitch
      const p=phase(board,.03+i*.79/n,.03+(i+.62)*.79/n)
      const next=i+1===n?join:phase(board,.03+(i+1)*.79/n,.03+(i+1.48)*.79/n)
      const focus=board.reduced?0:p*(1-next)
      const color=colors[i]
      const y=mid+(compare?0:12*(1-p))-4*focus
      const words=lines[i]
      return <g key={i}>
        {(compare||!hints)&&<path d={`M${x} ${y+52} Q${x} 152 ${200+(x-200)*.48} 158`} stroke={color}
          opacity={p*.67} strokeWidth="2.4" strokeLinecap="round" fill="none" pathLength="1" strokeDasharray="1" strokeDashoffset={1-p}/>}
        <g transform={`translate(${x} ${y})`} opacity={compare?1:.12+.88*p}>
          <rect x={-w/2} y="-60" width={w} height="120" rx="18" fill={fills[i]}
            stroke={color} strokeOpacity={.26+.65*focus} strokeWidth={1.5+focus}/>
          <g transform={`translate(0 ${hints?-16:0})`}>
            {value==='ㅐ'||value==='ㅔ'||value==='ㅒ'||value==='ㅖ'?
              <ShortLines letter={value} p={p} color={color}/>:
              words.map((line,j)=><g key={j} transform={`translate(0 ${(j-(words.length-1)/2)*size*1.23})`}>
                <ContrastText text={line} other={compare?(lines[1-i][j]??''):''} size={size} color={color}/>
              </g>)}
          </g>
          {hints&&<text y="36" lang="ko" fontSize={hints[i].length>1?21:27} fill={color} opacity={.3+.7*p}>{hints[i]}</text>}
          <path d={`M${-w*.29} 59h${w*.58}`} stroke={color} strokeWidth="4" strokeLinecap="round"
            pathLength="1" strokeDasharray="1" strokeDashoffset={1-p}/>
        </g>
        {!compare&&hints&&<g transform={`translate(${x} 176)`}>
          {i>0&&<path d={`M${16-pitch} 0H-16`} stroke={color} strokeWidth="2.6" strokeLinecap="round"
            pathLength="1" strokeDasharray="1" strokeDashoffset={1-p}/>}
          <circle r={6+4*focus} fill={color} opacity={.24+.76*p}/>
        </g>}
      </g>
    })}
    {compare?<g>
      <rect x="67" y="155" width="266" height="46" rx="18" fill="#fffdf7" stroke="#d8e1d7" strokeWidth="1.5"/>
      <text x="200" y="178" fill={ink} fontSize={Math.min(22,242/c.length)}>{c}</text>
    </g>:!hints&&<text lang="ko" x="200" y={181+(1-join)*8} fontSize={font} opacity={join}
        textLength={font*width(sentence)} lengthAdjust="spacingAndGlyphs">
      {items.map((s,i)=><tspan key={i} fill={colors[i]}>{i&&a!=='소'?' ':''}{s}</tspan>)}
    </text>}
  </g>
}
