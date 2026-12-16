import type { Motif } from '../../shared/hangul/puzzle'

// All parts share the same 160 × 144 stage. Hinges and feet move independently.
function Smile({x,y,size=1}:{x:number;y:number;size?:number}){
  return <g transform={'translate('+x+' '+y+') scale('+size+')'} stroke="none">
    <ellipse cx="-22" cy="6" rx="6" ry="3.6" fill="#f18e83" opacity=".76"/>
    <ellipse cx="22" cy="6" rx="6" ry="3.6" fill="#f18e83" opacity=".76"/>
    <g className="peepers" fill="#3c302d">
      {[-15,15].map(at=><g key={at}><ellipse cx={at} rx="3.5" ry="4.8"/><circle cx={at-1} cy="-1.9" r="1.3" fill="white"/></g>)}
    </g>
    <path d="M-4 4 Q0 10 4 4" fill="none" stroke="#543830" strokeWidth="2.5"/>
  </g>
}

function Butterfly(){
  return <>
    {[-1,1].map(side=><g key={side} transform={'translate(80 0) scale('+side+' 1)'}>
      <g className="wing">
        <path fill="#f29c53" d="M4 83 C0 117 34 142 49 117 Q63 96 44 76Z"/>
        <path fill="#ffcf6b" stroke="none" d="M14 92 Q52 80 44 107 T14 92"/>
        <path fill="#f39958" d="M7 82 C-3 35 52 4 66 28 C83 68 49 98 7 82Z"/>
        <path fill="#ffcf68" stroke="none" d="M14 76 C14 46 53 21 60 32 Q73 76 14 76"/>
        <path d="M52 33 Q38 37 33 46" stroke="#fff2bf" strokeWidth="5" fill="none"/>
        <circle cx="45" cy="60" r="10" stroke="none" fill="#f58266"/>
        <circle cx="46" cy="59" r="6" stroke="none" fill="#fff8d5"/>
        <circle cx="33" cy="106" r="5" stroke="none" fill="#fff8d5"/>
      </g>
    </g>)}
    <path fill="#8d7051" d="M67 77 Q61 115 80 122 Q99 115 93 77Z"/>
    <path d="M70 99 Q80 102 90 99 M72 110 Q80 113 88 110" stroke="#ffd57c" fill="none" strokeWidth="5"/>
    <g className="nod">
      <path d="M74 51 Q75 30 63 22 M86 51 Q85 30 97 22" fill="none"/>
      <circle cx="62" cy="21" r="5" fill="#c98658"/><circle cx="98" cy="21" r="5" fill="#c98658"/>
      <path d="M80 41 C122 41 124 96 80 96 C36 96 38 41 80 41Z" fill="#fff1bc"/>
      <path d="M66 52 Q71 49 78 49" fill="none" stroke="white" strokeWidth="4"/>
      <Smile x={80} y={68} size={.91}/>
    </g>
  </>
}

function Tree(){
  return <>
    <path fill="#bf8051" d="M70 78 Q72 117 56 130 Q64 134 75 129 Q81 140 87 129 Q102 136 106 130 Q90 114 92 78Z"/>
    <path d="M80 114 V95 M88 117 L85 111" fill="none" stroke="#925536"/>
    <g className="crown">
      <path fill="#65aa70" stroke="#365a40" d="M43 101 C4 103 4 59 28 53 Q24 27 55 26 C64 3 104 2 111 31 Q141 32 135 60 C166 81 134 117 109 103 Q82 122 59 100Q52 105 43 101"/>
      <path fill="#97ce76" stroke="none" d="M21 79 Q13 61 36 57 Q29 28 60 32 C67 6 103 16 105 37 Q136 35 129 65 Q149 83 115 92 Q101 81 91 95 Q61 107 54 89 Q33 100 21 79"/>
      <path d="M43 48 Q46 36 57 39 M67 29 Q73 21 83 22" strokeWidth="6" stroke="#cde995" fill="none"/>
      <Smile x={80} y={70}/>
      {[[40,69],[102,39],[120,79]].map(([x,y])=><g key={x} transform={'translate('+x+' '+y+')'}>
        <g className="apple"><path d="M0 0 L4 -12" fill="none" strokeWidth="2"/>
        <circle r="8" strokeWidth="2" stroke="#ae5434" fill="#f48759"/><circle cx="-2.5" cy="-3" r="2" stroke="none" fill="#fff0d6"/></g>
      </g>)}
    </g>
  </>
}

function Duck(){
  return <>
    <g className="feet" stroke="#a25d2f" fill="#faa343">
      <path d="M70 108 Q73 134 56 128 L44 124 Q41 112 70 108"/>
      <path d="M89 108 Q83 132 100 128 L115 123 Q115 114 89 108"/>
    </g>
    <path d="M77 72 Q100 72 119 91 Q130 94 143 81 Q147 119 105 124 C29 141 21 85 77 72Z" fill="#f3ba45"/>
    <path d="M49 95 Q64 83 98 105 Q116 122 76 123 Q40 118 49 95" fill="#fff0b6" stroke="none"/>
    <path className="flipper" d="M86 91 Q92 75 129 97 Q121 112 106 111 Q81 109 86 91Z" fill="#ffe184"/>
    <g className="nod">
      <path fill="#ffde66" d="M54 30 Q44 12 60 20 Q58 3 77 26 C115 26 129 100 67 99 C11 99 12 42 54 30Z"/>
      <path d="M39 50 Q43 42 50 40" fill="none" stroke="#fff4b0" strokeWidth="6"/>
      <Smile x={62} y={63} size={1.34}/>
      <path d="M46 76 Q60 64 76 76 Q62 92 46 76Z" stroke="#b26a31" fill="#ff9c47" strokeWidth="2.5"/>
    </g>
  </>
}

function Moon(){
  return <g className="moon">
    <path stroke="#c87f35" fill="#ffc853" d="M98 16 C35 -5 1 82 54 119 Q111 152 137 86 Q98 102 79 69 Q62 35 98 16Z"/>
    <path fill="#ffe88b" stroke="none" d="M81 19 C21 25 19 107 77 117 Q113 121 127 96 Q84 104 68 66 Q57 35 81 19"/>
    <path d="M40 54 Q44 38 58 31" fill="none" stroke="#fff9da" strokeWidth="6"/>
    <Smile x={58} y={77} size={.84}/>
    <path className="moon-star" d="M113 27 L121 41 L138 44 L126 56 L128 72 L113 65 L98 72 L101 56 L89 44 L106 41Z" fill="#ffe079" stroke="#c47d36"/>
    <path stroke="white" d="M104 47 L111 44"/>
  </g>
}

function Water(){
  return <>
    <path fill="#67b8e9" stroke="#326789" d="M80 10 C63 38 28 60 32 91 C37 145 123 146 128 91 C132 60 95 38 80 10Z"/>
    <path fill="#a1e6f8" stroke="none" d="M79 21 C61 51 31 67 41 97 C62 139 144 97 112 61Z"/>
    <path stroke="#f5ffff" strokeWidth="8" fill="none" d="M54 66 Q57 59 65 53"/>
    <Smile x={81} y={85} size={1.25}/>
    {[[32,38,8],[136,59,6],[122,26,4]].map(([x,y,r])=><circle className="bubble" key={x} cx={x} cy={y} r={r} fill="#d9f7ff" stroke="#6db3d1" strokeWidth="2.5"/>)}
  </>
}

function Bear(){
  return <>
    <g fill="#b87c52">
      <ellipse cx="80" cy="100" rx="35" ry="31"/>
      <circle cx="48" cy="104" r="13"/>
      <g className="paw"><path d="M107 100 Q139 91 131 72 Q125 61 115 73 L99 87Z"/>
        <circle cx="122" cy="79" r="5" fill="#ffcc99" stroke="none"/></g>
      <ellipse cx="80" cy="106" rx="21" ry="20" fill="#ffe3b6" stroke="none"/>
      <g className="feet"><ellipse cx="55" cy="119" rx="15" ry="14"/><ellipse cx="105" cy="119" rx="15" ry="14"/></g>
    </g>
    <g className="nod">
      {[40,120].map(x=><g key={x}><circle cx={x} cy="35" r="17" fill="#c48b5b"/><circle cx={x} cy="35" r="9" fill="#f3b28b" stroke="none"/></g>)}
      <path d="M80 19 C16 19 6 97 80 97 C154 97 144 19 80 19Z" fill="#d99c68"/>
      <path d="M51 36 Q58 30 66 30" stroke="#ecc18a" strokeWidth="6"/>
      <ellipse cx="80" cy="70" rx="19" ry="15" fill="#ffe3bc" stroke="none"/>
      <Smile x={80} y={61} size={1.25}/>
      <ellipse cx="80" cy="64" rx="6" ry="4" fill="#493227" stroke="none"/>
    </g>
  </>
}

function Door(){
  return <>
    <path fill="#e2b378" d="M30 126 V58 A50 46 0 0 1 130 58 V126Z"/>
    <path fill="#5e9084" d="M41 126 V59 A39 36 0 0 1 119 59 V126Z"/>
    <g className="open-door">
      <path fill="#84c6b2" d="M41 126 V59 A39 36 0 0 1 119 59 V126Z"/>
      <path d="M57 47 Q79 20 103 47 L102 53 H57Z" fill="#fff0b8" strokeWidth="3"/>
      <path d="M80 36 V52 M53 104 H106 V116 H53Z" fill="none" strokeWidth="2.5"/>
      <Smile x={81} y={72} size={1.1}/>
      <circle cx="105" cy="91" r="6" fill="#ffd062" strokeWidth="2"/>
    </g>
    <path fill="#bd8052" d="M23 124 H136 V132 H23Z"/>
    <path className="door-glow" fill="#fff4c4" stroke="none" d="M96 49 Q96 65 112 65 Q96 65 96 81 Q96 65 80 65 Q96 65 96 49"/>
  </>
}

function Bag(){
  return <>
    <path strokeWidth="10" d="M62 38 V22 Q81 5 98 22 V38" fill="none"/>
    <path fill="#c74f3e" d="M36 76 C3 62 7 119 37 115 H124 C157 116 156 60 125 79Z"/>
    <rect x="30" y="29" width="100" height="100" rx="24" fill="#e57653"/>
    <rect x="45" y="87" width="70" height="33" rx="9" fill="#ffb35c"/>
    <path d="M47 97 H112 M55 97 V105" strokeWidth="3" fill="none"/>
    <g className="flap">
      <path fill="#f89367" d="M28 61 Q25 24 56 24 H103 Q134 24 132 61 V71 Q79 87 28 71Z"/>
      <path fill="none" stroke="#ffc799" strokeWidth="5" d="M41 46 Q44 36 57 36"/>
      <Smile x={80} y={54} size={1.18}/>
      <rect x="71" y="70" width="18" height="16" rx="4" fill="#ffd85f" strokeWidth="2.5"/>
    </g>
  </>
}

const drawings = {butterfly:Butterfly,tree:Tree,duck:Duck,moon:Moon,water:Water,bear:Bear,door:Door,bag:Bag}
export function Picture({motif}:{motif:Motif}){
  const Drawing=drawings[motif]
  return <svg className={'toy toy-'+motif} viewBox="0 0 160 144" stroke="#664834" strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><Drawing/></svg>
}

export function Landscape({pond,night}:{pond:boolean;night:boolean}){
  return <svg className="landscape" viewBox="0 0 640 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <g fill="#fff" opacity=".82">
      <path d="M89 67 Q75 54 102 50 C104 31 135 31 141 51 Q165 45 165 61 H178 Q193 65 182 70H89Z"/>
      <path d="M396 48 Q384 40 405 36 Q408 18 427 25 L433 33 Q454 29 457 43 Q477 41 471 49Z"/>
      <path d="M532 79 Q519 68 541 66 Q555 44 570 65 Q595 65 594 79Z"/>
    </g>
    <path d="M0 94 Q64 124 141 87 Q176 72 235 117 Q293 154 382 108 Q432 81 480 100 Q597 155 640 76 V200 H0Z" fill="#b4dcd1"/>
    <path d="M0 117 Q99 92 173 130 Q263 179 390 122 Q524 65 640 128 V200 H0Z" fill="#90c7aa"/>
    {[[70,124],[118,128],[464,123],[501,123],[558,138],[194,149]].map(([x,y])=><g key={x} transform={'translate('+x+' '+y+')'}>
      <ellipse cy="-19" rx="11" ry="22" fill="#6ba987"/><path d="M0 -19 V5" stroke="#578a69" strokeWidth="3" strokeLinecap="round"/>
    </g>)}
    <path d="M0 145 Q120 108 230 142 T467 134 Q531 115 640 145 V200 H0Z" fill={pond?'#9ed8de':'#c4df9d'}/>
    <path d="M0 168 Q113 138 250 166 T493 154 Q590 130 640 174 V200 H0Z" fill={pond?'#79c3ce':'#a5d290'}/>
    {pond?<path d="M130 149h49m10 0h12m194 7h36m17 10h33m-21-25h29M97 185h42m367-8h46" stroke="white" opacity=".7" strokeLinecap="round" strokeWidth="4"/>:
    [[86,156],[161,178],[212,153],[429,177],[477,152],[545,172]].map(([x,y],i)=><g key={x} transform={'translate('+x+' '+y+')'}>
      <path d="M0 12 V0 M0 10 Q-10 2 -8 8L0 11" stroke="#6da677" fill="#6da677" strokeWidth="2"/>
      {[0,72,144,216,288].map(a=><ellipse key={a} cy="-4" rx="3" ry="4" transform={'rotate('+a+')'} fill={i%2?'#fff6d8':'#fff'}/>)}
      <circle r="3" fill="#f3ad42"/>
    </g>)}
    {night && <rect width="640" height="200" fill="#263869" opacity=".61"/>}
  </svg>
}
