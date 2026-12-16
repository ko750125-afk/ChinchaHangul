import { resumeStudy, stages } from '../shared/progress/study-position'
import { OfflineAudio } from '../shared/audio/offline-audio'
import { useState } from 'react'
import { BookOpen, Check, ChevronRight, List, Play, Puzzle, Sun, X } from 'lucide-react'
import { courses, digits, unitHeading } from '../data/catalog'
import { lessons } from '../data/course'
import { Picture } from '../features/puzzle/puzzle-art'
import type { Voice } from '../shared/audio/use-voice'
import { levelGuides } from '../shared/lesson-engine/guide-catalog'
import { LessonGuide } from '../shared/lesson-engine/lesson-guide'
import { UnitTitle } from '../shared/ui/unit-title'
import './dashboard.css'
import './levels.css'

type Progress = {finished:number[]}
function Label({index}:{index:number}){
  return <span className={'tag color-'+(index+1)}>LEVEL {digits(index+1)}</span>
}

export function Dashboard({finished}:Progress){
  const [resume]=useState(()=>resumeStudy(finished))
  const next=lessons.find(item=>!finished.includes(item.no))
  const current=resume?.no??next?.no??lessons[0].no
  const level=Math.floor((current-1)/10)
  const step=resume?.step??0
  const {title,detail,lang}=unitHeading(current)
  const action=resume?'続きから学ぶ':!next?'もう一度学ぶ':finished.length?'次のレッスンへ':'レッスンを始める'
  return <>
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
        <a className="primary start" href={resume?.url??'#lesson/'+current}>
          <Play size={18} strokeWidth={2.8} fill="currentColor"/>{action}
        </a>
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
        <h2 id="home-games"><Puzzle className="accent" size={25}/>ハングルで遊ぶ</h2>
      </div>
      <div className="game-links">
        <a href="#puzzle"><Picture motif="duck"/><div><b>ハングルパズル</b><small>絵に合う単語を作る</small></div><ChevronRight size={18}/></a>
        <a href="#playground"><Picture motif="butterfly"/><div><b>ハングル広場</b><small>自由に文字を組み立てる</small></div><ChevronRight size={18}/></a>
      </div>
    </section>
  </>
}

function completedInLevel(finished:number[],level:number){
  return finished.filter(no=>Math.ceil(no/10)===level).length
}

export function CourseIndex({finished}:Progress){
  const [resume]=useState(()=>resumeStudy(finished))
  return <section className="index narrow">
    <div className="section-title"><h1><List className="accent"/>コースの目次</h1><small>{finished.length} / {lessons.length} 課</small></div>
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
    <OfflineAudio/>
  </section>
}

export function LevelLessons({finished,level,voice}:Progress & {level:number;voice:Voice}){
  const guide=levelGuides[level-1]
  const [open,setOpen]=useState(false)
  const course=courses[level-1]
  const [resume]=useState(()=>resumeStudy(finished))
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
