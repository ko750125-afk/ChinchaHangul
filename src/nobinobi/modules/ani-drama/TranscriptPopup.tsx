import { memo, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Printer, X } from 'lucide-react'
import type { AniDramaCaptionPrefs, AniDramaEpisodeData } from './AniDramaWorkspace'

interface TranscriptPopupProps {
  episode: AniDramaEpisodeData
  captions: AniDramaCaptionPrefs
  speakers: Record<string, string>
  renderKorean: (ko: string) => ReactNode
}

export const TranscriptPopup = memo(function TranscriptPopup({
  episode,
  captions,
  speakers,
  renderKorean,
}: TranscriptPopupProps) {
  const [popup, setPopup] = useState<Window | null>(null)
  const [inlineOpen, setInlineOpen] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const epNo = String(episode.number).padStart(2, '0')
  const title = `EP.${epNo} ${episode.title} · 全スクリプト`

  const hasOriginal = captions.ko || captions.kana
  const hasText = hasOriginal || captions.ja
  const bilingual = hasOriginal && captions.ja
  const originalLabel = captions.ko ? '韓国語セリフ' : 'カタカナ発音'

  useEffect(() => {
    if (!popup) return
    const onClose = () => setPopup(null)
    popup.addEventListener('pagehide', onClose)
    return () => {
      popup.removeEventListener('pagehide', onClose)
      if (!popup.closed) popup.close()
    }
  }, [popup])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (inlineOpen && !dialog.open) dialog.showModal()
    if (!inlineOpen && dialog.open) dialog.close()
  }, [inlineOpen])

  function handleOpen() {
    const preferInline =
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 767px), (pointer: coarse)').matches
    if (preferInline) {
      setInlineOpen(true)
      return
    }
    if (popup && !popup.closed) {
      popup.focus()
      return
    }
    const next = window.open(
      '',
      '_blank',
      'popup,width=980,height=850,resizable=yes,scrollbars=yes'
    )
    if (!next) {
      setInlineOpen(true)
      return
    }
    const doc = next.document
    doc.title = title
    doc.documentElement.lang = 'ja'
    const meta = doc.createElement('meta')
    meta.name = 'viewport'
    meta.content = 'width=device-width, initial-scale=1'
    const sheet = doc.createElement('link')
    sheet.rel = 'stylesheet'
    sheet.href = new URL('/ani-drama-transcript.css', window.location.origin).href
    doc.head.append(meta, sheet)
    setPopup(next)
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="ml-auto mr-2 rounded-lg border border-[#cbd7ea] bg-white px-3 py-1.5 text-xs font-extrabold text-[#1e3a8a] hover:bg-[#eff6ff] cursor-pointer transition"
      >
        全スクリプト表示
      </button>

      {/* モバイル＆フォールバック用インラインモーダル */}
      <dialog
        ref={dialogRef}
        onCancel={() => setInlineOpen(false)}
        onClose={() => setInlineOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setInlineOpen(false)
        }}
        aria-label={title}
        className="m-auto max-h-[90dvh] w-[min(94vw,760px)] overflow-hidden rounded-2xl border border-[#cbd7ea] bg-white p-0 text-[#0f172a] shadow-2xl backdrop:bg-slate-950/60"
      >
        <div className="flex items-center justify-between border-b border-[#e5ecf6] bg-[#f8fafd] px-4 py-3">
          <div>
            <span className="text-[11px] font-black text-[#1e3a8a]">EP. {epNo}</span>
            <h4 className="text-sm font-black text-[#0f172a]">{episode.title} · 全スクリプト</h4>
          </div>
          <button
            type="button"
            aria-label="閉じる"
            onClick={() => setInlineOpen(false)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#64748b] hover:bg-[#e5ecf6] cursor-pointer"
          >
            <X size={17} />
          </button>
        </div>

        <div className="max-h-[calc(90dvh-60px)] overflow-y-auto divide-y divide-[#eef3fa] px-4 py-2">
          {hasText ? (
            episode.lines.map((line, i) => (
              <div key={line.id} className="py-2.5">
                <div className="flex items-center gap-2 text-[11px] font-extrabold text-[#1e3a8a]">
                  <span className="font-mono text-[#94a3b8]">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {line.speaker && <span>{speakers[line.speaker] ?? line.speaker}</span>}
                </div>
                {captions.ko && (
                  <p
                    lang="ko"
                    className="mt-0.5 text-[16px] font-black leading-relaxed text-[#0f172a]"
                  >
                    {renderKorean(line.ko)}
                  </p>
                )}
                {captions.kana && line.reading && (
                  <p className="mt-0.5 text-xs font-bold text-[#245e57]">{line.reading}</p>
                )}
                {captions.ja && (
                  <p className="mt-0.5 text-xs font-semibold text-[#475569]">{line.ja}</p>
                )}
              </div>
            ))
          ) : (
            <p role="status" className="py-8 text-center text-sm font-bold text-[#64748b]">
              プレイヤー右上の字幕オプションから表示したい字幕を選んでください。
            </p>
          )}
        </div>
      </dialog>

      {/* PC専用：A4印刷・PDF保存対応ポップアップウィンドウ */}
      {popup &&
        !popup.closed &&
        createPortal(
          <main>
            <div className="tools">
              <span className="brand">
                チンチャハングル <span>/</span> 初心者アニメドラマ
              </span>
              <nav aria-label="スクリプトツール">
                <button
                  className="print"
                  type="button"
                  disabled={!hasText}
                  onClick={() => popup.print()}
                >
                  <Printer size={16} aria-hidden="true" />
                  印刷 / PDF保存
                </button>
                <button
                  type="button"
                  aria-label="閉じる"
                  title="閉じる"
                  onClick={() => popup.close()}
                >
                  <X size={17} />
                </button>
              </nav>
            </div>
            <article>
              <header>
                <div>
                  <span className="episode">EP. {epNo}</span>
                  <h1>{episode.title}</h1>
                  <p className="count">全スクリプト · セリフ {episode.lines.length}行</p>
                </div>
                {episode.posterPath && (
                  <img alt="" className="still" src={episode.posterPath} />
                )}
              </header>
              {hasText ? (
                <table className={bilingual ? 'bilingual' : 'single'}>
                  <colgroup>
                    <col className="who" />
                    {hasOriginal && <col />}
                    {captions.ja && <col />}
                  </colgroup>
                  <thead>
                    <tr>
                      <th scope="col">話者</th>
                      {hasOriginal && <th scope="col">{originalLabel}</th>}
                      {captions.ja && <th scope="col">日本語の意味</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {episode.lines.map((line, i) => (
                      <tr key={line.id}>
                        <th scope="row">
                          <span className="line-number">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          {line.speaker && (
                            <span className="speaker">
                              {speakers[line.speaker] ?? line.speaker}
                            </span>
                          )}
                        </th>
                        {hasOriginal && (
                          <td>
                            {captions.ko && <p lang="ko">{renderKorean(line.ko)}</p>}
                            {captions.kana && line.reading && (
                              <p className="reading">{line.reading}</p>
                            )}
                          </td>
                        )}
                        {captions.ja && <td className="meaning">{line.ja}</td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p role="status" className="empty">
                  プレイヤーで表示する字幕を選択してください。
                </p>
              )}
            </article>
          </main>,
          popup.document.body
        )}
    </>
  )
})
