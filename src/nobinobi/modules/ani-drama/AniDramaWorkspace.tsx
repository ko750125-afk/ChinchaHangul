import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ListVideo,
  Maximize,
  Minimize,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Timer,
} from 'lucide-react'
import { playUiTone } from '../../lib/audio-player'
import { updateCourseProgressCount } from '../../lib/studio-progress'
import { AniDramaLineDialog } from './AniDramaLineDialog'
import styles from './AniDramaTranscript.module.css'
import { TranscriptPopup } from './TranscriptPopup'

export interface AniDramaVocabNote {
  ko: string
  kana: string
  ja: string
}

export interface AniDramaLine {
  id: string
  order: number
  scene: number
  start: number
  end: number
  speaker: string
  ko: string
  ja: string
  reading: string
  vocab: AniDramaVocabNote[]
  tip: string
}

export interface AniDramaEpisodeData {
  id: string
  number: number
  partTitle: string
  title: string
  titleKo: string
  locationBadge: string
  soundscapeNote: string
  duration: number
  videoPath: string
  posterPath: string
  speakerLabels: Record<string, string>
  readings?: Record<string, string>
  lines: AniDramaLine[]
}

export interface AniDramaCaptionPrefs {
  ko: boolean
  ruby: boolean
  ja: boolean
  kana: boolean
}

interface EpisodeCatalogEntry {
  number: number
  title: string
  ready: boolean
  jsonPath?: string
}

const EPISODES_PER_PART = 4

const PART_TITLES = [
  '一日の挨拶と注文',
  '退勤・買い物・週末',
  '体調・トラブル・総復習',
] as const

const EPISODE_CATALOG: EpisodeCatalogEntry[] = [
  {
    number: 1,
    title: '初出勤の朝とカフェ注文',
    ready: true,
    jsonPath: '/ani-drama/hana-ep01/episode.json',
  },
  {
    number: 2,
    title: '会社到着とはじめての挨拶',
    ready: true,
    jsonPath: '/ani-drama/hana-ep02/episode.json',
  },
  {
    number: 3,
    title: 'お昼休みの定番食堂注文',
    ready: true,
    jsonPath: '/ani-drama/hana-ep03/episode.json',
  },
  {
    number: 4,
    title: 'コンビニ会計と交通カード充電',
    ready: true,
    jsonPath: '/ani-drama/hana-ep04/episode.json',
  },
  {
    number: 5,
    title: '退勤の挨拶と地下鉄下車',
    ready: true,
    jsonPath: '/ani-drama/hana-ep05/episode.json',
  },
  {
    number: 6,
    title: '近所のマートで買い物',
    ready: true,
    jsonPath: '/ani-drama/hana-ep06/episode.json',
  },
  {
    number: 7,
    title: '同僚と週末の約束',
    ready: true,
    jsonPath: '/ani-drama/hana-ep07/episode.json',
  },
  {
    number: 8,
    title: '雨の日のタクシー乗車',
    ready: true,
    jsonPath: '/ani-drama/hana-ep08/episode.json',
  },
  {
    number: 9,
    title: '薬局で風邪薬と絆創膏',
    ready: true,
    jsonPath: '/ani-drama/hana-ep09/episode.json',
  },
  {
    number: 10,
    title: 'カフェの忘れ物探し',
    ready: true,
    jsonPath: '/ani-drama/hana-ep10/episode.json',
  },
  {
    number: 11,
    title: 'デリバリーと宅配便',
    ready: true,
    jsonPath: '/ani-drama/hana-ep11/episode.json',
  },
  {
    number: 12,
    title: 'ソウル生活1ヶ月・サムギョプサル乾杯',
    ready: true,
    jsonPath: '/ani-drama/hana-ep12/episode.json',
  },
]

/** Common surface-pronunciation dictionary (liaison, nasalization, tensification) */
const COMMON_KO_PRON_RUBIES: Record<string, string> = {
  '첫 출근': '첟출근',
  여덟: '여덜',
  없네: '엄네',
  있다: '읻따',
  주문하시겠어요: '주무나시게써요',
  가져갈게요: '가져갈께요',
  나왔습니다: '나왇씀니다',
  감사합니다: '감사함니다',
  지하철역이: '지하철려기',
  지하철역: '지하철력',
  앞이네: '아피네',
  잘해: '자래',
  먹어요: '머거요',
  있어요: '이써요',
  없어요: '업써요',
  좋아요: '조아요',
  입니다: '임니다',
  같이: '가치',
}

const DEFAULT_SPEAKERS: Record<string, string> = {
  hana: 'ハナ',
  clerk: 'カフェ店員',
}

const PLAYBACK_RATES = [1, 1.2, 1.5] as const
const CAPTION_STORAGE_KEY = 'chincha_ani_drama_captions_v1'
const HINT_KEY = 'chincha_ani_drama_caption_hint_seen_v1'
const KEYBOARD_HINT_KEY = 'chincha_ani_drama_fullscreen_keys_seen_v1'

const DEFAULT_CAPTIONS: AniDramaCaptionPrefs = {
  ko: true,
  ruby: true,
  ja: true,
  kana: true,
}

const SUBTITLE_SHADOW =
  '-2px -2px 0 rgba(15,23,42,0.94), 2px -2px 0 rgba(15,23,42,0.94), -2px 2px 0 rgba(15,23,42,0.94), 2px 2px 0 rgba(15,23,42,0.94), 0 3px 8px rgba(0,0,0,0.65)'

const RT_SHADOW =
  '-1px -1px 0 rgba(15,23,42,0.96), 1px -1px 0 rgba(15,23,42,0.96), -1px 1px 0 rgba(15,23,42,0.96), 1px 1px 0 rgba(15,23,42,0.96)'

function loadInitialCaptions(): AniDramaCaptionPrefs {
  if (typeof window === 'undefined') return DEFAULT_CAPTIONS
  try {
    const raw = window.localStorage.getItem(CAPTION_STORAGE_KEY)
    if (!raw) return DEFAULT_CAPTIONS
    const parsed = JSON.parse(raw) as Partial<AniDramaCaptionPrefs>
    return {
      ko: typeof parsed.ko === 'boolean' ? parsed.ko : DEFAULT_CAPTIONS.ko,
      ruby: typeof parsed.ruby === 'boolean' ? parsed.ruby : DEFAULT_CAPTIONS.ruby,
      ja: typeof parsed.ja === 'boolean' ? parsed.ja : DEFAULT_CAPTIONS.ja,
      kana: typeof parsed.kana === 'boolean' ? parsed.kana : DEFAULT_CAPTIONS.kana,
    }
  } catch {
    return DEFAULT_CAPTIONS
  }
}

function readSeenFlag(key: string): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

function formatSeconds(sec: number): string {
  const safe = Number.isFinite(sec) && sec > 0 ? sec : 0
  const mins = Math.floor(safe / 60)
  const secs = Math.floor(safe % 60)
  return `${mins}:${String(secs).padStart(2, '0')}`
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function findLineIndexAtTime(episode: AniDramaEpisodeData, time: number): number {
  const { lines } = episode
  if (lines.length === 0) return 0
  const ms = Math.round(time * 1000)
  const idx = lines.findIndex(
    (line) => ms >= Math.round(line.start * 1000) && ms < Math.round(line.end * 1000)
  )
  if (idx >= 0) return idx
  return time >= lines[lines.length - 1].end ? lines.length - 1 : 0
}

function renderKoreanRubyNodes(
  text: string,
  withRuby: boolean,
  readings: Record<string, string>,
  pattern: RegExp | null,
  isOverlay = false
): React.ReactNode {
  if (!withRuby || !pattern) return text

  const nodes: React.ReactNode[] = []
  const localPattern = new RegExp(pattern.source, pattern.flags)
  let last = 0
  let matchIdx = 0
  let match: RegExpExecArray | null

  while ((match = localPattern.exec(text)) !== null) {
    const start = match.index
    const token = match[0]
    if (!token) break
    if (start > last) {
      nodes.push(text.slice(last, start))
    }
    const rubyText = readings[token]
    if (rubyText) {
      nodes.push(
        <ruby key={`${start}-${matchIdx++}`} style={{ rubyPosition: 'over' }}>
          {token}
          <rt
            className={
              isOverlay
                ? 'text-[0.46em] leading-none font-bold text-[#93c5fd]'
                : 'text-[0.58em] leading-none font-extrabold text-[#2563eb]'
            }
            style={isOverlay ? { textShadow: RT_SHADOW } : undefined}
          >
            {rubyText}
          </rt>
        </ruby>
      )
    } else {
      nodes.push(token)
    }
    last = start + token.length
  }

  if (last < text.length) {
    nodes.push(text.slice(last))
  }
  return nodes
}

function KeyboardHint() {
  return (
    <div role="status" className={styles.keyboardHint}>
      <div aria-hidden="true">
        <span>
          <Repeat />
        </span>
        <span>
          <SkipBack fill="currentColor" />
        </span>
        <span>
          <Play fill="currentColor" />
        </span>
        <span>
          <SkipForward fill="currentColor" />
        </span>
      </div>
      キーボードの方向キーで操作できます
    </div>
  )
}

function CaptionHint() {
  return (
    <span className={styles.captionHint} role="status">
      <span>字幕をタップして解説チェック</span>
      <svg
        viewBox="0 0 76 88"
        aria-hidden="true"
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <g stroke="#1e3a8a" strokeWidth="3">
          <path
            fill="#fde047"
            d="M20 13h35v9l13 19q5 10-3 13-4 2-9-5l-4-5v28q0 12-12 7-3-2-3-7V52q-7 5-12-2-8 3-11-5-9 0-9-10V25q0-6 15-12Z"
          />
          <path d="M37 52V38m-12 12V36M14 45V34" />
          <path d="M44 71V48" stroke="#fef9c3" strokeWidth="4" />
          <rect x="16" y="3" width="43" height="15" rx="5" fill="#1e3a8a" />
          <circle cx="50" cy="10" r="2.5" fill="white" stroke="none" />
        </g>
        <path
          d="m24 69 5 3m34-3-5 3M29 84l4-4m27 4-4-4"
          stroke="#fde047"
          strokeWidth="4"
        />
      </svg>
    </span>
  )
}

export interface AniDramaWorkspaceProps {
  activeEpisodeNumber?: number
  onChangeEpisodeNumber?: (epNumber: number) => void
}

export function AniDramaWorkspace({
  activeEpisodeNumber = 1,
  onChangeEpisodeNumber,
}: AniDramaWorkspaceProps = {}) {
  const [partIndex, setPartIndex] = useState(() =>
    Math.floor((Math.max(1, activeEpisodeNumber) - 1) / EPISODES_PER_PART)
  )
  const [selectedNumber, setSelectedNumber] = useState(activeEpisodeNumber)
  const [captions, setCaptions] = useState<AniDramaCaptionPrefs>(loadInitialCaptions)

  const [playableEpisode, setPlayableEpisode] = useState<AniDramaEpisodeData | null>(null)
  const [scriptError, setScriptError] = useState(false)
  const [retryCount, setRetryCount] = useState(0)

  const [lineIndex, setLineIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isRepeating, setIsRepeating] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [playbackRate, setPlaybackRate] = useState<(typeof PLAYBACK_RATES)[number]>(1)

  const [showHint, setShowHint] = useState(false)
  const hintSeenRef = useRef(readSeenFlag(HINT_KEY))
  const keysSeenRef = useRef(readSeenFlag(KEYBOARD_HINT_KEY))

  const [explanation, setExplanation] = useState<{ index: number; resume: boolean } | null>(
    null
  )
  const [fullscreen, setFullscreen] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const inFullscreen = fullscreen || expanded
  const [showKeys, setShowKeys] = useState(false)

  // Session playback (全体再生 / 連続再生 timer)
  const [session, setSession] = useState<'全体再生' | '連続再生' | null>(null)
  const [remaining, setRemaining] = useState<number | null>(null)
  const [notice, setNotice] = useState('')
  const [buffering, setBuffering] = useState(false)

  const playbackLayoutRef = useRef<HTMLDivElement | null>(null)
  const screenRef = useRef<HTMLDivElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const transcriptListRef = useRef<HTMLDivElement | null>(null)
  const transcriptRowsRef = useRef<HTMLDivElement | null>(null)
  const timerDialogRef = useRef<HTMLDialogElement | null>(null)
  const rafRef = useRef<number>(0)

  const pendingSeekRef = useRef<number | null>(null)
  const repeatingRef = useRef(false)
  const repeatIndexRef = useRef(0)
  const lineIndexRef = useRef(0)
  const resumeOnCancelRef = useRef(false)
  const pendingEpisodeRef = useRef<number | null>(null)
  const budgetMsRef = useRef(0)

  const markHintSeen = () => {
    hintSeenRef.current = true
    try {
      window.localStorage.setItem(HINT_KEY, '1')
    } catch {
      // ignore storage error
    }
  }

  const stopRaf = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
    }
  }, [])

  useEffect(() => stopRaf, [stopRaf])

  const toggleCaption = useCallback((key: keyof AniDramaCaptionPrefs) => {
    playUiTone('click')
    setCaptions((prev) => {
      const next = { ...prev, [key]: !prev[key] }
      try {
        window.localStorage.setItem(CAPTION_STORAGE_KEY, JSON.stringify(next))
      } catch {
        // ignore
      }
      return next
    })
  }, [])

  const firstNumber = partIndex * EPISODES_PER_PART + 1
  const partEpisodes = useMemo(
    () =>
      EPISODE_CATALOG.filter(
        (ep) => ep.number >= firstNumber && ep.number < firstNumber + EPISODES_PER_PART
      ),
    [firstNumber]
  )
  const activeCatalogEp =
    partEpisodes.find((ep) => ep.number === selectedNumber) ?? partEpisodes[0] ?? EPISODE_CATALOG[0]
  const unlockedQueue = useMemo(() => partEpisodes.filter((ep) => ep.ready), [partEpisodes])
  const lastUnlockedNumber = unlockedQueue[unlockedQueue.length - 1]?.number ?? 1

  // Load episode JSON
  useEffect(() => {
    if (!activeCatalogEp?.ready || !activeCatalogEp.jsonPath) return
    const controller = new AbortController()
    const path = `${activeCatalogEp.jsonPath}?v=${retryCount}`
    fetch(path, { signal: controller.signal, cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('Transcript unavailable')
        return res.json() as Promise<AniDramaEpisodeData>
      })
      .then((epData) => {
        if (controller.signal.aborted) return
        setScriptError(false)
        setPlayableEpisode(epData)
        setDuration(epData.duration)
        updateCourseProgressCount('ani-drama', epData.number, EPISODE_CATALOG.length)
      })
      .catch(() => {
        if (!controller.signal.aborted) setScriptError(true)
      })
    return () => controller.abort()
  }, [activeCatalogEp, retryCount])

  const { mergedReadings, readingPattern } = useMemo(() => {
    const merged: Record<string, string> = {
      ...COMMON_KO_PRON_RUBIES,
      ...(playableEpisode?.readings ?? {}),
    }
    const keys = Object.keys(merged)
      .filter((k) => k.length > 0)
      .sort((a, b) => b.length - a.length)
    const regex = keys.length > 0 ? new RegExp(keys.map(escapeRegExp).join('|'), 'g') : null
    return { mergedReadings: merged, readingPattern: regex }
  }, [playableEpisode])

  const renderTranscriptKorean = useCallback(
    (ko: string) =>
      renderKoreanRubyNodes(ko, captions.ruby, mergedReadings, readingPattern, false),
    [captions.ruby, mergedReadings, readingPattern]
  )

  const speakerMap = useMemo(
    () => ({
      ...DEFAULT_SPEAKERS,
      ...(playableEpisode?.speakerLabels ?? {}),
    }),
    [playableEpisode]
  )

  // Auto-hide transient hints
  useEffect(() => {
    if (!showKeys) return
    const timer = window.setTimeout(() => setShowKeys(false), 5000)
    return () => window.clearTimeout(timer)
  }, [showKeys])

  useEffect(() => {
    if (!showHint || showKeys) return
    const timer = window.setTimeout(() => setShowHint(false), 6000)
    return () => window.clearTimeout(timer)
  }, [showHint, showKeys])

  // Uniform 3-row height ResizeObserver for transcript snap frame
  useEffect(() => {
    const list = transcriptListRef.current
    const firstRow = transcriptRowsRef.current?.firstElementChild
    const frame = list?.parentElement
    if (!list || !frame || !firstRow) return

    const resize = () => {
      const height = firstRow.getBoundingClientRect().height
      if (!height) return
      frame.style.setProperty('--line-height', `${height}px`)
      const active = transcriptRowsRef.current?.children[lineIndexRef.current]
      if (active) {
        list.scrollTop += active.getBoundingClientRect().top - list.getBoundingClientRect().top
      }
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(firstRow)
    return () => observer.disconnect()
  }, [playableEpisode, captions])

  // Smooth snap scroll to active line inside the fixed top focus box
  useEffect(() => {
    const list = transcriptListRef.current
    const row = transcriptRowsRef.current?.children[lineIndex]
    if (!list || !row) return
    list.scrollTo({
      top: list.scrollTop + row.getBoundingClientRect().top - list.getBoundingClientRect().top,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    })
  }, [lineIndex, playableEpisode])

  const maybeTriggerDesktopKeysHint = useCallback(() => {
    const touchLayout = window.matchMedia(
      '(any-pointer: coarse), (pointer: coarse), (hover: none), (max-width: 1023px)'
    )
    if (touchLayout.matches || keysSeenRef.current) return
    keysSeenRef.current = true
    try {
      window.localStorage.setItem(KEYBOARD_HINT_KEY, '1')
    } catch {
      // ignore
    }
    setShowKeys(true)
  }, [])

  // Native fullscreen listener
  useEffect(() => {
    const sync = () => {
      const isFs = document.fullscreenElement === screenRef.current && Boolean(screenRef.current)
      setFullscreen(isFs)
      if (isFs) {
        maybeTriggerDesktopKeysHint()
      } else {
        setShowKeys(false)
      }
    }
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [maybeTriggerDesktopKeysHint])

  // Mobile viewport-expanded fullscreen + hardware back-button (popstate) dismiss
  useEffect(() => {
    if (!expanded) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    let pushed = false
    try {
      window.history.pushState(
        { ...(window.history.state || {}), chinchaAniDramaExpanded: true },
        ''
      )
      pushed = true
    } catch {
      // ignore
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpanded(false)
    }
    const onPopState = () => {
      pushed = false
      setExpanded(false)
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('popstate', onPopState)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('popstate', onPopState)
      document.body.style.overflow = prevOverflow
      if (pushed && window.history.state?.chinchaAniDramaExpanded) {
        try {
          window.history.back()
        } catch {
          // ignore
        }
      }
    }
  }, [expanded])

  // Proportional --caption-scale observer
  useEffect(() => {
    const screen = screenRef.current
    const stage = stageRef.current
    const card = screen?.parentElement
    if (!screen || !stage || !card) return

    let inlineWidth = 0
    const updateScale = () => {
      const stageWidth = stage.getBoundingClientRect().width
      if (!screen.matches(':fullscreen, [data-expanded]') && stageWidth > 0) {
        inlineWidth = stageWidth
      }
      const referenceWidth = card.clientWidth || inlineWidth
      if (referenceWidth > 0 && stageWidth > 0) {
        const ratio = Math.max(0.65, stageWidth / referenceWidth)
        screen.style.setProperty('--caption-scale', String(ratio))
      } else {
        screen.style.setProperty('--caption-scale', '1')
      }
    }
    updateScale()
    const observer = new ResizeObserver(updateScale)
    observer.observe(stage)
    observer.observe(card)
    return () => observer.disconnect()
  }, [playableEpisode?.number])

  const toggleFullscreen = async () => {
    const screen = screenRef.current
    if (!screen) return
    if (expanded) {
      setExpanded(false)
      setShowKeys(false)
    } else if (document.fullscreenElement === screen) {
      await document.exitFullscreen()
    } else if (window.matchMedia('(pointer: coarse), (max-width: 767px)').matches) {
      setExpanded(true)
    } else {
      try {
        await screen.requestFullscreen()
      } catch {
        setExpanded(true)
        maybeTriggerDesktopKeysHint()
      }
    }
  }

  const seekVideo = useCallback((time: number) => {
    const video = videoRef.current
    if (!video) return
    if (video.seeking) {
      pendingSeekRef.current = time
    } else {
      pendingSeekRef.current = null
      video.currentTime = time
    }
  }, [])

  const selectLine = useCallback(
    (targetIdx: number) => {
      if (!playableEpisode || playableEpisode.lines.length === 0) return
      const clamped = Math.max(0, Math.min(playableEpisode.lines.length - 1, targetIdx))
      lineIndexRef.current = clamped
      if (repeatingRef.current) {
        repeatIndexRef.current = clamped
      }
      setLineIndex(clamped)

      const targetStart = playableEpisode.lines[clamped].start
      setCurrentTime(targetStart)
      seekVideo(targetStart)
    },
    [playableEpisode, seekVideo]
  )

  const togglePlay = useCallback(async () => {
    const video = videoRef.current
    if (!video || !playableEpisode) return
    if (video.paused) {
      try {
        await video.play()
      } catch {
        // ignore play rejection
      }
    } else {
      video.pause()
    }
  }, [playableEpisode])

  const toggleRepeat = useCallback(() => {
    if (!playableEpisode) return
    playUiTone('click')
    const next = !repeatingRef.current
    repeatingRef.current = next
    repeatIndexRef.current = lineIndexRef.current
    setIsRepeating(next)
  }, [playableEpisode])

  // Global keyboard shortcuts (← prev, → next, ↑ repeat, ↓/Space play/pause)
  useEffect(() => {
    if (!playableEpisode) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')) return
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing) {
        return
      }
      const target = event.target
      if (
        target instanceof Element &&
        (target.closest(
          'input, textarea, select, [contenteditable]:not([contenteditable="false"])'
        ) ||
          (target as HTMLElement).isContentEditable)
      ) {
        return
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        selectLine(lineIndexRef.current - 1)
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        selectLine(lineIndexRef.current + 1)
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        if (!event.repeat) toggleRepeat()
      } else if (event.key === 'ArrowDown' || event.key === ' ') {
        event.preventDefault()
        if (!event.repeat) void togglePlay()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [playableEpisode, selectLine, toggleRepeat, togglePlay])

  // 60fps requestAnimationFrame loop for exact single-line looping & caption sync
  const startPlaybackLoop = useCallback(() => {
    stopRaf()
    const tick = () => {
      const video = videoRef.current
      if (!video || !playableEpisode) return

      const t = video.currentTime || 0
      const safeDuration =
        Number.isFinite(video.duration) && video.duration > 0
          ? video.duration
          : playableEpisode.duration

      if (repeatingRef.current && !video.paused) {
        const repeatLine = playableEpisode.lines[repeatIndexRef.current]
        if (repeatLine) {
          const boundary = Math.min(repeatLine.end, safeDuration || Infinity)
          if (!video.seeking && t >= boundary - 0.06) {
            video.currentTime = repeatLine.start
          }
        }
      } else if (!repeatingRef.current) {
        const idx = findLineIndexAtTime(playableEpisode, t)
        if (idx !== lineIndexRef.current) {
          lineIndexRef.current = idx
          setLineIndex(idx)
        }
      }

      setCurrentTime(video.currentTime || 0)
      if (safeDuration > 0) {
        setDuration(safeDuration)
      }

      if (!video.paused) {
        rafRef.current = requestAnimationFrame(tick)
      }
    }

    rafRef.current = requestAnimationFrame(tick)
  }, [playableEpisode, stopRaf])

  const handleProgressChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const video = videoRef.current
      if (!video || !playableEpisode) return
      const total =
        Number.isFinite(video.duration) && video.duration > 0
          ? video.duration
          : playableEpisode.duration
      if (!total) return

      const nextTime = (Number(e.target.value) / 100) * total
      const nextIdx = findLineIndexAtTime(playableEpisode, nextTime)

      lineIndexRef.current = nextIdx
      if (repeatingRef.current) {
        repeatIndexRef.current = nextIdx
      }
      setLineIndex(nextIdx)
      setCurrentTime(nextTime)
      seekVideo(nextTime)
    },
    [playableEpisode, seekVideo]
  )

  const stopSession = useCallback((message = '') => {
    pendingEpisodeRef.current = null
    videoRef.current?.pause()
    setSession(null)
    setRemaining(null)
    setNotice(message)
  }, [])

  // Countdown listening timer (pauses during pause or buffering)
  const timed = remaining !== null
  useEffect(() => {
    if (!timed || !isPlaying || buffering || !playableEpisode) return
    let previous = performance.now()
    const tick = () => {
      const now = performance.now()
      budgetMsRef.current -= now - previous
      previous = now
      if (budgetMsRef.current <= 0) {
        stopSession('タイマーが終了し、再生を停止しました。')
      } else {
        setRemaining(Math.ceil(budgetMsRef.current / 1000))
      }
    }
    const id = window.setInterval(tick, 250)
    return () => {
      window.clearInterval(id)
      budgetMsRef.current -= performance.now() - previous
    }
  }, [timed, isPlaying, buffering, playableEpisode, stopSession])

  const playQueued = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    pendingEpisodeRef.current = null
    video.playbackRate = playbackRate
    video.play().catch((error: Error) => {
      if (video === videoRef.current && video.paused && error.name === 'NotAllowedError') {
        setNotice('再生ボタンを押して続けてご覧ください。')
      }
    })
  }, [playbackRate])

  const resetPlayerForEpisodeSwitch = useCallback(() => {
    setExplanation(null)
    setShowHint(false)
    stopRaf()
    videoRef.current?.pause()
    pendingSeekRef.current = null
    repeatingRef.current = false
    repeatIndexRef.current = 0
    lineIndexRef.current = 0
    setIsRepeating(false)
    setIsPlaying(false)
    setLineIndex(0)
    setCurrentTime(0)
    if (transcriptListRef.current) {
      transcriptListRef.current.scrollTop = 0
    }
  }, [stopRaf])

  const startSession = (minutes?: 0 | 30 | 60) => {
    const first = minutes === undefined ? unlockedQueue[0] : activeCatalogEp
    if (!first || !first.ready) return
    resumeOnCancelRef.current = false
    timerDialogRef.current?.close()
    setNotice('')
    repeatingRef.current = false
    setIsRepeating(false)
    budgetMsRef.current = (minutes ?? 0) * 60000
    setRemaining(minutes ? minutes * 60 : null)
    setSession(minutes === undefined ? '全体再生' : '連続再生')

    if (first.number === playableEpisode?.number) {
      pendingSeekRef.current = null
      lineIndexRef.current = 0
      setLineIndex(0)
      setCurrentTime(0)
      seekVideo(0)
      playQueued()
    } else {
      resetPlayerForEpisodeSwitch()
      pendingEpisodeRef.current = first.number
      setSelectedNumber(first.number)
    }
    playbackLayoutRef.current?.scrollIntoView({ block: 'start' })
  }

  const advanceSession = () => {
    if (!session || !playableEpisode) return
    const next =
      unlockedQueue.find((ep) => ep.number > playableEpisode.number) ??
      (timed ? unlockedQueue[0] : null)
    if (!next) {
      stopSession('最後の話まで再生しました。')
      return
    }
    if (next.number === playableEpisode.number) {
      pendingSeekRef.current = null
      lineIndexRef.current = 0
      setLineIndex(0)
      setCurrentTime(0)
      seekVideo(0)
      playQueued()
      return
    }
    resetPlayerForEpisodeSwitch()
    pendingEpisodeRef.current = next.number
    setSelectedNumber(next.number)
    setPartIndex(Math.floor((next.number - 1) / EPISODES_PER_PART))
    onChangeEpisodeNumber?.(next.number)
  }

  const currentLine = playableEpisode?.lines[lineIndex] ?? null
  const totalLines = playableEpisode?.lines.length ?? 0
  const effectiveDuration = duration > 0 ? duration : playableEpisode?.duration ?? 0
  const progressPercent =
    effectiveDuration > 0 ? Math.min(100, (currentTime / effectiveDuration) * 100) : 0

  const controls = {
    previous: (
      <button
        type="button"
        aria-keyshortcuts="ArrowLeft"
        onClick={() => {
          playUiTone('click')
          selectLine(lineIndex - 1)
        }}
        disabled={!playableEpisode || lineIndex === 0}
        aria-label="前のセリフ"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eef3fa] text-[#1e3a8a] transition hover:bg-[#dbeafe] disabled:cursor-default disabled:opacity-35 cursor-pointer"
      >
        <SkipBack className="h-4 w-4 fill-current" />
      </button>
    ),
    play: (
      <button
        type="button"
        aria-keyshortcuts="ArrowDown"
        onClick={() => void togglePlay()}
        disabled={!playableEpisode}
        aria-pressed={isPlaying}
        aria-label={isPlaying ? '一時停止' : '再生'}
        className={`flex h-11 w-11 items-center justify-center rounded-full bg-[#1e3a8a] text-white transition hover:bg-[#172e6e] disabled:cursor-default disabled:opacity-35 cursor-pointer ${
          isPlaying ? 'ring-3 ring-[#93c5fd]' : ''
        }`}
      >
        {isPlaying ? (
          <Pause className="h-5 w-5 fill-current" />
        ) : (
          <Play className="ml-0.5 h-5 w-5 fill-current" />
        )}
      </button>
    ),
    next: (
      <button
        type="button"
        aria-keyshortcuts="ArrowRight"
        onClick={() => {
          playUiTone('click')
          selectLine(lineIndex + 1)
        }}
        disabled={!playableEpisode || lineIndex >= totalLines - 1}
        aria-label="次のセリフ"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eef3fa] text-[#1e3a8a] transition hover:bg-[#dbeafe] disabled:cursor-default disabled:opacity-35 cursor-pointer"
      >
        <SkipForward className="h-4 w-4 fill-current" />
      </button>
    ),
    repeat: (
      <button
        type="button"
        aria-keyshortcuts="ArrowUp"
        onClick={toggleRepeat}
        disabled={!playableEpisode}
        aria-pressed={isRepeating}
        aria-label="1行リピート"
        className={`flex h-10 w-10 items-center justify-center rounded-full transition disabled:cursor-default disabled:opacity-35 cursor-pointer ${
          isRepeating
            ? 'bg-[#1e3a8a] text-[#fde047] ring-3 ring-[#fde047]/60'
            : 'bg-[#eef3fa] text-[#475569] hover:bg-[#dbeafe] hover:text-[#1e3a8a]'
        }`}
      >
        <Repeat className="h-4 w-4" />
      </button>
    ),
  }

  const speedControls = (fullscreenMode = false) => (
    <div
      role="group"
      aria-label="再生速度"
      className={`flex items-center gap-1 ${
        fullscreenMode ? 'rounded-full bg-slate-900/80 p-1 backdrop-blur-xs' : ''
      }`}
    >
      <span
        className={`mr-1 text-xs font-extrabold ${
          fullscreenMode ? 'text-white pl-2' : 'text-[#64748b]'
        }`}
      >
        速度
      </span>
      {PLAYBACK_RATES.map((rate) => (
        <button
          key={rate}
          type="button"
          aria-pressed={playbackRate === rate}
          onClick={() => {
            setPlaybackRate(rate)
            if (videoRef.current) videoRef.current.playbackRate = rate
          }}
          className={`rounded-full px-2.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
            playbackRate === rate
              ? 'bg-[#1e3a8a] text-white'
              : fullscreenMode
                ? 'text-white hover:bg-white/20'
                : 'bg-[#eef3fa] text-[#475569] hover:bg-[#dbeafe]'
          }`}
        >
          {rate}x
        </button>
      ))}
    </div>
  )

  const sessionStatusPill = session && playableEpisode && (
    <div className="flex w-fit items-center gap-2 rounded-full bg-[#0f172a]/95 py-1 pl-3 pr-1 text-xs font-extrabold text-white">
      <span>
        {session} · {String(playableEpisode.number).padStart(2, '0')}話
      </span>
      <span className="tabular-nums text-[#fde047]">
        {remaining === null
          ? `${String(lastUnlockedNumber).padStart(2, '0')}話まで`
          : formatSeconds(remaining)}
      </span>
      <button
        type="button"
        onClick={() => stopSession()}
        className="rounded-full bg-white/20 px-3 py-1 hover:bg-white/30 cursor-pointer"
      >
        終了
      </button>
    </div>
  )

  return (
    <div className="w-full max-w-[1640px] mx-auto pb-12">
      <div className="rounded-3xl border border-[#c8d6ea] bg-white p-3.5 sm:p-5 shadow-[0_8px_26px_rgba(30,58,138,0.06)]">
        <div ref={playbackLayoutRef} className={styles.studyAnchor}>
          {/* 1. 現在エピソード＆全体再生・連続再生タイマーバー（エピソード選択は左サイドバーで操作） */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#dbe4f0] bg-[#f8fafd] px-3.5 py-2 shadow-2xs">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span className="rounded-lg bg-[#0f172a] px-2.5 py-1 text-[11px] font-black text-[#fde047] shrink-0">
                PART {String.fromCharCode(65 + partIndex)} · {PART_TITLES[partIndex]}
              </span>
              <span className="text-xs sm:text-sm font-black text-[#0f172a] truncate">
                EP {String(activeCatalogEp.number).padStart(2, '0')} · {activeCatalogEp.title}
              </span>
              {notice && (
                <span role="status" className="text-xs font-bold text-[#1e3a8a]">
                  {notice}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {session ? (
                sessionStatusPill
              ) : (
                <>
                  <button
                    type="button"
                    disabled={!playableEpisode || unlockedQueue.length === 0}
                    onClick={() => startSession()}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1e3a8a] px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-[#172e6e] disabled:opacity-40 cursor-pointer"
                  >
                    <ListVideo size={15} />
                    <span>{String.fromCharCode(65 + partIndex)} 全体再生</span>
                  </button>
                  <button
                    type="button"
                    disabled={!playableEpisode}
                    aria-haspopup="dialog"
                    onClick={() => {
                      resumeOnCancelRef.current = isPlaying
                      videoRef.current?.pause()
                      timerDialogRef.current?.showModal()
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#1e3a8a] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#1e3a8a] hover:bg-[#eff6ff] disabled:opacity-40 cursor-pointer"
                  >
                    <Timer size={14} />
                    <span>連続再生</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* 連続再生タイマー選択ダイアログ */}
          <dialog
            ref={timerDialogRef}
            aria-label="連続再生タイマー"
            className="m-auto w-[min(92vw,360px)] rounded-3xl border border-[#cbd7ea] bg-white p-6 text-[#0f172a] shadow-2xl backdrop:bg-slate-950/55"
            onClick={(e) => {
              if (e.target === e.currentTarget) e.currentTarget.close()
            }}
            onClose={() => {
              if (resumeOnCancelRef.current) void videoRef.current?.play().catch(() => {})
              resumeOnCancelRef.current = false
            }}
          >
            <h3 className="flex items-center gap-2 text-lg font-black text-[#0f172a]">
              <Timer className="text-[#1e3a8a]" />
              <span>連続再生タイマー</span>
            </h3>
            <p className="my-3.5 text-xs sm:text-sm font-medium text-[#475569] leading-relaxed">
              第{String(playableEpisode?.number ?? 1).padStart(2, '0')}
              話の最初からスタートします。時間を選ぶと公開中の話を繰り返し連続再生します（一時停止中はタイマーも止まります）。
            </p>
            <div className="grid grid-cols-2 gap-2 text-sm font-extrabold">
              <button
                type="button"
                onClick={() => startSession(0)}
                className="col-span-2 rounded-xl bg-[#1e3a8a] hover:bg-[#172e6e] py-3 text-white cursor-pointer"
              >
                最後の話まで1回再生
              </button>
              {([30, 60] as const).map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => startSession(m)}
                  className="rounded-xl bg-[#eff6ff] border border-[#bfdbfe] py-3 text-[#1e3a8a] hover:bg-[#dbeafe] cursor-pointer"
                >
                  {m === 60 ? '1時間ループ' : '30分ループ'}
                </button>
              ))}
              <button
                type="button"
                className="col-span-2 pt-2.5 text-xs font-bold text-[#64748b] hover:text-[#0f172a] cursor-pointer"
                onClick={() => timerDialogRef.current?.close()}
              >
                キャンセル
              </button>
            </div>
          </dialog>

          {/* 2. 字幕4種オプション ＋ メイン2カラム（左：16:9映像＋トランスポート / 右：3行フォーカス台本＋方向キーパッド） */}
          <div className={styles.studyView}>
            {!playableEpisode && (
              <p role="status" className="py-6 text-center text-sm font-bold text-[#475569]">
                {scriptError ? (
                  <>
                    エピソードを読み込めませんでした。{' '}
                    <button
                      type="button"
                      className="text-[#1e3a8a] underline cursor-pointer"
                      onClick={() => setRetryCount((n) => n + 1)}
                    >
                      再試行
                    </button>
                  </>
                ) : (
                  'アニメドラマを読み込み中…'
                )}
              </p>
            )}

            <div
              role="group"
              aria-label="字幕オプション"
              className="flex flex-wrap items-center justify-end gap-1.5"
            >
              {(
                [
                  { key: 'ko', label: '韓国語' },
                  { key: 'ruby', label: '発音ルビ' },
                  { key: 'ja', label: '日本語' },
                  { key: 'kana', label: 'カタカナ発音' },
                ] as const
              ).map((item) => {
                const active = captions[item.key]
                return (
                  <button
                    key={item.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleCaption(item.key)}
                    className={`h-9 rounded-xl border px-2.5 sm:px-3 text-xs font-extrabold transition cursor-pointer ${
                      active
                        ? 'border-[#1e3a8a] bg-[#eff6ff] text-[#1e3a8a]'
                        : 'border-[#dbe4f0] bg-white text-[#94a3b8] hover:text-[#475569]'
                    }`}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>

            <div className={styles.studyGrid}>
              {/* [左カラム] 16:9 ビデオスクリーン ＋ スリムトランスポートバー */}
              <div className="flex flex-col overflow-hidden rounded-2xl border border-[#dbe4f0] bg-white">
                <div
                  ref={screenRef}
                  className={styles.screen}
                  data-expanded={expanded || undefined}
                >
                  <div
                    ref={stageRef}
                    className={`${styles.stage} relative aspect-video w-full overflow-hidden bg-slate-900 select-none ${
                      playableEpisode ? 'cursor-pointer' : ''
                    }`}
                  >
                    {playableEpisode && (
                      <video
                        ref={videoRef}
                        src={playableEpisode.videoPath}
                        poster={playableEpisode.posterPath}
                        preload="metadata"
                        playsInline
                        onLoadedMetadata={(e) => {
                          e.currentTarget.playbackRate = playbackRate
                          const dur = e.currentTarget.duration
                          if (Number.isFinite(dur) && dur > 0) {
                            setDuration(dur)
                          }
                          if (pendingEpisodeRef.current === playableEpisode.number) {
                            playQueued()
                          }
                        }}
                        onError={() => stopSession('映像を読み込めませんでした。')}
                        onWaiting={() => setBuffering(true)}
                        onPlaying={() => {
                          setBuffering(false)
                          if (
                            !hintSeenRef.current &&
                            (captions.ko || captions.ja || captions.kana)
                          ) {
                            markHintSeen()
                            setShowHint(true)
                          }
                        }}
                        onPlay={() => {
                          setNotice('')
                          setIsPlaying(true)
                          startPlaybackLoop()
                        }}
                        onPause={() => {
                          stopRaf()
                          setIsPlaying(false)
                        }}
                        onSeeked={() => {
                          const next = pendingSeekRef.current
                          if (next !== null) seekVideo(next)
                        }}
                        onTimeUpdate={(e) => {
                          if (
                            playableEpisode &&
                            e.currentTarget.paused &&
                            !e.currentTarget.seeking &&
                            pendingSeekRef.current === null
                          ) {
                            const t = e.currentTarget.currentTime || 0
                            setCurrentTime(t)
                            if (!repeatingRef.current) {
                              const idx = findLineIndexAtTime(playableEpisode, t)
                              lineIndexRef.current = idx
                              setLineIndex(idx)
                            }
                          }
                        }}
                        onEnded={() => {
                          if (!playableEpisode) return
                          if (repeatingRef.current && videoRef.current) {
                            const repeatLine = playableEpisode.lines[repeatIndexRef.current]
                            if (repeatLine) {
                              videoRef.current.currentTime = repeatLine.start
                              videoRef.current.play().catch(() => {})
                            }
                          } else {
                            stopRaf()
                            setIsPlaying(false)
                            updateCourseProgressCount(
                              'ani-drama',
                              playableEpisode.number,
                              EPISODE_CATALOG.length
                            )
                            advanceSession()
                          }
                        }}
                        className="block h-full w-full object-cover"
                      />
                    )}

                    {playableEpisode && (
                      <>
                        <button
                          type="button"
                          aria-label={`${playableEpisode.title} 映像再生・一時停止`}
                          className="absolute inset-0 h-full w-full cursor-pointer"
                          onClick={() => void togglePlay()}
                        />
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-slate-950/75 to-transparent" />

                        {currentLine && (captions.ko || captions.kana || captions.ja) && (
                          <div
                            className={`${styles.captionOverlay} pointer-events-none absolute right-[4%] bottom-[7%] left-[4%] text-center`}
                          >
                            <button
                              type="button"
                              aria-haspopup="dialog"
                              aria-label={`${lineIndex + 1}番セリフの解説を表示`}
                              title="クリックしてセリフの解説と単語を表示"
                              onClick={() => {
                                const video = videoRef.current
                                if (!hintSeenRef.current) markHintSeen()
                                setShowHint(false)
                                setExplanation({
                                  index: lineIndex,
                                  resume: Boolean(video && !video.paused),
                                })
                                video?.pause()
                              }}
                              className="pointer-events-auto relative max-w-full rounded-xl px-3 py-1 text-center text-white hover:bg-black/20 focus-visible:outline-white cursor-pointer"
                              style={{ textShadow: SUBTITLE_SHADOW }}
                            >
                              {showHint && !showKeys && <CaptionHint />}
                              {captions.ko && (
                                <span
                                  lang="ko"
                                  className={`block ${styles.koreanMainCaption} leading-[1.72] font-black`}
                                >
                                  {renderKoreanRubyNodes(
                                    currentLine.ko,
                                    captions.ruby,
                                    mergedReadings,
                                    readingPattern,
                                    true
                                  )}
                                </span>
                              )}
                              {captions.kana && currentLine.reading && (
                                <span
                                  className={`block ${styles.kanaCaption} mt-0.5 leading-snug font-bold text-[#fde68a]`}
                                >
                                  {currentLine.reading}
                                </span>
                              )}
                              {captions.ja && (
                                <span
                                  className={`block ${styles.japaneseSubCaption} mt-0.5 leading-snug font-extrabold text-white`}
                                >
                                  {currentLine.ja}
                                </span>
                              )}
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {/* PC フルスクリーン時の方向キー操作ガイドアニメーション */}
                  {playableEpisode && inFullscreen && showKeys && <KeyboardHint />}

                  {/* セリフクリック時の1行詳細解説＆単語ダイアログ */}
                  {playableEpisode &&
                    explanation &&
                    playableEpisode.lines[explanation.index] && (
                      <AniDramaLineDialog
                        episodeNumber={playableEpisode.number}
                        index={explanation.index}
                        line={playableEpisode.lines[explanation.index]}
                        koreanWithRuby={renderKoreanRubyNodes(
                          playableEpisode.lines[explanation.index].ko,
                          true,
                          mergedReadings,
                          readingPattern,
                          false
                        )}
                        onReplayLineInVideo={() => {
                          const idx = explanation.index
                          setExplanation(null)
                          selectLine(idx)
                          void videoRef.current?.play().catch(() => {})
                        }}
                        onClose={() => {
                          const shouldResume = explanation.resume
                          setExplanation(null)
                          if (shouldResume) {
                            videoRef.current?.play().catch(() => {})
                          }
                        }}
                      />
                    )}

                  {/* フルスクリーン左上：速度ピル＆連続再生ステータス */}
                  {inFullscreen && (
                    <div className="absolute left-4 top-4 z-25 flex flex-col items-start gap-1.5 sm:flex-row">
                      {speedControls(true)}
                      {sessionStatusPill}
                      {notice && (
                        <span className="rounded-full bg-black/75 px-3 py-1.5 text-xs font-bold text-white">
                          {notice}
                        </span>
                      )}
                    </div>
                  )}

                  {/* モバイル・タッチ端末フルスクリーン専用：両手親指大型タッチボタン */}
                  {playableEpisode && inFullscreen && (
                    <div
                      role="group"
                      aria-label="フルスクリーン タッチ操作"
                      className={styles.touchControls}
                    >
                      <div>
                        {controls.previous}
                        {controls.repeat}
                      </div>
                      <div>
                        {controls.next}
                        {controls.play}
                      </div>
                    </div>
                  )}

                  {/* 右上：フルスクリーン切替ボタン */}
                  {(playableEpisode || inFullscreen) && (
                    <button
                      type="button"
                      className={styles.fullscreenButton}
                      onClick={() => void toggleFullscreen()}
                      aria-label={inFullscreen ? 'フルスクリーン終了' : 'フルスクリーン表示'}
                      title={inFullscreen ? 'フルスクリーン終了' : 'フルスクリーン表示'}
                    >
                      {inFullscreen ? <Minimize size={19} /> : <Maximize size={19} />}
                    </button>
                  )}
                </div>

                {/* スリムトランスポートバー */}
                <div
                  className={`${styles.transport} flex flex-1 flex-col justify-between border-t border-[#e5ecf6] px-4 py-3.5 sm:px-5`}
                >
                  <div className="flex items-center gap-3 font-mono text-xs font-bold text-[#64748b] tabular-nums">
                    <span className="w-9 text-right text-[#1e3a8a]">
                      {formatSeconds(currentTime)}
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={0.05}
                      disabled={!playableEpisode}
                      value={progressPercent}
                      onChange={handleProgressChange}
                      aria-label="再生位置"
                      className="h-1.5 flex-1 cursor-pointer accent-[#1e3a8a] disabled:cursor-default disabled:opacity-40"
                    />
                    <span className="w-9">{formatSeconds(effectiveDuration)}</span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                    {currentLine && (captions.ko || captions.ja || captions.kana) && (
                      <span className="mr-auto text-xs font-bold text-[#1e3a8a]">
                        映像の字幕をタップすると解説と単語を見られます。
                      </span>
                    )}
                    {speedControls(false)}
                  </div>

                  <div
                    role="group"
                    aria-label="映像操作"
                    className="mt-3 flex items-center justify-between"
                  >
                    <span className="w-16 font-mono text-xs font-bold text-[#64748b] tabular-nums">
                      {totalLines > 0 ? `${lineIndex + 1} / ${totalLines}` : '0 / 0'}
                    </span>

                    <div className="flex items-center gap-3">
                      {controls.previous}
                      {controls.play}
                      {controls.next}
                    </div>

                    <div className="flex w-16 justify-end">{controls.repeat}</div>
                  </div>
                </div>
              </div>

              {/* [右カラム] 3行固定フォーカス・スナップ台本カード ＋ PC専用方向キーパッド */}
              <section className="flex flex-col overflow-hidden rounded-2xl border border-[#dbe4f0] bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5ecf6] px-4 py-3">
                  <h3 className="text-sm font-black text-[#0f172a]">台本</h3>
                  {playableEpisode && (
                    <TranscriptPopup
                      key={playableEpisode.number}
                      episode={playableEpisode}
                      captions={captions}
                      speakers={speakerMap}
                      renderKorean={renderTranscriptKorean}
                    />
                  )}
                  {totalLines > 0 && (
                    <span className="font-mono text-xs font-bold text-[#94a3b8] tabular-nums">
                      {totalLines}
                    </span>
                  )}
                </div>

                <div className={styles.frame}>
                  {totalLines > 0 && <div className={styles.focus} aria-hidden="true" />}
                  <div
                    ref={transcriptListRef}
                    aria-label="エピソード台本リスト"
                    className={styles.list}
                  >
                    <div ref={transcriptRowsRef} className={styles.rows}>
                      {playableEpisode?.lines.map((line, idx) => {
                        const isActive = idx === lineIndex
                        const speakerName = line.speaker
                          ? speakerMap[line.speaker] ?? line.speaker
                          : ''
                        return (
                          <button
                            key={line.id}
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => {
                              playUiTone('click')
                              selectLine(idx)
                              void videoRef.current?.play().catch(() => {})
                            }}
                            className={`${styles.line} flex w-full items-center gap-3 px-3 py-1.5 text-left hover:bg-[#eff6ff]/60 cursor-pointer`}
                          >
                            <span
                              className={`mt-1 w-5 shrink-0 font-mono text-xs font-extrabold tabular-nums ${
                                isActive ? 'text-[#1e3a8a]' : 'text-[#94a3b8]'
                              }`}
                            >
                              {String(idx + 1).padStart(2, '0')}
                            </span>

                            <span className="min-w-0 flex-1">
                              {speakerName && (
                                <span className="mb-0.5 block text-[11px] font-black text-[#1e3a8a]">
                                  {speakerName}
                                </span>
                              )}
                              {captions.ko && (
                                <span
                                  lang="ko"
                                  className="block text-[15px] leading-[1.55] font-black text-[#0f172a] sm:text-base"
                                >
                                  {renderKoreanRubyNodes(
                                    line.ko,
                                    captions.ruby,
                                    mergedReadings,
                                    readingPattern,
                                    false
                                  )}
                                </span>
                              )}
                              {captions.kana && line.reading && (
                                <span className="mt-0.5 block text-xs leading-relaxed font-bold text-[#245e57]">
                                  {line.reading}
                                </span>
                              )}
                              {captions.ja && (
                                <span className="mt-0.5 block text-[13px] leading-relaxed font-semibold text-[#475569] sm:text-sm">
                                  {line.ja}
                                </span>
                              )}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>

                {/* PC専用：右下十字方向キー操作パッド（モバイル・タッチ端末ではCSSで自動非表示） */}
                <div className={styles.keyboard}>
                  <div role="group" aria-label="方向キー操作" className={styles.keys}>
                    {controls.repeat}
                    {controls.previous}
                    {controls.play}
                    {controls.next}
                  </div>
                  <p>キーボードの方向キーで操作できます</p>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
