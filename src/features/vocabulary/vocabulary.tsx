import { useState } from 'react'
import { ArrowRight, ChevronRight, Eye, Search, Volume2, X } from 'lucide-react'
import { UnitTitle } from '../../shared/ui/unit-title'
import { digits } from '../../data/catalog'
import { picture, words } from '../../data/samples'
import { dictionary, lessons } from '../../data/course'
import { courseKey } from '../../shared/audio/course-key'
import { Hear } from '../../shared/audio/hear'
import { Flag, Sound, type Tools } from '../../shared/ui/tools'
import { SrsBanner } from '../../components/pages'
import { matchesBilingual, normalizeQuery, searchLessonSentences } from './vocab-search'
import { getWordPos, POS_CATEGORIES, POS_LABEL, type PosCategory } from './word-pos'

function wordPicture(ko: string, ja: string) {
  return '/art/words/' + courseKey(ko + '|' + ja).slice(7) + '.webp'
}

type PosFilter = 'all' | PosCategory
type MaskMode = 'none' | 'ja' | 'ko'
const maskModes: { id: MaskMode; label: string }[] = [
  { id: 'none', label: 'すべて' },
  { id: 'ja', label: '訳を隠す' },
  { id: 'ko', label: '韓国語を隠す' },
]

export function Vocabulary({review,missed,dueCount=0,...tools}:Tools & {review:boolean;missed:number[];dueCount?:number}){
  const [mask,setMask]=useState<MaskMode>('none')
  const [reveals,flip]=useState<number[]>([])
  const [pos,selectPos]=useState<PosFilter>('all')
  const [query,setQuery]=useState('')
  const q=normalizeQuery(query)
  const searching=!review && q.length>0

  const allCourse=[...dictionary.values()].filter(w=>w.id>12)
  const posCounts: Record<PosFilter, number> = {
    all: words.length + allCourse.length,
    noun: 0,
    verb: 0,
    adj: 0,
    num: 0,
    adv: 0,
    expr: 0,
  }
  for(const w of words) posCounts[getWordPos(w.ko)]++
  for(const w of allCourse) posCounts[getWordPos(w.ko)]++

  const added=allCourse.filter(w=>
    review
      ? tools.flagged.includes(w.id)
      : searching
        ? matchesBilingual(w.ko,w.ja,'',q)
        : pos==='all'||getWordPos(w.ko)===pos
  )
  const list=words.filter(w=>
    review
      ? tools.flagged.includes(w.id)
      : searching
        ? matchesBilingual(w.ko,w.ja,w.answer,q)
        : pos==='all'||getWordPos(w.ko)===pos
  )
  const sentenceHits=searching?searchLessonSentences(lessons,q,12):[]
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
    {!review && (
      <div className="vocab-search-bar">
        <Search size={18} className="search-icon" />
        <input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="韓国語・日本語で単語や例文を検索（例：予約、辛い、トイレ、예약）"
          aria-label="韓国語・日本語で検索"
        />
        {query && (
          <button type="button" className="clear-search" onClick={() => setQuery('')} aria-label="検索をクリア">
            <X size={16} />
          </button>
        )}
      </div>
    )}
    {!review && !searching && <div className="study-tiles pos-tiles" role="group" aria-label="品詞で絞り込む">
      <button type="button" aria-pressed={pos==='all'} onClick={()=>selectPos('all')}>
        すべて<span className="pos-count">{posCounts.all}</span>
      </button>
      {POS_CATEGORIES.map(c=>
        <button key={c.id} type="button" aria-pressed={pos===c.id} onClick={()=>selectPos(c.id)}>
          {c.label}<span className="pos-count">{posCounts[c.id]}</span>
        </button>)}
    </div>}
    {searching && sentenceHits.length>0 && (
      <div className="search-sentences">
        <h2>見つかった例文・会話（{sentenceHits.length}件）</h2>
        <div className="sentence-hit-list">
          {sentenceHits.map(hit=>(
            <div key={`${hit.lessonNo}-${hit.ko}`} className="study-line sentence-hit">
              <Hear voice={tools.voice} text={hit.ko} />
              <div>
                <b lang="ko">{hit.ko}</b>
                <p>{hit.ja}</p>
              </div>
              <a className="hit-lesson" href={`#lesson/${hit.lessonNo}/${hit.kind==='dialogue'?'dialogue':'words'}`}>
                第{hit.lessonNo}課<ChevronRight size={14}/>
              </a>
            </div>
          ))}
        </div>
      </div>
    )}
    {searching && !total && !sentenceHits.length && (
      <div className="empty">
        <h2>「{query}」に一致する単語や例文が見つかりませんでした</h2>
        <p>ひらがな・漢字・ハングルを変えて探してみてください。</p>
        <button type="button" className="primary" onClick={()=>setQuery('')}>すべての単語を見る</button>
      </div>
    )}
    {!searching && !list.length && !added.length && !missed.length && <div className="empty">
      <img alt="" src="/art/unit-4.webp" width="136"/>
      <h2>{review && dueCount>0?'保存した単語カードはまだありません':'復習するカードはありません'}</h2>
      <p>{review && dueCount>0?'上の「今日の3分復習」から完了した課を復習するか、単語帳のしおりボタンで苦手な単語を登録できます。':'ブックマークや間違えた項目がここに並びます。'}</p>
      <a className="primary" href="#words">単語帳を開く <ArrowRight size={20}/></a>
    </div>}
    <div className="word-grid">
      {list.map(item=>{
        const hideKo=mask==='ko' && !reveals.includes(item.id)
        const hideJa=mask==='ja' && !reveals.includes(item.id)
        const itemPos=getWordPos(item.ko)
        return <article key={item.id} className={'word'+(hideKo?' recall-ko':'')}>
          <span className={'pos-badge pos-'+itemPos}>{POS_LABEL[itemPos]}</span>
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
        const artSrc=wordPicture(ko,ja)
        const itemPos=getWordPos(ko)
        return <article key={id} className={'word new-word'+(hideKo?' recall-ko':'')}>
          <span className={'pos-badge pos-'+itemPos}>{POS_LABEL[itemPos]}</span>
          <Flag id={id} tools={tools}/>
          {hideKo?<>
            <img className="recall-pic" src={artSrc} width="110" height="110" loading="lazy" decoding="async" alt="" onError={e=>{e.currentTarget.src='/art/hori-face.webp'}}/>
            <div className="recall-prompt">{ja}</div>
            <button type="button" className="flip reveal-ko" onClick={()=>revealCourseWord(id,ko)}>
              <Eye size={15}/>韓国語を見る
            </button>
          </>:<>
            <button type="button" className="picture-button" onClick={()=>tools.voice.play([courseKey(ko)])} aria-label={ko+'を聞く'}>
              <img src={artSrc} width="120" height="120" loading="lazy" decoding="async" alt="" onError={e=>{e.currentTarget.src='/art/hori-face.webp'}}/>
              <span lang="ko">{ko}<Volume2 className={tools.voice.active===courseKey(ko)?'speaking':''} size={19}/></span>
            </button>
            {hideJa ? <button type="button" className="flip" onClick={()=>flip([...reveals,id])}>訳を見る</button> : <div className="meaning">{ja}</div>}
          </>}
          <a className="word-model" href={'#lesson/'+no+'/words'}>第{no}課<ChevronRight size={15}/></a>
        </article>
      })}
    </div>
  </section>
}
