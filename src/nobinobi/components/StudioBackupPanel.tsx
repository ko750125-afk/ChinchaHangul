import { useRef, useState } from 'react'
import { Download, Upload } from 'lucide-react'
import { STUDIO_COURSES } from '../course-catalog'
import type { StudioProgressState } from '../lib/studio-progress'
import { parseStudioBackup, readStudioBackup, restoreStudioBackup, type StudioBackup } from '../lib/studio-backup'

export function StudioBackupPanel({ progress }: { progress: StudioProgressState }) {
  const input = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<StudioBackup | null>(null)
  const [reading, setReading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold cursor-pointer'

  function download() {
    setError('')
    setNotice('')
    try {
      const data = readStudioBackup()
      const blob = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'})
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = 'chincha-studio-' + data.createdAt.slice(0, 19).replaceAll(':', '-') + 'Z.json'
      document.body.append(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(link.href), 60000)
      setNotice('ダウンロード先に JSON ファイルがあることをご確認ください。')
    } catch {
      setError('バックアップを作成できません。保存設定と学習記録をご確認ください。')
    }
  }

  async function preview(file: File) {
    setPending(null)
    setError('')
    setNotice('')
    setReading(true)
    try {
      if (file.size > 1024 * 1024) throw new Error()
      const data = parseStudioBackup(await file.text())
      setPending(data)
    } catch {
      setError('このファイルは復元できません。ここで保存した JSON ファイルを選んでください。')
    } finally {
      setReading(false)
    }
  }

  function restore(data: StudioBackup) {
    try {
      restoreStudioBackup(data, localStorage)
    } catch {
      setError('復元できませんでした。空き容量とブラウザの保存設定をご確認ください。')
      return
    }
    window.location.reload()
  }

  return (
    <section className="rounded-2xl border border-[#d8e4ef] bg-white p-4 sm:p-6 space-y-3 text-[#163658]">
      <h2 className="font-extrabold text-lg">学習記録のバックアップ</h2>
      <p className="text-sm leading-relaxed">進み具合・学習済みの文字や単語・復習リスト・前回の続きが保存されます。機種変更の前にファイルを保存し、新しい端末で読み込んでください。録音は含まれません。</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={download} className={button + ' bg-[#245e57] text-white'}><Download size={16}/>バックアップを保存</button>
        <input type="file" hidden accept=".json,application/json" ref={input} onChange={e => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) void preview(file)
        }}/>
        <button type="button" disabled={reading} onClick={() => input.current?.click()} className={button + ' bg-[#eef3fa] text-[#1e3a8a]'}><Upload size={16}/>{reading ? '読み込み中…' : 'ファイルから復元'}</button>
      </div>
      {notice && <p role="status" className="text-sm">{notice}</p>}
      {pending && <div className="space-y-3 rounded-xl bg-[#f5f8fc] p-3 text-sm">
        <h3 className="font-bold">復元内容の確認 · {new Date(pending.createdAt).toLocaleString('ja-JP')}</h3>
        <table className="w-full text-right tabular-nums">
          <thead><tr><th className="text-left">コース</th><th>現在</th><th>復元後</th></tr></thead>
          <tbody>{STUDIO_COURSES.map(({moduleId, railLabel}) =>
            <tr key={moduleId}><th className="text-left py-1">{railLabel}</th>
              <td>{progress.courses[moduleId].done}</td><td>{pending.progress.courses[moduleId].done}</td></tr>)}</tbody>
        </table>
        <p>{pending.reviews ? '復習リストも置き換えます（復元後 ' + pending.reviews.length + '件）。' : '旧形式のため、現在の復習リストはそのまま残ります。'}</p>
        <p className="font-bold text-rose-800">この端末の学習記録を置き換えます。今の記録を残すには、先にバックアップを保存してください。復元後にページを再読み込みします。</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={button + ' bg-white'} onClick={() => {setPending(null); setError('')}}>キャンセル</button>
          <button type="button" className={button + ' bg-[#1e3a8a] text-white'} onClick={() => restore(pending)}>置き換えて復元</button>
        </div>
      </div>}
      {error && <p role="alert" className="text-sm text-rose-800">{error}</p>}
    </section>
  )
}
