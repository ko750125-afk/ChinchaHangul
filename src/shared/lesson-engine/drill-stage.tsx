import { useState } from 'react'
import { ArrowRight, Check, RotateCcw, Sparkles, Undo2, Volume2 } from 'lucide-react'
import { ChangeHint } from '../../features/step02-pronunciation/sound-changes'
import { Recorder } from '../audio/recorder'
import type { Voice } from '../audio/use-voice'
import type { StudyLesson } from '../types/lesson'
import { arrangementFeedback } from './checkpoint-quiz'
import { buildPatternDrill } from './pattern-drill'

type Props = {
  lesson: StudyLesson
  voice: Voice
  done: () => void
}

export function DrillStage({ lesson, voice, done }: Props) {
  const [rounds, setRounds] = useState(() => buildPatternDrill(lesson))
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number[]>([])

  if (index >= rounds.length) {
    return (
      <article className="stage complete">
        <img src="/art/hori-face.webp" width="82" height="82" alt="ホリ" />
        <h2>応用ドリル 3問クリア！</h2>
        <p>日本語から韓国語のブロックを素早く組み立てて声に出せました。</p>
        <button type="button" className="primary advance" onClick={done}>
          レッスンに戻る
          <ArrowRight size={19} />
        </button>
        <button
          type="button"
          className="undo"
          onClick={() => {
            voice.clear()
            setRounds(buildPatternDrill(lesson))
            setPicked([])
            setIndex(0)
          }}
        >
          <RotateCcw size={16} />
          別の組み合わせでもう一度
        </button>
      </article>
    )
  }

  const round = rounds[index]
  const chosen = picked.map(i => round.bank[i])
  const full = chosen.length === round.parts.length
  const pass = full && chosen.every((t, i) => t === round.parts[i])

  function tapTile(bankIndex: number) {
    if (full || picked.includes(bankIndex)) return
    const next = [...picked, bankIndex]
    setPicked(next)
    if (next.length === round.parts.length) {
      const nextChosen = next.map(i => round.bank[i])
      if (nextChosen.every((t, i) => t === round.parts[i])) {
        voice.play([round.audioKey])
      }
    }
  }

  function removeAt(slotIndex: number) {
    if (pass) return
    setPicked(picked.filter((_, i) => i !== slotIndex))
  }

  function nextRound() {
    voice.clear()
    setPicked([])
    setIndex(index + 1)
    window.scrollTo(0, 0)
  }

  return (
    <article className="stage drill-stage">
      <div className="checkpoint">
        <small>
          <Sparkles size={13} /> 応用スピーキングドリル ・ {index + 1} / {rounds.length}
        </small>
        <h2>日本語に合う韓国語を組み立てて声に出そう</h2>
        <p className="drill-cue">{round.ja}</p>

        <div className="arrange">
          <div className={'placed' + (pass ? ' good-placed' : full ? ' bad-placed' : '')} lang="ko">
            {chosen.length ? (
              chosen.map((word, slotIdx) => (
                <button
                  key={`${slotIdx}-${word}`}
                  type="button"
                  className="placed-chip"
                  disabled={pass}
                  onClick={() => removeAt(slotIdx)}
                >
                  {word}
                </button>
              ))
            ) : (
              <span className="drill-placeholder">下のブロックから必要な言葉だけ選ぼう（ダミーあり）</span>
            )}
          </div>

          <div className="drill-bank">
            {round.bank.map((part, i) => (
              <button
                lang="ko"
                type="button"
                key={`${i}-${part}`}
                disabled={full || picked.includes(i)}
                onClick={() => tapTile(i)}
              >
                {part}
              </button>
            ))}
          </div>

          {!pass && (
            <div className="drill-undo-row">
              <button
                type="button"
                className="remove-part"
                disabled={!picked.length}
                onClick={() => setPicked(picked.slice(0, -1))}
              >
                <Undo2 size={16} />
                一つ戻す
              </button>
              <button
                type="button"
                className="remove-part"
                disabled={!picked.length}
                onClick={() => setPicked([])}
              >
                <RotateCcw size={15} />
                やり直す
              </button>
            </div>
          )}
        </div>

        <div aria-live="polite">
          {full && !pass && (
            <p className="retry">
              もう一度挑戦。 {arrangementFeedback(round.parts, chosen)}
            </p>
          )}
          {pass && (
            <div className="drill-success">
              <p className="passed">
                <Check size={18} /> 正解！ <b lang="ko">{round.ko}</b>　続けて声に出してみましょう！
              </p>
              <ChangeHint text={round.ko} voice={voice} />
              <div className="exchange-tools">
                <button
                  type="button"
                  className="course-hear"
                  onClick={() => voice.play([round.audioKey])}
                >
                  <Volume2 size={19} />
                  お手本をもう一度聞く
                </button>
                <Recorder key={`drill-${lesson.no}-${index}`} voice={voice} modelKey={round.audioKey} />
              </div>
            </div>
          )}
        </div>

        {pass && (
          <button type="button" className="primary advance" onClick={nextRound}>
            {index === rounds.length - 1 ? 'ドリルを完了する' : '次の文へ'}
            <ArrowRight size={19} />
          </button>
        )}
      </div>
    </article>
  )
}
