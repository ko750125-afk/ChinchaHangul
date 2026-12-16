import { useState, useEffect } from 'react'

// This browser only. Lessons still work when storage is disabled.
export function useSavedIds(name:string){
  const key='chincha:study:v1:'+name
  const [ids,setIds]=useState<number[]>(()=>{
    try {
      const items:unknown=JSON.parse(localStorage.getItem(key)??'[]')
      return Array.isArray(items)?[...new Set<number>(items.filter(n=>Number.isSafeInteger(n) && n>0 && (name==='bookmarks'||n<=(name==='scenes'?12:60))))]:[]
    } catch { return [] }
  })
  useEffect(()=>{
    try { localStorage.setItem(key,JSON.stringify(ids)) }
    catch { /* Private browsing or full storage: keep session progress. */ }
  },[ids,key])
  function mark(id:number,on=true){
    setIds(list=>on ? (list.includes(id)?list:[...list,id]) : list.filter(n=>n!==id))
  }
  return [ids,mark] as const
}
