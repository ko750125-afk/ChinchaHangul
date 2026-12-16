import { strict as assert } from 'node:assert'
import { followsGuide, penPath } from '../src/shared/hangul/tracing.ts'

// Equal-length guide samples, as returned by the writing pad.
const line=(a,b)=>Array.from({length:12},(_,i)=>({
  x:a[0]+(b[0]-a[0])*i/11, y:a[1]+(b[1]-a[1])*i/11
}))
const corner=[...line([47,51],[153,49]),...line([153,49],[152,153])]
const bar=line([137,92],[175,90])
const loop=Array.from({length:24},(_,i)=>({
  x:68+30*Math.sin(2*Math.PI*i/23), y:82-22*Math.cos(2*Math.PI*i/23)
}))
const examples=[
  ['ㄱ slightly off',corner,[[58,43],[160,49],[155,145]],true],
  ['ㄱ rounded',corner,[[45,36],[114,47],[132,56],[148,86],[140,120]],true],
  ['ㄱ without bend',corner,[[61,44],[158,153]],false],
  ['ㄱ bent the other way',corner,[[47,51],[50,152],[152,153]],false],
  ['ㅏ quick flick',bar,[[146,103],[168,97]],true],
  ['ㅏ slanted',bar,[[130,83],[178,102]],true],
  ['ㅏ tap',bar,[[137,92]],false],
  ['ㅏ jitter',bar,[[137,92],[139,94],[140,91]],false],
  ['ㅏ wrong direction',bar,[[172,91],[157,90],[139,90]],false],
  ['ㅏ vertical',bar,[[138,79],[148,108]],false],
  ['ㅏ elsewhere',bar,[[30,30],[78,31]],false],
  ['ㅇ incomplete, started at side',loop,[[42,90],[57,104],[84,101],[100,81],[85,61],[54,63],[42,74]],true],
  ['ㅇ flat line',loop,[[41,81],[100,82]],false],
]
for(const [label,guide,coords,expected] of examples){
  const points=coords.map(([x,y])=>({x,y}))
  assert.equal(followsGuide(points,guide),expected,label)
  assert.doesNotMatch(penPath(points),/NaN|Infinity/)
}
assert.equal(followsGuide([],corner),false)
assert.equal(followsGuide(corner,[]),false)
assert.equal(penPath([]),'')
console.log(examples.length+' handwriting examples and empty-input checks OK')
