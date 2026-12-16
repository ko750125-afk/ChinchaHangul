import { progress, type Frame, ink, green, orange } from './frame'

function Toast(){
  return <g stroke="#a6642b" strokeLinejoin="round" strokeWidth="2.2">
    <path fill="#d28a47" d="M-20 -5C-34 -28 23 -31 24 -11Q24 -5 19 -2V14Q19 19 14 19H-13Q-20 19 -20 14Z"/>
    <path fill="#ffdfa2" d="M-19 -2 C-38 -28 34 -32 14 -3V13Q14 18 10 18H-14Q-19 18 -19 13Z"/>
    <path stroke="none" fill="#fff3cf" d="M-15 -4C-27 -22 23 -25 10 -4V12Q10 14 8 14H-13Q-15 14 -15 12Z"/>
    <rect x="-8" y="-9" width="13" height="11" rx="3" stroke="#e4ad40" fill="#ffda59" transform="rotate(-12)"/>
    <path d="M-11 6h1m11 2h1" strokeLinecap="round" stroke="#ecbe78"/>
  </g>
}

const groups=[['私は','저는'],['パン','빵'],['食べます','먹어요']]
export function WordOrder(frame:Frame){
  const {ms,step}=frame
  const apart=progress(frame,3540,1000)
  const object=step===3
  const focus=ms<1200?0:ms<2220?1:ms<3330?2:step===2?(ms<12250?0:ms<13750?1:2):step===5?(ms<26630?0:ms<27080?1:2):-1
  return <>
    <g transform={'translate(200 '+(31-3*Number(focus===1))+') rotate('+(-5+5*apart)+')'}><Toast/></g>
    {groups.map(([ja,ko],i)=>{
      const show=progress(frame,6150+i*420)
      const x=200+(i-1)*(95+30*apart)
      const hit=i===focus||object&&i===1
      const fill=hit?'#dcf0e2':'#fff'
      const outline=hit?'#499379':'#dfded3'
      return <g key={ja} transform={'translate('+x+' 0)'}>
        <g opacity={apart}>
          <rect x="-57" y="61" width="114" height="48" rx="12" fill={fill} stroke={outline} strokeWidth="1.5"/>
        </g>
        <text y="84" fill={ink} fontSize="21">{ja}{i===1&&<tspan fill={object?orange:ink}>を</tspan>}</text>
        <g opacity={show} transform={'translate(0 '+((show-1)*32)+')'}>
          <path d="M0 114v15m-5-5 5 5 5-5" stroke={object&&i===1?orange:'#7e9c8a'} fill="none" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"/>
          <rect x="-57" y="135" width="114" height="59" rx="14" fill={hit?'#cbead8':'#eff5ec'} stroke={hit?green:'#d0e0d2'} strokeWidth="1.5"/>
          <text y="163" lang="ko" fill={green} fontSize="28">{ko}{i===1&&<tspan fill={object?orange:green}>을</tspan>}</text>
        </g>
        {i===1 && object && <g stroke={orange} fill="none" strokeWidth="3.5" strokeLinecap="round">
          <path d="M14 100h16M5 183h19" pathLength="1" strokeDasharray="1" strokeDashoffset={1-progress(frame,16900,800)}/>
        </g>}
      </g>
    })}
  </>
}
