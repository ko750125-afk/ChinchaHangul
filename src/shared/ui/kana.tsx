import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { parseKanaPreference, resolveKanaVisibility, type KanaPreference } from './kana-policy'
import './kana.css'

const STORAGE_KEY = 'chincha:study:v1:kana'
const Guide = createContext<{ visible: boolean; toggle: () => void } | null>(null)

export function KanaGuide({ finished = [], children }: { finished?: readonly number[]; children: ReactNode }) {
  const [preference, setPreference] = useState<KanaPreference>(() => {
    try {
      return parseKanaPreference(localStorage.getItem(STORAGE_KEY))
    } catch {
      return 'auto'
    }
  })

  useEffect(() => {
    if (preference === 'auto') return
    try {
      localStorage.setItem(STORAGE_KEY, preference)
    } catch {
      /* private storage */
    }
  }, [preference])

  const visible = resolveKanaVisibility(preference, finished)
  function toggle() {
    setPreference(visible ? 'off' : 'on')
  }

  return <Guide value={{ visible, toggle }}>{children}</Guide>
}

export function KanaToggle() {
  const guide = useContext(Guide)!
  return (
    <button
      type="button"
      className="kana-toggle"
      role="switch"
      aria-checked={guide.visible}
      onClick={guide.toggle}
      title={guide.visible ? 'カタカナを隠す' : 'カタカナを表示'}
    >
      カタカナ
      <span aria-hidden="true" />
    </button>
  )
}

export function Kana({ text, peekable = true }: { text: string; peekable?: boolean }) {
  const guide = useContext(Guide)
  const [peekText, setPeekText] = useState<string | null>(null)
  if (!guide) return null
  if (guide.visible) return <span className="kana" lang="ja">{text}</span>
  if (!peekable) return null
  const open = peekText === text
  return open ? (
    <span className="kana kana-peeked" lang="ja">
      {text}
      <button type="button" className="kana-peek-close" onClick={() => setPeekText(null)} aria-label="カタカナを隠す">
        <EyeOff size={13} />
      </button>
    </span>
  ) : (
    <button type="button" className="kana-peek" onClick={() => setPeekText(text)}>
      <Eye size={13} />
      カナを見る
    </button>
  )
}
