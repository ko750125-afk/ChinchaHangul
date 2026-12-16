import { blue, green, ink, orange } from './frame'

const cream = '#fff8e6'
const peach = '#ffd4aa'
const gold = '#ffcf63'
const teal = '#68b59f'
const coral = '#f38b6c'
const hair = '#493f39'
const water = '#8ec8de'
const cocoa = '#91532a'

// The drawings share a 100-unit square, centred on the local origin.
export function Bag({ color }: { color: string }) {
  return <g fill={color} stroke={ink} strokeWidth="2.6" strokeLinejoin="round">
    <path d="M-11-29v-5a11 9 0 0 1 22 0v5" fill="none" strokeWidth="5"/>
    <rect x="-38" y="6" width="76" height="29" rx="7"/>
    <rect x="-31" y="-33" width="62" height="75" rx="19"/>
    <path d="M-24-8q0-19 18-19H6q18 0 18 19" stroke="#fff" opacity=".6" fill="none"/>
    <rect x="-24" y="6" width="48" height="29" rx="8" fill={cream}/>
    <path d="M-23 16h46m-9 0v6" strokeLinecap="round" fill="none"/>
    <path d="M0-20l10 10L0 0l-10-10Z" fill={gold} strokeWidth="2"/>
  </g>
}

export function Loaf() {
  return <g transform="rotate(-12)" stroke={cocoa} strokeWidth="2.6" strokeLinecap="round">
    <path d="M-43 8Q-43-16-18-23Q10-31 33-13Q47-1 41 14Q34 27-10 24Q-43 23-43 8Z" fill="#d98737"/>
    <path d="M-42 5Q-38-23-5-24Q26-26 41 1Q37 17 1 17Q-36 17-42 5" fill="#ffbe64" stroke="none"/>
    {[-19,-2,15].map((x,i)=><g key={x} transform={'translate('+x+' '+(i===1?-3:0)+')'}>
      <path d="M0-15Q-7-10-8 3" fill="none" stroke="#ffe7ab" strokeWidth="7"/>
      <path d="M3-15Q-4-10-5 1" fill="none" strokeWidth="2"/>
    </g>)}
    <path d="M25-5l2 1m-2 8 3-1m4 0 1 1" stroke={cream}/>
  </g>
}

// Two distinct speakers can be reused in the dialogue and family scenes.
export function Person({ second = false, office = false, speaking = 0 }: {
  second?: boolean; office?: boolean; speaking?: number
}) {
  return <g stroke={hair} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
    {second && <path d="M-26-9q-4-32 26-32t26 33l7 32q-33 13-66 0Z" fill={hair}/>}
    <path d="M-35 42Q-35 13 0 13T35 42Z" fill={office?blue:second?coral:teal}/>
    <path d="M-10 13v6q10 12 20 0v-6" fill={peach}/>
    <path d="M-24-11q-10-2-6 8q2 5 8 4m46-12q10-2 6 8q-2 5-8 4" fill={peach}/>
    <rect x="-24" y="-37" width="48" height="54" rx="22" fill={peach}/>
    <path d={second?'M-25-11q-4-31 25-31q30 0 25 31q-14-2-23-17q-4 13-27 17':'M-24-13q-8-29 21-29q12-6 25 4l-3 3q12 8 5 22l-9-15q-9 9-23 8l2-6Z'} fill={hair}/>
    <path d="M-10-8v3m20-3v3" strokeWidth="3.8"/>
    <path d="M-17 0h4M13 0h4" stroke="#ee9479" strokeWidth="4"/>
    <path d={'M-6 4Q0 10 6 4Q0 '+(10+speaking*11)+'-6 4Z'} fill="#dc735e"/>
    {office && <g>
      <path d="M-10 17L0 23 10 17 0 42Z" fill="white"/>
      <path d="M-3 24h6l-1 6 3 10h-10l3-10Z" fill={coral} stroke="none"/>
      <rect x="13" y="27" width="14" height="10" rx="2" fill={cream} strokeWidth="1.5"/>
      <path d="M17 31h5" strokeWidth="1.5"/>
    </g>}
  </g>
}

function Steam({ wave }: {wave: number}) {
  return <g transform={'translate(0 '+(-4*wave)+')'} fill="none" stroke={cocoa} opacity=".75">
    <path d="M-16-24q-5-5 0-9t0-8M0-27q-5-5 0-9t0-8M16-24q-5-5 0-9t0-8"/>
  </g>
}

function Study({ word, phase }: {word: string; phase: number}) {
  if (word==='배우다') return <>
    <rect x="-43" y="-37" width="86" height="60" rx="6" fill={green}/>
    <text y="-8" lang="ko" fontSize="27" stroke="none" fill="white">가 나</text>
    <path d="M-45 25h90" stroke={cocoa} strokeWidth="6"/>
    <g transform="translate(-18 21)"><circle cy="-3" r="15" fill={hair}/><path d="M-19 21q2-16 19-16t19 16Z" fill={gold}/></g>
    <path d="M36 42L13 1" transform={'rotate('+(-10+32*phase)+' 36 42)'} strokeWidth="4"/>
  </>
  if (word==='읽다') return <>
    <g transform="translate(0 -10) scale(.8)"><Person second/></g>
    <path d="M-41-1Q-21-7 0 4Q20-7 41-1V37Q22 31 0 44Q-21 31-41 37Z" fill={gold}/>
    <path d="M0 4v39" fill="none"/>
    <text x="-20" y="17" fontSize="18" lang="ko" fill={ink} stroke="none">한</text>
    <text x="20" y="17" fontSize="18" lang="ko" fill={ink} stroke="none">글</text>
    <path d="M-29 27h16m24 0h16" stroke={cocoa} strokeDasharray="16" strokeDashoffset={16*(1-phase)}/>
  </>
  const x=-22+40*phase
  return <>
    <rect x="-38" y="-39" width="64" height="81" rx="6" fill={teal}/>
    <rect x="-32" y="-39" width="60" height="75" rx="5" fill="white"/>
    <path d="M-41-24h12m-12 16h12M-41 8h12m-12 16h12M-21-22H9M-21-10h22" stroke={blue}/>
    <path d={'M-22 12H'+x} stroke={green} strokeWidth="3"/>
    <g transform={'translate('+x+' 12) rotate(31)'}>
      <path d="M0 0l-6-13v-44H6v44Z" fill={gold}/>
      <path d="M-6-13H6L0 0Z" fill={peach}/><path d="M-5-48H5" stroke={coral} strokeWidth="8"/>
    </g>
  </>
}

function Meal({ word, wave }: {word:string; wave:number}) {
  if(word==='먹다') return <>
    <path d="M-34 5Q-35-22-15-20Q-4-30 8-21Q30-27 34 4" fill="white"/>
    <path d="M-40 1h80q-3 36-40 36T-40 1" fill={water}/>
    <path d="M-34 12h68" stroke="white" strokeWidth="5"/>
    <g transform={'translate('+(wave*5)+' '+(-wave*5)+')'}>
      <path d="M-3-24L36-40M4-19L42-32" stroke={cocoa} strokeWidth="4"/>
      <rect x="-14" y="-31" width="18" height="14" rx="4" fill={coral} transform="rotate(16 -5 -24)"/>
    </g>
  </>
  return <>
    <Steam wave={wave}/>
    <ellipse cy="31" rx="42" ry="9" fill="#fff" stroke="#758f82"/>
    {word==='커피'?<>
      <path d="M21-7q24-8 22 9q-2 18-25 13" fill={cream}/>
      <path d="M-34-13h60q1 46-29 46t-31-46Z" fill={teal}/>
      <ellipse cx="-4" cy="-13" rx="30" ry="9" fill={cocoa} stroke={cream} strokeWidth="4"/>
      <path d="M-14-14q5-5 11 0q7-5 11 0q-1 3-11 5q-9-2-11-5" fill={cream} stroke="none"/>
    </>:<g transform="translate(0 7) scale(.92)"><Loaf/></g>}
  </>
}

function Vignette({ word, phase, wave }: {word:string; phase:number; wave:number}) {
  switch (word) {
    case '저는':
      return <>
        <Person/>
        <g transform={'translate('+(-8*(1-phase))+' 0)'}>
          <path d="M-36 39l16-13" stroke={green} strokeWidth="13"/>
          <path d="M-22 25l11-5q4-1 3 4l-8 5q2 9-7 7l-6-5Z" fill={peach}/>
        </g>
      </>
    case '회사원':
      return <><Person office/><path d="M21-35h6m-3-3v6" transform={'translate(12 '+(-5*wave)+')'} stroke={orange} strokeWidth="3"/></>
    case '오빠':
      return <>
        <g transform="translate(-24 15) scale(.61)"><Person second/></g>
        <g transform="translate(16 4) scale(.88)"><Person/></g>
        <path d="M-32-28q7-10 17-4m-5-6 6 6-8 4" stroke={orange} strokeWidth="4" transform={'translate('+(wave*4)+' 0)'}/>
      </>
    case '이것':
      return <>
        <rect x="-14" y="-1" width="52" height="40" rx="5" fill={gold}/>
        <path d="M-17 6h58V-6h-58Z" fill={coral}/>
        <path d="M9-5h8v43H9Z" fill={cream}/>
        <g transform={'translate('+(6*phase)+' '+(4*phase)+')'}>
          <path d="M-43-28l15-11 27 22q3 7-4 7l-12-7q-2 10-10 11l-9-5Z" fill={peach}/>
          <path d="M-47-23l16-17 7 7-17 17Z" fill={blue}/>
        </g>
        <path d="M10-14l7-8m-10 0 1-6m11 15 7-2" stroke={orange} opacity={phase}/>
      </>
    case '지갑':
      return <>
        <path d="M-41-17q0-9 9-9h63v54H-41Z" fill="#91532a"/>
        <g transform={'translate(0 '+(-13*phase)+') rotate(-9)'}>
          <rect x="-27" y="-16" width="52" height="26" rx="3" fill={teal}/>
          <circle cy="-3" r="8" fill={cream}/>
        </g>
        <rect x="-41" y="-14" width="79" height="52" rx="7" fill={coral}/>
        <path d="M-33-6H30M-33 30H30" stroke={cream} strokeDasharray="3 5"/>
        <rect x="9" width="35" height="22" rx="9" fill="#e66c43"/>
        <circle cx="20" cy="11" r="5" fill={gold}/>
      </>
    case '먹다': case '커피': case '데우다':
      return <Meal word={word} wave={wave}/>
    case '살다':
      return <>
        <path d="M-34-3L0-33 34-3V36H-34Z" fill={cream}/>
        <path d="M-44-9L0-43 44-9 39-2 0-32-39-2Z" fill={coral}/>
        <rect x="-23" y="6" width="20" height="30" rx="2" fill={teal}/>
        <rect x="8" y="2" width="18" height="19" rx="2" fill={water}/>
        <rect x="8" y="2" width="18" height="19" rx="2" fill={gold} opacity={phase}/>
        <path d="M17 2v19m-9-9h18M-8 21v2M-46 37h92"/>
      </>
    case '배우다': case '공부': case '읽다':
      return <Study word={word} phase={phase}/>
    case '영화':
      return <>
        <rect x="-39" y="-11" width="78" height="51" rx="5" fill={ink}/>
        <g transform={'rotate('+(-21*(1-phase))+' -39 -9)'}>
          <rect x="-39" y="-24" width="78" height="15" fill={blue} rx="3"/>
          <path d="M-31-12l7-9m11 9 7-9m11 9 7-9m11 9 7-9" stroke="white" strokeWidth="6"/>
        </g>
        <path d="M-8 1l23 13-23 13Z" stroke={cream} fill={gold}/>
      </>
    case '스무 살':
      return <>
        <rect x="-38" y="-8" width="76" height="44" rx="6" fill={coral}/>
        <path d="M-38 22h76" stroke={cream} strokeWidth="7"/>
        <path d="M-38-8h76V4q-5 13-13 3q-7-6-12 4q-10 13-16-3q-6-10-12 3q-10 7-11-3q-6-10-12-3Z" fill="white"/>
        <text y="-22" fontSize="32" stroke="none" fill={green}>20</text>
        <path d="M-36-28h10m-5-5v10m56 2h10m-5-5v10" stroke={orange} transform={'translate(0 '+(-5*wave)+')'}/>
        <path d="M-44 38h88" strokeWidth="4"/>
      </>
    case '첫 번째 골목':
      return <>
        <path d="M-42-39h27v25h-27ZM-42 13h27v27h-27ZM15-39h27v79H15Z" fill="#b7d7bd" stroke="#6fa289"/>
        <path d="M0 41v-80M-43 0h40" stroke="white" strokeWidth="12"/>
        <path d="M0 40V0H-38" stroke={green} strokeWidth="6" pathLength="1" strokeDasharray="1" strokeDashoffset={1-phase}/>
        <path d="M-31-7l-9 7 9 7" stroke={orange} strokeWidth="5" opacity={phase}/>
      </>
    case '기다리다':
      return <>
        <path d="M-28 38V-20m-10 58h21" strokeWidth="4"/>
        <rect x="-46" y="-37" width="36" height="32" rx="6" fill={blue}/>
        <path d="M-39-13v-18h22v18zm4 0v3m14-3v3m-16-10h18" stroke="white" strokeWidth="3"/>
        <circle cx="16" cy="7" r="28" fill="white"/>
        <path d="M16-14v4M-5 7h4m17 18v4M33 7h4" stroke="#91a7ad"/>
        <path d="M16 7l-10-5" strokeWidth="4"/>
        <path d="M16 7v-18" stroke={orange} strokeWidth="4" transform={'rotate('+(112*phase)+' 16 7)'}/>
        <circle cx="16" cy="7" r="2" fill={ink}/>
      </>
    case '자다':
      return <>
        <path d="M-9-42a28 28 0 1 0 36 31q-37 11-36-31Z" fill={gold}/>
        <path d="M16-35h10m-5-5v10m9 5h7m-4-4v7" stroke={orange} transform={'translate(0 '+(-wave*4)+')'}/>
        <path d="M-42 9v32M42 13v28M-42 30h84" strokeWidth="6"/>
        <path d="M-41 19q3-18 23-6v9h-23Z" fill="white"/>
        <path d={'M-21 28V15Q-1 '+(-3-4*wave)+' 30 8Q42 10 42 28Z'} fill={water}/>
      </>
    case '예약하다':
      return <>
        <rect x="-38" y="-32" width="76" height="70" rx="8" fill="white"/>
        <path d="M-38-13v-12q0-7 8-7h60q8 0 8 7v12Z" fill={coral}/>
        <path d="M-19-39v13m38-13v13" strokeWidth="5"/>
        <path d="M-20 10l13 13L21-3" stroke={green} strokeWidth="7" pathLength="1" strokeDasharray="1" strokeDashoffset={1-phase}/>
      </>
    case '비가 오다':
      return <>
        <path d="M-28 1q-25-2-15-20q4-7 17-7q19-35 42-6q23-1 20 15q16 13-3 19Z" fill={water}/>
        {[-31,-16,0,16,31].map((x,i)=><path key={x} d="M0 0l-4 11" stroke={blue} strokeWidth="4" transform={'translate('+x+' '+(9+17*(i%2===0?phase:wave))+')'}/>)}
      </>
    case '사진을 찍다':
      return <>
        <path d="M-28-20h-9v-8h9ZM-15-18l5-13h22l7 13" fill={gold}/>
        <rect x="-43" y="-21" width="86" height="57" rx="9" fill={teal}/>
        <circle cy="7" r="20" fill={cream}/><circle cy="7" r="14" fill={blue}/>
        <circle cx="-4" cy="2" r="5" fill="white" stroke="none"/>
        <rect x="24" y="-13" width="11" height="8" rx="2" fill={gold}/>
        <path d="M32-30l4-12m1 16 9-6m-19 2-4-8" opacity={wave} stroke={orange} strokeWidth="4"/>
      </>
    case '듣다':
      return <>
        <path d="M-35 13v-17a35 35 0 1 1 70 0v17" stroke={ink} strokeWidth="8"/>
        <path d="M-35 13v-17a35 35 0 1 1 70 0v17" stroke={water} strokeWidth="3"/>
        {[-1,1].map(side=><rect key={side} x={side*32-10} y="3" width="20" height="33" rx="8" fill={teal}/>)}
        <g transform={'translate(0 '+(-6*wave)+')'}>
          <ellipse cx="-8" cy="24" rx="8" ry="6" fill={orange} stroke="none"/>
          <path d="M-1 24v-33q0 7 12 9q5 2 3 8" stroke={orange} strokeWidth="4"/>
        </g>
      </>
    default:
      return <Study word="공부" phase={phase}/>
  }
}

export function SituationPicture({ word, phase }: { word:string; phase:number }) {
  return <g fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <Vignette word={word} phase={phase} wave={Math.sin(phase*Math.PI)}/>
  </g>
}
