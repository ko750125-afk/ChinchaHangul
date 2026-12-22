import { useState } from 'react'
import { ArrowRight, AudioLines, Check, ChevronLeft, ChevronRight, CirclePlay, Gauge, Sparkles, Square, Volume2, Repeat2, MessagesSquare,
  Hand, Contact, Ear, Coffee, Soup, ShoppingBasket, MapPinned, CarTaxiFront, Hotel, Music, CalendarDays, Heart } from 'lucide-react'
import { scenes, chapters, type Line } from './scenes'
import { digits } from '../../data/catalog'
import { NATIVE_TEMPO_RATE, type Voice } from '../../shared/audio/use-voice'
import { Recorder } from '../../shared/audio/recorder'
import { Kana, KanaToggle } from '../../shared/ui/kana'
import { ChangeHint } from '../step02-pronunciation/sound-changes'
import './speaking.css'

type Props={voice:Voice; id:number; spoken:number[]; finish:(id:number)=>void}
const icons=[Hand,Contact,Ear,Coffee,Soup,ShoppingBasket,MapPinned,CarTaxiFront,Hotel,Music,CalendarDays,Heart]

function SceneList({spoken,specialDone}:{spoken:number[];specialDone:number[]}){
  return <section className="scene-library">
    <div className="section-title">
      <h1><MessagesSquare className="accent"/>ひとこと会話</h1>
      <div className="reading-options"><small>{spoken.length} / {scenes.length} シーン</small><KanaToggle/></div>
    </div>
    <a className="srs-banner special-entry" href="#specials">
      <div className="srs-banner-info">
        <span className="srs-badge"><Sparkles size={21}/></span>
        <div>
          <b>実践スペシャル特講（{specialDone.length} / 6 パック完了）</b>
          <small>日本人の直訳ミス・助詞のワナ・旅行＆推し活サバイバルを集中攻略</small>
        </div>
      </div>
      <span className="srs-banner-go">開く<ChevronRight size={16}/></span>
    </a>
    {chapters.map((chapter,c)=><div className={'chapter color-'+(c+1)} key={chapter}>
      <h2><span>{digits(c+1)}</span>{chapter}</h2>
      <div>{scenes.slice(c*3,c*3+3).map(s=>{
        const Icon=icons[s.id-1]
        const example=s.turns[0].answers[0]
        return <a href={'#speak/'+s.id} key={s.id}>
          <span><Icon size={23}/></span>
          <div><b>{s.title}</b><small lang="ko">{example.ko}</small><Kana text={example.kana} peekable={false}/></div>
          {spoken.includes(s.id)?<Check size={19} aria-label="練習済み"/>:<ChevronRight size={17}/>}
        </a>
      })}</div>
    </div>)}
  </section>
}

function Script({line,voice,rate}:{line:Line;voice:Voice;rate?:number}){
  const current=voice.active===line.key
  return <>
    <div className="speech">
      <b lang="ko">{line.ko}</b>
      <button type="button" className={'sound'+(current?' on':'')} aria-label={line.ja+'を聞く'} onClick={()=>voice.play([line.key],rate)}>
        {current?<AudioLines size={20}/>:<Volume2 size={20}/>}
      </button>
    </div>
    <Kana text={line.kana}/>
    <small>{line.ja}</small>
    <ChangeHint text={line.ko} voice={voice}/>
  </>
}

export function Speaking({id,voice,spoken,specialDone=[],finish}:Props & {specialDone?:number[]}){
  const scene=scenes.find(s=>s.id===id)
  const [turn,move]=useState(0)
  const [choices,select]=useState<number[]>([])
  const [role,practice]=useState(false)
  const [shown,reveal]=useState(false)
  const [nativeTempo,setNativeTempo]=useState(false)
  if(!scene)return <SceneList spoken={spoken} specialDone={specialDone}/>
  const {turns,title}=scene
  const hidden=role&&!shown
  const done=turn===turns.length
  const current=turns[turn]
  const pick=choices[turn]??0
  const answer=current?.answers[pick]
  const last=turn===turns.length-1
  const partnerRate=nativeTempo?NATIVE_TEMPO_RATE:undefined
  function begin(i:number,solo:boolean,fast=nativeTempo){
    practice(solo)
    reveal(false)
    move(i)
    voice.play([turns[i].ask.key],fast?NATIVE_TEMPO_RATE:undefined)
  }
  function toggleTempo(){
    const nextTempo=!nativeTempo
    setNativeTempo(nextTempo)
    if(!done) voice.play([current.ask.key],nextTempo?NATIVE_TEMPO_RATE:undefined)
  }
  function next(){
    if(hidden){
      reveal(true)
      voice.play([answer.key])
    }else if(!last)begin(turn+1,role)
    else if(!role)begin(0,true)
    else{
      voice.clear()
      finish(id)
      move(turns.length)
    }
  }
  function toggleAnswer(){
    const other=1-pick
    select(old=>{const copy=[...old];copy[turn]=other;return copy})
    voice.play([current.answers[other].key])
  }
  const playingScene=voice.together && voice.groupTag==='scene-model'
  function model(){
    if(playingScene) voice.clear()
    else voice.play(
      done
        ? turns.flatMap((t,i)=>[{key:t.ask.key,rate:partnerRate},{key:t.answers[choices[i]??0].key}])
        : [{key:current.ask.key,rate:partnerRate},{key:answer.key}],
      undefined,
      'scene-model'
    )
  }
  return <section className="speaking-room color-1">
    <div className="room-heading">
      <a href="#speak"><ChevronLeft size={18}/>会話一覧</a>
      <div className="reading-options">
        {!done && <button type="button" className={'tempo-toggle'+(nativeTempo?' on':'')} aria-pressed={nativeTempo} onClick={toggleTempo} title="相手の韓国語を現地の自然な速さ（1.2倍）で聞く">
          <Gauge size={14}/>現地スピード
        </button>}
        <KanaToggle/>
      </div>
    </div>
    <article className="stage">
      <h1>{title}</h1>
      {done?<div className="said">
        <img src="/art/hori-face.webp" alt="ホリ" width="74" height="74"/>
        <h2>おつかれさま！</h2>
        {turns.map((t,i)=>{
          const line=t.answers[choices[i]??0]
          return <div key={line.key} className="said-line"><Script line={line} voice={voice}/></div>
        })}
        <div className="room-actions">
          <button type="button" onClick={model}>{playingScene?<Square size={15}/>:<CirclePlay size={19}/>}{playingScene?'停止':'通して聞く'}</button>
          <button type="button" onClick={()=>begin(0,false)}><Repeat2 size={18}/>もう一度</button>
        </div>
        <a className="primary" href={scenes[id]?'#speak/'+(id+1):'#speak'}>{scenes[id]?'次のシーンへ':'会話一覧へ'}<ArrowRight size={19}/></a>
      </div>:<>
        <div className="room-tabs">
          {['まねして話す','自分で答える'].map((label,i)=><button type="button" key={label}
            aria-pressed={role===Boolean(i)} onClick={()=>begin(0,Boolean(i))}>{label}</button>)}
        </div>
        <div className="turn-dots" aria-label="やりとり">
          {turns.map((t,i)=><button type="button" key={t.ask.key} aria-current={turn===i?'step':undefined} aria-label={(i+1)+'番目のやりとり'} onClick={()=>begin(i,role)}>{i+1}</button>)}
        </div>
        <div className="exchange" aria-live="polite">
          <div className="turn partner">
            <img src="/art/hori-face.webp" width="58" height="58" alt="ホリ"/>
            <div className={'balloon'+(voice.active===current.ask.key?' talking':'')}>
              <div className="you">{scene.role}{nativeTempo && <span className="tempo-badge">1.2×</span>}</div>
              {hidden?<button type="button" className="listen-ask" onClick={()=>voice.play([current.ask.key],partnerRate)}><Volume2 size={22}/>もう一度聞く</button>:
                <Script line={current.ask} voice={voice} rate={partnerRate}/>}
            </div>
          </div>
          <div className="turn learner">
            <div className={'balloon'+(hidden?' waiting':'')+(voice.active===answer.key?' talking':'')}>
              <div className="you">あなた</div>
              {hidden?<><strong>{answer.ja}</strong><small>韓国語で言ってみよう</small></>:<>
                <Script line={answer} voice={voice}/>
                {current.answers.length>1 && <button type="button" className="swap" onClick={toggleAnswer}><Repeat2 size={16}/>別の答え</button>}
              </>}
            </div>
            <img src="/art/bear.svg" width="58" height="58" alt="あなた"/>
          </div>
        </div>
        <div className="room-actions">
          {!hidden && <button type="button" className="model" onClick={model}>{playingScene?<><Square size={15}/>停止</>:<><CirclePlay size={19}/>お手本</>}</button>}
          <Recorder key={[turn,role,pick].join('-')} voice={voice} modelKey={answer.key}/>
        </div>
        <button type="button" className="primary room-next" onClick={next}>
          {hidden?'お手本を確認':!last?'次のやりとりへ':role?'会話を終える':'自分で答えてみる'}<ArrowRight size={19}/>
        </button>
      </>}
    </article>
  </section>
}
