import { useRef, useState, type ChangeEvent } from 'react'
import { Check, Download, Upload } from 'lucide-react'
import { buildBackup, parseBackup, type ProgressSnapshot } from './progress-backup'
import type { SrsMap } from './srs-engine'
import { clearStudyPosition, readRawResume, rememberStudy } from './study-position'

export type ProgressControls = {
  lessons: number[]
  bookmarks: number[]
  missed: number[]
  scenes: number[]
  specials: number[]
  studyDays: string[]
  srs: SrsMap
  apply: (snapshot: ProgressSnapshot) => void
}

export function BackupPanel({ lessons, bookmarks, missed, scenes, specials, studyDays, srs, apply }: ProgressControls) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)

  function exportJson() {
    const snapshot = buildBackup({
      lessons,
      bookmarks,
      missed,
      scenes,
      specials,
      studyDays,
      srs,
      resume: readRawResume() as ProgressSnapshot['resume'],
    })
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const date = snapshot.exportedAt.slice(0, 10)
    link.href = url
    link.download = `chincha-hangul-backup-${date}.json`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMessage({ kind: 'ok', text: '学習データをファイルに保存しました。' })
  }

  async function importJson(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > 512_000) {
      setMessage({ kind: 'err', text: 'ファイルサイズが大きすぎます。正しいバックアップファイルを選んでください。' })
      return
    }
    try {
      const text = await file.text()
      const parsed = parseBackup(text)
      if (!parsed) {
        setMessage({ kind: 'err', text: 'バックアップファイルを読み込めませんでした。現在の記録はそのまま残っています。' })
        return
      }
      if (parsed.resume) rememberStudy(parsed.resume.no, parsed.resume.step)
      else clearStudyPosition()
      apply(parsed)
      setMessage({
        kind: 'ok',
        text: `学習データを復元しました（完了 ${parsed.lessons.length}課・単語帳 ${parsed.bookmarks.length}件）。`,
      })
    } catch {
      setMessage({ kind: 'err', text: 'ファイルの読み込みに失敗しました。現在の記録はそのまま残っています。' })
    }
  }

  return (
    <aside className="offline-audio backup-panel" aria-label="学習データのバックアップ">
      <div>
        <b>学習データのバックアップ</b>
        <p>ブラウザの履歴削除や機種変更に備えて、進み具合とブックマークを保存・復元できます。</p>
        {message && (
          <p role={message.kind === 'err' ? 'alert' : 'status'} className={'backup-msg ' + message.kind}>
            {message.kind === 'ok' && <Check size={15} />}
            {message.text}
          </p>
        )}
      </div>
      <div className="backup-actions">
        <button type="button" onClick={exportJson}>
          <Download size={16} />
          保存する
        </button>
        <button type="button" onClick={() => inputRef.current?.click()}>
          <Upload size={16} />
          復元する
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={e => void importJson(e)}
        />
      </div>
    </aside>
  )
}
