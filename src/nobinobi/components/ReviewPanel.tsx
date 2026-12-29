import { useEffect, useState } from 'react'
import { Bookmark, Headphones, RotateCcw } from 'lucide-react'
import { playKoreanClip, stopGlobalAudio } from '../lib/audio-player'
import { questions, readReviews, reviewChoices, saveReview, type ReviewEntry } from '../lib/review'

function load() {
  try { return readReviews() } catch { return null }
}
function useReviews() {
  const [items, setItems] = useState(load)
  useEffect(() => {
    const refresh = () => setItems(load())
    window.addEventListener('chincha:review', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('chincha:review', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])
  return items
}

export function ReviewBookmark({ id }: { id: string }) {
  const saved = !!useReviews()?.some(e => e.id === id)
  return (
    <button type="button" aria-pressed={saved}
      className="inline-flex items-center gap-2 min-h-11 rounded-xl border border-[#c8d6ea] px-3 text-sm font-bold text-[#1e3a8a] aria-pressed:bg-[#e2ecff] cursor-pointer"
      onClick={() => saveReview(id, saved ? 'remove' : 'add')}>
      <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
      {saved ? '復習から外す' : '復習に追加'}
    </button>
  )
}

const primary = 'inline-flex items-center justify-center gap-2 min-h-11 rounded-xl px-4 bg-[#245e57] text-white font-bold cursor-pointer'
type Round = { queue: ReviewEntry[]; choices: string[]; picked?: string; correct: number; total: number }

export function ReviewPanel() {
  const items = useReviews()
  const [round, setRound] = useState<Round | null>(null)
  const [audioError, setAudioError] = useState(false)
  const current = round?.queue[0]
  const q = current && questions.get(current.id)
  const complete = round && !current

  function listen(id: string) {
    const question = questions.get(id)!
    setAudioError(false)
    playKoreanClip(question.audio, {fallbackText: question.spoken, onError: () => setAudioError(true)})
  }
  function show(queue: ReviewEntry[], correct = 0, total = queue.length) {
    const first = queue[0]
    setRound({queue, correct, total, choices: first ? reviewChoices(questions.get(first.id)!) : []})
    if (first) listen(first.id)
    else stopGlobalAudio()
  }
  function close() {
    stopGlobalAudio()
    setRound(null)
  }

  if (!items) return <p role="alert">復習リストを読み込めません。保存設定をご確認ください。</p>
  return (
    <section aria-label="まとめて復習" className="rounded-3xl border border-[#c8d6ea] bg-white p-5 sm:p-7 space-y-4 text-[#163658]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-black"><RotateCcw size={20}/>まとめて復習
          <span className="rounded-full bg-[#eef3fa] px-3 py-1 text-sm text-[#1e3a8a]">{items.length}件</span>
        </h2>
        {round && <button type="button" className="text-sm font-bold min-h-11 cursor-pointer" onClick={close}>閉じる</button>}
      </div>
      {complete && <p role="status" className="font-bold">今回の正解 {round.correct} / {round.total} 問 · {items.length ? '残りはもう一度挑戦できます。' : 'すべて復習できました！'}</p>}
      {!current && <>
        <p className="text-sm leading-relaxed">{items.length
          ? '間違えた回数が多い順に出題します。正解するとリストから外れます。'
          : '入門・単語クイズで間違えた問題がここに集まります。苦手な単語は「復習に追加」で登録できます。'}</p>
        {items.length > 0 && <button type="button" className={primary}
          onClick={() => show([...items].sort((a,b) => b.misses - a.misses).slice(0, 10))}>
          {Math.min(10, items.length)}問を復習する
        </button>}
      </>}
      {round && current && q && <>
        <div className="text-sm font-bold text-[#375385]">{round.total - round.queue.length + 1} / {round.total} · {q.source} · {current.misses ? 'ミス ' + current.misses + '回' : '自分で追加'}</div>
        <h3 className="font-bold">{q.prompt}</h3>
        <button type="button" className={primary} onClick={() => listen(current.id)}><Headphones size={17}/>音声を聞く</button>
        {audioError && <p role="alert">音声を再生できません。接続をご確認ください。</p>}
        <div className="grid gap-2 sm:grid-cols-2">
          {round.choices.map(choice => (
            <button key={choice} type="button" disabled={!!round.picked}
              className={'rounded-xl border p-3 font-bold cursor-pointer ' + (round.picked && choice === q.answer
                ? 'border-green-700 bg-green-50' : choice === round.picked ? 'border-rose-600 bg-rose-50' : 'border-[#c8d6ea]')}
              onClick={() => {
                const right = choice === q.answer
                if (!saveReview(current.id, right ? 'remove' : 'miss')) return
                setRound({...round, picked: choice, correct: round.correct + Number(right)})
              }}>{choice}</button>
          ))}
        </div>
        {round.picked && <div className="space-y-3" role="status">
          <p className="font-bold">{round.picked === q.answer ? '正解！' : '正解は「' + q.answer + '」です。次回も復習しましょう。'}</p>
          <p className="text-sm">{q.explanation}</p>
          <button type="button" className={primary} onClick={() => show(round.queue.slice(1), round.correct, round.total)}>
            {round.queue.length > 1 ? '次の問題へ' : '結果を見る'}
          </button>
        </div>}
      </>}
    </section>
  )
}
