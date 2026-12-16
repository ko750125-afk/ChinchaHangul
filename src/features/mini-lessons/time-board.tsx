import { progress, type Frame, ink, green, orange, blue } from './frame'

function Train({travel}:{travel:number}){
  return <g transform="translate(0 188)">
    <path d="M0 15H400" stroke="#c6d4cc" strokeWidth="3"/>
    <path d="M0 19H400" stroke="#d6ded6" strokeWidth="4" strokeDasharray="8 12"/>
    <g transform={'translate('+(12+292*travel)+' 0)'}>
      <g fill="#49615c"><circle cx="17" cy="11" r="5"/><circle cx="63" cy="11" r="5"/></g>
      <path d="M0 10V-11Q0-17 6-17H50Q62-17 69-9L81 3Q87 11 78 11Z" fill="white" stroke="#538172" strokeWidth="2"/>
      <path d="M1 5H80" stroke="#ecac4e" strokeWidth="4"/>
      {[6,21,36].map(x=><rect key={x} x={x} y="-11" width="11" height="10" rx="2" fill="#84b9bf"/>)}
      <path d="M54-12Q60-12 70-1H54Z" fill="#366663"/>
    </g>
  </g>
}

export function TimeBoard(frame:Frame){
  const {step}=frame
  const h=progress(frame,6900,1250)
  const m=progress(frame,14660,1700)
  const at=progress(frame,24980,660)
  const showTime=step>=3
  return <>
    <g transform="translate(89 86)">
      <circle r="75" cy="3" fill="#dfded1"/><circle r="75" fill="white" stroke="#679582" strokeWidth="5"/>
      {Array.from({length:60},(_,i)=><path key={i} d={i%5?'M0-69v3':'M0-69v6'} transform={'rotate('+i*6+')'} stroke={i%5?'#c8d3cc':green} strokeWidth={i%5?1.4:2.4}/>)}
      {Array.from({length:12},(_,i)=>{
        const x=52*Math.sin(Math.PI*i/6),y=-52*Math.cos(Math.PI*i/6)
        const focus=i===2&&step===1||i===4&&step===2
        return <g key={i}>
          {focus&&<circle cx={x} cy={y} r="11.5" fill={i===2?'#d4f1e4':'#ffdfb9'}/>}
          <text x={x} y={y} fontSize="15" fill={focus?i===2?green:orange:ink}>{i||12}</text>
        </g>
      })}
      <path opacity={step>=1?1:0} d="M0 4V-34" stroke={green} strokeWidth="7" strokeLinecap="round" transform={'rotate('+(60*h+10*m)+')'}/>
      <path opacity={step>=2?1:0} d="M0 6V-44" stroke={orange} strokeWidth="4.5" strokeLinecap="round" transform={'rotate('+(120*m)+')'}/>
      <circle r="5" fill={ink}/><circle r="2" fill="white"/>
    </g>
    <text x="282" y="28" fontSize="23" fill={ink}>2時20分</text>
    {step===0?<text x="282" y="95" fontSize="19" fill={green}>韓国語では？</text>:<>
      <g opacity={h} transform={'translate(0 '+(1-h)*10+')'}>
        <rect x="183" y="53" width="92" height="74" rx="15" fill="#dcf1e3"/>
        <text x="229" y="72" fontSize="15" fill={green}>固有数詞</text>
        <text x="229" y="103" fontSize="26" lang="ko" fill={green}>두 시</text>
      </g>
      <g opacity={m} transform={'translate(0 '+(1-m)*10+')'}>
        <rect x="281" y="53" width="112" height="74" rx="15" fill="#ffecd6"/>
        <text x="337" y="72" fontSize="15" fill={orange}>漢数詞</text>
        <text x="337" y="103" fontSize="26" lang="ko" fill={orange}>이십 분</text>
      </g>
    </>}
    {showTime&&<text x="288" y="152" fontSize="23" lang="ko" fill={green}>두 시 <tspan fill={orange}>이십 분</tspan><tspan opacity={at} fill={blue}>에</tspan></text>}
    <Train travel={progress(frame,32600,2720)}/>
  </>
}
