export type Point = {x:number;y:number}
const sampleCount = 24
export const distance = (a:Point,b:Point) => Math.hypot(b.x-a.x,b.y-a.y)

// Use the actual SVG so animation, example, and acceptance share one outline.
export function sampleGuide(path:SVGPathElement){
  const length = path.getTotalLength()
  return Array.from({length:sampleCount},(_,i)=>path.getPointAtLength(length*i/(sampleCount-1)))
}

function lengthOf(points:Point[]){
  let length = 0
  for(let i=1;i<points.length;i++) length += distance(points[i-1],points[i])
  return length
}

// Resample by distance so a fast pen and a slow finger get the same leeway.
function resample(points:Point[],length:number){
  const result:Point[] = []
  let segment=1, offset=0
  for(let i=0;i<sampleCount;i++){
    const target = i*length/(sampleCount-1)
    while(segment<points.length-1){
      const size=distance(points[segment-1],points[segment])
      if(offset+size>target) break
      offset+=size
      segment++
    }
    const a=points[segment-1], b=points[segment]
    const t=Math.min(1,(target-offset)/(distance(a,b)||1))
    result.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t})
  }
  return result
}

function coverage(from:Point[],to:Point[],margin:number){
  return from.filter(p=>to.some(q=>distance(p,q)<=margin)).length/from.length
}

function extent(points:Point[],axis:'x'|'y'){
  const values=points.map(p=>p[axis])
  return Math.max(...values)-Math.min(...values)
}

// Distance to the line joining both ends, signed by the side of the bend.
// A round corner is fine, but a diagonal shortcut across ㄱ or ㄴ isn't.
function bend(points:Point[]){
  const a=points[0], b=points[points.length-1]
  const chord=distance(a,b)
  if(!chord) return 0
  return points.reduce((peak,p)=>{
    const offset=((p.x-a.x)*(b.y-a.y)-(p.y-a.y)*(b.x-a.x))/chord
    return Math.abs(offset)>Math.abs(peak) ? offset : peak
  },0)
}

// Coordinates use a 200-unit square. Give long strokes the same proportional
// margins as the kana lesson, but scale down for short vowel bars.
export function followsGuide(points:Point[],guide:Point[]){
  if(points.length<2 || guide.length<2) return false
  const length=lengthOf(guide), drawn=lengthOf(points)
  if(length<1 || drawn<Math.max(7,length*.36) || drawn>length*2.6+20) return false

  const start=guide[0], end=guide[guide.length-1]
  const first=points[0], last=points[points.length-1]
  const chord=distance(start,end)
  if(chord<3){
    // Accept an ㅇ begun anywhere, in either direction, even with a small gap.
    if(distance(first,last)>length*.33) return false
    if(extent(points,'x')<extent(guide,'x')*.42 || extent(points,'y')<extent(guide,'y')*.42) return false
  }else{
    if(distance(first,start)>Math.min(50,18+length*.32)) return false
    if(distance(last,end)>Math.min(59,20+length*.36)) return false
    const progress=(last.x-first.x)*(end.x-start.x)+(last.y-first.y)*(end.y-start.y)
    if(progress<chord*chord*.22) return false
    const curve=bend(guide)
    if(Math.abs(curve)>length*.2){
      if(bend(points)*Math.sign(curve)<Math.abs(curve)*.2) return false
    }else if(progress<distance(first,last)*chord*.38) return false
  }
  const ink=resample(points,drawn)
  const margin=Math.min(36,10+length*.28)
  // Look both ways. A stray scribble must not pass by crossing the target.
  return coverage(guide,ink,margin)>=.52 && coverage(ink,guide,margin)>=.52
}

// Smooth the measured points without replacing the learner's handwriting.
export function penPath(points:Point[]){
  const start=points[0]
  if(!start) return ''
  let d='M'+start.x+' '+start.y
  if(points.length===1) return d+'l0.01 0'
  for(let i=1;i<points.length-1;i++){
    const a=points[i],b=points[i+1]
    const prev=points[i-1]
    const radius=Math.min(8,distance(prev,a)/2,distance(a,b)/2)
    const inT=radius/(distance(prev,a)||1), outT=radius/(distance(a,b)||1)
    d+=' L'+(a.x+(prev.x-a.x)*inT)+' '+(a.y+(prev.y-a.y)*inT)
    d+=' Q'+a.x+' '+a.y+' '+(a.x+(b.x-a.x)*outT)+' '+(a.y+(b.y-a.y)*outT)
  }
  const last=points[points.length-1]
  return d+' L'+last.x+' '+last.y
}
