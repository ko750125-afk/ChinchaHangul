/* global config */
const resources = new Set(config.assets)
self.addEventListener('install', e=>{
  e.waitUntil((async()=>{
    const target=await caches.open(config.cache)
    await target.addAll(config.assets.map(url=>new Request(url,{cache:'reload'})))
    await self.skipWaiting()
  })())
})
self.addEventListener('activate', e=>{
  e.waitUntil((async()=>{
    const names=await caches.keys()
    for(const name of names){
      // Remove previous versions, including caches from before the rename.
      if((name.startsWith('chincha-hangul-') || name.startsWith('hangul-biyori-')) && name!==config.cache) await caches.delete(name)
    }
    await self.clients.claim()
  })())
})
async function respond(req,url){
  const cache=await caches.open(config.cache)
  const res=await cache.match(url)
  if(!res) return fetch(req)
  const range=req.headers.get('range')
  if(!range || !url.endsWith('.mp3')) return res
  const match=/^bytes=(\d+)-(\d*)$/.exec(range)
  if(!match) return res
  const file=await res.blob()
  const start=Number(match[1])
  const end=match[2]? Math.min(Number(match[2])+1,file.size) : file.size
  if(start>=end) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+file.size}})
  return new Response(file.slice(start,end,'audio/mpeg'),{status:206,headers:{
    'Content-Range':'bytes '+start+'-'+(end-1)+'/'+file.size,
    'Content-Length':String(end-start),'Accept-Ranges':'bytes'
  }})
}
self.addEventListener('fetch',e=>{
  const req=e.request
  const url=new URL(req.url)
  if(req.method!=='GET' || url.origin!==location.origin) return
  const file=url.pathname==='/'?'/index.html':url.pathname
  if(resources.has(file)) e.respondWith(respond(req,file))
})
