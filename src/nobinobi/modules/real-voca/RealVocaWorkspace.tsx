import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  HelpCircle,
  Layers,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react'
import { playKoreanClip, playUiTone, stopGlobalAudio } from '../../lib/audio-player'
import { saveReview } from '../../lib/review'
import { ReviewBookmark } from '../../components/ReviewPanel'
import { updateCourseProgressCount } from '../../lib/studio-progress'
import {
  BASIC_VOCA_18_SCENES,
  type BasicVocaSceneItem,
  type BasicVocaSceneTopic,
} from './basic-voca-scenes'
import { STEP_LINKED_PREVIEW_SETS } from './step-linked-voca-data'

export type LinkedStepKey = 'ani-drama' | 'travel-roleplay' | 'grammar-scene' | 'kdrama-nuance'

export interface RealVocaWorkspaceProps {
  initialTrack?: 'basic' | 'step-linked'
  initialBasicTopicId?: string
  initialLinkedStep?: LinkedStepKey
  initialLinkedSetIndex?: number
  onEnterLinkedStep?: (step: LinkedStepKey, index: number) => void
  onTrackStateChange?: (
    track: 'basic' | 'step-linked',
    step: LinkedStepKey,
    basicTopicId?: string
  ) => void
}

export interface StepLinkedPreviewWord {
  id: string
  korean: string
  kana: string
  meaningJa: string
  posAndRule: string
  audioSrc: string
  episodeLineKo: string
  episodeLineJa: string
  episodeAudioSrc?: string
}

export interface StepLinkedSet {
  stepKey: LinkedStepKey
  stepBadge: string
  courseTitle: string
  episodeTitle: string
  thumbSrc: string
  summaryJa: string
  words: StepLinkedPreviewWord[]
}

const CHECKED_VOCA_STORAGE_KEY = 'chincha_voca_checked_v1'
const BASIC_VOCA_STORAGE_KEY = 'chincha_voca_basic_v2'
const TOTAL_VOCA_UNITS =
  BASIC_VOCA_18_SCENES.length * 10 +
  STEP_LINKED_PREVIEW_SETS.reduce((acc, set) => acc + set.words.length, 0)

function loadStoredIds(key: string, fallback: string[]): string[] {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as string[]) : fallback
  } catch {
    return fallback
  }
}

function saveStoredIds(key: string, ids: string[]) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, JSON.stringify(ids))
  } catch {
    window.dispatchEvent(new Event('chincha:storage-error'))
  }
}

export function RealVocaWorkspace({
  initialTrack = 'basic',
  initialBasicTopicId = 'mart-fruits',
  initialLinkedStep = 'ani-drama',
  initialLinkedSetIndex = 0,
  onEnterLinkedStep,
  onTrackStateChange,
}: RealVocaWorkspaceProps) {
  const [vocaTrack, setVocaTrack] = useState<'basic' | 'step-linked'>(initialTrack)
  const [basicTopicId, setBasicTopicId] = useState<string>(initialBasicTopicId)
  const linkedStep = initialLinkedStep

  const currentTopic: BasicVocaSceneTopic = useMemo(
    () =>
      BASIC_VOCA_18_SCENES.find((t) => t.id === basicTopicId) ?? BASIC_VOCA_18_SCENES[0],
    [basicTopicId]
  )
  const currentTopicIndex = useMemo(
    () => BASIC_VOCA_18_SCENES.findIndex((t) => t.id === currentTopic.id),
    [currentTopic.id]
  )

  // BASIC natural-scene states (persisted, NO zoom, NO numbers)
  const [mode, setMode] = useState<'explore' | 'quiz'>('explore')
  const [selectedId, setSelectedId] = useState<string>(currentTopic.items[0].id)
  const [studiedIds, setStudiedIds] = useState<string[]>(() =>
    loadStoredIds(BASIC_VOCA_STORAGE_KEY, [])
  )
  const [showKana, setShowKana] = useState(true)
  const [blindKorean, setBlindKorean] = useState(false)
  const [catalogOpen, setCatalogOpen] = useState(false)
  const [playingSlot, setPlayingSlot] = useState<'word' | 'phrase' | null>(null)

  const [quizTarget, setQuizTarget] = useState<BasicVocaSceneItem>(currentTopic.items[0])
  const quizTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(quizTimer.current), [mode, currentTopic.id])
  const [quizScore, setQuizScore] = useState(0)
  const [quizFeedback, setQuizFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle')
  const [wrongShakeId, setWrongShakeId] = useState<string | null>(null)

  // Sort scene hitboxes from largest area to smallest area so smaller nested objects
  // (e.g., pillow on a bed, remote on a table) always sit above larger objects in click hit-testing!
  const hitboxesSortedByAreaDesc = useMemo(
    () =>
      [...currentTopic.items].sort(
        (a, b) => b.widthPct * b.heightPct - a.widthPct * a.heightPct
      ),
    [currentTopic.items]
  )

  // STEP-linked preview track states (multi-episode per course, persisted)
  const setsForCurrentStep = useMemo(() => {
    const matched = STEP_LINKED_PREVIEW_SETS.filter((s) => s.stepKey === linkedStep)
    return matched.length > 0 ? matched : [STEP_LINKED_PREVIEW_SETS[0]]
  }, [linkedStep])
  const [selectedLinkedSetIdx, setSelectedLinkedSetIdx] = useState(initialLinkedSetIndex)
  const safeLinkedSetIdx =
    selectedLinkedSetIdx < setsForCurrentStep.length ? selectedLinkedSetIdx : 0
  const currentLinkedSet = setsForCurrentStep[safeLinkedSetIdx] ?? setsForCurrentStep[0]
  const [selectedPreviewIdx, setSelectedPreviewIdx] = useState(0)
  const [checkedPreviewIds, setCheckedPreviewIds] = useState<string[]>(() =>
    loadStoredIds(CHECKED_VOCA_STORAGE_KEY, [])
  )
  const [previewMiniQuizMode, setPreviewMiniQuizMode] = useState(false)
  const previewTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(previewTimer.current), [previewMiniQuizMode, safeLinkedSetIdx])
  const [previewQuizIdx, setPreviewQuizIdx] = useState(0)
  const [previewQuizResult, setPreviewQuizResult] = useState<'idle' | 'correct' | 'wrong'>('idle')

  const activePreviewWord =
    currentLinkedSet.words[selectedPreviewIdx] ?? currentLinkedSet.words[0]

  const selectedItem = useMemo(
    () => currentTopic.items.find((i) => i.id === selectedId) ?? currentTopic.items[0],
    [currentTopic.items, selectedId]
  )

  const topicStudiedCount = useMemo(
    () => currentTopic.items.filter((i) => studiedIds.includes(i.id)).length,
    [currentTopic.items, studiedIds]
  )

  useEffect(() => {
    return () => stopGlobalAudio()
  }, [])

  const switchBasicTopic = (nextTopicId: string) => {
    stopGlobalAudio()
    playUiTone('click')
    const nextTp =
      BASIC_VOCA_18_SCENES.find((t) => t.id === nextTopicId) ?? BASIC_VOCA_18_SCENES[0]
    setBasicTopicId(nextTp.id)
    setSelectedId(nextTp.items[0].id)
    setMode('explore')
    setQuizFeedback('idle')
    setWrongShakeId(null)
    setCatalogOpen(false)
    onTrackStateChange?.('basic', linkedStep, nextTp.id)
  }

  const playWord = useCallback((item: BasicVocaSceneItem) => {
    setPlayingSlot('word')
    playKoreanClip(item.wordAudioSrc, {
      fallbackText: item.korean,
      onEnd: () => setPlayingSlot(null),
    })
  }, [])

  const playPhrase = useCallback((item: BasicVocaSceneItem) => {
    setPlayingSlot('phrase')
    playKoreanClip(item.phraseAudioSrc, {
      fallbackText: item.phraseKo,
      onEnd: () => setPlayingSlot(null),
    })
  }, [])

  const handleSelectObject = (item: BasicVocaSceneItem) => {
    if (mode === 'quiz') {
      if (quizFeedback === 'correct') return
      if (item.id === quizTarget.id) {
        playUiTone('correct')
        setQuizFeedback('correct')
        setQuizScore((s) => s + 1)
        setSelectedId(item.id)
        if (!studiedIds.includes(item.id)) {
          const nextStudied = [...studiedIds, item.id]
          setStudiedIds(nextStudied)
          saveStoredIds(BASIC_VOCA_STORAGE_KEY, nextStudied)
          updateCourseProgressCount(
            'real-voca',
            nextStudied.length + checkedPreviewIds.length,
            TOTAL_VOCA_UNITS
          )
        }
        playWord(item)
        quizTimer.current = window.setTimeout(() => {
          const pool = currentTopic.items.filter((x) => x.id !== item.id)
          const next = pool[Math.floor(Math.random() * pool.length)]
          setQuizTarget(next)
          setQuizFeedback('idle')
          playKoreanClip(next.wordAudioSrc, { fallbackText: next.korean })
        }, 1050)
      } else {
        playUiTone('wrong')
        saveReview(quizTarget.id, 'miss')
        setQuizScore(0)
        setQuizFeedback('wrong')
        setWrongShakeId(item.id)
        window.setTimeout(() => setWrongShakeId(null), 520)
      }
      return
    }

    setSelectedId(item.id)
    if (!studiedIds.includes(item.id)) {
      const nextStudied = [...studiedIds, item.id]
      setStudiedIds(nextStudied)
      saveStoredIds(BASIC_VOCA_STORAGE_KEY, nextStudied)
      updateCourseProgressCount(
        'real-voca',
        nextStudied.length + checkedPreviewIds.length,
        TOTAL_VOCA_UNITS
      )
    }
    playWord(item)
  }

  const startQuizMode = () => {
    playUiTone('click')
    window.clearTimeout(quizTimer.current)
    setMode('quiz')
    const first =
      currentTopic.items[Math.floor(Math.random() * currentTopic.items.length)]
    setQuizTarget(first)
    setQuizFeedback('idle')
    playKoreanClip(first.wordAudioSrc, { fallbackText: first.korean })
  }

  const playPreviewWordAudio = (w: StepLinkedPreviewWord) => {
    playKoreanClip(w.audioSrc, { fallbackText: w.korean })
  }

  const toggleCheckedPreview = (id: string) => {
    playUiTone('click')
    const next = checkedPreviewIds.includes(id)
      ? checkedPreviewIds.filter((x) => x !== id)
      : [...checkedPreviewIds, id]
    setCheckedPreviewIds(next)
    saveStoredIds(CHECKED_VOCA_STORAGE_KEY, next)
    updateCourseProgressCount(
      'real-voca',
      studiedIds.length + next.length,
      TOTAL_VOCA_UNITS
    )
  }

  const currentPreviewQuizWord =
    currentLinkedSet.words[previewQuizIdx % currentLinkedSet.words.length]

  const previewQuizChoices = useMemo(() => {
    const words = currentLinkedSet.words
    const total = words.length
    if (total <= 4) return words
    const targetIdx = previewQuizIdx % total
    const indices = [
      targetIdx,
      (targetIdx + 3) % total,
      (targetIdx + 7) % total,
      (targetIdx + 11) % total,
    ]
    const shift = targetIdx % 4
    const rotated = indices.map((_, i) => indices[(i + shift) % 4])
    return rotated.map((idx) => words[idx])
  }, [currentLinkedSet.words, previewQuizIdx])

  return (
    <div className="w-full max-w-[1440px] mx-auto pb-14 space-y-4">
      {/* =====================================================================
          상단 실전보카 2모드(BASIC 자연 장면 터치 도감 180어 vs STEP 연동 예습 보카 64어)
      ===================================================================== */}
      <div className="rounded-3xl border border-[#c8d6ea] bg-white p-3 sm:p-4 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
          <button
            type="button"
            onClick={() => {
              stopGlobalAudio()
              playUiTone('click')
              setVocaTrack('basic')
              onTrackStateChange?.('basic', linkedStep, currentTopic.id)
            }}
            className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-left border-2 transition cursor-pointer ${
              vocaTrack === 'basic'
                ? 'bg-[#1e3a8a] border-[#1e3a8a] text-white shadow-sm'
                : 'bg-[#f8fafc] border-[#dbe4f0] text-[#0f172a] hover:border-[#375385]'
            }`}
          >
            <Layers className="w-5 h-5 shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs sm:text-sm font-black break-words">
                  ① BASIC ボカ（自然場面タッチ図鑑・全18テーマ）
                </span>
                <span className="rounded-full bg-[#fde047] px-2 py-0.5 text-[10px] font-black text-[#0f172a] shrink-0">
                  180語収録
                </span>
              </div>
              <div
                className={`text-[11px] font-semibold break-words ${
                  vocaTrack === 'basic' ? 'text-blue-100' : 'text-[#64748b]'
                }`}
              >
                韓国の自然な生活風景の中のモノを直接タッチして発音・例文を習得
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              stopGlobalAudio()
              playUiTone('click')
              setVocaTrack('step-linked')
              onTrackStateChange?.('step-linked', linkedStep, currentTopic.id)
            }}
            className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-left border-2 transition cursor-pointer ${
              vocaTrack === 'step-linked'
                ? 'bg-[#1e3a8a] border-[#1e3a8a] text-white shadow-sm'
                : 'bg-[#f8fafc] border-[#dbe4f0] text-[#0f172a] hover:border-[#375385]'
            }`}
          >
            <BookOpenCheck className="w-5 h-5 shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs sm:text-sm font-black break-words">
                  ② STEP連動 予習ボカ（全4コース連動・全524語）
                </span>
                <span className="rounded-full bg-[#fde047] px-2 py-0.5 text-[10px] font-black text-[#0f172a] shrink-0">
                  524語収録
                </span>
              </div>
              <div
                className={`text-[11px] font-semibold break-words ${
                  vocaTrack === 'step-linked' ? 'text-blue-100' : 'text-[#64748b]'
                }`}
              >
                エピソードごとに会話で使う単語やフレーズを予習
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* =====================================================================
          MODE 1: BASIC 보카 (자연 장면 직접 터치 — 번호 없음 · 클릭 시 줌 없음!)
      ===================================================================== */}
      {vocaTrack === 'basic' && (
        <div className="rounded-[28px] border border-[#c8d6ea] bg-[#eef3fa] p-4 sm:p-6 shadow-[0_10px_30px_rgba(30,58,138,0.07)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#375385] px-3.5 py-1.5 text-xs font-black text-white">
                {currentTopic.code} / 全18場面
              </span>
              <button
                type="button"
                onClick={() => setCatalogOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#375385] bg-[#eff6ff] hover:bg-[#dbeafe] px-4 py-1.5 text-xs sm:text-[13px] font-black text-[#1e3a8a] cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span>{currentTopic.titleJa}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-bold text-[#475569]">
                この場面 {topicStudiedCount} / 10語 （全体 {studiedIds.length} / 180語）
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowKana((v) => !v)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold border transition cursor-pointer ${
                  showKana
                    ? 'bg-[#1e3a8a] border-[#1e3a8a] text-white'
                    : 'bg-white border-[#cbd5e1] text-[#334155]'
                }`}
              >
                カタカナ発音 {showKana ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={() => setBlindKorean((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-extrabold border transition cursor-pointer ${
                  blindKorean
                    ? 'bg-[#9b3f28] border-[#9b3f28] text-white'
                    : 'bg-white border-[#cbd5e1] text-[#334155]'
                }`}
              >
                {blindKorean ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>ハングル隠し暗記</span>
              </button>
            </div>
          </div>

          {/* 18テーマ一覧ドロワー（全18テーマ即時切替可能） */}
          {catalogOpen && (
            <div className="rounded-2xl bg-gradient-to-br from-[#1e3a8a] to-[#283e66] p-4 sm:p-5 text-white space-y-3 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm sm:text-base font-black">
                    韓国実生活・自然場面図鑑 全18テーマ（全180語・すべて公開中）
                  </h3>
                  <p className="text-xs text-blue-100/90 mt-0.5">
                    日本固有の場面を除外し、韓国のマート・カフェ・焼肉・粉食・コンビニ・地下鉄・薬局まで完全網羅
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCatalogOpen(false)}
                  className="rounded-lg bg-white/15 hover:bg-white/25 px-3 py-1 text-xs font-bold cursor-pointer"
                >
                  閉じる
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {BASIC_VOCA_18_SCENES.map((tp) => {
                  const isCur = tp.id === currentTopic.id
                  const doneInTp = tp.items.filter((x) => studiedIds.includes(x.id)).length
                  return (
                    <button
                      key={tp.id}
                      type="button"
                      onClick={() => switchBasicTopic(tp.id)}
                      className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 border text-left transition cursor-pointer ${
                        isCur
                          ? 'bg-white text-[#1e3a8a] border-[#fde047] font-black shadow'
                          : 'bg-white/10 hover:bg-white/20 text-white border-white/15'
                      }`}
                    >
                      <div className="min-w-0 break-words text-xs font-extrabold">
                        <span
                          className={`mr-1.5 rounded px-1.5 py-0.5 font-mono text-[10px] ${
                            isCur ? 'bg-[#eff6ff] text-[#1e3a8a]' : 'bg-black/20 text-blue-100'
                          }`}
                        >
                          {tp.code}
                        </span>
                        {tp.titleJa}
                      </div>
                      <span
                        className={`font-mono text-[10px] font-bold shrink-0 ml-2 ${
                          isCur ? 'text-[#245e57]' : 'text-blue-200'
                        }`}
                      >
                        {doneInTp}/10
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playUiTone('click')
                  setMode('explore')
                }}
                className={`rounded-2xl px-5 py-2.5 text-xs sm:text-sm font-black transition cursor-pointer ${
                  mode === 'explore'
                    ? 'bg-[#245e57] text-white shadow-sm'
                    : 'bg-white text-[#334155] border border-[#cbd5e1] hover:bg-slate-50'
                }`}
              >
                👆 場面タッチ探索モード
              </button>
              <button
                type="button"
                onClick={startQuizMode}
                className={`inline-flex items-center gap-1.5 rounded-2xl px-5 py-2.5 text-xs sm:text-sm font-black transition cursor-pointer ${
                  mode === 'quiz'
                    ? 'bg-[#d9684c] text-white shadow-sm'
                    : 'bg-white text-[#334155] border border-[#cbd5e1] hover:bg-slate-50'
                }`}
              >
                <HelpCircle className="w-4 h-4" />
                <span>🎯 音声を聞いて絵を当てる無限クイズ</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const prevIdx =
                    (currentTopicIndex - 1 + BASIC_VOCA_18_SCENES.length) %
                    BASIC_VOCA_18_SCENES.length
                  switchBasicTopic(BASIC_VOCA_18_SCENES[prevIdx].id)
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-[#cbd7ea] bg-white hover:bg-[#eff6ff] px-3 py-2 text-xs font-extrabold text-[#1e3a8a] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>前の場面</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const nextIdx = (currentTopicIndex + 1) % BASIC_VOCA_18_SCENES.length
                  switchBasicTopic(BASIC_VOCA_18_SCENES[nextIdx].id)
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-[#1e3a8a] hover:bg-[#172e6e] px-3 py-2 text-xs font-extrabold text-white cursor-pointer"
              >
                <span>次の場面</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* メイン2列：左＝自然な4:3風景イラスト（番号なし・ズームなし） / 右＝単語＆韓国日常例文カード */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,620px)_minmax(0,1fr)] gap-6 items-start">
            <div className="rounded-3xl border-2 border-[#c8d6ea] bg-white p-3 shadow-md space-y-2">
              <div className="relative w-full aspect-[4/3] overflow-hidden rounded-2xl bg-[#f1f5f9] select-none">
                <img
                  src={currentTopic.imageSrc}
                  alt={currentTopic.titleJa}
                  draggable={false}
                  className="w-full h-full object-cover"
                />

                {/* 番号なし・ズームなしの自然なオブジェクト直接クリック領域（小さい領域ほど手前のz-index） */}
                {hitboxesSortedByAreaDesc.map((item, zIdx) => {
                  const active = mode === 'explore' && item.id === selectedItem.id
                  const correctFlash =
                    mode === 'quiz' && quizFeedback === 'correct' && item.id === quizTarget.id
                  const shaking = wrongShakeId === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-label={mode === 'quiz' ? 'イラストの項目を選択' : item.meaningJa}
                      onClick={() => handleSelectObject(item)}
                      style={{
                        left: `${item.xPct}%`,
                        top: `${item.yPct}%`,
                        width: `${item.widthPct}%`,
                        height: `${item.heightPct}%`,
                        zIndex: 10 + zIdx,
                      }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-2xl transition-all duration-200 cursor-pointer focus:outline-none ${
                        shaking
                          ? 'animate-quiz-shake border-2 border-rose-500 bg-rose-500/20'
                          : correctFlash
                            ? 'border-3 border-[#10b981] bg-[#10b981]/18 shadow-[0_0_0_3px_rgba(255,255,255,0.9)]'
                            : active
                              ? 'border-2 border-[#d9684c] bg-[#d9684c]/10 shadow-[0_0_0_3px_rgba(255,255,255,0.88),0_8px_20px_rgba(217,104,76,0.28)]'
                              : 'border-2 border-transparent hover:border-white/90 hover:bg-white/15 hover:shadow-[0_0_0_2px_rgba(30,58,138,0.35)]'
                      }`}
                    />
                  )
                })}
              </div>

              <p className="px-1 text-[11.5px] font-bold text-[#64748b] text-center">
                👆 イラストの中の気になるモノを直接クリックすると、右側に韓国語と発音が表示されます
              </p>
            </div>

            <div className="space-y-4">
              {mode === 'quiz' ? (
                <div className="rounded-3xl border-2 border-[#d9684c] bg-white p-6 shadow-md space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#fff1ed] px-3 py-1 text-xs font-black text-[#b84e34]">
                      🎯 リスニング＆自然場面タッチクイズ
                    </span>
                    <span className="text-sm font-black text-[#1e3a8a]">
                      連続正解：{quizScore} 問
                    </span>
                  </div>

                  <div className="rounded-2xl bg-[#f8fafd] border border-[#dbe4f0] p-5 text-center space-y-3">
                    <p className="text-sm font-bold text-[#334155]">
                      聞こえた韓国語にあたるモノを、左のイラストの中から直接タッチしてください！
                    </p>
                    <button
                      type="button"
                      onClick={() => playWord(quizTarget)}
                      className="inline-flex items-center gap-2 rounded-full bg-[#245e57] hover:bg-[#174a43] px-6 py-3 text-sm font-black text-white shadow cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>もう一度発音を聞く</span>
                    </button>
                    {showKana && (
                      <p className="text-xs font-bold text-[#2563eb]">
                        ヒント：[{quizTarget.kana}]
                      </p>
                    )}
                  </div>

                  {quizFeedback === 'correct' && (
                    <div className="rounded-2xl bg-[#ecfdf5] border border-[#6ee7b7] p-3.5 text-center font-black text-[#047857]">
                      ⭕ 正解！「{quizTarget.korean}（{quizTarget.meaningJa}）」です！
                    </div>
                  )}
                  {quizFeedback === 'wrong' && (
                    <div className="rounded-2xl bg-[#fff1ed] border border-[#f5c2b3] p-3.5 text-center font-black text-[#9b3f28]">
                      惜しい！もう一度音を聞いて別のモノをタッチしてみましょう。
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-3xl border border-[#c8d6ea] bg-white p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#eff6ff] border border-[#bfdbfe] px-3 py-1 text-xs font-extrabold text-[#1e3a8a]">
                      {currentTopic.subtitleJa}
                    </span>
                    {studiedIds.includes(selectedItem.id) && (
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#059669]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>学習済み</span>
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#f4f8fd] border border-[#dbe4f0] p-4 sm:p-5">
                    <div className="space-y-1">
                      {showKana && !blindKorean && (
                        <span className="block text-xs sm:text-sm font-extrabold text-[#2563eb]">
                          [{selectedItem.kana}]
                        </span>
                      )}
                      <div className="flex flex-wrap items-baseline gap-3">
                        <span
                          lang="ko"
                          onClick={() => {
                            if (blindKorean) playWord(selectedItem)
                          }}
                          className={`text-3xl sm:text-4xl font-black tracking-tight ${
                            blindKorean
                              ? 'bg-[#dbe4f0] text-transparent rounded-xl px-3 select-none cursor-pointer hover:text-[#0f172a] transition-colors'
                              : 'text-[#0f172a]'
                          }`}
                          title={blindKorean ? 'ホバーまたはクリックで確認' : undefined}
                        >
                          {selectedItem.korean}
                        </span>
                        <span className="text-xl sm:text-2xl font-black text-[#1e3a8a]">
                          {selectedItem.meaningJa}
                        </span>
                      </div>
                    </div>

                    <ReviewBookmark id={selectedItem.id} />
                    <button
                      type="button"
                      onClick={() => playWord(selectedItem)}
                      className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-black text-white shadow-xs transition cursor-pointer ${
                        playingSlot === 'word'
                          ? 'bg-[#d9684c]'
                          : 'bg-[#245e57] hover:bg-[#174a43]'
                      }`}
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>単語を聞く</span>
                    </button>
                  </div>

                  <div className="rounded-2xl border border-[#dbe4f0] bg-[#f8fafc] p-4 sm:p-5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-[#375385]">
                        🇰🇷 韓国のリアル日常例文
                      </span>
                      <button
                        type="button"
                        onClick={() => playPhrase(selectedItem)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold border transition cursor-pointer ${
                          playingSlot === 'phrase'
                            ? 'bg-[#d9684c] border-[#d9684c] text-white'
                            : 'bg-white border-[#375385] text-[#1e3a8a] hover:bg-[#eff6ff]'
                        }`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>例文を聞く</span>
                      </button>
                    </div>

                    {showKana && !blindKorean && (
                      <p className="text-xs font-bold text-[#2563eb] leading-relaxed">
                        {selectedItem.phraseKana}
                      </p>
                    )}
                    <p
                      lang="ko"
                      className="text-base sm:text-lg font-black text-[#0f172a] leading-snug"
                    >
                      {selectedItem.phraseKo}
                    </p>
                    <p className="text-xs sm:text-sm font-semibold text-[#475569]">
                      {selectedItem.phraseJa}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#fff8ed] border border-[#f2d7ad] px-4 py-3 flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-[#c2410c] shrink-0 mt-0.5" />
                    <p className="text-xs font-semibold text-[#5c3d21] leading-relaxed">
                      {selectedItem.nuanceNoteJa}
                    </p>
                  </div>
                </div>
              )}

              {/* 번호 없는 깔끔한 10단어 카드 리스트 */}
              <div className="rounded-3xl border border-[#c8d6ea] bg-white p-4 sm:p-5 space-y-3">
                <h4 className="text-xs font-black text-[#334155] uppercase tracking-wider">
                  この場面の単語リスト（クリックで即再生）
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {currentTopic.items.map((item) => {
                    const active = mode === 'explore' && item.id === selectedItem.id
                    const done = studiedIds.includes(item.id)
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectObject(item)}
                        className={`relative rounded-2xl p-2.5 border text-left transition cursor-pointer ${
                          active
                            ? 'bg-[#1e3a8a] border-[#1e3a8a] text-white shadow'
                            : 'bg-[#f8fafc] border-[#dbe4f0] text-[#0f172a] hover:border-[#2563eb]'
                        }`}
                      >
                        {done && (
                          <CheckCircle2
                            className={`absolute top-2 right-2 w-3.5 h-3.5 ${
                              active ? 'text-[#fde047]' : 'text-[#10b981]'
                            }`}
                          />
                        )}
                        <div lang="ko" className="text-sm font-black break-words pr-4">
                          {blindKorean ? '•••' : item.korean}
                        </div>
                        <div
                          className={`mt-0.5 text-[11px] font-semibold break-words ${
                            active ? 'text-blue-100' : 'text-[#64748b]'
                          }`}
                        >
                          {item.meaningJa}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODE 2: STEP 연동 예습 보카
      ===================================================================== */}
      {vocaTrack === 'step-linked' && (
        <div className="rounded-[28px] border border-[#c8d6ea] bg-[#eef3fa] p-4 sm:p-6 shadow-[0_10px_30px_rgba(30,58,138,0.07)] space-y-5">
          {setsForCurrentStep.length > 1 && (
            <div className="rounded-2xl border border-[#c8d6ea] bg-white px-3.5 py-3 shadow-2xs">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-black text-[#1e3a8a]">
                  エピソード別 予習ボカ選択（全{setsForCurrentStep.length}編 · 計
                  {setsForCurrentStep.reduce((acc, s) => acc + s.words.length, 0)}語）
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {setsForCurrentStep.map((s, idx) => {
                  const isActive = idx === safeLinkedSetIdx
                  const shortLabel = s.episodeTitle.split('·')[0]?.trim() || `#${idx + 1}`
                  return (
                    <button
                      key={`${s.stepKey}-${idx}`}
                      type="button"
                      onClick={() => {
                        stopGlobalAudio()
                        playUiTone('click')
                        setSelectedLinkedSetIdx(idx)
                        setSelectedPreviewIdx(0)
                        setPreviewQuizIdx(0)
                        setPreviewQuizResult('idle')
                      }}
                      className={`rounded-full px-3 py-1.5 text-xs font-extrabold border transition cursor-pointer ${
                        isActive
                          ? 'bg-[#1e3a8a] border-[#1e3a8a] text-white shadow-xs'
                          : 'bg-[#f8fafc] border-[#dbe4f0] text-[#334155] hover:border-[#2563eb]'
                      }`}
                    >
                      {shortLabel}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div className="rounded-3xl border border-[#c8d6ea] bg-white p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
            <div className="flex items-center gap-3.5 min-w-0">
              <img
                src={currentLinkedSet.thumbSrc}
                alt={currentLinkedSet.episodeTitle}
                className="w-24 sm:w-28 aspect-video rounded-xl object-cover border border-[#dbe4f0] shrink-0"
              />
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#375385] px-3 py-0.5 text-[11px] font-black text-white">
                    {currentLinkedSet.stepBadge}
                  </span>
                  <h3 className="text-sm sm:text-base font-black text-[#0f172a] break-words">
                    {currentLinkedSet.episodeTitle} — {currentLinkedSet.stepKey === 'grammar-scene' ? '予習' : '本編網羅'} {currentLinkedSet.words.length}語
                  </h3>
                </div>
                <p className="text-xs text-[#475569] font-medium leading-relaxed">
                  {currentLinkedSet.summaryJa}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowKana((v) => !v)}
                className={`rounded-full px-3.5 py-2 text-xs font-extrabold border transition cursor-pointer ${
                  showKana
                    ? 'bg-[#1e3a8a] border-[#1e3a8a] text-white'
                    : 'bg-white border-[#cbd5e1] text-[#334155]'
                }`}
              >
                カタカナ発音 {showKana ? 'ON' : 'OFF'}
              </button>

              <button
                type="button"
                onClick={() => {
                  playUiTone('click')
                  setPreviewMiniQuizMode((m) => !m)
                  setPreviewQuizResult('idle')
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-black border transition cursor-pointer ${
                  previewMiniQuizMode
                    ? 'bg-[#d9684c] border-[#d9684c] text-white'
                    : 'bg-white border-[#cbd5e1] text-[#334155] hover:bg-slate-50'
                }`}
              >
                <HelpCircle className="w-4 h-4 text-[#d9684c]" />
                <span>{previewMiniQuizMode ? '単語カードに戻る' : '4択 予習テスト'}</span>
              </button>

              {onEnterLinkedStep && (
                <button
                  type="button"
                  onClick={() => onEnterLinkedStep(currentLinkedSet.stepKey, safeLinkedSetIdx)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#245e57] hover:bg-[#174a43] px-4 py-2 text-xs sm:text-sm font-black text-white shadow-xs cursor-pointer"
                >
                  <span>予習完了！本編へ進む</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[370px_minmax(0,1fr)] gap-5 items-start">
            <div className="rounded-3xl border border-[#c8d6ea] bg-white p-3.5 space-y-2.5 shadow-2xs">
              <div className="flex items-center justify-between px-1 pb-1">
                <span className="text-xs font-black text-[#334155]">
                  本編登場の予習リスト（全{currentLinkedSet.words.length}語）
                </span>
                <span className="text-[11px] font-extrabold text-[#1e3a8a]">
                  チェック済み{' '}
                  {
                    currentLinkedSet.words.filter((w) => checkedPreviewIds.includes(w.id))
                      .length
                  }
                  /{currentLinkedSet.words.length}
                </span>
              </div>

              <div className="max-h-[540px] overflow-y-auto pr-1 space-y-2">
                {currentLinkedSet.words.map((w, idx) => {
                  const active = !previewMiniQuizMode && idx === selectedPreviewIdx
                  const checked = checkedPreviewIds.includes(w.id)
                  return (
                    <div
                      key={w.id}
                      onClick={() => {
                        setPreviewMiniQuizMode(false)
                        setSelectedPreviewIdx(idx)
                        playPreviewWordAudio(w)
                      }}
                      className={`flex items-center justify-between gap-2 rounded-2xl p-2.5 border transition cursor-pointer ${
                        active
                          ? 'bg-[#eff6ff] border-[#1e3a8a] shadow-2xs'
                          : 'bg-[#f8fafc] border-[#dbe4f0] hover:border-[#3b82f6]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div lang="ko" className="text-[15px] font-black text-[#0f172a] break-words">
                          {w.korean}
                        </div>
                        {showKana && (
                          <div className="text-[11px] font-bold text-[#2563eb] break-words">
                            [{w.kana}]
                          </div>
                        )}
                        <div className="text-xs font-semibold text-[#64748b] break-words">
                          {w.meaningJa}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleCheckedPreview(w.id)
                        }}
                        title="覚えたチェック"
                        className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold border shrink-0 cursor-pointer ${
                          checked
                            ? 'bg-[#ecfdf5] border-[#6ee7b7] text-[#047857]'
                            : 'bg-white border-[#dbe4f0] text-[#64748b]'
                        }`}
                      >
                        {checked ? '✓ OK' : '確認'}
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>

            {previewMiniQuizMode && currentPreviewQuizWord ? (
              <div className="rounded-3xl border-2 border-[#d9684c] bg-white p-6 space-y-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#fff1ed] px-3 py-1 text-xs font-black text-[#b84e34]">
                    ⚡ 4択 予習チェックテスト（{previewQuizIdx + 1} /{' '}
                    {currentLinkedSet.words.length}）
                  </span>
                  <button
                    type="button"
                    onClick={() => playPreviewWordAudio(currentPreviewQuizWord)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#245e57] px-4 py-1.5 text-xs font-extrabold text-white cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>発音を聞く</span>
                  </button>
                </div>

                <div className="rounded-2xl bg-[#f8fafc] border border-[#dbe4f0] p-5 text-center space-y-1.5">
                  <p className="text-xs font-bold text-[#64748b]">次の日本語にあたる韓国語は？</p>
                  <p className="text-xl sm:text-2xl font-black text-[#1e3a8a]">
                    「{currentPreviewQuizWord.meaningJa}」
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {previewQuizChoices.map((cand) => (
                    <button
                      key={cand.id}
                      type="button"
                      onClick={() => {
                        if (previewQuizResult === 'correct') return
                        if (cand.id === currentPreviewQuizWord.id) {
                          playUiTone('correct')
                          setPreviewQuizResult('correct')
                          playPreviewWordAudio(cand)
                          if (!checkedPreviewIds.includes(cand.id)) {
                            const nextChecked = [...checkedPreviewIds, cand.id]
                            setCheckedPreviewIds(nextChecked)
                            saveStoredIds(CHECKED_VOCA_STORAGE_KEY, nextChecked)
                            updateCourseProgressCount(
                              'real-voca',
                              studiedIds.length + nextChecked.length,
                              TOTAL_VOCA_UNITS
                            )
                          }
                          previewTimer.current = window.setTimeout(() => {
                            setPreviewQuizResult('idle')
                            setPreviewQuizIdx(
                              (i) => (i + 1) % currentLinkedSet.words.length
                            )
                          }, 950)
                        } else {
                          playUiTone('wrong')
                          saveReview(currentPreviewQuizWord.id, 'miss')
                          setPreviewQuizResult('wrong')
                        }
                      }}
                      className="rounded-2xl border border-[#dbe4f0] bg-[#f8fafc] hover:border-[#1e3a8a] hover:bg-[#eff6ff] p-3.5 text-left transition cursor-pointer"
                    >
                      <div lang="ko" className="text-lg font-black text-[#0f172a]">
                        {cand.korean}
                      </div>
                      {showKana && (
                        <div className="text-xs font-bold text-[#2563eb]">[{cand.kana}]</div>
                      )}
                    </button>
                  ))}
                </div>

                {previewQuizResult === 'correct' && (
                  <div className="rounded-2xl bg-[#ecfdf5] border border-[#6ee7b7] p-3 text-center text-sm font-black text-[#047857]">
                    ⭕ バッチリです！次の単語へ進みます。
                  </div>
                )}
                {previewQuizResult === 'wrong' && (
                  <div className="rounded-2xl bg-[#fff1ed] border border-[#f5c2b3] p-3 text-center text-sm font-black text-[#9b3f28]">
                    もう一度選んでみましょう！
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-3xl border border-[#c8d6ea] bg-white p-5 sm:p-6 space-y-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[#eff6ff] border border-[#bfdbfe] px-3 py-1 text-xs font-extrabold text-[#1e3a8a]">
                    {activePreviewWord.posAndRule}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleCheckedPreview(activePreviewWord.id)}
                    className={`rounded-full px-3.5 py-1 text-xs font-extrabold border cursor-pointer ${
                      checkedPreviewIds.includes(activePreviewWord.id)
                        ? 'bg-[#ecfdf5] border-[#6ee7b7] text-[#047857]'
                        : 'bg-[#f8fafc] border-[#dbe4f0] text-[#475569]'
                    }`}
                  >
                    {checkedPreviewIds.includes(activePreviewWord.id)
                      ? '✓ 予習チェック済み'
                      : '覚えたらチェック'}
                  </button>
                </div>

                <div className="rounded-2xl bg-[#f4f8fd] border border-[#dbe4f0] p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    {showKana && (
                      <div className="text-xs sm:text-sm font-extrabold text-[#2563eb]">
                        [{activePreviewWord.kana}]
                      </div>
                    )}
                    <div lang="ko" className="text-3xl sm:text-4xl font-black text-[#0f172a]">
                      {activePreviewWord.korean}
                    </div>
                    <div className="text-lg sm:text-xl font-black text-[#1e3a8a]">
                      {activePreviewWord.meaningJa}
                    </div>
                  </div>

                  <ReviewBookmark id={activePreviewWord.id} />
                  <button
                    type="button"
                    onClick={() => playPreviewWordAudio(activePreviewWord)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#245e57] hover:bg-[#174a43] px-5 py-3 text-sm font-black text-white shadow-xs cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>単語を聞く</span>
                  </button>
                </div>

                <div className="rounded-2xl border border-[#dbe4f0] bg-[#f8fafc] p-4 sm:p-5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-[#375385]">
                      🇰🇷 本編エピソードでの実際の使われ方（予習プレビュー）
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        playKoreanClip(
                          activePreviewWord.episodeAudioSrc ?? activePreviewWord.audioSrc,
                          { fallbackText: activePreviewWord.episodeLineKo }
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#375385] bg-white hover:bg-[#eff6ff] px-3.5 py-1.5 text-xs font-extrabold text-[#1e3a8a] cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>セリフを聞く</span>
                    </button>
                  </div>
                  <p lang="ko" className="text-base sm:text-lg font-black text-[#0f172a]">
                    “{activePreviewWord.episodeLineKo}”
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-[#475569]">
                    {activePreviewWord.episodeLineJa}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const prevIdx =
                        (selectedPreviewIdx - 1 + currentLinkedSet.words.length) %
                        currentLinkedSet.words.length
                      setSelectedPreviewIdx(prevIdx)
                      playPreviewWordAudio(currentLinkedSet.words[prevIdx])
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#dbe4f0] bg-[#f8fafc] hover:bg-[#eff6ff] px-4 py-2 text-xs font-extrabold text-[#1e3a8a] cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>前の単語</span>
                  </button>

                  <span className="font-mono text-xs font-extrabold text-[#64748b]">
                    {selectedPreviewIdx + 1} / {currentLinkedSet.words.length} 語
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = (selectedPreviewIdx + 1) % currentLinkedSet.words.length
                      setSelectedPreviewIdx(nextIdx)
                      playPreviewWordAudio(currentLinkedSet.words[nextIdx])
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#1e3a8a] hover:bg-[#172e6e] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                  >
                    <span>次の単語</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
