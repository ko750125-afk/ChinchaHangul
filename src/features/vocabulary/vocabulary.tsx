import { useState } from 'react'
import { ArrowRight, ChevronRight, Eye, Volume2 } from 'lucide-react'
import { UnitTitle } from '../../shared/ui/unit-title'
import { courses, digits } from '../../data/catalog'
import { picture, words } from '../../data/samples'
import { dictionary } from '../../data/course'
import { courseKey } from '../../shared/audio/course-key'
import { Flag, Sound, type Tools } from '../../shared/ui/tools'
import { SrsBanner } from '../../components/pages'

type MaskMode = 'none' | 'ja' | 'ko'
const maskModes: { id: MaskMode; label: string }[] = [
  { id: 'none', label: 'すべて' },
  { id: 'ja', label: '訳を隠す' },
  { id: 'ko', label: '韓国語を隠す' },
]

export function Vocabulary({review,missed,dueCount=0,...tools}:Tools & {review:boolean;missed:number[];dueCount?:number}){
  const [mask,setMask]=useState<MaskMode>('none')
  const [reveals,flip]=useState<number[]>([])
  const [group,select]=useState(0)
  const added=[...dictionary.values()].filter(w=>w.id>12 && (review?tools.flagged.includes(w.id):!group||w.levels.has(group)))
  const list=words.filter(w=>review?tools.flagged.includes(w.id):!group||Math.ceil(w.id/2)===group||dictionary.get(w.id)?.levels.has(group))
  const total=list.length+added.length

  function changeMask(next:MaskMode){
    setMask(next)
    flip([])
  }
  function revealSample(id:number){
    if(!reveals.includes(id)) flip([...reveals,id])
    tools.voice.speak(id,'word')
  }
  function revealCourseWord(id:number,ko:string){
    if(!reveals.includes(id)) flip([...reveals,id])
    tools.voice.play([courseKey(ko)])
  }

  return <section className="words">
    {review && <SrsBanner dueCount={dueCount}/>}
    <div className="section-title vocab-header">
      <h1>{review?'復習':'単語帳'}<small className="counter">{total}</small></h1>
      {total>0 && <div className="mask-modes" role="group" aria-label="表示モード">
        {maskModes.map(m=><button key={m.id} type="button" aria-pressed={mask===m.id} onClick={()=>changeMask(m.id)}>{m.label}</button>)}
      </div>}
    </div>
    {mask==='ko' && total>0 && <p className="recall-guide">日本語を見て韓国語を声に出してから、「韓国語を見る」で発音を確かめましょう。</p>}
    {review && missed.length>0 && <div>
      <h2>間違えた課</h2>
      {missed.map(n=><a key={n} className="line open-line review-row" href={'#lesson/'+n+'/check'}>
        <span className="unit-id">{digits(n)}</span><span><UnitTitle no={n}/></span><b>再挑戦<ChevronRight size={15}/></b>
      </a>)}
    </div>}
    {!review && <div className="study-tiles">
      {['すべて',...courses.map((_,i)=>'LEVEL '+digits(i+1))].map((label,i)=>
        <button key={label} aria-pressed={i===group} onClick={()=>select(i)}>{label}</button>)}
    </div>}
    {!list.length && !added.length && !missed.length && (!review || dueCount===0) && <div className="empty">
      <img alt="" src="/art/unit-4.webp" width="136"/>
      <h2>復習するカードはありません</h2><p>ブックマークや間違えた項目がここに並びます。</p>
      <a className="primary" href="#words">単語帳を開く <ArrowRight size={20}/></a>
    </div>}
    <div className="word-grid">
      {list.map(item=>{
        const hideKo=mask==='ko' && !reveals.includes(item.id)
        const hideJa=mask==='ja' && !reveals.includes(item.id)
        return <article key={item.id} className={'word'+(hideKo?' recall-ko':'')}>
          <Flag id={item.id} tools={tools}/>
          {hideKo?<>
            <img className="recall-pic" src={picture(item)} width="110" height="110" alt=""/>
            <div className="recall-prompt">{item.ja}</div>
            <button type="button" className="flip reveal-ko" onClick={()=>revealSample(item.id)}>
              <Eye size={15}/>韓国語を見る
            </button>
            <div className="word-model recall-placeholder"><span>声に出してみよう</span></div>
          </>:<>
            <button className="picture-button" onClick={()=>tools.voice.speak(item.id,'word')} aria-label={item.ko+'を聞く'}>
              <img src={picture(item)} width="120" height="120" alt=""/>
              <span lang="ko">{item.ko} <Volume2 className={tools.voice.active==='word-'+item.id?'speaking':''} size={21}/></span>
            </button>
            {hideJa ? <button className="flip" onClick={()=>flip([...reveals,item.id])}>訳を見る</button> : <div className="meaning">{item.ja}</div>}
            <div className="word-model"><span lang="ko">{item.answer}</span><Sound voice={tools.voice} id={item.id} label="学習した音を聞く"/></div>
          </>}
        </article>
      })}
      {added.map(({id,ko,ja,no})=>{
        const hideKo=mask==='ko' && !reveals.includes(id)
        const hideJa=mask==='ja' && !reveals.includes(id)
        return <article key={id} className={'word new-word'+(hideKo?' recall-ko':'')}>
          <Flag id={id} tools={tools}/>
          {hideKo?<>
            <div className="recall-prompt">{ja}</div>
            <button type="button" className="flip reveal-ko" onClick={()=>revealCourseWord(id,ko)}>
              <Eye size={15}/>韓国語を見る
            </button>
          </>:<>
            <button className="picture-button" onClick={()=>tools.voice.play([courseKey(ko)])} aria-label={ko+'を聞く'}>
              <span lang="ko">{ko}<Volume2 className={tools.voice.active===courseKey(ko)?'speaking':''} size={19}/></span>
            </button>
            {hideJa ? <button className="flip" onClick={()=>flip([...reveals,id])}>訳を見る</button> : <div className="meaning">{ja}</div>}
          </>}
          <a className="word-model" href={'#lesson/'+no+'/words'}>第{no}課<ChevronRight size={15}/></a>
        </article>
      })}
    </div>
  </section>
}
