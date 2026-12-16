import { blocksFor } from '../../shared/hangul/puzzle.ts'
import { examples } from './changes.ts'

// Coordinates refer to consonants in the first and second syllables only.
// Each decision is attached to a reviewed example, not a rule for arbitrary words.
type Action='carry'|'tail'|'onset'|'combine'|'drop'
function scene(word:string,action:Action,cue:string,caption:string){
  const item=examples.find(e=>e.ko===word)!
  return {...item,action,cue,caption}
}
export const demonstrations:Record<number,ReturnType<typeof scene>[]>={
  17:[
    scene('먹어요','carry','먹 の下の ㄱ を見ましょう。','次の 어 の頭で ㄱ を発音します。'),
    scene('옷이','carry','옷 の下にあるのは ㅅ です。','ㅅ が次の 이 につながり、시 と聞こえます。'),
    scene('앉아요','carry','ㄵ のうち、ㄴ はそのまま残ります。','後ろの ㅈ だけが 아 につながります。'),
    scene('읽어요','carry','ㄺ のうち、ㄹ はそのまま残ります。','後ろの ㄱ だけが 어 につながります。')
  ],
  18:[
    scene('국물','tail','국 の ㄱ のすぐ後ろは ㅁ です。','舌の奥をつけたまま鼻に響かせ、ㅇ の音に。'),
    scene('설날','onset','설 の ㄹ に、날 の ㄴ が続きます。','舌先をつけたまま、次の ㄴ も ㄹ の音に。')
  ],
  19:[
    scene('학교','onset','학 の ㄱ で息をいったん止めます。','次の ㄱ は息を強く出さず、ㄲ の音に。'),
    scene('축하','combine','축 の下にある ㄱ と、次の ㅎ に注目。','二つが合わさり、息の強い ㅋ になります。')
  ],
  20:[
    scene('같이','combine','같 の下にある ㅌ の後ろは 이 です。','ここでは ㅌ と 이 がつながり、치 と聞こえます。'),
    scene('좋아요','drop','좋 の下にある ㅎ に注目しましょう。','母音で始まる 아요 の前で、ㅎ の音が消えます。')
  ]
}
export type Demonstration=ReturnType<typeof scene>
type Piece={letter:string;x:number;y:number;w:number;h:number}
const clusters:Record<string,string>={'ㄵ':'ㄴㅈ','ㄺ':'ㄹㄱ'}

export function layout(word:string){
  const pieces:Record<string,Piece>={}
  const cells=blocksFor(word).map(({pieces:[c,v,t],stacked},i)=>{
    const x=183+(i-(word.length-1)/2)*117
    function put(slot:string,letter:string,dx:number,y:number,w:number,h:number){
      pieces[i+slot]={letter,x:x+dx,y,w,h}
    }
    if(stacked){
      put('c',c,0,t?35:46,51,t?32:42)
      put('v',v,0,t?74:100,76,t?21:34)
    }else{
      const wide=v!=='ㅣ'
      put('c',c,wide?-19:-14,t?53:73,wide?36:44,t?42:56)
      put('v',v,wide?25:32,t?52:73,wide?24:0,t?66:90)
    }
    if(t){
      const cluster=clusters[t]
      if(cluster){
        put('t',cluster[0],-20,111,26,27)
        put('last',cluster[1],20,111,26,27)
      }else put('t',t,0,111,55,t==='ㅎ'?34:27)
    }
    return x
  })
  return {pieces,cells}
}
export function motionPlan({ko,reading,action}:Demonstration){
  const {cells,pieces:from}=layout(ko)
  const {pieces:to}=layout(reading)
  const tail=from['0last']?'0last':'0t'
  const shift=action==='carry'||action==='combine'
  const target=action==='tail'?tail:'1c'
  const parts=Object.entries(from).map(([id,piece])=>{
    const moving=shift && id===tail
    const exit=shift && id==='1c' || action==='drop' && id===tail
    const next=moving?target:id
    const highlight=shift||action==='drop'?id===tail:id===target
    return {id,piece,end:exit?piece:to[next],exit,moving,highlight}
  })
  return {cells,parts}
}
