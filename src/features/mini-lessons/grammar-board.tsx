import { green, ink, orange, progress } from './frame'

type Board = { kind:string; a:string; b:string; c:string; t:number; reduced:boolean }
type Point = { x:number; y:number }
const mint = '#dcf1e3'
const peach = '#ffe8cc'

// The player owns the clock. Seeking, pausing and replaying use the very same frame.
function phase({t,reduced}:Board, start:number, end:number) {
  return reduced ? 1 : progress({ms:t,step:0,reduced},start,end-start)
}

// Count spaces even at the boundaries between separately coloured SVG runs.
function width(text:string, size=1) {
  let total=0
  for(const ch of text) total += /[ .,]/.test(ch) ? .32 : /[?!+·]/.test(ch) ? .55 : .94
  return size*total
}

function Run({x,y,value,size,color}:{value:string;size:number;color:string} & Point) {
  const text=value.trim()
  if(!text)return null
  const side=width(value.trimEnd(),size)-width(value.trimStart(),size)
  return <text lang="ko" x={x+side/2} y={y} fill={color} fontSize={size}
    textLength={width(text,size)} lengthAdjust="spacingAndGlyphs">{text}</text>
}

function Tile({x,y,value,size,warm=false}:{value:string;size:number;warm?:boolean} & Point) {
  const w=width(value,size)+26
  return <g>
    <rect x={x-w/2} y={y-size/2-12} width={w} height={size+24} rx="14"
      fill={warm?peach:mint} stroke={warm?'#e6b682':'#a3cfb5'} strokeWidth="1.5"/>
    <Run x={x} y={y-1} value={value} size={size} color={warm?orange:green}/>
  </g>
}

function Underline({x,y,w,p,color}:{w:number;p:number;color:string} & Point) {
  return <path d={`M${x-w/2} ${y}h${w}`} stroke={color} strokeWidth="3.5" strokeLinecap="round"
    pathLength="1" strokeDasharray="1" strokeDashoffset={1-p} opacity={p}/>
}

function Arrow({from,to,p}:{from:Point;to:Point;p:number}) {
  const middle=(from.y+to.y)/2
  return <g fill="none" stroke="#70988a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d={`M${from.x} ${from.y} C${from.x} ${middle} ${to.x} ${middle} ${to.x} ${to.y}`}
      pathLength="1" strokeDasharray="1" strokeDashoffset={1-p}/>
    <path opacity={Math.max(0,p*4-3)} d={`M${to.x-5} ${to.y-5}l5 5 5-5`}/>
  </g>
}

function Join(board:Board) {
  const {a,b,c}=board
  const size=Math.min(39,272/width(a+b))
  const ax=200-width(b,size)/2-34, bx=200+width(a,size)/2+34
  const plus=200+(width(a,size)-width(b,size))/2
  const finalSize=Math.min(54,340/width(c))
  // Preserve actual spaces in the completed word, including a gap before the second part.
  const prefix=c.slice(0,c.length-b.length), ending=c.slice(prefix.length)
  const left=200-width(ending,finalSize)/2, right=200+width(prefix,finalSize)/2
  const draw=phase(board,.04,.29), assemble=phase(board,.22,.71)
  const font=size+(finalSize-size)*assemble
  return <g>
    <Tile x={ax} y={46} value={a} size={size}/>
    <Tile x={bx} y={46} value={b} size={size} warm/>
    <path d={`M${plus-8} 46h16M${plus} 38v16`} fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round"/>
    <Arrow from={{x:ax,y:84}} to={{x:left,y:115}} p={draw}/>
    <Arrow from={{x:bx,y:84}} to={{x:right,y:115}} p={draw}/>
    <g opacity={phase(board,.35,.49)}>
      <Run x={ax+(left-ax)*assemble} y={46+111*assemble} value={prefix} size={font} color={green}/>
      <Run x={bx+(right-bx)*assemble} y={46+111*assemble} value={ending} size={font} color={orange}/>
    </g>
    <Underline x={right} y={160+finalSize*.59} w={width(ending,finalSize)} p={phase(board,.69,.93)} color={orange}/>
  </g>
}

function Focus(board:Board) {
  const {a,b,c}=board
  const size=Math.min(49,344/width(a+b+c))
  const x=200+(width(a,size)-width(c,size))/2
  const w=width(b,size)
  const source=Math.min(47,310/width(b))
  const fly=phase(board,.23,.66)
  const apart=9*(1-fly)
  const highlight=phase(board,.62,.88)
  return <g>
    <Tile x={200} y={48} value={b} size={source} warm/>
    <Arrow from={{x:200,y:89}} to={{x,y:118}} p={phase(board,.03,.3)}/>
    <Run x={x-w/2-width(a,size)/2-apart} y={157} value={a} size={size} color={ink}/>
    <rect x={x-w/2} y={157-size*.64} width={w} height={size*1.28} rx="7"
      fill={peach} stroke="#d4a56f" strokeDasharray="4 4" strokeOpacity={1-highlight}/>
    <g opacity={phase(board,.34,.46)}>
      <Run x={200+(x-200)*fly} y={48+109*fly} value={b} size={source+(size-source)*fly} color={orange}/>
    </g>
    <Run x={x+w/2+width(c,size)/2+apart} y={157} value={c} size={size} color={ink}/>
    <Underline x={x} y={161+size*.64} w={w*.95} p={highlight} color={orange}/>
  </g>
}

// A syllable can conceal a much smaller change. Show its relevant letters separately.
const details:Record<string,[string,string]>={
  '아→야':['ㅏ','ㅑ'], '문→물':['ㄴ','ㄹ'],
  '읽다→익따':['ㄺ','ㄱ'], '읽어요→일거요':['ㄺ','ㄹ · ㄱ'],
  '읽은 책→읽을 책':['ㄴ','ㄹ'], '살→삽니다':['ㄹ','ㅂ'],
  '배우어요→배워요':['ㅜ + ㅓ','ㅝ'], '셋→세':['ㅅ',''], '육→유':['ㄱ',''],
  '예약하다→예약할까요?':['하','할'], '타다→탈까요?':['타','탈'], '듣다→들어요':['ㄷ','ㄹ'],
}

function Change(board:Board) {
  const {a,b,c}=board
  const zoom=details[a+'→'+b]
  const reading=b==='익따' || b==='일거요'
  const size=Math.min(43,(zoom?235:340)/Math.max(width(a),width(b)))
  const center=zoom?137:200
  let start=0, end=0
  while(start<Math.min(a.length,b.length) && a[start]===b[start])start++
  while(end<Math.min(a.length,b.length)-start && a.at(-1-end)===b.at(-1-end))end++
  const before=a.slice(start,a.length-end), after=b.slice(start,b.length-end)
  const shift=(width(a.slice(0,start),size)-width(a.slice(a.length-end),size))/2
  const x=center+shift
  const point=phase(board,.05,.27), move=phase(board,.24,.55), finish=phase(board,.57,.82)
  const target=after?x:center
  function line(value:string,changed:string,y:number,color:string,p:number) {
    const first=value.slice(0,start), last=value.slice(value.length-end)
    const w=width(changed,size)
    return <g>
      <Run x={x-(w+width(first,size))/2} y={y} value={first} size={size} color={ink}/>
      {changed && <Run x={x} y={y} value={changed} size={size} color={color}/>}
      <Run x={x+(w+width(last,size))/2} y={y} value={last} size={size} color={ink}/>
      {changed && <Underline x={x} y={y+size*.62} w={Math.max(12,w*.95)} p={p} color={color}/>}
    </g>
  }
  return <g>
    <text x="200" y="21" fontSize="19" fill={ink}>{c}</text>
    {line(a,before,67,orange,point)}
    <Arrow from={{x,y:102}} to={{x:target,y:129}} p={move}/>
    <g opacity={phase(board,.4,.6)} transform={`translate(0 ${(finish-1)*8})`}>
      {reading && <text x="36" y="164" fontSize="16" fill={green}>発音</text>}
      {line(b,after,164,green,finish)}
      {!after && <Underline x={center} y={164+size*.62} w={width(b,size)} p={finish} color={green}/>}
    </g>
    {zoom && <g>
      <path d="M267 44V193" stroke="#d9d8c9" strokeWidth="1.5" strokeDasharray="4 5"/>
      <Tile x={330} y={67} value={zoom[0]} size={Math.min(34,90/width(zoom[0]))} warm/>
      <Arrow from={{x:330,y:102}} to={{x:330,y:129}} p={move}/>
      <g opacity={phase(board,.4,.6)}>
        {zoom[1]?<Tile x={330} y={164} value={zoom[1]} size={Math.min(34,90/width(zoom[1]))}/>:
          <text x="330" y="164" fill={green} fontSize="20">なし</text>}
      </g>
    </g>}
  </g>
}

export function GrammarBoard(props:Board) {
  if(props.kind==='join')return <Join {...props}/>
  if(props.kind==='change')return <Change {...props}/>
  return <Focus {...props}/>
}
