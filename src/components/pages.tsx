import { useState } from 'react'
import { ArrowRight, BookOpen, Check, ChevronDown, ChevronRight, Clock3, Eye, EyeOff, List, Play, Puzzle, Sun, Sparkles, Volume2 } from 'lucide-react'
import { courses, digits, extra, unitTitle } from '../data/catalog'
import { picture, samples, words } from '../data/samples'
import { labs } from '../data/phonics'
import { changes } from '../data/changes'
import { Picture } from './puzzle-art'
import { Flag, Sound, type Tools } from './tools'

type Progress = {finished:number[]}
function Label({index}:{index:number}){
  return <span className={'tag color-'+(index+1)}>LEVEL {digits(index+1)}</span>
}

export function Dashboard({finished}:Progress){
  const next=samples.findIndex(item=>!finished.includes(item.no))
  const current=samples[Math.max(next,0)]
  const level=samples.indexOf(current)
  return <>
    <section className="welcome">
      <div className="scenery"/>
      <div className="welcome-in">
        <div className="today"><Sun size={21} fill="#ffbc43" strokeWidth={2.5}/>{next<0?'もう一度挑戦':'今日のレッスン'}</div>
        <h1>{unitTitle(current.no)}</h1>
        <div className="meta"><span>LEVEL {digits(level+1)}</span><i/>第{current.no}課<em/><Clock3 size={16}/>8分</div>
        <div className="start-choices">
          <a className="primary start" href={'#lesson/'+current.no}>
            <Play size={18} strokeWidth={2.8} fill="currentColor"/>{next<0?'もう一度学ぶ':finished.length ?'次のレッスンへ':'レッスンを始める'}
          </a>
          <a className="play-puzzle" href="#puzzle"><Puzzle size={20}/>ハングルパズル</a>
        </div>
      </div>
    </section>
    <div className="shortcuts">
      <a className="conversation-link" href="#speak"><img src="/art/hori-face.webp" width="54" height="54" alt=""/><div><b>ひとこと会話</b><small>全12シーン</small></div><ChevronRight size={18}/></a>
      <a className="garden-link" href="#playground"><Picture motif="butterfly"/><div><b>ハングル広場</b><small>自由に組み立てる</small></div><ChevronRight size={18}/></a>
    </div>
    <section className="courses">
      <div className="section-title">
        <h2><BookOpen className="accent" size={27}/>学習コース</h2>
        <a href="#courses" className="all-link">全60課の目次<ChevronRight size={17}/></a>
      </div>
      <div className="course-grid">
        {courses.map((course,i)=>{
          const no=samples[i].no
          const done=finished.includes(no)
          return <a key={course.name} className={'course color-'+(i+1)} href={'#lesson/'+no}>
            <div className="course-info">
              <Label index={i}/>
              <h3>{course.name}</h3>
              <span className="go">{done?<><Check size={16}/>体験済み</> : <>第{no}課を体験<ChevronRight size={15}/></>}</span>
            </div>
            <img alt="" width="128" height="124" src={'/art/unit-'+(i+1)+'.webp'}/>
          </a>
        })}
      </div>
    </section>
  </>
}

export function CourseIndex({finished,initial}:Progress & {initial:number}){
  const [active,expand]=useState(initial)
  const index=[...courses.map((course,i)=>({title:course.name,rows:course.units, task:course.final,no:samples[i].no})),
    ...extra.map(b=>({title:b.name,rows:b.topics, task:'',no:0}))]
  return <section className="index narrow">
    <div className="section-title"><h1><List className="accent"/>コースの目次</h1><small>全60課 ・ 体験レッスンと発音練習</small></div>
    {index.map((one,i)=><div key={one.title}>
      {i===courses.length && <div className="section-title addon"><h2><Sparkles className="accent"/>プラス学習</h2><small>全50テーマ・目次のみ</small></div>}
      <section className="contents">
        <button className="expand" aria-expanded={i===active} onClick={()=>expand(i===active?-1:i)}>
          {one.no ? <img src={'/art/unit-'+(i+1)+'.webp'} width="56" height="54" alt=""/> : <span className="plus-no">{digits(i-courses.length+1)}</span>}
          <span>{one.no>0 && <Label index={i}/>}<strong>{one.title}</strong></span>
          <small>{one.rows.length}{one.no ? '課' : 'テーマ'}</small>
          <ChevronDown size={19}/>
        </button>
        {i===active && <div className="contents-body">
          {one.rows.map((title,k)=>{
            const n=one.no?i*10+k+1:k+1
            const titleRow=<><span className="unit-id">{digits(n)}</span><span>{title}</span></>
            if(one.no && (labs[n]||changes[n]))return <div className="sound-index" key={n}>
              {n===1 && <a className="line open-line" href="#lesson/1">{titleRow}<b>{finished.includes(1)?'もう一度':'体験する'}<ChevronRight size={16}/></b></a>}
              <a className="line sound-line" href={'#lesson/'+n+(n===1?'/sound':'')}>
                {n===1?<><span className="unit-id"/><span>子音と母音を入れ替える</span></>:titleRow}
                <b>{labs[n]?'音で遊ぶ':'発音練習'}<ChevronRight size={16}/></b>
              </a>
            </div>
            return n===one.no ? <a className="line open-line" key={n} href={'#lesson/'+n}>{titleRow}<b>{finished.includes(n)?'もう一度':'体験する'}<ChevronRight size={16}/></b></a> : <div key={n} className="line">{titleRow}</div>
          })}
          {one.task && <div className="task"><b>まとめ</b> {one.task}</div>}
        </div>}
      </section>
    </div>)}
  </section>
}

export function Vocabulary({review,...tools}:Tools & {review:boolean}){
  const [hidden,hide]=useState(false)
  const [reveals,flip]=useState<number[]>([])
  const list=review?words.filter(w=>tools.flagged.includes(w.id)):words
  return <section className="words">
    <div className="section-title">
      <h1>{review?'復習':'絵で覚える単語'}<small className="counter">{list.length}</small></h1>
      {list.length>0 && <button className="translate" onClick={()=>{hide(!hidden);flip([])}}>
        {hidden?<Eye size={18}/>:<EyeOff size={18}/>}{hidden?'訳を表示':'訳を隠す'}
      </button>}
    </div>
    {!list.length && <div className="empty">
      <img alt="" src="/art/unit-4.webp" width="136"/>
      <h2>復習するカードはありません</h2><p>ブックマークや間違えた項目がここに並びます。</p>
      <a className="primary" href="#words">単語帳を開く <ArrowRight size={20}/></a>
    </div>}
    <div className="word-grid">
      {list.map(item=><article key={item.id} className="word">
        <Flag id={item.id} tools={tools}/>
        <button className="picture-button" onClick={()=>tools.voice.speak(item.id,'word')} aria-label={item.ko+'を聞く'}>
          <img src={picture(item)} width="120" height="120" alt=""/>
          <span lang="ko">{item.ko} <Volume2 className={tools.voice.active==='word-'+item.id?'speaking':''} size={21}/></span>
        </button>
        {hidden && !reveals.includes(item.id) ? <button className="flip" onClick={()=>flip([...reveals,item.id])}>訳を見る</button> : <div className="meaning">{item.ja}</div>}
        <div className="word-model"><span lang="ko">{item.answer}</span><Sound voice={tools.voice} id={item.id} label="学習した音を聞く"/></div>
      </article>)}
    </div>
  </section>
}
