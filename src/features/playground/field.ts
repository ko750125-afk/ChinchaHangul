import { basics, blocksFor, compose, consonants, deck, type Motif } from '../../shared/hangul/puzzle.ts'

export type Point={x:number;y:number}
export type Piece=Point & {id:number;text:string}
export type Field={pieces:Piece[];selected?:number;collected:Motif[]}
export type Bounds={width:number;height:number;size:number}
export const emptyField:Field={pieces:[],collected:[]}
export const syllable=(s:string)=>s>='가' && s<='힣'
const single=(s:string)=>syllable(s) && (s.charCodeAt(0)-0xac00)%28===0
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
function inside(p:Point){return {x:clamp(p.x),y:clamp(p.y)}}

// The stored positions are fractions of the usable paper. Hit testing uses
// tile widths so the same gesture works on a phone and on a large monitor.
function offset(p:Point,q:Point,b:Bounds){
  const x=(p.x-q.x)*b.width/b.size, y=(p.y-q.y)*b.height/b.size
  return {x,y,d:Math.hypot(x,y)}
}
function join(base:string,extra:string){
  if(consonants.includes(base)&&basics.includes(extra))return compose(base,extra)
  if(basics.includes(base)&&consonants.includes(extra))return compose(extra,base)
  if(single(base)&&consonants.includes(extra)){
    const [l,v]=blocksFor(base)[0].pieces
    return compose(l,v,extra)
  }
  return ''
}

export function magnet(pieces:Piece[],input:Piece,b:Bounds){
  let best:Piece|undefined
  let distance=1.27
  for(const p of pieces){
    if(p.id===input.id || !join(p.text,input.text))continue
    const {x,y,d}=offset(input,p,b)
    if(d>distance)continue
    // Next to an open syllable starts a new letter. On it or underneath
    // adds a final. In particular, 나 + ㅂ to its right must not become 납.
    if(syllable(p.text) && d>.61 && y<Math.abs(x)*.78)continue
    best=p
    distance=d
  }
  return best
}

function vacant(pieces:Piece[],b:Bounds,origin:Point){
  let best=inside(origin)
  let clearance=0
  const step=b.size*1.12
  for(let ring=0;ring<=Math.ceil(Math.max(b.width,b.height)/step);ring++){
    for(let j=-ring;j<=ring;j++)for(let i=-ring;i<=ring;i++){
      if(Math.max(Math.abs(i),Math.abs(j))!==ring)continue
      const pos=inside({x:origin.x+i*step/b.width,y:origin.y+j*step/b.height})
      const gap=Math.min(...pieces.map(p=>offset(pos,p,b).d))
      if(gap>=.93)return pos
      if(gap>clearance){best=pos;clearance=gap}
    }
  }
  return best
}

export function arrange(field:Field,input:Piece,b:Bounds,tap=false){
  const pieces=field.pieces.filter(p=>p.id!==input.id)
  const selected=pieces.find(p=>p.id===field.selected)
  let target=tap?selected:magnet(pieces,input,b)
  // On taps, anticipate the second initial of e.g. 나비. Dragging onto
  // or below 나 always allows 납, including after the picture is gone.
  if(tap && selected && deck.some(c=>c.ko.length===2 && c.ko[0]===selected.text &&
     blocksFor(c.ko)[1].pieces[0]===input.text && !field.collected.includes(c.id))) target=undefined
  const merged=target && join(target.text,input.text)
  const rest=merged?pieces.filter(p=>p!==target):pieces
  const home={x:Math.max(.1,.5-b.size*.56/b.width),y:.5}
  const next=selected?{x:selected.x+b.size*1.12/b.width,y:selected.y}:home
  const pos=merged?target!:tap?next:input
  const place=merged?{x:pos.x,y:pos.y}:vacant(rest,b,pos)
  const placed:Piece={...place,id:target && merged?target.id:input.id,text:merged||input.text}

  // Only the changed tile and its immediate horizontal neighbour count.
  // Identical characters elsewhere on the paper remain untouched.
  const nearby=rest.map(piece=>({piece,...offset(piece,placed,b)}))
    .filter(n=>Math.abs(n.y)<.77 && Math.abs(n.x)<=1.88 && syllable(n.piece.text))
    .sort((a,b)=>a.d-b.d)
  let partner:Piece|undefined
  const found=deck.find(c=>{
    if(field.collected.includes(c.id))return false
    if(c.ko===placed.text)return true
    if(c.ko.length!==2 || !syllable(placed.text))return false
    partner=nearby.find(n=>(n.x<0?n.piece.text+placed.text:placed.text+n.piece.text)===c.ko)?.piece
    return Boolean(partner)
  })
  const state:Field=found?{
    pieces:rest.filter(p=>p!==partner),collected:[...field.collected,found.id]
  }:{pieces:[...rest,placed],selected:placed.id,collected:field.collected}
  return {state,placed,found,partner}
}
