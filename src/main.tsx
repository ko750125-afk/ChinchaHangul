import { createRoot } from 'react-dom/client'
import { useEffect, useState } from 'react'
import { Album, BookOpen, Bookmark, House, MessagesSquare, X } from 'lucide-react'
import '@fontsource-variable/noto-sans-jp'
import '@fontsource-variable/noto-sans-kr'
import { CourseIndex, Dashboard, Vocabulary } from './components/pages'
import { Speed } from './components/tools'
import { Classroom } from './components/classroom'
import { SoundLesson } from './components/phonics'
import { labs } from './data/phonics'
import { changes } from './data/changes'
import { KanaGuide } from './components/kana'
import { Speaking } from './components/speaking'
import { Playground } from './components/playground'
import { PuzzleBoard } from './components/puzzle'
import { useVoice } from './hooks/use-voice'
import { samples } from './data/samples'
import { unitTitle } from './data/catalog'
import './base.css'
import './lesson.css'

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
  const [flagged, setFlagged] = useState<number[]>([])
  const [finished, setFinished] = useState<number[]>([])
  const voice = useVoice()
  const {clear} = voice
  const entry = /^lesson\/(\d+)(?:\/(write|talk|sound))?$/.exec(route)
  const no=Number(entry?.[1])
  const sound=Boolean((labs[no]||changes[no]) && (entry?.[2]==='sound'||(!entry?.[2]&&no!==1)))
  const lesson = samples.find(s => s.no === no)
  const course = /^courses(?:\/([1-6]))?$/.exec(route)
  const [spoken, setSpoken] = useState<number[]>([])
  const scene = /^speak(?:\/(\d+))?$/.exec(route)
  const page = navigation.find(n => n.to === (scene?'speak':course||sound?'courses':route)) ?? navigation[0]

  function save(id:number, value:boolean) {
    setFlagged(prev => value ? [...new Set([...prev,id])] : prev.filter(x => x !== id))
  }
  useEffect(() => {
    function navigate(){ visit(currentPage()) }
    window.addEventListener('hashchange',navigate)
    return () => window.removeEventListener('hashchange',navigate)
  },[])
  useEffect(() => {
    window.scrollTo(0,0)
    clear()
    document.title = (lesson||sound ? unitTitle(no) : route==='puzzle'?'ハングルパズル':route==='playground'?'ハングル広場':page.label) + '｜' + siteName
  },[route, no, lesson, sound, page, clear])
  const tools = {voice, flagged, save}
  return <>
    <header className="top"><div className="wrap bar">
      <a href="#home" className="brand"><img width="46" height="46" src="/art/hori-ga-192.png" alt=""/>{siteName}</a>
      <nav aria-label="メインメニュー">
        {navigation.map(({to,label,Icon}) =>
          <a key={to} href={'#'+to} aria-current={(lesson ? 'courses' : page.to)===to?'page':undefined}>
            <Icon size={21} strokeWidth={2.2}/>{label}
          </a>)}
      </nav>
      <Speed voice={voice}/>
    </div></header>
    <KanaGuide><main className="wrap" key={route}>
      {sound ? <SoundLesson no={no} voice={voice}/>
       : lesson ? <Classroom lesson={lesson} start={entry?.[2]} {...tools} complete={() =>
          setFinished(ids => ids.includes(lesson.no) ? ids : [...ids,lesson.no])} />
       : scene ? <Speaking id={Number(scene[1])} voice={voice} spoken={spoken}
           finish={id=>setSpoken(ids=>ids.includes(id)?ids:[...ids,id])}/>
       : route==='playground' ? <Playground voice={voice}/>
       : route==='puzzle' ? <PuzzleBoard voice={voice}/>
       : page.to === 'courses' ? <CourseIndex finished={finished} initial={Number(course?.[1]??1)-1}/>
       : page.to === 'words' || page.to === 'review' ? <Vocabulary {...tools} review={page.to==='review'}/>
       : <Dashboard finished={finished}/>}
    </main></KanaGuide>
    {voice.failed && <button type="button" role="alert" className="notice" onClick={voice.clear}>音声を再生できませんでした。<X size={17}/></button>}
  </>
}
createRoot(document.getElementById('root')!).render(<School/>)
if(import.meta.env.PROD && 'serviceWorker' in navigator){
  void navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).catch(console.warn)
}
