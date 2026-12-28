import { useEffect, useRef, type ReactNode } from 'react'
import { Volume2, X } from 'lucide-react'
import { playKoreanClip } from '../../lib/audio-player'
import type { AniDramaLine } from './AniDramaWorkspace'

interface AniDramaLineDialogProps {
  episodeNumber: number
  index: number
  line: AniDramaLine
  koreanWithRuby: ReactNode
  onReplayLineInVideo: () => void
  onClose: () => void
}

export function AniDramaLineDialog({
  episodeNumber,
  index,
  line,
  koreanWithRuby,
  onReplayLineInVideo,
  onClose,
}: AniDramaLineDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const epCode = String(episodeNumber).padStart(2, '0')

  useEffect(() => {
    const el = dialogRef.current
    if (!el) return
    if (!el.open) el.showModal()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="ani-line-dialog-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
      onKeyDown={(e) => e.stopPropagation()}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain rounded-2xl border border-[#cbd7ea] bg-white p-0 text-left text-[#0f172a] shadow-2xl backdrop:bg-slate-950/60"
    >
      <article>
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-[#e5ecf6] bg-white py-1.5 pl-5 pr-2">
          <h2 id="ani-line-dialog-title" className="text-sm font-black text-[#1e3a8a]">
            第{epCode}話 · {index + 1}番セリフ解説
          </h2>
          <button
            type="button"
            aria-label="解説を閉じる"
            className="rounded-full p-2.5 text-[#64748b] hover:bg-[#eff6ff] hover:text-[#1e3a8a] cursor-pointer"
            onClick={() => dialogRef.current?.close()}
          >
            <X size={20} />
          </button>
        </header>

        <div className="bg-[#eff6ff] px-5 py-5 sm:px-7 space-y-1.5">
          <div className="flex items-start justify-between gap-3">
            <p lang="ko" className="text-2xl font-black leading-loose text-[#0f172a]">
              {koreanWithRuby}
            </p>
            <button
              type="button"
              onClick={onReplayLineInVideo}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#1e3a8a] hover:bg-[#172e6e] px-3.5 py-1.5 text-xs font-extrabold text-white cursor-pointer shadow-2xs mt-1"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>この場面を再生</span>
            </button>
          </div>
          {line.reading && (
            <p className="text-xs sm:text-sm font-extrabold text-[#245e57]">{line.reading}</p>
          )}
          <p className="pt-1 text-sm sm:text-base font-bold text-[#334155]">{line.ja}</p>
        </div>

        <div className="space-y-3.5 px-5 py-5 sm:px-7">
          <div className="space-y-1.5">
            <h3 className="text-xs sm:text-sm font-black text-[#1e3a8a]">
              💡 こういう時に使います
            </h3>
            <p className="text-sm sm:text-[15px] font-medium leading-7 text-[#1e293b]">
              {line.tip}
            </p>
          </div>

          {line.vocab && line.vocab.length > 0 && (
            <div className="space-y-2 pt-1">
              <h3 className="text-xs sm:text-sm font-black text-[#1e3a8a]">単語と表現</h3>
              <dl className="divide-y divide-[#e5ecf6] border-y border-[#e5ecf6]">
                {line.vocab.map((v, i) => (
                  <div
                    key={`${v.ko}-${i}`}
                    className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3 py-2.5 items-center"
                  >
                    <dt className="min-w-0">
                      <button
                        type="button"
                        onClick={() => playKoreanClip('', { fallbackText: v.ko })}
                        className="inline-flex items-center gap-1.5 text-left font-black text-[#0f172a] hover:text-[#1e3a8a] cursor-pointer"
                      >
                        <span lang="ko">{v.ko}</span>
                        <Volume2 className="w-3.5 h-3.5 text-[#245e57] shrink-0" />
                      </button>
                      <span className="block text-[11px] font-bold text-[#2563eb]">
                        [{v.kana}]
                      </span>
                    </dt>
                    <dd className="text-sm font-semibold text-[#475569]">{v.ja}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </article>
    </dialog>
  )
}
