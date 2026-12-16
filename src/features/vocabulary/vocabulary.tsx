import { useState } from 'react'
import { ArrowRight, ChevronRight, Eye, EyeOff, Volume2 } from 'lucide-react'
import { UnitTitle } from '../../shared/ui/unit-title'
import { courses, digits } from '../../data/catalog'
import { picture, words } from '../../data/samples'
import { dictionary } from '../../data/course'
import { courseKey } from '../../shared/audio/course-key'
import { Flag, Sound, type Tools } from '../../shared/ui/tools'

export function Vocabulary({review,missed,...tools}:Tools & {review:boolean;missed:number[]}){
  const [hidden,hide]=useState(false)
  const [reveals,flip]=useState<number[]>([])
  const [group,select]=useState(0)
  const added=[...dictionary.values()].filter(w=>w.id>12 && (review?tools.flagged.includes(w.id):!group||w.levels.has(group)))
  const list=words.filter(w=>review?tools.flagged.includes(w.id):!group||Math.ceil(w.id/2)===group||dictionary.get(w.id)?.levels.has(group))
  return <section className="words">
    <div className="section-title">
      <h1>{review?'復習':'単語帳'}<small className="counter">{list.length+added.length}</small></h1>
      {list.length+added.length>0 && <button className="translate" onClick={()=>{hide(!hidden);flip([])}}>
        {hidden?<Eye size={18}/>:<EyeOff size={18}/>}{hidden?'訳を表示':'訳を隠す'}
      </button>}
    </div>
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
    {!list.length && !added.length && !missed.length && <div className="empty">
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
      {added.map(({id,ko,ja,no})=><article key={id} className="word new-word">
        <Flag id={id} tools={tools}/>
        <button className="picture-button" onClick={()=>tools.voice.play([courseKey(ko)])} aria-label={ko+'を聞く'}>
          <span lang="ko">{ko}<Volume2 className={tools.voice.active===courseKey(ko)?'speaking':''} size={19}/></span>
        </button>
        {hidden && !reveals.includes(id) ? <button className="flip" onClick={()=>flip([...reveals,id])}>訳を見る</button> : <div className="meaning">{ja}</div>}
        <a className="word-model" href={'#lesson/'+no+'/words'}>第{no}課<ChevronRight size={15}/></a>
      </article>)}
    </div>
  </section>
}
