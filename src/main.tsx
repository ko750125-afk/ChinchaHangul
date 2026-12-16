import { createRoot } from 'react-dom/client'
import { lazy, Suspense, useEffect, useState } from 'react'
import { Album, BookOpen, Bookmark, House, MessagesSquare, X } from 'lucide-react'
import '@fontsource-variable/noto-sans-jp'
import '@fontsource-variable/noto-sans-kr'
import { CourseIndex, Dashboard, LevelLessons } from './components/pages'
import { Vocabulary } from './features/vocabulary/vocabulary'
import { Study } from './shared/lesson-engine/study'
import { lessons } from './data/course'
import { useSavedIds } from './shared/progress/use-saved-ids'
import { Speed } from './shared/ui/tools'
import { KanaGuide } from './shared/ui/kana'
import { Playground } from './features/playground/playground'
import { PuzzleBoard } from './features/puzzle/puzzle'
import { useVoice } from './shared/audio/use-voice'
import { courses, unitHeading } from './data/catalog'
import './base.css'
import './shared/lesson-engine/lesson.css'

const Speaking=lazy(()=>import('./features/speaking/speaking').then(({Speaking})=>({default:Speaking})))
const siteName = 'チンチャハングル'
const navigation = [
  {to:'home', label:'ホーム', Icon:House},
  {to:'speak', label:'会話', Icon:MessagesSquare},
  {to:'courses', label:'コース', Icon:BookOpen},
  {to:'words', label:'単語帳', Icon:Album},
  {to:'review', label:'復習', Icon:Bookmark},
]

function currentPage() { return location.hash.slice(1) || 'home' }

export function School(){
  const [route, visit] = useState(currentPage)
  const [flagged, save] = useSavedIds('bookmarks')
  const [finished, finish] = useSavedIds('lessons')
  const [missed, mark] = useSavedIds('missed')
  const voice = useVoice()
  const {clear} = voice
  const entry = /^lesson\/(\d+)(?:\/(write|talk|sound|practice|check|words|dialogue))?$/.exec(route)
  const no=Number(entry?.[1])
  const study = lessons.find(s=>s.no===no)
  const course = /^courses(?:\/([1-6]))?$/.exec(route)
  const level=Number(course?.[1]??0)
  const [spoken, setSpoken] = useSavedIds('scenes')
  const scene = /^speak(?:\/(\d+))?$/.exec(route)
  const page = navigation.find(n => n.to === (scene?'speak':course||study?'courses':route)) ?? navigation[0]

  useEffect(() => {
    function navigate(){ visit(currentPage()) }
    window.addEventListener('hashchange',navigate)
    return () => window.removeEventListener('hashchange',navigate)
  },[])
  useEffect(() => {
    window.scrollTo(0,0)
    clear()
    document.title = (study ? unitHeading(no).title : level ? courses[level-1].name : route==='puzzle'?'ハングルパズル':route==='playground'?'ハングル広場':page.label) + '｜' + siteName
  },[route, no, study, level, page, clear])
  const tools = {voice, flagged, save}
  const brand=<><img width="46" height="46" src="/art/hori-ga-192.png" alt=""/>{siteName}</>
  return <>
    <header className="top"><div className="wrap bar">
      {route==='home'?<span className="brand">{brand}</span>:<a href="#home" className="brand">{brand}</a>}
      <nav aria-label="メインメニュー">
        {navigation.map(({to,label,Icon}) =>
          <a key={to} href={'#'+to} aria-current={page.to===to?'page':undefined}>
            <Icon size={21} strokeWidth={2.2}/>{label}
          </a>)}
      </nav>
      <Speed voice={voice}/>
    </div></header>
    <KanaGuide><main className="wrap" key={study && ['write','talk','practice','sound'].includes(entry?.[2]??'')?'lesson/'+no:route}>
      {study ? <Study lesson={study} {...tools} start={entry?.[2]} complete={()=>finish(no)} done={finished.includes(no)}
          review={on=>mark(no,on)}/>
       : scene ? <Suspense fallback={<p>読み込み中…</p>}><Speaking id={Number(scene[1])} voice={voice} spoken={spoken}
           finish={setSpoken}/></Suspense>
       : route==='playground' ? <Playground voice={voice}/>
       : route==='puzzle' ? <PuzzleBoard voice={voice}/>
       : level ? <LevelLessons finished={finished} level={level} voice={voice}/>
       : page.to === 'courses' ? <CourseIndex finished={finished}/>
       : page.to === 'words' || page.to === 'review' ? <Vocabulary {...tools} missed={missed} review={page.to==='review'}/>
       : <Dashboard finished={finished}/>}
    </main></KanaGuide>
    {voice.failed && <button type="button" role="alert" className="notice" onClick={voice.clear}>音声を再生できませんでした。<X size={17}/></button>}
  </>
}
createRoot(document.getElementById('root')!).render(<School/>)
if(import.meta.env.PROD && 'serviceWorker' in navigator){
  void navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).catch(console.warn)
}
