import { useId } from 'react'
import type { Pose } from './motion-model'

type View={pose:Pose}
function mix(a:number,b:number,v:number){return a+(b-a)*v}

// The section uses the same landmarks as the still plates (400 by 300).
// The lower arch moves with the jaw. The tip can lift independently of
// the back and always retains a free lower edge.
export function Profile({pose,ms}:{pose:Pose;ms:number}){
  const id=useId()
  const {jaw,round,tip,back,body,nasal,hiss}=pose
  const lower=144+38*jaw
  const lip=54-22*round
  const bottom=138+39*jaw-8*round
  const top=138-7*round-4*jaw
  const tipY=mix(lower+4-18*hiss,108,tip)
  const mid=mix(174+20*jaw-46*body,149,tip)
  const rear=mix(175+11*jaw-67*body,98,back)
  const tipX=110+5*tip
  const tongue=`M${tipX} ${tipY}
    C${136-7*tip} ${tipY-27*hiss} 140 ${mid-42*hiss} 171 ${mid}
    C199 ${mid} 217 ${rear-13*back} 248 ${rear}
    C281 ${rear+14*back} 289 ${rear+37} 289 218
    L288 276 Q235 225 209 228
    C179 ${205+20*jaw} 148 ${lower+35} 115 ${tipY+25}
    Q${tipX-11} ${tipY+18} ${tipX-7} ${tipY+7}
    Q${tipX-5} ${tipY} ${tipX} ${tipY}Z`
  const point=tip>.95?[115,108]:back>.95?[248,98]:null
  return <svg viewBox="0 0 400 300" role="img" aria-label="横から見た舌・歯・唇の動き">
    <defs>
      <radialGradient id={id+'skin'} cx=".54" cy=".45" r=".63">
        <stop stopColor="#fff0d7"/><stop offset=".75" stopColor="#ffdbba"/><stop offset="1" stopColor="#fac9a7"/>
      </radialGradient>
      <radialGradient id={id+'tongue'} cx=".43" cy=".2" r=".83">
        <stop stopColor="#ffb3a2"/><stop offset=".5" stopColor="#ff9386"/><stop offset=".85" stopColor="#ed796a"/><stop offset="1" stopColor="#ffb299"/>
      </radialGradient>
      <linearGradient id={id+'lip'} x2="0" y2="1">
        <stop stopColor="#ffb79a"/><stop offset=".62" stopColor="#f99072"/><stop offset="1" stopColor="#df755a"/>
      </linearGradient>
      <radialGradient id={id+'air'}>
        <stop stopColor="#dbf3ff"/><stop offset="1" stopColor="#a4d2ed"/>
      </radialGradient>
      <linearGradient id={id+'enamel'}>
        <stop stopColor="#f3e2cf"/><stop offset=".48" stopColor="#fffef8"/><stop offset="1" stopColor="#f5e0cf"/>
      </linearGradient>
      <linearGradient id={id+'fade'} x2="0" y2="1">
        <stop offset=".7" stopColor="white"/><stop offset=".93" stopColor="black"/>
      </linearGradient>
      <mask id={id+'neck'}><rect width="400" height="300" fill={'url(#'+id+'fade)'}/></mask>
    </defs>
    <rect width="400" height="300" fill="#fffefa"/>
    <g strokeWidth="1.2" strokeLinejoin="round">
      <path d={`M89 -9 Q77 12 49 36 C22 60 32 68 64 79 Q77 83 ${lip+4} 112
        L81 131 L82 ${bottom+4} Q${lip} ${bottom+10} 74 ${bottom+30}
        C78 ${bottom+43} 64 ${bottom+60} 82 ${bottom+80}
        C105 ${bottom+101} 169 ${bottom+80} 188 ${bottom+91}
        Q210 ${bottom+96} 225 306 H410 V-9Z`} fill={'url(#'+id+'skin)'} stroke="#df9972"/>
      <path d="M52 64 C53 57 73 58 83 67 Q65 61 60 69" fill="#edab83"/>
      <g mask={'url(#'+id+'neck)'}>
        <path d={`M77 85 C79 73 100 70 105 46 C110 15 133 3 162 18
          C208 48 213 36 267 49 Q316 57 316 105 L312 284 L278 284 Q206 203 182 ${lower+54}
          Q118 ${lower+45} 102 ${lower+25} L81 ${bottom+3} L82 122 L106 94 Q151 64 218 71
          Q137 53 77 85Z`} fill={'url(#'+id+'air)'} stroke="#81b8d8"/>
        <path d={`M86 118 Q93 92 111 93 C144 93 148 70 192 70
          C251 70 274 80 ${316-29*nasal} ${88+27*nasal}
          Q${316-22*nasal} ${108+33*nasal} ${305-25*nasal} ${110+17*nasal}
          Q${271+18*(1-nasal)} ${107+7*nasal} 248 98
          C230 91 215 86 190 86 C145 86 140 108 115 108 Q102 108 96 120Z`}
          fill="#ffb4a3" stroke="#d78172"/>
        <path d="M110 97 C146 96 145 75 193 75 Q231 75 263 87" stroke="#ffd6c6" strokeWidth="3" fill="none" strokeLinecap="round"/>
        <path d={tongue} fill={'url(#'+id+'tongue)'} stroke="#d46a60" strokeWidth="1.65"/>
        <path d={`M${tipX+1} ${tipY+7} C${137-7*tip} ${tipY+8-27*hiss} 139 ${mid+6-42*hiss} 170 ${mid+6}
         C196 ${mid+6} 216 ${rear+8-13*back} 247 ${rear+8}`} stroke="#ffdcce" strokeWidth="4" strokeLinecap="round" opacity=".46" fill="none"/>
      </g>
      <path d={`M88 109 C${lip+9} 103 ${lip-7} 108 ${lip} ${top-10} Q${lip+5} ${top+2} 86 ${top} L96 115Z`}
        fill={'url(#'+id+'lip)'} stroke="#e88668"/>
      <path d={`M87 ${bottom} Q${lip-6} ${bottom} ${lip+4} ${bottom+20} C${lip+10} ${bottom+33} 83 ${bottom+21} 104 ${lower+24} L99 ${lower+5}Z`}
        fill={'url(#'+id+'lip)'} stroke="#e88668"/>
      <path d="M87 115 Q97 96 103 109 Q104 120 97 133 Q92 139 82 135 Q81 128 87 115Z" fill={'url(#'+id+'enamel)'} stroke="#ceb59e"/>
      <path d={`M87 ${lower} q4 -4 10 -3 q5 0 9 23 q-1 12 -10 4 q-9 -12 -9 -24Z`} fill={'url(#'+id+'enamel)'} stroke="#ceb59e"/>
    </g>
    {nasal>.25 && <g stroke="#1874a5" strokeWidth="3" strokeLinecap="round" fill="none" opacity={nasal}>
      <path d="M301 216 C295 169 321 92 275 71 C239 53 208 69 164 41 Q121 18 98 68" strokeDasharray="6 8" strokeDashoffset={-ms*.09}/>
      <path d="M97 56 L96 71 L110 64"/>
    </g>}
    {point && <g transform={'translate('+point.join(' ')+')'}>
      <circle r="13" fill="#087858" opacity=".22"/><circle r="6" fill="#14614e" stroke="#fff" strokeWidth="2.6"/>
    </g>}
  </svg>
}

// The aperture, corners and lip roll change independently; the incisors
// and the visible tongue sit behind the aperture, not on the lip surface.
export function Front({pose}:View){
  const id=useId()
  const {jaw,round,spread,tip}=pose
  const width=78+10*spread-33*round
  const hole=width*(.93-.59*round)
  const h=jaw*(33-9*round)+2*round
  const y=120+7*jaw
  const pad=17+9*round-5*spread
  const top=y-h
  const bottom=y+h
  const opening=`M${-hole} ${y} C${-hole*.85} ${top} ${-hole*.46} ${top} 0 ${top}
   S${hole*.88} ${top} ${hole} ${y}
   C${hole*.89} ${bottom} ${hole*.45} ${bottom} 0 ${bottom}
   S${-hole*.84} ${bottom} ${-hole} ${y}Z`
  return <svg viewBox="0 0 280 210" role="img" aria-label="正面から見た唇とあごの動き">
    <defs>
      <radialGradient id={id+'face'} cx=".45" cy=".34" r=".75">
        <stop stopColor="#ffead7"/><stop offset=".76" stopColor="#ffd6bb"/><stop offset="1" stopColor="#efb692"/>
      </radialGradient>
      <linearGradient id={id+'upper'} x2="0" y2="1">
        <stop stopColor="#ffbea1"/><stop offset=".6" stopColor="#ee9476"/><stop offset="1" stopColor="#cb7158"/>
      </linearGradient>
      <radialGradient id={id+'lower'}>
        <stop stopColor="#ffc0a8"/><stop offset="1" stopColor="#ec896a"/>
      </radialGradient>
      <radialGradient id={id+'depth'}>
        <stop stopColor="#683127"/><stop offset="1" stopColor="#994d39"/>
      </radialGradient>
      <clipPath id={id+'aperture'}><path d={opening}/></clipPath>
    </defs>
    <rect width="280" height="210" fill={'url(#'+id+'face)'}/>
    <g transform="translate(140 -20)">
      <path d="M-44 0 C-48 27 -58 50 -30 56 Q-11 60 0 66 Q14 59 29 56 C57 52 49 29 44 0"
        fill={'url(#'+id+'face)'} stroke="#e7a37e" strokeWidth="1"/>
      {[-1,1].map(side=><g key={side} transform={'scale('+side+' 1)'}>
        <path d="M15 55 C20 44 32 40 36 48 Q35 52 27 51 Q22 50 15 55" fill="#b76e52"/>
        <path d="M9 71 Q10 79 15 83" fill="none" stroke="#f6bfa1" strokeWidth="2"/>
        <path d={`M78 226 Q102 ${212+jaw*16} 143 ${156+jaw*22} L143 232H76Z`} fill="#f0b998" opacity=".48"/>
      </g>)}
      <ellipse cy={bottom+pad+5} rx={width*.56} ry="6" fill="#d99473" opacity=".23"/>
      <path d={`M${-width} ${y} C${-width*.79} ${top-5} ${-width*.39} ${top-pad-10} ${-width*.2} ${top-pad}
        Q0 ${top-pad+6} ${width*.2} ${top-pad} C${width*.42} ${top-pad-10} ${width*.84} ${top-5} ${width} ${y}Z`}
        fill={'url(#'+id+'upper)'} stroke="#df8a6d" strokeWidth=".85"/>
      <path d={`M${-width} ${y} C${-width*.82} ${bottom+7} ${-width*.59} ${bottom+pad+4} 0 ${bottom+pad+4}
        S${width*.85} ${bottom+8} ${width} ${y}Z`} fill={'url(#'+id+'lower)'} stroke="#e08c6e" strokeWidth="1"/>
      <g clipPath={'url(#'+id+'aperture)'}>
        <path d={opening} fill={'url(#'+id+'depth)'}/>
        <ellipse cy={bottom+13-tip*8} rx={45-round*20} ry={24-round*13} fill="#d47763"/>
        <g transform={'translate(0 '+(top+7-17*round)+')'}>
          {[-2,-1,0,1].map(i=><rect key={i} x={i*21} y={-17-Math.abs(i+.5)*2} width="21" height="20" rx="4" fill="#fff6e9" stroke="#e0c3a6" strokeWidth=".8"/>)}
        </g>
      </g>
      <path d={opening} stroke="#a65544" strokeWidth="1.1" fill="none"/>
      {[-1,1].map(side=><path key={side} d={`M${side*hole} ${y} Q${side*width*.88} ${y-2} ${side*width} ${y}`} fill="none" stroke="#b7644e" strokeWidth="1.4"/>)}
      <path d={`M-15 ${bottom+10} q13 4 26 0`} fill="none" stroke="#ffe0cb" strokeWidth="3.3" strokeLinecap="round" opacity=".56"/>
    </g>
  </svg>
}
