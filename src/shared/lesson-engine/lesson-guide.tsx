import { lazy, Suspense } from 'react'
import type { Voice } from '../audio/use-voice'
import { hasGuide, levelGuides } from './guide-catalog'

const IntroGuide=lazy(()=>import('../../features/step01-hangul/intro-guide').then(m=>({default:m.IntroGuide})))
const ChangeGuide=lazy(()=>import('../../features/step02-pronunciation/change-guide').then(m=>({default:m.ChangeGuide})))
const MiniGuide=lazy(()=>import('../../features/mini-lessons/mini-guide').then(m=>({default:m.MiniGuide})))
const Lecture=lazy(()=>import('../../features/mini-lessons/lecture').then(m=>({default:m.Lecture})))

export type GuideProps={voice:Voice;active:boolean;autoStart?:boolean}
export function LessonGuide({no,...props}:GuideProps & {no:number}){
  if(!hasGuide(no))return null
  const Player=no>=17&&no<=20?ChangeGuide:levelGuides.some(g=>g.no===no)?MiniGuide:Lecture
  return <Suspense key={no} fallback={<p role="status">読み込み中…</p>}>
    {no===1?<IntroGuide {...props}/>:<Player no={no} {...props}/>}
  </Suspense>
}
