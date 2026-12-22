import { nextRecommendedLesson, resumeStudy, stages } from '../shared/progress/study-position'
import { BackupPanel, type ProgressControls } from '../shared/progress/backup-panel'
import type { StreakSummary } from '../shared/progress/streak'
import { OfflineAudio } from '../shared/audio/offline-audio'
import { InstallGuide } from '../shared/ui/install-guide'
import { useState } from 'react'
import { BookOpen, Check, ChevronRight, Compass, Flame, List, Play, Puzzle, Sparkles, Sun, X } from 'lucide-react'
import { courses, digits, unitHeading } from '../data/catalog'
import { lessons } from '../data/course'
import { Picture } from '../features/puzzle/puzzle-art'
import type { Voice } from '../shared/audio/use-voice'
import { levelGuides } from '../shared/lesson-engine/guide-catalog'
import { LessonGuide } from '../shared/lesson-engine/lesson-guide'
import { UnitTitle } from '../shared/ui/unit-title'
import '../features/review/daily-review.css'
import '../features/placement/placement.css'
import './dashboard.css'
import './levels.css'

type Progress = {finished:number[]}
function Label({index}:{index:number}){
  return <span className={'tag color-'+(index+1)}>LEVEL {digits(index+1)}</span>
}

export function SrsBanner({dueCount}:{dueCount:number}){
  if(dueCount<=0)return null
  return <a className="srs-banner" href="#daily-review">
    <div className="srs-banner-info">
      <span className="srs-badge"><Sparkles size={22}/></span>
      <div>
        <b>今日の3分復習（{dueCount}問）</b>
        <small>忘れる前に韓国語で声に出して定着させましょう</small>
      </div>
    </div>
    <span className="srs-banner-go">始める<ChevronRight size={16}/></span>
  </a>
}

function StreakCard({streak}:{streak:StreakSummary}){
  return <section className="streak-bar" aria-label="連続学習スタンプ">
    <div className="streak-left">
      <span className={'streak-fire'+(streak.current>0?' active':'')}>
        <Flame size={22} fill={streak.current>0?'currentColor':'none'}/>
      </span>
      <div>
        <b>{streak.current>0?`連続学習 ${streak.current}日目`:'今日から学習スタート！'}</b>
        <small>{streak.studiedToday?'今日の学習スタンプを獲得しました！':streak.current>0?'今日も1レッスン進めて記録を伸ばしましょう':'1課クリアまたは3分復習でスタンプが押されます'}</small>
      </div>
    </div>
    <div className="streak-stamps" aria-label="直近7日間の学習記録">
      {streak.recent7.map(d=>(
        <div key={d.date} className={'stamp-day'+(d.done?' done':'')+(d.isToday?' today':'')}>
          <small>{d.isToday?'今日':d.label}</small>
          <span className="stamp-dot" aria-label={d.date+(d.done?' 学習済み':' 未学習')}>
            <Check size={14} strokeWidth={3}/>
          </span>
        </div>
      ))}
    </div>
  </section>
}

export function Dashboard({finished,dueCount,specialDone=0,streak}:{finished:number[];dueCount:number;specialDone?:number;streak:StreakSummary}){
  const resume=resumeStudy(finished)
  const nextNo=nextRecommendedLesson(finished,lessons.length)
  const next=nextNo!==undefined?lessons.find(item=>item.no===nextNo):undefined
  const current=resume?.no??next?.no??lessons[0].no
  const level=Math.floor((current-1)/10)
  const step=resume?.step??0
  const {title,detail,lang}=unitHeading(current)
  const action=resume?'続きから学ぶ':!next?'もう一度学ぶ':finished.length?'次のレッスンへ':'レッスンを始める'
  const showPlacement=!finished.length && !resume
  return <>
    <StreakCard streak={streak}/>
    <SrsBanner dueCount={dueCount}/>
    <section className="welcome" aria-labelledby="home-lesson">
      <div className="scenery"/>
      <div className="welcome-in">
        <div className="today"><Sun size={19} fill="#ffbc43" strokeWidth={2.5}/>LEVEL {digits(level+1)}・第{current}課</div>
        <h1 id="home-lesson" className={detail || title.length>9?'long-title':undefined}>
          {title}{detail && <span lang={lang}>{detail}</span>}
        </h1>
        <div className="meta">
          {next?<><span>ステップ {step+1} / {stages.length}</span><em/>{stages[step]}</>:<>全{lessons.length}課をクリアしました！</>}
        </div>
        <div className="welcome-actions">
          <a className="primary start" href={resume?.url??'#lesson/'+current}>
            <Play size={18} strokeWidth={2.8} fill="currentColor"/>{action}
          </a>
          {showPlacement && <a className="placement-cta" href="#placement">
            <Compass size={18}/>1分レベル診断
          </a>}
        </div>
      </div>
    </section>
    <section className="courses" aria-labelledby="home-progress">
      <div className="section-title">
        <h2 id="home-progress"><BookOpen className="accent" size={25}/>学習の進み具合</h2>
        <small className="course-total">{finished.length} / {lessons.length} 課 完了</small>
      </div>
      <div className="course-grid">
        {courses.map((course,i)=>{
          const count=completedInLevel(finished,i+1)
          const active=resume && i===level
          return <a key={course.name} className={'course color-'+(i+1)+(active?' in-progress':'')} href={'#courses/'+(i+1)}>
            <div className="course-info">
              <div className="level-row"><Label index={i}/>{active && <small>学習中</small>}</div>
              <h3>{course.name}</h3>
              <span className="go">{count===course.units.length && <Check size={16}/>}{count} / {course.units.length} 課<ChevronRight size={15}/></span>
            </div>
            <img alt="" width="128" height="124" src={'/art/unit-'+(i+1)+'.webp'}/>
          </a>
        })}
      </div>
    </section>
    <section aria-labelledby="home-games" className="home-games">
      <div className="section-title">
        <h2 id="home-games"><Puzzle className="accent" size={25}/>実践特講 ＆ ハングル遊び</h2>
      </div>
      <a className="srs-banner" href="#specials">
        <div className="srs-banner-info">
          <span className="srs-badge"><Sparkles size={22}/></span>
          <div>
            <b>実践スペシャル特講（{specialDone} / 6 パック完了）</b>
            <small>日本人の直訳ミス・漢字語のワナ・旅行＆推し活サバイバルを攻略</small>
          </div>
        </div>
        <span className="srs-banner-go">開く<ChevronRight size={16}/></span>
      </a>
      <div className="game-links">
        <a href="#puzzle"><Picture motif="duck"/><div><b>ハングルパズル</b><small>絵に合う単語を作る</small></div><ChevronRight size={18}/></a>
        <a href="#playground"><Picture motif="butterfly"/><div><b>ハングル広場</b><small>自由に文字を組み立てる</small></div><ChevronRight size={18}/></a>
      </div>
    </section>
    <InstallGuide/>
  </>
}

function completedInLevel(finished:number[],level:number){
  return finished.filter(no=>Math.ceil(no/10)===level).length
}

export function CourseIndex({finished,backup}:Progress & {backup:ProgressControls}){
  const resume=resumeStudy(finished)
  return <section className="index narrow">
    <div className="section-title">
      <h1><List className="accent"/>コースの目次</h1>
      <a className="placement-link" href="#placement"><Compass size={16}/>1分レベル診断</a>
    </div>
    {courses.map((course,i)=>{
      const level=i+1
      const active=resume && Math.ceil(resume.no/10)===level
      return <a key={level} className="contents level-link" href={'#courses/'+level}>
        <img src={'/art/unit-'+level+'.webp'} width="56" height="54" alt=""/>
        <div>
          <div className="level-row"><Label index={i}/>{active && <small>学習中</small>}</div>
          <strong>{course.name}</strong>
        </div>
        <small>{completedInLevel(finished,level)} / {course.units.length} 課</small>
        <ChevronRight size={18}/>
      </a>
    })}
    <a className="contents level-link color-3" href="#specials">
      <span className="srs-badge"><Sparkles size={22}/></span>
      <div>
        <div className="level-row"><span className="tag color-3">SPECIAL</span><small>日本人の弱点＆現地サバイバル</small></div>
        <strong>実践スペシャル特講（全6パック）</strong>
      </div>
      <small>{backup.specials.length} / 6 完了</small>
      <ChevronRight size={18}/>
    </a>
    <OfflineAudio/>
    <InstallGuide compact/>
    <BackupPanel {...backup}/>
    <details className="privacy-note">
      <summary>プライバシーとデータ保護について</summary>
      <p>発音練習で録音した音声は、お使いの端末のメモリ内だけで比較・再生され、外部サーバーへ送信・保存されることは一切ありません。学習記録やブックマークはこのブラウザ内に安全に保管され、上のバックアップ機能でいつでもファイルとして持ち出せます。</p>
    </details>
  </section>
}

export function LevelLessons({finished,level,voice}:Progress & {level:number;voice:Voice}){
  const guide=levelGuides[level-1]
  const [open,setOpen]=useState(false)
  const course=courses[level-1]
  const resume=resumeStudy(finished)
  return <section className={'narrow level-lessons color-'+level} aria-labelledby="level-title">
    <header className="level-heading">
      <img src={'/art/unit-'+level+'.webp'} width="72" height="70" alt=""/>
      <div><Label index={level-1}/><h1 id="level-title">{course.name}</h1></div>
      <small>{completedInLevel(finished,level)} / {course.units.length} 課 完了</small>
    </header>
    <div className="level-feature">
      <button className="level-play" aria-expanded={open} aria-controls="level-feature-body"
        onClick={()=>{voice.clear();setOpen(!open)}}>
        <span>{open?<X size={18}/>:<Play size={15} fill="currentColor"/>}</span>
        <b>{open?'閉じる':'ミニ講義'}</b>{guide.topic}<small>第{guide.no}課</small>
      </button>
      <div id="level-feature-body">
        {open && <LessonGuide no={guide.no} voice={voice} active autoStart/>}
      </div>
    </div>
    <ol className="contents lesson-list">
      {course.units.map((_,i)=>{
        const no=(level-1)*10+i+1
        const current=resume?.no===no
        return <li key={no}>
          <a className="lesson-link" href={current?resume.url:'#lesson/'+no} aria-current={current?'step':undefined}>
            <span className="unit-id">{digits(no)}</span>
            <span className="unit-name"><UnitTitle no={no}/></span>
            {current?<strong>続き</strong>:finished.includes(no) && <Check size={18} aria-label="完了"/>}
            <ChevronRight size={17}/>
          </a>
        </li>
      })}
    </ol>
    <p className="level-goal"><b>まとめ</b>{course.final}</p>
  </section>
}
