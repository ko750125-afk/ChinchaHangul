import { useEffect, useState } from 'react'
import { Check, Download, Share, Smartphone, PlusSquare, X } from 'lucide-react'
import './install-guide.css'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const DISMISS_KEY = 'chincha:study:v1:hide-install'

function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true
  )
}

function isAppleMobile(): boolean {
  if (typeof navigator === 'undefined') return false
  return (
    /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  )
}

export function InstallGuide({ compact = false }: { compact?: boolean }) {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null)
  const [installed, setInstalled] = useState(isStandaloneMode)
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem(DISMISS_KEY) === '1'
    } catch {
      return false
    }
  })
  const [showSteps, setShowSteps] = useState(false)

  useEffect(() => {
    function onBeforeInstall(e: Event) {
      e.preventDefault()
      setPromptEvent(e as BeforeInstallPromptEvent)
    }
    function onInstalled() {
      setInstalled(true)
      setPromptEvent(null)
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  if (installed || (!compact && dismissed)) return null

  const apple = isAppleMobile()

  async function triggerInstall() {
    if (promptEvent) {
      await promptEvent.prompt()
      const choice = await promptEvent.userChoice
      if (choice.outcome === 'accepted') setInstalled(true)
      setPromptEvent(null)
    } else {
      setShowSteps(open => !open)
    }
  }

  function dismiss() {
    setDismissed(true)
    try {
      localStorage.setItem(DISMISS_KEY, '1')
    } catch {
      /* private storage */
    }
  }

  return (
    <aside className={'install-card' + (compact ? ' compact-install' : '')} aria-label="アプリとしてホーム画面に追加">
      <div className="install-row">
        <span className="install-icon">
          <Smartphone size={20} />
        </span>
        <div className="install-text">
          <b>ホーム画面に追加してアプリとして使う</b>
          <small>
            {apple
              ? 'iPhone / iPad でもフル画面・オフライン対応でサクサク学べます'
              : 'インストール不要でオフライン復習や記録の保持がさらに安定します'}
          </small>
        </div>
        <div className="install-btns">
          <button type="button" className="install-action" onClick={() => void triggerInstall()}>
            <Download size={15} />
            {promptEvent ? 'インストール' : showSteps ? '閉じる' : '追加方法'}
          </button>
          {!compact && (
            <button type="button" className="install-close" onClick={dismiss} aria-label="案内を閉じる">
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {showSteps && (
        <div className="install-steps">
          {apple ? (
            <ol>
              <li>
                <Share size={16} />
                <span>
                  Safari 画面下の<b>「共有」ボタン（四角から上矢印）</b>をタップします。
                </span>
              </li>
              <li>
                <PlusSquare size={16} />
                <span>
                  メニューの<b>「ホーム画面に追加」</b>を選んで「追加」を押すと完了です！
                </span>
              </li>
            </ol>
          ) : (
            <ol>
              <li>
                <PlusSquare size={16} />
                <span>
                  ブラウザ右上のメニュー（<b>⋮</b> または <b>…</b>）を開きます。
                </span>
              </li>
              <li>
                <Check size={16} />
                <span>
                  <b>「アプリをインストール」</b>または<b>「ホーム画面に追加」</b>を選択します。
                </span>
              </li>
            </ol>
          )}
        </div>
      )}
    </aside>
  )
}
