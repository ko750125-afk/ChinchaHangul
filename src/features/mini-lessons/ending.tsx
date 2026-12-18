import { progress, type Frame, ink, green, orange } from './frame'

function Gimbap(){
  return <g stroke="#203f36" strokeWidth="2">
    {[19,-9].map((x,i)=><g key={x} transform={'translate('+x+' '+(i*6-2)+') rotate(-16)'}>
      <rect x="-20" y="-20" width="48" height="39" rx="17" fill="#34584b"/>
      <circle r="19" fill="#fff"/><circle r="14.5" fill="#f2eee2" stroke="none"/>
      <circle cx="5" cy="-4" r="7" fill="#f9c43b" stroke="none"/>
      <rect x="-11" y="-9" width="9" height="14" rx="4" fill="#ee8a40" stroke="none"/>
      <path d="M-9 7Q0 1 10 7Q4 17 -9 7" fill="#569567" stroke="none"/>
    </g>)}
  </g>
}

function MarketBowl({steam}:{steam:number}){
  return <>
    <g stroke="#c68653" fill="none" strokeWidth="2.6" strokeLinecap="round" opacity=".65" transform={'translate(0 '+(-steam*4)+')'}>
      <path d="M-17 -15q-7-4 0-10m16 7q-7-4 0-11m15 13q-6-6 0-10"/>
    </g>
    <path d="M8 5 38-26M15 6l29-26" stroke="#94623f" strokeWidth="3" strokeLinecap="round"/>
    <ellipse rx="39" ry="11" fill="#a54622"/>
    {[-25,-9,7,22].map((x,i)=><rect key={x} x={x-12} y="-9" width="25" height="10" rx="5" fill={i%2?'#ef7436':'#ff9952'} stroke="#b74f23" strokeWidth="1.5" transform={'rotate('+(i%2?-28:22)+' '+x+' -4)'}/>)}
    <path d="M-16-8l5-3m9 7 6-3m10-2 4 2" stroke="#398257" strokeLinecap="round" strokeWidth="4"/>
    <path d="M-40 3Q-36 28 0 28T40 3Z" fill="#f3c670" stroke="#af6a32" strokeWidth="2.2"/>
    <path d="M-34 9H34" stroke="#fffae4" strokeWidth="3"/>
  </>
}

// Draw ㅁ, ㅓ and final ㄱ separately so that the short leftward stroke can be traced.
function Stem({focus,trace}:{focus:boolean;trace:number}){
  return <g fill="none" stroke={green} strokeWidth="5.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M-20 -22h18v23h-18ZM-15 12H15V25"/>
    <path d="M15 -26V5M5 -10H15" stroke={focus?orange:green}/>
    {focus&&<path d="M15 -10H5" pathLength="1" stroke="#ffb329" strokeDasharray="1" strokeDashoffset={1-trace}/>}
  </g>
}

export function Ending({wish,...frame}:Frame & {wish:boolean}){
  const {step,ms,reduced}=frame
  const drop=progress(frame,wish?7500:8380,1050)
  const add=progress(frame,wish?9860:19100,1100)
  const gap=wish?11+progress(frame,14950,900)*8:0
  const vowel=!wish&&step===2
  const last=step>=4
  const stem=167+33*drop-(wish?91:52)*add-gap/2
  const trace=progress(frame,13800,660)
  const gapPoint=stem+90+gap/2
  const steam=reduced?0:Math.sin(ms/430)
  return <>
    <g transform="translate(200 37)">
      {vowel?<g>
        <rect x="-74" y="-23" width="148" height="49" rx="14" fill="#ffecd4"/>
        <text x="-33" y="1" fontSize="18" fill={ink}>母音</text>
        <path d="M39 -17V19M39 1H23" fill="none" stroke={orange} strokeLinecap="round" strokeWidth="4.8"/>
        <path d="M39 1H23" stroke="#f5ae31" strokeWidth="5" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1-trace}/>
      </g>:last||wish?<>{wish?<MarketBowl steam={steam}/>:<Gimbap/>}</>:<text fill={ink} fontSize="22">食べる　→　食べます</text>}
    </g>
    <g transform={'translate('+stem+' 110)'}>
      <rect x="-32" y="-36" height="72" width="64" rx="14" fill="#def2e4"/>
      <Stem focus={vowel} trace={trace}/>
    </g>
    {drop<1 && <g opacity={1-drop} transform={'translate(233 '+(110-40*drop)+')'}>
      <rect x="-31" y="-36" width="62" height="72" rx="14" fill={step===1?'#f9dfcc':'#f0ecdf'}/>
      <text y="-1" fontSize="56" fill={ink} lang="ko">다</text>
      {step===1&&<path d="M-18 29H18" stroke={orange} strokeWidth="3" strokeLinecap="round"/>}
    </g>}
    <g transform={'translate('+(stem+36+(1-add)*40)+' 110)'} opacity={add} fill={orange} fontSize="52" lang="ko">
      <rect x="0" y="-36" height="72" width={wish?54:106} rx="13" fill="#ffead4"/>
      {wish?<><text x="27" y="-1">고</text>
        <g transform={'translate('+(56+gap)+' 0)'}>
          <rect y="-36" height="72" width="150" rx="13" fill="#ffead4"/>
          <text x="75" y="-1">싶어요</text>
        </g></>:<text x="53" y="-1">어요</text>}
    </g>
    {wish&&step===3?<g fill={orange} transform={'translate('+gapPoint+' 0)'}>
      <path d="M-7 145v7H7v-7M0 152v12" fill="none" stroke={orange} strokeWidth="2.5"/>
      <text y="181" fontSize="18">スペース</text>
    </g>:<text x="200" y="181" fill={ink} fontSize={vowel?16:last?18:21}>
      {last?(wish?'市場でトッポッキを食べたいです':'キンパを食べます'):vowel?'먹 の母音は ㅓ（어）。短い線は左向き':step===1?'「다」を取る':add>.5?(wish?'食べたいです':'食べます'):'食べる'}
    </text>}
  </>
}
