import { Mic, Play, Square, Trash2 } from 'lucide-react'
import type { useSpeechPractice } from './useSpeechPractice'

export function SpeechControls({src: key, practice, stopAll}: {
  src: string
  practice: ReturnType<typeof useSpeechPractice>
  stopAll: () => void
}) {
  const {status, clips, record, finish, listen, replace} = practice
  const phase = status?.key === key ? status.phase : null
  const busy = phase && phase !== 'error'
  const style = 'inline-flex min-h-10 items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-bold cursor-pointer'
  return (
    <div className="space-y-1.5 cursor-default" onClick={e => e.stopPropagation()}>
      <div className="flex flex-wrap items-center gap-2">
        {busy ? (
          <button type="button" disabled={phase === 'saving'} className={style + ' bg-rose-700 text-white'}
            onClick={() => phase === 'recording' ? finish(key) : stopAll()}>
            <Square size={13} fill="currentColor" />
            {phase === 'waiting' ? '許可待ちを中止' : phase === 'recording' ? '録音を停止' : phase === 'saving' ? '保存中…' : '再生を停止'}
          </button>
        ) : (
          <button type="button" className={style + ' bg-[#245e57] text-white'}
            onClick={() => { stopAll(); void record(key) }}>
            <Mic size={15} />{clips[key] ? '録り直す' : '録音'}
          </button>
        )}
        {clips[key] && !busy && <>
          <button type="button" className={style + ' bg-[#eaf1ef] text-[#174a43]'}
            onClick={() => { stopAll(); listen(key) }}><Play size={14} />自分の声</button>
          <button type="button" className={style + ' bg-[#1e3a8a] text-white'}
            onClick={() => { stopAll(); listen(key, key) }}>お手本 → 自分の声</button>
          <button type="button" aria-label="録音を削除" className={style + ' text-rose-700 hover:bg-rose-50'}
            onClick={() => { stopAll(); replace(key) }}><Trash2 size={16} /></button>
        </>}
        <span role="status" className="text-xs font-bold text-[#245e57]">
          {phase === 'model' ? 'お手本を再生中' : phase === 'mine' ? '自分の声を再生中' :
            phase === 'recording' ? '録音中 · 最長30秒' : ''}
        </span>
      </div>
      {phase === 'error' && <p role="alert" className="text-xs text-rose-800">{status?.message}</p>}
      {!busy && <p className="text-[11px] text-slate-600">録音はこの画面でのみ再生できます。送信されません。</p>}
    </div>
  )
}
