import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Headphones,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react'
import scriptData from '../../../features/step01-hangul/intro-script.json'
import timingData from '../../../features/step01-hangul/intro-timing.json'
import { playKoreanClip, playUiTone } from '../../lib/audio-player'

type ScriptRow = [string, string, string] | [string, string, string, string]

const SCRIPT = scriptData as ScriptRow[]
const CUES = timingData.cues as [number, number, number][]
const TOTAL_DURATION_MS = timingData.duration

const CHAPTERS = [
  { cueIdx: 0, badge: 'SCENE 01', title: 'ことばの形（가방）', startMs: CUES[0][0] },
  { cueIdx: 4, badge: 'SCENE 02', title: '左右に並べる（가）', startMs: CUES[4][0] },
  { cueIdx: 9, badge: 'SCENE 03', title: '子音を替える（나・나무）', startMs: CUES[9][0] },
  { cueIdx: 14, badge: 'SCENE 04', title: '上下に並べる（고）', startMs: CUES[14][0] },
  { cueIdx: 17, badge: 'SCENE 05', title: '無音の丸 ㅇ（아）', startMs: CUES[17][0] },
  { cueIdx: 20, badge: 'SCENE 06', title: 'パッチムの響き（방）', startMs: CUES[20][0] },
  { cueIdx: 26, badge: 'SCENE 07', title: 'つなげて発音！（가방）', startMs: CUES[26][0] },
]

const WORD_META: Record<
  string,
  {
    kana: string
    meaningJa: string
    clip: string
    structureLabel: string
    tip: string
    parts: Array<{ glyph: string; role: '子音' | '母音' | 'パッチム'; color: string; bg: string; desc: string; clip: string }>
  }
> = {
  가방: {
    kana: 'カバン',
    meaningJa: 'かばん（鞄）',
    clip: 'word-1',
    structureLabel: '2音節 · 四角いブロック2つ',
    tip: '日本語の「かばん」とそっくりな音！左の「가（カ）」と右の「방（バン）」の2つの四角いブロックでできています。',
    parts: [
      { glyph: '가', role: '子音', color: '#0f766e', bg: '#ecfdf5', desc: 'ㄱ(k/g) + ㅏ(a)', clip: 'example-1' },
      { glyph: '방', role: 'パッチム', color: '#c2410c', bg: '#fff7ed', desc: 'ㅂ(b) + ㅏ(a) + ㅇ(ng)', clip: 'piece-48169' },
    ],
  },
  나무: {
    kana: 'ナム',
    meaningJa: '木（ツリー）',
    clip: 'word-2',
    structureLabel: '2音節 · 나（ナ）＋ 무（ム）',
    tip: '子音を「ㄱ」から「ㄴ（n）」に替えるだけで「가（カ）」が「나（ナ）」に変身します！',
    parts: [
      { glyph: '나', role: '子音', color: '#0f766e', bg: '#ecfdf5', desc: 'ㄴ(n) + ㅏ(a)', clip: 'example-2' },
      { glyph: '무', role: '母音', color: '#2563eb', bg: '#eff6ff', desc: 'ㅁ(m) + ㅜ(u)', clip: 'letter-47924' },
    ],
  },
  가: {
    kana: 'カ / ガ',
    meaningJa: '左右組み合わせ（子音＋縦母音）',
    clip: 'example-1',
    structureLabel: '左右型 · [子音 ㄱ] + [母音 ㅏ]',
    tip: '縦に長い母音「ㅏ（ア）」は、子音「ㄱ」の右隣に並べて1つの四角に収めます。',
    parts: [
      { glyph: 'ㄱ', role: '子音', color: '#0f766e', bg: '#ecfdf5', desc: 'カ行の子音（舌の奥を軽く当てる）', clip: 'letter-12593' },
      { glyph: 'ㅏ', role: '母音', color: '#d97706', bg: '#fffbeb', desc: '母音「ア」（口を大きく開ける）', clip: 'letter-12623' },
    ],
  },
  나: {
    kana: 'ナ',
    meaningJa: '左右組み合わせ（子音入れ替え）',
    clip: 'example-2',
    structureLabel: '左右型 · [子音 ㄴ] + [母音 ㅏ]',
    tip: '母音「ㅏ」はそのまま固定し、左の子音だけを「ㄴ（ナ行）」に入れ替えた形です。',
    parts: [
      { glyph: 'ㄴ', role: '子音', color: '#0f766e', bg: '#ecfdf5', desc: 'ナ行の子音（舌先を上の歯茎へ）', clip: 'letter-12596' },
      { glyph: 'ㅏ', role: '母音', color: '#d97706', bg: '#fffbeb', desc: '母音「ア」（右向きの短い線）', clip: 'letter-12623' },
    ],
  },
  고: {
    kana: 'コ / ゴ',
    meaningJa: '上下組み合わせ（子音＋横母音）',
    clip: 'piece-44256',
    structureLabel: '上下型 · [子音 ㄱ] の下に [母音 ㅗ]',
    tip: '横に長い母音「ㅗ（オ）」は、子音「ㄱ」の真下に置いて上下で1ブロックを作ります。',
    parts: [
      { glyph: 'ㄱ', role: '子音', color: '#0f766e', bg: '#ecfdf5', desc: '上に乗る子音 ㄱ', clip: 'letter-12593' },
      { glyph: 'ㅗ', role: '母音', color: '#d97706', bg: '#fffbeb', desc: '母音「オ」（唇を丸めて上向き線）', clip: 'letter-12631' },
    ],
  },
  아: {
    kana: 'ア',
    meaningJa: '母音だけを読むときの無音子音「ㅇ」',
    clip: 'piece-50500',
    structureLabel: '無音ホルダー [ㅇ] + [母音 ㅏ]',
    tip: '最初（左側・上側）に置く丸「ㅇ」は音を持たない透明カバー。母音「ㅏ」の音だけがそのまま響きます。',
    parts: [
      { glyph: 'ㅇ', role: '子音', color: '#64748b', bg: '#f8fafc', desc: '初声の丸＝無音（音なし記号）', clip: 'piece-50500' },
      { glyph: 'ㅏ', role: '母音', color: '#d97706', bg: '#fffbeb', desc: '母音「ア」そのまま発音', clip: 'letter-12623' },
    ],
  },
  방: {
    kana: 'バン',
    meaningJa: '3階建てパッチム構造（子音＋母音＋パッチム）',
    clip: 'piece-48169',
    structureLabel: 'パッチム型 · [ㅂ + ㅏ] の下に [ㅇ(ng)]',
    tip: '上の「바（バ）」の下に丸「ㅇ」が入ると、今度は無音ではなく鼻に抜ける「ン（ng）」のパッチムになります！',
    parts: [
      { glyph: 'ㅂ', role: '子音', color: '#0f766e', bg: '#ecfdf5', desc: 'バ行・パ行の子音（唇を閉じて開く）', clip: 'piece-48148' },
      { glyph: 'ㅏ', role: '母音', color: '#d97706', bg: '#fffbeb', desc: '母音「ア」', clip: 'letter-12623' },
      { glyph: 'ㅇ', role: 'パッチム', color: '#4f46e5', bg: '#eef2ff', desc: '下に来る丸＝鼻に響く「ン(ng)」', clip: 'piece-48169' },
    ],
  },
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v))
}

function smooth(v: number) {
  const t = clamp01(v)
  return t * t * (3 - 2 * t)
}

function formatMs(ms: number) {
  const sec = Math.max(0, Math.floor(ms / 1000))
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export function WideHangulMotionLecture() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const [doorOpened, setDoorOpened] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentMs, setCurrentMs] = useState(0)
  const [rate, setRate] = useState<1 | 0.85 | 1.15>(1)

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = rate
    }
  }, [rate])

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
      return
    }
    const tick = () => {
      if (audioRef.current) {
        setCurrentMs(Math.round(audioRef.current.currentTime * 1000))
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [isPlaying])

  const cueIdx = useMemo(() => {
    let idx = 0
    for (let i = 0; i < CUES.length; i++) {
      if (currentMs >= CUES[i][0]) idx = i
    }
    return idx
  }, [currentMs])

  const activeChapterIdx = useMemo(() => {
    let idx = 0
    for (let i = 0; i < CHAPTERS.length; i++) {
      if (currentMs >= CHAPTERS[i].startMs - 50) idx = i
    }
    return idx
  }, [currentMs])

  const [word, stage, caption, koreanClip] = SCRIPT[cueIdx]
  const localMs = Math.max(0, currentMs - CUES[cueIdx][0])
  const meta = WORD_META[word] ?? WORD_META['가방']

  const speakSingleKorean = useCallback((clipKey: string, fallback: string) => {
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause()
      setIsPlaying(false)
    }
    playKoreanClip(`/voice/${clipKey}.mp3`, { fallbackText: fallback })
  }, [])

  const handleOpenAndPlay = () => {
    playUiTone('shoji')
    setDoorOpened(true)
    window.setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.play().catch(() => {})
      }
    }, 320)
  }

  const togglePlay = () => {
    const a = audioRef.current
    if (!a) return
    playUiTone('click')
    if (!doorOpened) setDoorOpened(true)
    if (a.paused) {
      a.play().catch(() => {})
    } else {
      a.pause()
    }
  }

  const seekToMs = (ms: number) => {
    if (!doorOpened) setDoorOpened(true)
    setCurrentMs(ms)
    if (audioRef.current) {
      audioRef.current.currentTime = ms / 1000
      audioRef.current.play().catch(() => {})
    }
  }

  const isWordCard = word === '가방' || word === '나무'
  const joinProgress =
    stage === 'join'
      ? smooth((localMs - 140) / 760)
      : stage === 'base' || stage === 'tail' || stage === 'say' || stage === 'hold'
      ? 1
      : 0
  const tailProgress =
    stage === 'tail' ? smooth((localMs - 80) / 780) : stage === 'say' || stage === 'hold' ? 1 : 0

  return (
    <div className="space-y-4">
      <audio
        ref={audioRef}
        src="/guides/lesson-01.mp3"
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />

      {/* 상단 7개 챕터 점프 탭 (와이드 타임라인) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {CHAPTERS.map((ch, idx) => {
          const active = idx === activeChapterIdx
          return (
            <button
              key={ch.badge}
              type="button"
              onClick={() => seekToMs(ch.startMs)}
              className={`shrink-0 rounded-xl px-3.5 py-2 text-left border transition cursor-pointer ${
                active
                  ? 'bg-[#174a43] border-[#174a43] text-white shadow-sm'
                  : 'bg-white border-[#cfddd8] text-[#245e57] hover:bg-[#eaf1ef]'
              }`}
            >
              <span
                className={`block text-[10px] font-mono font-extrabold ${
                  active ? 'text-[#d3fa99]' : 'text-[#66736f]'
                }`}
              >
                {ch.badge}
              </span>
              <span className="block text-xs font-black mt-0.5">{ch.title}</span>
            </button>
          )
        })}
      </div>

      {/* =======================================================================
          16:9 와이드 시네마 모션그래픽 스테이지 (기존 400x194를 대형 리얼 캔버스로 재제작)
      ======================================================================= */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-[#263f37]/30 bg-gradient-to-br from-[#132a27] via-[#1b3c37] to-[#102421] text-white shadow-[0_18px_42px_rgba(19,42,39,0.22)]">
        {/* 은은한 서울 남산 스튜디오 배경 이미지 레이어 */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center opacity-18 mix-blend-luminosity pointer-events-none"
          style={{ backgroundImage: 'url(/nb/hero/hero-beginner-hangul.webp)' }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(rgba(211,250,153,0.12)_1px,transparent_1px)] [background-size:28px_28px] pointer-events-none"
        />

        {/* 입문방 미닫이문 오픈 커버 (nobinobi.kr LessonAudioGuide 감성 복제) */}
        {!doorOpened && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-gradient-to-br from-[#174a43]/96 via-[#1e524a]/95 to-[#102e29]/96 backdrop-blur-xs p-6 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#d3fa99]/20 border border-[#d3fa99]/50 px-3.5 py-1 text-xs font-extrabold text-[#d3fa99] mb-3">
              <Headphones className="w-3.5 h-3.5" />
              <span>ワイド画面リアル・モーション音声講義（日本語解説＋韓国語ネイティブ発音）</span>
            </span>
            <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              第1講 · ハングルが1分で読める「ブロック組み立ての法則」
            </h3>
            <p className="mt-2 max-w-xl text-sm text-emerald-100/85 leading-relaxed">
              音声に合わせて立体ハングルブロック・発音ポジション図・実物イラストがリアルタイムに動きます。画面内の文字をタップすると韓国語ネイティブ音声だけを何度でも聞き直せます。
            </p>
            <button
              type="button"
              onClick={handleOpenAndPlay}
              className="mt-6 inline-flex items-center gap-2.5 rounded-full bg-[#d3fa99] hover:bg-[#c2f57a] px-7 py-3.5 text-base font-black text-[#102a25] shadow-[0_10px_28px_rgba(0,0,0,0.35)] transition hover:scale-105 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>講義室の扉を開けてスタート（1:50）</span>
            </button>
          </div>
        )}

        {/* 스테이지 본문: 좌측 대형 인터랙티브 모션 보드 + 우측 리얼 발음·구조 인스펙터 */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.9fr)] gap-6 p-5 sm:p-8 min-h-[430px] sm:min-h-[480px] items-center">
          {/* [좌측] 와이드 리얼 모션 그래픽 캔버스 */}
          <div className="flex flex-col items-center justify-center rounded-2xl bg-[#fbfdfb]/96 text-[#1b2925] border border-white/40 p-5 sm:p-7 shadow-xl min-h-[330px] relative overflow-hidden">
            {/* 상단 상태 헤더 */}
            <div className="w-full flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[#dceae6]">
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-[#245e57] px-2.5 py-0.5 text-[11px] font-black text-white">
                  {CHAPTERS[activeChapterIdx]?.badge}
                </span>
                <span className="text-xs sm:text-sm font-extrabold text-[#174a43]">
                  {meta.structureLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={() => speakSingleKorean(koreanClip ?? meta.clip, word)}
                className="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 rounded-full bg-[#e1eff7] hover:bg-[#cde4f2] border border-[#a9cee5] px-3 py-1 text-xs font-extrabold text-[#1b5780] cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5 shrink-0" />
                <span>韓国語の音だけ聞く</span>
              </button>
            </div>

            {isWordCard ? (
              /* 실물 일러스트 + 음절 블록 분해/결합 와이드 연출 ('가방', '나무') */
              <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-7 py-3 px-2">
                <button
                  type="button"
                  onClick={() => speakSingleKorean(meta.clip, word)}
                  className="group relative w-36 h-36 sm:w-40 sm:h-40 rounded-3xl bg-gradient-to-br from-[#f4f8f7] to-[#e4efe9] border-2 border-[#cfddd8] p-3 shadow-md flex items-center justify-center hover:border-[#245e57] transition cursor-pointer shrink-0"
                >
                  <img
                    src={word === '나무' ? '/art/item-2.webp' : '/art/item-1.webp'}
                    alt={meta.meaningJa}
                    className="w-full h-full object-contain drop-shadow-md group-hover:scale-105 transition-transform"
                  />
                  <span className="absolute -bottom-2.5 inset-x-3 rounded-full bg-[#174a43] text-white text-xs font-black py-1 text-center shadow whitespace-nowrap">
                    {meta.meaningJa}
                  </span>
                </button>

                <div className="flex flex-col items-center sm:items-start gap-3 min-w-0">
                  <div
                    className="flex items-center transition-all duration-500"
                    style={{ gap: stage === 'split' || stage === 'first' || stage === 'last' ? '14px' : '6px' }}
                  >
                    {[...word].map((ch, idx) => {
                      const highlighted =
                        (stage === 'first' && idx === 0) ||
                        (stage === 'last' && idx === 1) ||
                        (Boolean(koreanClip) && stage === 'word')
                      const partInfo = meta.parts[idx]
                      return (
                        <button
                          key={idx}
                          type="button"
                          lang="ko"
                          onClick={() => speakSingleKorean(partInfo?.clip ?? meta.clip, ch)}
                          className={`relative w-24 h-28 sm:w-28 sm:h-30 rounded-3xl border-2 flex flex-col items-center justify-center px-2 transition-all duration-300 cursor-pointer ${
                            highlighted
                              ? 'bg-[#fff7ed] border-[#ea580c] scale-105 shadow-[0_12px_28px_rgba(234,88,12,0.24)]'
                              : 'bg-white border-[#b7c7bc] hover:border-[#245e57] shadow-sm'
                          }`}
                        >
                          <span className="text-4xl sm:text-5xl font-black text-[#1b2925] leading-none">
                            {ch}
                          </span>
                          <span className="mt-2 text-[10px] font-extrabold text-[#245e57] bg-[#eaf1ef] px-2 py-0.5 rounded-full whitespace-nowrap">
                            {partInfo?.desc}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                  <p className="text-xs font-bold text-[#66736f]">
                    👆 各ブロックやイラストをクリックすると発音が鳴ります
                  </p>
                </div>
              </div>
            ) : (
              /* 와이드 3D 자모 블록 조립 SVG 스테이지 ('가', '나', '고', '아', '방') */
              <div className="w-full flex flex-col items-center">
                <svg
                  viewBox="0 0 680 250"
                  className="w-full max-w-[640px] h-auto select-none"
                  role="img"
                  aria-label={`${word} のハングル組み立てアニメーション`}
                >
                  <defs>
                    <pattern id="hangulGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#e3ece8" strokeWidth="1" />
                    </pattern>
                  </defs>
                  <rect x="8" y="8" width="664" height="234" rx="22" fill="url(#hangulGrid)" stroke="#d5e3dd" />

                  {/* 좌측: 분해된 자모 트레이 */}
                  {meta.parts.map((p, idx) => {
                    const trayX = 36 + idx * 116
                    const trayY = 44
                    const isFocused =
                      (stage === 'left' && idx === 0) ||
                      (stage === 'right' && idx === 1) ||
                      (stage === 'tail' && idx === 2)
                    return (
                      <g
                        key={p.role + idx}
                        transform={`translate(${trayX}, ${trayY})`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => speakSingleKorean(p.clip, p.glyph)}
                      >
                        <rect
                          width="102"
                          height="132"
                          rx="20"
                          fill={p.bg}
                          stroke={p.color}
                          strokeWidth={isFocused ? 3.5 : 1.8}
                        />
                        <text
                          x="51"
                          y="74"
                          lang="ko"
                          textAnchor="middle"
                          fontSize="58"
                          fontWeight="900"
                          fill={p.color}
                        >
                          {p.glyph}
                        </text>
                        <rect x="18" y="98" width="66" height="22" rx="11" fill={p.color} />
                        <text
                          x="51"
                          y="113"
                          textAnchor="middle"
                          fontSize="11.5"
                          fontWeight="800"
                          fill="#ffffff"
                        >
                          {p.role}
                        </text>
                      </g>
                    )
                  })}

                  {/* 중앙 조립 화살표 */}
                  <g transform="translate(392, 120)">
                    <line x1="-16" y1="0" x2="26" y2="0" stroke="#245e57" strokeWidth="3.5" strokeLinecap="round" />
                    <path d="M18 -9 L30 0 L18 9" fill="none" stroke="#245e57" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                    <text x="7" y="-16" textAnchor="middle" fontSize="11" fontWeight="800" fill="#245e57">
                      1枠に合体
                    </text>
                  </g>

                  {/* 우측: 실제 원고지 완성 음절 박스 */}
                  <g
                    transform="translate(454, 26)"
                    style={{ cursor: 'pointer' }}
                    onClick={() => speakSingleKorean(meta.clip, word)}
                  >
                    <rect
                      width="190"
                      height="190"
                      rx="28"
                      fill={stage === 'say' ? '#fff7ed' : '#ffffff'}
                      stroke={stage === 'say' ? '#ea580c' : '#245e57'}
                      strokeWidth={stage === 'say' ? 4 : 2.5}
                    />
                    <line x1="95" y1="14" x2="95" y2="176" stroke="#e2ece8" strokeDasharray="5 5" />
                    <line x1="14" y1="95" x2="176" y2="95" stroke="#e2ece8" strokeDasharray="5 5" />

                    {/* 조립 애니메이션 글자 */}
                    <g
                      opacity={0.28 + 0.72 * Math.max(joinProgress, tailProgress, stage === 'apart' ? 0.35 : 0.75)}
                      transform={`scale(${0.92 + 0.08 * joinProgress})`}
                      style={{ transformOrigin: '95px 95px' }}
                    >
                      <text
                        x="95"
                        y="122"
                        lang="ko"
                        textAnchor="middle"
                        fontSize="116"
                        fontWeight="900"
                        fill={stage === 'say' ? '#ea580c' : '#174a43'}
                      >
                        {stage === 'base' && word === '방' ? '바' : word}
                      </text>
                    </g>
                    <rect x="44" y="156" width="102" height="24" rx="12" fill="#174a43" />
                    <text x="95" y="172" textAnchor="middle" fontSize="12" fontWeight="800" fill="#d3fa99">
                      [{meta.kana}] 🔊
                    </text>
                  </g>
                </svg>
              </div>
            )}
          </div>

          {/* [우측] 리얼 발음 코칭 & 자모 역할 카드 패널 */}
          <div className="space-y-3.5">
            <div className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/20 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#d3fa99]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>現在のフォーカス文字</span>
                </span>
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-bold text-white">
                  発音：{meta.kana}
                </span>
              </div>

              <div className="flex items-baseline gap-3">
                <span lang="ko" className="text-4xl sm:text-5xl font-black text-white">
                  {word}
                </span>
                <span className="text-base sm:text-lg font-extrabold text-emerald-100">
                  {meta.meaningJa}
                </span>
              </div>

              {/* 구성 파츠 리얼 분해 카드 */}
              <div className="space-y-2 pt-1">
                {meta.parts.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => speakSingleKorean(p.clip, p.glyph)}
                    className="w-full flex items-center justify-between gap-2 rounded-xl bg-white/95 hover:bg-white text-[#1b2925] px-3.5 py-2.5 text-left transition cursor-pointer shadow-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        lang="ko"
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-xl font-black shrink-0"
                        style={{ backgroundColor: p.bg, color: p.color }}
                      >
                        {p.glyph}
                      </span>
                      <div className="min-w-0">
                        <span
                          className="inline-block rounded px-1.5 py-0.5 text-[10px] font-black text-white mr-1.5"
                          style={{ backgroundColor: p.color }}
                        >
                          {p.role}
                        </span>
                        <span className="text-xs font-bold text-[#36342e]">{p.desc}</span>
                      </div>
                    </div>
                    <Volume2 className="w-4 h-4 text-[#245e57] shrink-0" />
                  </button>
                ))}
              </div>

              <p className="text-xs text-emerald-100/90 leading-relaxed pt-1 border-t border-white/15">
                💡 {meta.tip}
              </p>
            </div>
          </div>
        </div>

        {/* 하단 실시간 자막 바 & 오디오 컨트롤 */}
        <div className="relative z-10 border-t border-white/15 bg-slate-950/55 backdrop-blur-md px-5 sm:px-8 py-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p
              lang={koreanClip ? 'ko' : 'ja'}
              className={`text-base sm:text-xl font-black leading-snug ${
                koreanClip ? 'text-[#d3fa99] text-2xl' : 'text-white'
              }`}
            >
              {currentMs === 0
                ? '「再生」を押すと、日本語の音声解説に合わせてハングルがリアルに組み立てられます。'
                : caption}
            </p>
            <button
              type="button"
              onClick={() => speakSingleKorean(koreanClip ?? meta.clip, word)}
              className="self-start sm:self-auto shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-1.5 text-xs font-extrabold text-[#fde047] cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>「{word}」の発音だけ再生</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex items-center gap-2 rounded-full bg-[#d3fa99] hover:bg-[#c2f57a] px-5 py-2 text-xs sm:text-sm font-black text-[#102a25] cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
              <span>{isPlaying ? '一時停止' : '授業を聞く'}</span>
            </button>

            <button
              type="button"
              onClick={() => seekToMs(0)}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              title="最初から"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <span className="text-xs font-mono font-bold text-emerald-100">
              {formatMs(currentMs)} / {formatMs(TOTAL_DURATION_MS)}
            </span>

            <input
              type="range"
              min={0}
              max={TOTAL_DURATION_MS}
              value={Math.min(currentMs, TOTAL_DURATION_MS)}
              onChange={(e) => seekToMs(Number(e.target.value))}
              className="flex-1 min-w-[140px] accent-[#d3fa99] h-2 cursor-pointer"
            />

            <div className="inline-flex rounded-full bg-white/10 p-0.5 border border-white/15">
              {([0.85, 1, 1.15] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRate(r)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold cursor-pointer ${
                    rate === r ? 'bg-[#d3fa99] text-[#102a25]' : 'text-white/80 hover:text-white'
                  }`}
                >
                  {r}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
