import { blue, green, ink, orange, progress } from './frame'
import { Bag, Loaf, Person, SituationPicture } from './situation-art'

type Scene = { kind:string; a:string; b:string; c:string; t:number; reduced:boolean }
type Board = Omit<Scene, 'kind'>

// Use the audio position alone so that seeking or replaying restores the exact frame.
// A reduced-motion frame presents the entire example from the start.
function cue(t:number, from:number, duration:number) {
  return progress({ms:t,step:0,reduced:false},from,duration)
}

function sizeOf(text:string, width:number, max:number) {
  const units = Array.from(text).reduce((n,ch)=>n+(/\s/u.test(ch)?.33:/[.,?!]/u.test(ch)?.52:1),0)
  return Math.min(max,width/Math.max(1,units))
}

function WordCard({a,b,c,t}:Board) {
  const reveal=cue(t,.04,.34)
  const caption=cue(t,.23,.31)
  const phase=cue(t,.02,.89)
  const labelWidth=Math.min(208,Math.max(96,17*c.length+28))
  const fontSize=sizeOf(a,210,43)
  return <g>
    <circle cx="82" cy="106" r="70" fill="#e4f2e8"/>
    <ellipse cx="82" cy="163" rx="44" ry="5" fill="#cde3d4"/>
    <g transform={'translate(82 '+(105+5*(1-reveal))+') scale(1.2)'}>
      <SituationPicture word={a} phase={phase}/>
    </g>
    <g transform="translate(271 0)">
      <rect x={-labelWidth/2} y="20" width={labelWidth} height="34" rx="17" fill="#ffead1"/>
      <text y="36" lang="ja" fontSize={sizeOf(c,labelWidth-14,17)} fill={orange}>{c}</text>
      <g transform={'translate(0 '+(7*(1-reveal))+')'} opacity={.67+reveal*.33}>
        <text y="99" lang="ko" fontSize={fontSize} fill={green}>{a}</text>
        <path d="M-54 135H54" stroke="#78b499" strokeWidth="4" strokeLinecap="round"
          pathLength="1" strokeDasharray="1" strokeDashoffset={1-reveal}/>
      </g>
      <text y={165+7*(1-caption)} lang="ja" fontSize={sizeOf(b,213,25)} fill={ink} opacity={.4+.6*caption}>{b}</text>
    </g>
  </g>
}

const colors=['#7eb6ce','#f3b159','#79b7a3','#e79786','#b5a6d8']

function CountObjects({a,b,c,t}:Board) {
  const count=Math.min(10,Math.max(1,Number(a)||1))
  const bread=c.includes('パン')
  const rows=count>5?2:1
  const cols=Math.ceil(count/rows)
  const gap=Math.min(111,354/cols)
  const scale=Math.min(rows===2?.52:1,gap/104)
  const reveal=cue(t,.44,.31)
  return <g>
    {Array.from({length:count},(_,i)=>{
      const row=Math.floor(i/cols)
      const inRow=Math.min(cols,count-row*cols)
      const x=200+(i%cols-(inRow-1)/2)*gap
      const y=rows===1?72:row===0?36:96
      const show=cue(t,.03+i*.52/count,Math.min(.2,.68/count))
      return <g key={i} opacity={show} transform={'translate('+x+' '+(y-(1-show)*14)+') scale('+scale+')'}>
        <ellipse cy={bread?29:44} rx="37" ry="5" fill="#e5e4d4"/>
        {bread?<Loaf/>:<Bag color={colors[i%colors.length]}/>}
      </g>
    })}
    <g transform={'translate(200 '+(164+6*(1-reveal))+')'} opacity={.32+reveal*.68}>
      <rect x="-152" y="-30" width="304" height="61" rx="21" fill="#e2f1e7"/>
      <text x="-63" y="-1" lang="ko" fontSize={sizeOf(b,144,35)} fill={green}>{b}</text>
      <path d="M18-16v32" stroke="#a4c9b7" strokeWidth="2"/>
      <text x="83" lang="ja" fontSize={sizeOf(c,120,21)} fill={ink}>{c}</text>
    </g>
  </g>
}

function Price({a,b,c,t,reduced}:Board) {
  const amount=Number(a).toLocaleString('en-US')
  const enter=cue(t,0,.28)
  const focus=reduced?ink:t<.42?orange:t<.63?green:blue
  // An illustrated price note represents the exact value on screen.
  return <g>
    <g transform={'translate(200 '+(57-10*(1-enter))+') rotate('+(-5*(1-enter))+')'}>
      <rect x="-124" y="-41" width="248" height="88" rx="10" fill="#eddbba"/>
      <rect x="-124" y="-45" width="248" height="88" rx="10" fill="#ffe2b2" stroke="#ad6c35" strokeWidth="2"/>
      <path d="M-104-37H104q0 12 12 12v48q-12 0-12 12H-104q0-12-12-12v-48q12 0 12-12Z"
        fill="#fff2d6" stroke="#d29958" strokeWidth="2"/>
      <circle cx="-78" r="24" fill="#ffe1a3" stroke="#d29958" strokeWidth="2"/>
      <text x="-78" y="-1" fill={orange} fontSize="27">₩</text>
      <text x="26" y="-2" fontSize={sizeOf(amount,151,40)} fill={ink}>{amount}</text>
    </g>
    <text x="200" y="138" lang="ko" fontSize={sizeOf(b,325,37)} fill={green}>
      {a==='5000'&&b==='오천 원'?<>
        <tspan fill={!reduced&&t<.42?focus:ink}>오</tspan>
        <tspan fill={!reduced&&t>=.42&&t<.63?focus:ink}>천</tspan>
        <tspan fill={!reduced&&t>=.63?focus:ink}> 원</tspan>
      </>:b}
    </text>
    <text x="200" y="185" lang="ja" fill={blue} fontSize={sizeOf(c,330,22)}>{c}</text>
  </g>
}

function Conversation({a,b,c,t,reduced}:Board) {
  const reply=cue(t,.37,.18)
  const speech=reduced?0:Math.abs(Math.sin(t*26))
  return <g>
    <g transform="translate(52 53) scale(.91)">
      <Person speaking={t<.39?speech:0}/>
    </g>
    <path d="M112 20H369Q386 20 386 37V66Q386 83 369 83H112Q96 83 96 66L79 56 96 48V36Q96 20 112 20Z" fill="#d9eee3"/>
    <text x="241" y="50" lang="ko" fontSize={sizeOf(a,269,25)} fill={green}>{a}</text>
    <g transform="translate(348 131) scale(.91)">
      <Person second speaking={t>=.54&&t<.94?speech:0}/>
    </g>
    <g opacity={reply} transform={'translate('+(8*(1-reply))+' 0)'}>
      <path d="M31 99H288Q304 99 304 115V124L322 132 304 141V146Q304 162 288 162H31Q14 162 14 145V116Q14 99 31 99Z" fill="#ffe6cf"/>
      <text x="159" y="130" lang="ko" fontSize={sizeOf(b,269,25)} fill={orange}>{b}</text>
    </g>
    <text x="200" y="190" lang="ja" fontSize={sizeOf(c,350,20)} fill={ink}>{c}</text>
  </g>
}

export function SituationBoard({kind,a,b,c,t,reduced}:Scene) {
  const frame={a,b,c,t:reduced?1:Math.min(1,Math.max(0,t)),reduced}
  switch (kind) {
    case 'card': return <WordCard {...frame}/>
    case 'count': return <CountObjects {...frame}/>
    case 'price': return <Price {...frame}/>
    case 'dialogue': return <Conversation {...frame}/>
    default: return null
  }
}
