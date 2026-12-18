import { useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  AudioLines,
  Check,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Languages,
  MapPin,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react'
import { digits } from '../../data/catalog'
import { Recorder } from '../../shared/audio/recorder'
import type { Voice } from '../../shared/audio/use-voice'
import { LessonGuide } from '../../shared/lesson-engine/lesson-guide'
import { ChangeHint } from '../step02-pronunciation/sound-changes'
import { SPECIAL_PACKS, type SpecialPack } from './specials-data'
import './specials.css'

type Props = {
  id: number
  voice: Voice
  completed: number[]
  finish: (id: number) => void
}

function PackList({ completed }: { completed: number[] }) {
  const groups = ['日本語と韓国語', '場面サバイバル'] as const
  return (
    <section className="narrow specials-list">
      <div className="section-title">
        <h1>
          <Sparkles className="accent" />
          実践スペシャル特講
        </h1>
        <small>
          {completed.length} / {SPECIAL_PACKS.length} パック完了
        </small>
      </div>
      <p className="specials-lead">
        日本人が直訳して間違えやすい助詞・漢字語のワナと、旅行・カフェ・推し活ですぐ使える実践フレーズを声に出してマスターしましょう。
      </p>
      {groups.map((cat, gIdx) => (
        <div key={cat} className={'special-group color-' + (gIdx === 0 ? 3 : 5)}>
          <h2>
            {gIdx === 0 ? <Languages size={20} /> : <MapPin size={20} />}
            {cat}
          </h2>
          <div className="special-cards-grid">
            {SPECIAL_PACKS.filter(p => p.category === cat).map(pack => {
              const isDone = completed.includes(pack.id)
              return (
                <a key={pack.id} className="special-pack-link" href={'#specials/' + pack.id}>
                  <span className="pack-num">{digits(pack.id)}</span>
                  <div className="pack-body">
                    <b>{pack.title}</b>
                    <small>{pack.subtitle}</small>
                  </div>
                  {isDone ? <Check size={20} aria-label="完了" /> : <ChevronRight size={18} />}
                </a>
              )
            })}
          </div>
        </div>
      ))}
    </section>
  )
}

function PackSession({
  pack,
  voice,
  isDone,
  finish,
}: {
  pack: SpecialPack
  voice: Voice
  isDone: boolean
  finish: () => void
}) {
  const [phase, setPhase] = useState<'study' | 'quiz' | 'done'>('study')
  const [guideNo, setGuideNo] = useState(pack.guides[0].lessonNo)
  const [autoPlayGuide, setAutoPlayGuide] = useState(false)
  const [playTrigger, setPlayTrigger] = useState(0)
  const [qIdx, setQIdx] = useState(0)
  const [picked, setPicked] = useState(-1)
  const guideAnchor = useRef<HTMLDivElement>(null)

  function openGuideFor(lessonNo: number, startImmediately: boolean) {
    voice.clear()
    setGuideNo(lessonNo)
    setAutoPlayGuide(startImmediately)
    if (startImmediately) setPlayTrigger(n => n + 1)
    guideAnchor.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  if (phase === 'done') {
    const nextPack = SPECIAL_PACKS.find(p => p.id === pack.id + 1)
    return (
      <article className="stage complete">
        <img src="/art/hori-face.webp" width="82" height="82" alt="ホリ" />
        <h2>「{pack.title}」クリア！</h2>
        <p>直訳のワナを避けて、現地で通じる自然な韓国語を声に出せました。</p>
        <a className="primary advance" href={nextPack ? '#specials/' + nextPack.id : '#specials'}>
          {nextPack ? `次の特講「${nextPack.title}」へ` : '特講一覧へ戻る'}
          <ArrowRight size={19} />
        </a>
        <button
          type="button"
          className="undo"
          onClick={() => {
            voice.clear()
            setPhase('study')
            setQIdx(0)
            setPicked(-1)
          }}
        >
          <RotateCcw size={16} />
          もう一度復習する
        </button>
      </article>
    )
  }

  if (phase === 'quiz') {
    const q = pack.quizzes[qIdx]
    const answered = picked !== -1
    const ok = picked === q.correct

    function choose(i: number) {
      if (answered) return
      setPicked(i)
      if (i === q.correct) {
        voice.play([q.audioKey])
      }
    }

    function nextQuiz() {
      voice.clear()
      if (qIdx === pack.quizzes.length - 1) {
        finish()
        setPhase('done')
      } else {
        setPicked(-1)
        setQIdx(qIdx + 1)
      }
      window.scrollTo(0, 0)
    }

    return (
      <article className="stage">
        <div className="checkpoint">
          <small>
            実践チェック ・ {qIdx + 1} / {pack.quizzes.length}
          </small>
          <h2>{q.situation}</h2>
          <div className="answers">
            {q.options.map((opt, i) => (
              <button
                key={opt}
                type="button"
                aria-pressed={picked === i}
                disabled={answered}
                onClick={() => choose(i)}
              >
                <span>{i + 1}</span>
                {opt}
                {answered && i === q.correct && <Check size={20} />}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            {answered && (
              <div className="special-quiz-feedback">
                <p className={ok ? 'passed' : 'retry'}>
                  {ok ? '正解！ ' : '惜しい！ '}
                  {q.why}
                </p>
                <div className="exchange-tools">
                  <button
                    type="button"
                    className="course-hear"
                    onClick={() => voice.play([q.audioKey])}
                  >
                    <Volume2 size={19} />
                    お手本「{q.modelKo}」を聞く
                  </button>
                  <Recorder key={`sp-quiz-${pack.id}-${qIdx}`} voice={voice} modelKey={q.audioKey} />
                </div>
              </div>
            )}
          </div>
          {answered && (
            <button type="button" className="primary advance" onClick={nextQuiz}>
              {qIdx === pack.quizzes.length - 1 ? '特講を完了する' : '次の問題へ'}
              <ArrowRight size={19} />
            </button>
          )}
        </div>
      </article>
    )
  }

  return (
    <article className="stage special-study">
      <p className="study-note">{pack.subtitle}</p>

      <section ref={guideAnchor} className="special-guide-box" aria-label="日本語の音声解説">
        <div className="special-guide-header">
          <Headphones size={18} />
          <b>日本語の音声解説（モーション講義）</b>
        </div>
        <div className="special-guide-tabs" role="group" aria-label="音声解説のテーマ">
          {pack.guides.map(g => (
            <button
              key={g.lessonNo}
              type="button"
              aria-pressed={guideNo === g.lessonNo}
              onClick={() => openGuideFor(g.lessonNo, true)}
            >
              {g.label}
            </button>
          ))}
        </div>
        <LessonGuide
          key={`${guideNo}-${playTrigger}`}
          no={guideNo}
          voice={voice}
          active={phase === 'study'}
          autoStart={autoPlayGuide}
        />
      </section>

      <div className="clinic-list">
        {pack.cards.map((c, idx) => {
          const playing = voice.active === c.audioKey
          return (
            <div key={c.ko} className="clinic-card">
              {c.pitfall && (
                <div className="pitfall-line">
                  <AlertTriangle size={15} />
                  <span>{c.pitfall}</span>
                </div>
              )}
              <div className="clinic-main">
                <div>
                  <b lang="ko">{c.ko}</b>
                  <p className="clinic-ja">{c.ja}</p>
                </div>
                <button
                  type="button"
                  className={'sound' + (playing ? ' on' : '')}
                  aria-label={c.ko + ' を聞く'}
                  onClick={() => voice.play([c.audioKey])}
                >
                  {playing ? <AudioLines size={20} /> : <Volume2 size={20} />}
                </button>
              </div>
              <p className="clinic-tip">{c.tip}</p>
              <ChangeHint text={c.ko} voice={voice} />
              <div className="clinic-foot">
                <Recorder key={`sp-card-${pack.id}-${idx}`} voice={voice} modelKey={c.audioKey} />
                <div className="clinic-links">
                  <button
                    type="button"
                    className="clinic-guide-btn"
                    onClick={() => openGuideFor(c.lessonNo, true)}
                  >
                    <Play size={13} fill="currentColor" />
                    日本語の音声解説
                  </button>
                  <a className="clinic-lesson-link" href={`#lesson/${c.lessonNo}`}>
                    第{c.lessonNo}課へ
                    <ChevronRight size={14} />
                  </a>
                </div>
              </div>
            </div>
          )
        })}
      </div>
      <button
        type="button"
        className="primary advance"
        onClick={() => {
          voice.clear()
          setPhase('quiz')
          window.scrollTo(0, 0)
        }}
      >
        実践チェック（{pack.quizzes.length}問）へ進む
        <ArrowRight size={19} />
      </button>
      {isDone && <small className="already-cleared">このパックはクリア済みです</small>}
    </article>
  )
}

export function Specials({ id, voice, completed, finish }: Props) {
  const pack = SPECIAL_PACKS.find(p => p.id === id)
  if (!pack) return <PackList completed={completed} />

  return (
    <section className={'classroom study specials-room color-' + (pack.category === '日本語と韓国語' ? 3 : 5)}>
      <header className="study-location">
        <div className="study-title">
          <a href="#specials">
            <ChevronLeft size={18} />
            特講一覧
          </a>
          <div>
            <small>
              SPECIAL {digits(pack.id)} ・ {pack.category}
            </small>
            <h1>{pack.title}</h1>
          </div>
        </div>
      </header>
      <PackSession
        key={pack.id}
        pack={pack}
        voice={voice}
        isDone={completed.includes(pack.id)}
        finish={() => finish(pack.id)}
      />
    </section>
  )
}
