import type { StudyLesson } from '../shared/types/lesson'
import { words } from './samples'
import { courseKey } from '../shared/audio/course-key'

const modules=import.meta.glob<StudyLesson>('../features/step*/lessons/lesson-*.ts',{eager:true,import:'default'})
export const lessons=Object.values(modules).sort((a,b)=>a.no-b.no)

export function wordId(ko:string,ja:string){
  const original=words.find(w=>w.ko===ko && w.ja===ja)
  return original?.id ?? 100+parseInt(courseKey(ko+'|'+ja).slice(7),36)
}

export const dictionary=new Map<number,{id:number;ko:string;ja:string;no:number;levels:Set<number>}>()
for(const lesson of lessons) for(const [ko,ja] of lesson.words){
  const id=wordId(ko,ja)
  const current=dictionary.get(id)
  const level=Math.ceil(lesson.no/10)
  if(current)current.levels.add(level)
  else dictionary.set(id,{id,ko,ja,no:lesson.no,levels:new Set([level])})
}
