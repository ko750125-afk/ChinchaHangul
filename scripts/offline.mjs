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
const key=createHash('sha256').update(source)
for(const p of paths) key.update(p).update(readFileSync(p))
const assets=paths.map(p=>'/'+relative('dist',p).split(sep).join('/'))
const config = {cache:'chincha-hangul-spring-'+key.digest('hex').slice(0,12), assets}
writeFileSync('dist/sw.js','const config='+JSON.stringify(config)+'\n'+source)
