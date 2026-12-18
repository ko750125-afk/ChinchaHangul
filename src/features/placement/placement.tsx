import { useState } from 'react'
import { ArrowRight, Check, ChevronLeft, Compass, RotateCcw, Volume2 } from 'lucide-react'
import type { Voice } from '../../shared/audio/use-voice'
import { rememberStudy } from '../../shared/progress/study-position'
import { evaluatePlacement, PLACEMENT_QUESTIONS } from './placement-quiz'
import './placement.css'

export function PlacementTest({ voice }: { voice: Voice }) {
  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState(-1)
  const [answers, setAnswers] = useState<number[]>([])
  const [heard, setHeard] = useState(false)

  const done = step >= PLACEMENT_QUESTIONS.length

  if (done) {
    const rec = evaluatePlacement(answers)
    const totalCorrect = PLACEMENT_QUESTIONS.filter((q, i) => answers[i] === q.correct).length

    function jumpTo(lessonNo: number) {
      voice.clear()
      rememberStudy(lessonNo, 0)
      location.hash = `#lesson/${lessonNo}`
    }

    return (
      <section className="narrow placement">
        <article className="stage complete placement-result">
          <img src="/art/hori-face.webp" width="82" height="82" alt="ホリ" />
          <span className="tag color-1">診断結果 ・ {totalCorrect} / {PLACEMENT_QUESTIONS.length} 正解</span>
          <h1>{rec.headline}</h1>
          <p className="placement-reason">{rec.reason}</p>

          <div className="recommended-box">
            <small>おすすめのスタート地点</small>
            <strong>{rec.levelLabel}</strong>
            <button type="button" className="primary advance" onClick={() => jumpTo(rec.startLesson)}>
              第{rec.startLesson}課から始める
              <ArrowRight size={19} />
            </button>
          </div>

          <div className="other-starts">
            <small>または好きなレベルから始める（飛ばした課もいつでも学べます）</small>
            <div>
              {[
                { no: 1, label: '第1課（ハングル入門）' },
                { no: 11, label: '第11課（パッチムと発音）' },
                { no: 21, label: '第21課（基本の文法）' },
                { no: 31, label: '第31課（動詞とヘヨ体）' },
              ]
                .filter(item => item.no !== rec.startLesson)
                .map(item => (
                  <button key={item.no} type="button" onClick={() => jumpTo(item.no)}>
                    {item.label}
                  </button>
                ))}
            </div>
          </div>

          <button
            type="button"
            className="undo"
            onClick={() => {
              setStep(0)
              setPicked(-1)
              setAnswers([])
              setHeard(false)
            }}
          >
            <RotateCcw size={16} />
            もう一度診断する
          </button>
        </article>
      </section>
    )
  }

  const q = PLACEMENT_QUESTIONS[step]
  const needAudioFirst = q.id !== 5
  const answered = picked !== -1
  const isCorrect = picked === q.correct

  function playPrompt() {
    voice.play([q.audioKey])
    setHeard(true)
  }

  function choose(index: number) {
    if (answered) return
    setPicked(index)
    if (!heard) voice.play([q.audioKey])
  }

  function next() {
    voice.clear()
    setAnswers([...answers, picked])
    setPicked(-1)
    setHeard(false)
    setStep(step + 1)
    window.scrollTo(0, 0)
  }

  return (
    <section className="classroom study placement color-1">
      <header className="study-location">
        <div className="study-title">
          <a href="#home">
            <ChevronLeft size={18} />
            戻る
          </a>
          <div>
            <small>
              <Compass size={13} /> 1分レベル診断 ・ {q.tag}
            </small>
            <h1>あなたに合う開始レベルをチェック</h1>
          </div>
          <span>
            {step + 1} / {PLACEMENT_QUESTIONS.length}
          </span>
        </div>
      </header>
      <article className="stage">
        <div className="checkpoint">
          <h2>{q.prompt}</h2>
          <button type="button" className="course-hear" onClick={playPrompt}>
            <Volume2 size={21} />
            {heard ? 'もう一度聞く' : '音声を聞く'}
          </button>
          {needAudioFirst && !heard && (
            <small className="listen-first">まず上のボタンを押して韓国語の音を聞いてみましょう</small>
          )}
          <div className="answers">
            {q.options.map((opt, i) => (
              <button
                key={opt}
                type="button"
                aria-pressed={picked === i}
                disabled={answered || (needAudioFirst && !heard)}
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
              <p className={isCorrect ? 'passed' : 'retry'}>
                {isCorrect ? '正解！ ' : 'ポイント： '}
                {q.explain}
              </p>
            )}
          </div>
          {answered && (
            <button type="button" className="primary advance" onClick={next}>
              {step === PLACEMENT_QUESTIONS.length - 1 ? '診断結果を見る' : '次の問題へ'}
              <ArrowRight size={19} />
            </button>
          )}
        </div>
      </article>
    </section>
  )
}
