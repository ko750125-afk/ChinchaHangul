/* global config */
// One cache per format. Key files by content so a text edit does not download
// the same fonts, illustrations and recordings again.
const resources=new Map(Object.entries(config.assets))
const voices=[...resources.keys()].filter(path=>path.startsWith('/voice/'))
const keyFor=path=>path+'?rev='+resources.get(path)
const pending=new Map()
async function save(cache,path){
  if(!pending.has(path)){
    const task=async()=>{
      // Vite hashes these filenames. Reuse the first page's HTTP cache where possible.
      const response=await fetch(path,{cache:path.startsWith('/assets/')?'force-cache':'reload'})
      if(response.status!==200)throw new Error('Cannot load '+path)
      await cache.put(keyFor(path),response)
    }
    pending.set(path,task().finally(()=>pending.delete(path)))
  }
  return pending.get(path)
}
async function missing(cache,paths){
  const saved=new Set((await cache.keys()).map(request=>request.url))
  return paths.filter(path=>!saved.has(new URL(keyFor(path),self.location.origin).href))
}
async function download(cache,paths,update){
  const total=paths.length
  let completed=0,aborted=false
  async function worker(){
    while(!aborted && paths.length){
      const next=paths.pop()
      if(!next)break
      try{
        await save(cache,next)
      }catch(err){
        aborted=true
        throw err
      }
      completed++
      if(update && completed%25===0)update(total-completed)
    }
  }
  await Promise.all(Array.from({length:10},worker))
}
self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const cache=await caches.open(config.cache)
    // Keep the offline lesson shell. Fetch CJK font ranges only when the page uses them.
    await download(cache,await missing(cache,config.core))
    await self.skipWaiting()
  })())
})
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    const cache=await caches.open(config.cache)
    for(const req of await cache.keys()){
      const url=new URL(req.url)
      if(url.pathname+url.search!==keyFor(url.pathname))await cache.delete(req)
    }
    for(const name of await caches.keys()){
      if((name.startsWith('chincha-hangul-') || name.startsWith('hangul-biyori-')) && name!==config.cache)await caches.delete(name)
    }
    await self.clients.claim()
  })())
})
let saving
self.addEventListener('message',e=>{
  if(!['voice-status','voice-save'].includes(e.data))return
  e.waitUntil((async()=>{
    const cache=await caches.open(config.cache)
    function status(left,error=false){
      return {type:'voices',count:voices.length-left,total:voices.length,mb:config.voiceMB,busy:!!saving,error}
    }
    const broadcast=async(left,error)=>{
      const clients=await self.clients.matchAll()
      clients.forEach(client=>client.postMessage(status(left,error)))
    }
    const paths=await missing(cache,voices)
    if(e.data==='voice-status'||saving||!paths.length){
      e.source?.postMessage(status(paths.length))
      return
    }
    saving=download(cache,paths,left=>{void broadcast(left)})
    await broadcast(paths.length)
    let failed=false
    try{await saving}catch{failed=true}
    saving=null
    await broadcast((await missing(cache,voices)).length,failed)
  })())
})
async function respond(req,path){
  const cache=await caches.open(config.cache)
  const key=keyFor(path)
  let res=await cache.match(key)
  if(!res){
    // Store a complete clip once, even when the player requests a byte range.
    try{
      await save(cache,path)
      res=await cache.match(key)
    }catch{return fetch(req)}
  }
  if(!res)return fetch(req)
  const range=req.headers.get('range')
  if(!range || !path.endsWith('.mp3')) return res
  const match=/^bytes=(\d+)-(\d*)$/.exec(range)
  if(!match) return res
  const file=await res.blob()
  const start=Number(match[1])
  const end=match[2]? Math.min(Number(match[2])+1,file.size) : file.size
  if(start>=end||start>=file.size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+file.size}})
  return new Response(file.slice(start,end,'audio/mpeg'),{status:206,headers:{
    'Content-Range':'bytes '+start+'-'+(end-1)+'/'+file.size,
    'Content-Length':String(end-start),'Accept-Ranges':'bytes'
  }})
}
self.addEventListener('fetch',e=>{
  const req=e.request
  const url=new URL(req.url)
  if(req.method!=='GET' || url.origin!==location.origin)return
  const file=url.pathname==='/'?'/index.html':url.pathname
  if(resources.has(file))e.respondWith(respond(req,file))
})
