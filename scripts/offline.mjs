import { checkAsset,checkInstall,installAsset,streamedEpisode } from './asset-budget.mjs'
import clips from './motion-clips.json' with {type:'json'}
import { courseKey } from '../src/shared/audio/course-key.ts'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join, relative, sep } from 'node:path'

function contents(folder) {
  return readdirSync(folder,{withFileTypes:true}).flatMap(d=>{
    const path=join(folder,d.name)
    return d.isDirectory()?contents(path):[path]
  })
}
const paths=contents('dist').filter(p=>!p.endsWith('sw.js')).sort()
const source=readFileSync('scripts/service-worker.js','utf8')
const demos=Object.keys(clips).map(text=>'/voice/'+courseKey(text)+'.mp3')
const assets={}
const core=[]
let voiceBytes=0,initialBytes=0,initialFiles=0
for(const p of paths){
  const id='/'+relative('dist',p).split(sep).join('/')
  if(streamedEpisode(id)) continue
  const data=readFileSync(p)
  checkAsset(id,data.length)
  assets[id]=createHash('sha256').update(data).digest('hex').slice(0,20)
  if(id.startsWith('/voice/'))voiceBytes+=data.length
  if(installAsset(id,demos)){
    core.push(id)
    initialBytes+=data.length
    initialFiles++
  }
}
checkInstall(initialBytes)
const config={cache:'chincha-hangul-content-1',assets,core,voiceMB:(voiceBytes/1e6).toFixed(1)}
writeFileSync('dist/sw.js','const config='+JSON.stringify(config)+'\n'+source)
console.log('Initial offline assets:',initialFiles,'files,',initialBytes,'bytes. Korean audio on demand:',voiceBytes,'bytes.')
