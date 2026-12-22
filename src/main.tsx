import { createRoot } from 'react-dom/client'
import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { Album, BookOpen, Bookmark, House, MessagesSquare, RotateCcw, X } from 'lucide-react'
import '@fontsource-variable/noto-sans-jp'
import '@fontsource-variable/noto-sans-kr'
import { CourseIndex, Dashboard, LevelLessons } from './components/pages'
import { lessons } from './data/course'
import { useSavedIds } from './shared/progress/use-saved-ids'
import type { ProgressSnapshot } from './shared/progress/progress-backup'
import { useSrs } from './shared/progress/use-srs'
import { useStreak } from './shared/progress/streak'
import { Speed } from './shared/ui/tools'
import { KanaGuide } from './shared/ui/kana'
import { PuzzleBoard } from './features/puzzle/puzzle'
import { useVoice } from './shared/audio/use-voice'
import { courses, unitHeading } from './data/catalog'
import './base.css'
import './shared/lesson-engine/lesson.css'

const Study=lazy(()=>import('./shared/lesson-engine/study').then(({Study})=>({default:Study})))
const Vocabulary=lazy(()=>import('./features/vocabulary/vocabulary').then(({Vocabulary})=>({default:Vocabulary})))
const Speaking=lazy(()=>import('./features/speaking/speaking').then(({Speaking})=>({default:Speaking})))
const Specials=lazy(()=>import('./features/specials/specials').then(({Specials})=>({default:Specials})))
const DailyReview=lazy(()=>import('./features/review/daily-review').then(({DailyReview})=>({default:DailyReview})))
const PlacementTest=lazy(()=>import('./features/placement/placement').then(({PlacementTest})=>({default:PlacementTest})))
const Playground=lazy(()=>import('./features/playground/playground').then(({Playground})=>({default:Playground})))
const siteName = 'チンチャハングル'

class ChunkBoundary extends Component<{ children: ReactNode; routeKey: string }, { failed: boolean }> {
  state = { failed: false }
  componentDidUpdate(prev: { routeKey: string }) {
    if (prev.routeKey !== this.props.routeKey && this.state.failed) {
      this.setState({ failed: false })
    }
  }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    try {
      const key = 'chincha:chunk-reload'
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1')
        location.reload()
      }
    } catch {
      /* ignore sessionStorage restriction */
    }
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="empty" role="alert">
        <h2>新しいバージョンが公開されました</h2>
        <p>画面を再読み込みすると最新の状態で続きから学習できます。</p>
        <button
          type="button"
          className="primary"
          onClick={() => {
            try {
              sessionStorage.removeItem('chincha:chunk-reload')
            } catch {
              /* ignore */
            }
            location.reload()
          }}
        >
          <RotateCcw size={18} />
          再読み込みする
        </button>
      </div>
    )
  }
}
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
  const [flagged, save, replaceBookmarks] = useSavedIds('bookmarks')
  const [finished, finish, replaceFinished] = useSavedIds('lessons')
  const [missed, mark, replaceMissed] = useSavedIds('missed')
  const srs = useSrs(finished, missed)
  const streak = useStreak()
  const voice = useVoice()
  const {clear} = voice
  const entry = /^lesson\/(\d+)(?:\/(write|talk|sound|practice|drill|check|words|dialogue))?$/.exec(route)
  const no=Number(entry?.[1])
  const study = lessons.find(s=>s.no===no)
  const course = /^courses(?:\/([1-6]))?$/.exec(route)
  const level=Number(course?.[1]??0)
  const [spoken, setSpoken, replaceSpoken] = useSavedIds('scenes')
  const [specialDone, finishSpecial, replaceSpecials] = useSavedIds('specials')
  const backup = {
    lessons: finished,
    bookmarks: flagged,
    missed,
    scenes: spoken,
    specials: specialDone,
    studyDays: streak.days,
    srs: srs.map,
    apply(snapshot: ProgressSnapshot) {
      replaceFinished(snapshot.lessons)
      replaceBookmarks(snapshot.bookmarks)
      replaceMissed(snapshot.missed)
      replaceSpoken(snapshot.scenes)
      replaceSpecials(snapshot.specials ?? [])
      streak.replace(snapshot.studyDays ?? [])
      srs.replace(snapshot.srs ?? {})
    }
  }
  const scene = /^speak(?:\/(\d+))?$/.exec(route)
  const special = /^specials(?:\/(\d+))?$/.exec(route)
  const activeNav = scene
    ? 'speak'
    : course || study || special || route === 'placement'
      ? 'courses'
      : route === 'daily-review'
        ? 'review'
        : route
  const page = navigation.find(n => n.to === activeNav) ?? navigation[0]

  useEffect(() => {
    function navigate(){ visit(currentPage()) }
    window.addEventListener('hashchange',navigate)
    return () => window.removeEventListener('hashchange',navigate)
  },[])
  useEffect(() => {
    if (entry && !study) {
      location.replace('#courses')
      return
    }
    window.scrollTo(0,0)
    clear()
    const heading = study
      ? unitHeading(no).title
      : level
        ? courses[level-1].name
        : route==='puzzle'
          ? 'ハングルパズル'
          : route==='playground'
            ? 'ハングル広場'
            : route==='placement'
              ? '1分レベル診断'
              : route==='daily-review'
                ? '今日の3分復習'
                : route.startsWith('specials')
                  ? '実践スペシャル特講'
                  : page.label
    document.title = heading + '｜' + siteName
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
    <KanaGuide finished={finished}><main className="wrap" key={study?'lesson/'+no:route}><ChunkBoundary routeKey={route}>
      {study ? <Suspense fallback={<p>読み込み中…</p>}><Study lesson={study} {...tools} start={entry?.[2]} complete={()=>{finish(no);srs.enroll(no);streak.markToday()}} done={finished.includes(no)}
          review={on=>mark(no,on)}/></Suspense>
       : scene ? <Suspense fallback={<p>読み込み中…</p>}><Speaking id={Number(scene[1])} voice={voice} spoken={spoken}
           specialDone={specialDone} finish={id=>{setSpoken(id);streak.markToday()}}/></Suspense>
       : special ? <Suspense fallback={<p>読み込み中…</p>}><Specials id={Number(special[1])} voice={voice}
           completed={specialDone} finish={id=>{finishSpecial(id);streak.markToday()}}/></Suspense>
       : route==='daily-review' ? <Suspense fallback={<p>読み込み中…</p>}><DailyReview srs={srs} voice={voice} clearMissed={n=>mark(n,false)} onStudy={streak.markToday}/></Suspense>
       : route==='placement' ? <Suspense fallback={<p>読み込み中…</p>}><PlacementTest voice={voice}/></Suspense>
       : route==='playground' ? <Suspense fallback={<p>読み込み中…</p>}><Playground voice={voice}/></Suspense>
       : route==='puzzle' ? <PuzzleBoard voice={voice}/>
       : level ? <LevelLessons finished={finished} level={level} voice={voice}/>
       : page.to === 'courses' ? <CourseIndex finished={finished} backup={backup}/>
       : page.to === 'words' || page.to === 'review' ? <Suspense fallback={<p>読み込み中…</p>}><Vocabulary {...tools} missed={missed} dueCount={srs.dueCount} review={page.to==='review'}/></Suspense>
       : <Dashboard finished={finished} dueCount={srs.dueCount} specialDone={specialDone.length} streak={streak.summary}/>}
    </ChunkBoundary></main></KanaGuide>
    {voice.failed && <button type="button" role="alert" className="notice" onClick={voice.clear}>音声を再生できませんでした。<X size={17}/></button>}
  </>
}
createRoot(document.getElementById('root')!).render(<School/>)
if(import.meta.env.PROD && 'serviceWorker' in navigator){
  void navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).catch(console.warn)
}
