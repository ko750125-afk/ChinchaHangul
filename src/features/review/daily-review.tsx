import { useState } from 'react'
import { ArrowRight, Check, ChevronLeft, Eye, RotateCcw, Sparkles, Volume2 } from 'lucide-react'
import { lessons } from '../../data/course'
import { digits } from '../../data/catalog'
import { courseKey } from '../../shared/audio/course-key'
import { Hear } from '../../shared/audio/hear'
import { Recorder } from '../../shared/audio/recorder'
import type { Voice } from '../../shared/audio/use-voice'
import { SRS_INTERVALS } from '../../shared/progress/srs-engine'
import type { SrsController } from '../../shared/progress/use-srs'
import { UnitTitle } from '../../shared/ui/unit-title'
import { ChangeHint } from '../step02-pronunciation/sound-changes'
import './daily-review.css'

type Props = {
  srs: SrsController
  voice: Voice
  clearMissed: (no: number) => void
  onStudy?: () => void
}

export function DailyReview({ srs, voice, clearMissed, onStudy }: Props) {
  const [sessionIds] = useState<number[]>(() => srs.queue)
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [results, setResults] = useState<{ no: number; ok: boolean }[]>([])

  if (sessionIds.length === 0) {
    return (
      <section className="narrow daily-review">
        <article className="stage complete">
          <img src="/art/hori-face.webp" width="84" height="84" alt="ホリ" />
          <h1>今日の復習はすべて完了です！</h1>
          <p>新しいレッスンを進めると、忘れるころに自動でここに出題されます。</p>
          <a className="primary advance" href="#home">
            ホームに戻る
            <ArrowRight size={19} />
          </a>
        </article>
      </section>
    )
  }

  const finished = index >= sessionIds.length
  if (finished) {
    const goodCount = results.filter(r => r.ok).length
    return (
      <section className="narrow daily-review">
        <article className="stage complete">
          <img src="/art/hori-face.webp" width="84" height="84" alt="ホリ" />
          <h1>今日の3分復習クリア！</h1>
          <p>
            {sessionIds.length}問中 <b>{goodCount}問</b> スムーズに言えました。次回も最適なタイミングで復習します。
          </p>
          <div className="srs-summary">
            {results.map(({ no, ok }) => {
              const stage = srs.map[no]?.stage ?? 0
              const days = ok ? SRS_INTERVALS[stage] : 1
              return (
                <div key={no} className={'srs-row' + (ok ? ' ok' : ' retry-row')}>
                  <span className="unit-id">{digits(no)}</span>
                  <span className="srs-title">
                    <UnitTitle no={no} />
                  </span>
                  <small>{ok ? `${days}日後に再確認` : '明日もう一度'}</small>
                </div>
              )
            })}
          </div>
          <a className="primary advance" href="#home">
            ホームに戻る
            <ArrowRight size={19} />
          </a>
        </article>
      </section>
    )
  }

  const currentNo = sessionIds[index]
  const lesson = lessons.find(l => l.no === currentNo) ?? lessons[0]
  const [ask, reply] = lesson.dialogue
  const existingEntry = srs.map[currentNo]
  const nextStage = existingEntry ? Math.min(SRS_INTERVALS.length - 1, existingEntry.stage + 1) : 0
  const nextInterval = SRS_INTERVALS[nextStage]

  function showAnswer() {
    setRevealed(true)
    voice.play([courseKey(reply[0])])
  }

  function submitGrade(remembered: boolean) {
    voice.clear()
    srs.grade(currentNo, remembered)
    // Once graded in SRS (either 1 day later or N days later), SRS owns the schedule so 'missed' doesn't re-trigger immediately today
    clearMissed(currentNo)
    onStudy?.()
    setResults([...results, { no: currentNo, ok: remembered }])
    setRevealed(false)
    setIndex(index + 1)
    window.scrollTo(0, 0)
  }

  return (
    <section className="classroom study daily-review color-1">
      <header className="study-location">
        <div className="study-title">
          <a href="#home">
            <ChevronLeft size={18} />
            ホーム
          </a>
          <div>
            <small>
              <Sparkles size={13} /> 今日の3分復習 ・ 第{currentNo}課
            </small>
            <h1>
              <UnitTitle no={currentNo} />
            </h1>
          </div>
          <span>
            {index + 1} / {sessionIds.length}
          </span>
        </div>
      </header>
      <article className="stage">
        <h2>相手の質問に韓国語で返事をしよう</h2>
        <p className="srs-hint">まず声に出して言ってみてから、「答えを確認する」を押しましょう。</p>

        <div className="exchange">
          <div className="study-line">
            <strong>A</strong>
            <div>
              {revealed ? (
                <>
                  <b lang="ko">{ask[0]}</b>
                  <p>{ask[1]}</p>
                  <ChangeHint text={ask[0]} voice={voice} />
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="reveal-reply"
                    onClick={() => voice.play([courseKey(ask[0])])}
                  >
                    <Volume2 size={18} />
                    相手の質問を聞く
                  </button>
                  <p>{ask[1]}</p>
                </>
              )}
            </div>
            <Hear voice={voice} text={ask[0]} label="質問を聞く" />
          </div>

          <div className="study-line reply-turn">
            <strong>B</strong>
            <div>
              {revealed ? (
                <>
                  <b lang="ko">{reply[0]}</b>
                  <p>{reply[1]}</p>
                  <ChangeHint text={reply[0]} voice={voice} />
                </>
              ) : (
                <>
                  <strong className="srs-ja-cue">{reply[1]}</strong>
                  <p>この意味を韓国語で言ってみましょう</p>
                </>
              )}
            </div>
            {revealed && <Hear voice={voice} text={reply[0]} label="返事を聞く" />}
          </div>
        </div>

        <div className="exchange-tools">
          <Recorder key={`srs-${currentNo}-${index}`} voice={voice} modelKey={courseKey(reply[0])} />
        </div>

        {!revealed ? (
          <button type="button" className="primary advance" onClick={showAnswer}>
            <Eye size={19} />
            答えを確認する
          </button>
        ) : (
          <div className="srs-grade">
            <p>ヒントなしで韓国語が出てきましたか？</p>
            <div className="srs-grade-buttons">
              <button type="button" className="grade-again" onClick={() => submitGrade(false)}>
                <RotateCcw size={17} />
                <div>
                  <b>もう一度</b>
                  <small>明日また復習する</small>
                </div>
              </button>
              <button type="button" className="grade-good" onClick={() => submitGrade(true)}>
                <Check size={18} />
                <div>
                  <b>言えた！</b>
                  <small>{nextInterval}日後に復習する</small>
                </div>
              </button>
            </div>
          </div>
        )}
      </article>
    </section>
  )
}
