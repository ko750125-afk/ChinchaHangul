import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react'
import { lessons as originalCourseLessons } from '../../../data/course'
import { ContrastBoard } from '../../../features/mini-lessons/contrast-board'
import { Ending } from '../../../features/mini-lessons/ending'
import { green, ink, orange } from '../../../features/mini-lessons/frame'
import { GrammarBoard } from '../../../features/mini-lessons/grammar-board'
import { LetterBoard } from '../../../features/mini-lessons/letter-board'
import { SituationBoard } from '../../../features/mini-lessons/situation-board'
import soundCuesRaw from '../../../features/mini-lessons/sound-cues.json'
import { TimeBoard } from '../../../features/mini-lessons/time-board'
import { WordOrder } from '../../../features/mini-lessons/word-order'
import introScriptRaw from '../../../features/step01-hangul/intro-script.json'
import introTimingRaw from '../../../features/step01-hangul/intro-timing.json'
import step01Lectures from '../../../features/step01-hangul/lectures.json'
import step01Timings from '../../../features/step01-hangul/lecture-timing.json'
import {
  demonstrations as changeDemonstrations,
  motionPlan,
  type Demonstration,
} from '../../../features/step02-pronunciation/change-motion'
import step02Lectures from '../../../features/step02-pronunciation/lectures.json'
import step02Timings from '../../../features/step02-pronunciation/lecture-timing.json'
import changeNarrations from '../../../features/step02-pronunciation/narrations.json'
import step03Lectures from '../../../features/step03-basics/lectures.json'
import step03Timings from '../../../features/step03-basics/lecture-timing.json'
import miniOrder from '../../../features/step03-basics/mini-lesson.json'
import step04Lectures from '../../../features/step04-verbs/lectures.json'
import step04Timings from '../../../features/step04-verbs/lecture-timing.json'
import miniPolite from '../../../features/step04-verbs/mini-lesson.json'
import step05Lectures from '../../../features/step05-daily/lectures.json'
import step05Timings from '../../../features/step05-daily/lecture-timing.json'
import miniClock from '../../../features/step05-daily/mini-lesson.json'
import step06Lectures from '../../../features/step06-conversation/lectures.json'
import step06Timings from '../../../features/step06-conversation/lecture-timing.json'
import miniWish from '../../../features/step06-conversation/mini-lesson.json'
import { courseKey } from '../../../shared/audio/course-key'
import { blocksFor } from '../../../shared/hangul/puzzle'
import { playKoreanClip, playUiTone, stopGlobalAudio } from '../../lib/audio-player'

export type BeginnerMotionTrackSpec =
  | {
      id: string
      badgeJa: string
      titleJa: string
      summaryJa: string
      kind: 'intro'
    }
  | {
      id: string
      badgeJa: string
      titleJa: string
      summaryJa: string
      kind: 'lecture'
      no: number
    }
  | {
      id: string
      badgeJa: string
      titleJa: string
      summaryJa: string
      kind: 'mini'
      no: 22 | 35 | 44 | 51
    }
  | {
      id: string
      badgeJa: string
      titleJa: string
      summaryJa: string
      kind: 'change'
      ruleNo: 17 | 18 | 19 | 20
    }

// ============================================================================
// Scoped SVG CSS matching mini-guide.css & change-guide.css at widescreen scale
// ============================================================================
const WIDE_MOTION_SVG_CSS = `
.chincha-wide-mini-board {
  display: block;
  width: 100%;
  height: auto;
  margin: auto;
  font: 700 16px 'Noto Sans JP Variable', 'Noto Sans KR Variable', sans-serif;
  letter-spacing: 0;
  text-anchor: middle;
  user-select: none;
}
.chincha-wide-mini-board text {
  dominant-baseline: central;
}
.chincha-wide-mini-board [lang="ko"] {
  font-family: 'Noto Sans KR Variable', 'Noto Sans JP Variable', sans-serif;
  font-weight: 800;
}
.chincha-wide-change-board {
  display: block;
  width: 100%;
  height: auto;
  margin: auto;
  user-select: none;
}
.chincha-wide-change-board path {
  vector-effect: non-scaling-stroke;
  stroke-width: 7px;
}
.chincha-wide-change-board .compact-strokes path {
  stroke-width: 5.2px;
}
`

// ============================================================================
// Shared Helpers & Preloaded Timing Tables
// ============================================================================
function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v))
}

function smooth(v: number): number {
  const t = clamp01(v)
  return t * t * (3 - 2 * t)
}

function formatMs(ms: number): string {
  const sec = Math.max(0, Math.floor(ms / 1000))
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

type SceneKind =
  | 'mouth'
  | 'join'
  | 'change'
  | 'focus'
  | 'row'
  | 'compare'
  | 'count'
  | 'price'
  | 'dialogue'
  | 'card'

const SCENE_KIND_LABELS: Record<SceneKind, string> = {
  mouth: '口・舌の断面モーション',
  join: 'ハングル合体モーション',
  change: '形の変化モーション',
  focus: '注目ポイント',
  row: '順番に発音比較',
  compare: 'ペア比較モーション',
  count: '実物カウント',
  price: '韓国ウォン価格',
  dialogue: '会話ピンポン',
  card: '重要ワード図解',
}

interface LectureScriptRow {
  no: number
  example: string
  scenes: [string, SceneKind, string, string, string][]
}

interface LectureTrackTiming {
  no: number
  starts: number[]
  duration: number
  spoken: number[]
}

interface SoundCueEntry {
  caption: string
  until: number
  sounds: Array<{ ko: string; start: number; end: number }>
}

const ALL_LECTURE_SCRIPTS: LectureScriptRow[] = [
  ...(step01Lectures as LectureScriptRow[]),
  ...(step02Lectures as LectureScriptRow[]),
  ...(step03Lectures as LectureScriptRow[]),
  ...(step04Lectures as LectureScriptRow[]),
  ...(step05Lectures as LectureScriptRow[]),
  ...(step06Lectures as LectureScriptRow[]),
]

const ALL_LECTURE_TIMINGS: LectureTrackTiming[] = [
  ...(step01Timings as LectureTrackTiming[]),
  ...(step02Timings as LectureTrackTiming[]),
  ...(step03Timings as LectureTrackTiming[]),
  ...(step04Timings as LectureTrackTiming[]),
  ...(step05Timings as LectureTrackTiming[]),
  ...(step06Timings as LectureTrackTiming[]),
]

const SOUND_CUES = soundCuesRaw as Partial<Record<string, SoundCueEntry[]>>

const MINI_GUIDES = [
  {
    track: miniOrder,
    chapters: ['3つのまとまり', '日本語と韓国語', '語順の一致', '「を/을」の位置', '聞く準備'],
  },
  {
    track: miniPolite,
    chapters: ['丁寧な形', '語幹を取り出す', '母音 ㅓ に注目', '語尾 어요 合体', '声に出そう'],
  },
  {
    track: miniClock,
    chapters: ['出発時刻', '固有数詞（時）', '漢数詞（分）', '時刻の助詞「에」', '聞く準備'],
  },
  {
    track: miniWish,
    chapters: ['市場の屋台で', '語幹を取り出す', '〜고 싶어요 合体', '分かち書き', '声に出そう'],
  },
]

function findExampleMeaningJa(no: number, exampleKo: string): string {
  const found = originalCourseLessons
    .find((l) => l.no === no)
    ?.examples.find(([ko]) => ko === exampleKo)?.[1]
  return found ?? exampleKo
}

function LectureSceneBoard({
  no,
  kind,
  a,
  b,
  c,
  t,
  reduced,
}: {
  no: number
  kind: SceneKind
  a: string
  b: string
  c: string
  t: number
  reduced: boolean
}) {
  if (kind === 'mouth' || (kind === 'join' && no < 17)) {
    return <LetterBoard kind={kind} a={a} b={b} c={c} t={t} reduced={reduced} />
  }
  if (kind === 'join' || kind === 'change' || kind === 'focus') {
    return <GrammarBoard kind={kind} a={a} b={b} c={c} t={t} reduced={reduced} />
  }
  if (kind === 'row' || kind === 'compare') {
    return <ContrastBoard kind={kind} a={a} b={b} c={c} t={t} reduced={reduced} />
  }
  return <SituationBoard kind={kind} a={a} b={b} c={c} t={t} reduced={reduced} />
}

const fraction = (ms: number, start: number, end: number) =>
  Math.min(1, Math.max(0, (ms - start) / Math.max(1, end - start)))

function sentenceLayout(example: string, spoken: number[]) {
  const words = example.split(' ').map((text) => {
    const syllables = text.replace(/[^가-힣]/g, '').length
    const width = syllables * 0.94 + (text.length - syllables) * 0.4
    return { text, width }
  })
  const gap = 0.39
  const span = (row: typeof words) => row.reduce((n, w) => n + w.width + gap, -gap)
  const total = span(words)
  let split = words.length
  let longest = total
  if (total > 12) {
    for (let i = 1; i < words.length; i++) {
      const length = Math.max(span(words.slice(0, i)), span(words.slice(i)))
      const betweenItems = words[i - 1].text.endsWith('하고') && length <= 10
      if (betweenItems || length < longest - 0.01) {
        split = i
        longest = length
      }
      if (betweenItems) break
    }
  }
  const rows = split === words.length ? [words] : [words.slice(0, split), words.slice(split)]
  const size = Math.min(rows.length === 1 ? 49 : 40, 348 / longest)
  let word = 0
  const pieces = rows.flatMap((row, index) => {
    const y = rows.length === 1 ? 121 : 87 + index * 67
    let left = 200 - (span(row) * size) / 2
    return row.map(({ text, width }) => {
      const w = width * size
      const part = { text, y, w, x: left + w / 2, start: spoken[word], end: spoken[word + 1] }
      left += w + gap * size
      word++
      return part
    })
  })
  return { pieces, size }
}

function SyncedSoundCards({
  cue,
  ms,
  onset,
  onPick,
}: {
  cue: SoundCueEntry
  ms: number
  onset: boolean
  onPick: (ko: string) => void
}) {
  const pitch = Math.min(148, 378 / cue.sounds.length)
  return (
    <g lang="ko">
      {cue.sounds.map(({ ko, start, end }, i) => {
        const active = ms >= start && ms < end
        const [initial, vowel] = blocksFor(ko)[0].pieces
        return (
          <g
            key={i}
            transform={`translate(${200 + (i - (cue.sounds.length - 1) / 2) * pitch} 107)`}
            style={{ cursor: 'pointer' }}
            onClick={(e) => {
              e.stopPropagation()
              onPick(ko)
            }}
          >
            <rect
              x="-56"
              y="-76"
              width="112"
              height="152"
              rx="18"
              fill={active ? '#ffebd1' : '#edf6f0'}
              stroke={active ? orange : '#b7d3c5'}
              strokeWidth={active ? 3.2 : 1.6}
            />
            <text y="-17" fontSize="64" fill={active ? orange : green}>
              {ko}
            </text>
            <text y="42" fontSize="29" fill={ink}>
              {onset ? initial : vowel}
            </text>
          </g>
        )
      })}
    </g>
  )
}

function SyncedKaraokeExample({
  pieces,
  size,
  ms,
}: ReturnType<typeof sentenceLayout> & { ms: number }) {
  return (
    <g>
      <g transform="translate(200 31)" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-79 0H-34M34 0H79" stroke="#c3d6c9" strokeWidth="2" />
        <path
          d="M-16 -5H-10L-2 -12V12L-10 5H-16Z"
          fill={green}
          stroke={green}
          strokeWidth="2"
        />
        <path
          d="M5 -6Q11 0 5 6M11 -11Q22 0 11 11"
          fill="none"
          stroke={green}
          strokeWidth="2.8"
        />
      </g>
      {pieces.map(({ text, x, y, w, start, end }, i) => {
        const active = ms >= start && ms < end
        const amount = fraction(ms, start, end)
        return (
          <g key={i}>
            {active && (
              <rect
                x={x - w / 2 - 5}
                y={y - size * 0.64}
                width={w + 10}
                height={size * 1.28}
                rx="10"
                fill="#ffe8cc"
              />
            )}
            <text
              x={x}
              y={y}
              lang="ko"
              fontSize={size}
              fill={active ? orange : ms >= end ? green : ink}
              textLength={w}
              lengthAdjust="spacingAndGlyphs"
            >
              {text}
            </text>
            {active && (
              <path
                d={`M${x - w / 2} ${y + size * 0.67}h${w * amount}`}
                stroke={orange}
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            )}
          </g>
        )
      })}
    </g>
  )
}

// ============================================================================
// 1) INTRO TRACK (no = 1, lesson-01.mp3 — 3D Hangul Block Assembly Theater)
// ============================================================================
type IntroScriptRow = [string, string, string] | [string, string, string, string]
const INTRO_SCRIPT = introScriptRaw as IntroScriptRow[]
const INTRO_CUES = introTimingRaw.cues as [number, number, number][]
const INTRO_TOTAL_MS = introTimingRaw.duration

const INTRO_CHAPTERS = [
  { cueIdx: 0, badge: 'SCENE 01', title: 'ことばの形（가방）', startMs: INTRO_CUES[0][0] },
  { cueIdx: 4, badge: 'SCENE 02', title: '左右に並べる（가）', startMs: INTRO_CUES[4][0] },
  { cueIdx: 9, badge: 'SCENE 03', title: '子音を替える（나・나무）', startMs: INTRO_CUES[9][0] },
  { cueIdx: 14, badge: 'SCENE 04', title: '上下に並べる（고）', startMs: INTRO_CUES[14][0] },
  { cueIdx: 17, badge: 'SCENE 05', title: '無音の丸 ㅇ（아）', startMs: INTRO_CUES[17][0] },
  { cueIdx: 20, badge: 'SCENE 06', title: 'パッチムの響き（방）', startMs: INTRO_CUES[20][0] },
  { cueIdx: 26, badge: 'SCENE 07', title: 'つなげて発音！（가방）', startMs: INTRO_CUES[26][0] },
]

const INTRO_WORD_META: Record<
  string,
  {
    kana: string
    meaningJa: string
    clip: string
    structureLabel: string
    tip: string
    parts: Array<{
      glyph: string
      role: '子音' | '母音' | 'パッチム'
      color: string
      bg: string
      desc: string
      clip: string
    }>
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

// ============================================================================
// 2) SOUND-CHANGE TRACK (ruleNo = 17..20, rule-1700..2010.mp3)
// ============================================================================
const CHANGE_PATHS: Record<string, string> = {
  ㄱ: 'M0 0 H100 V100',
  ㄴ: 'M0 0 V100 H100',
  ㄹ: 'M0 0 H100 V50 H0 V100 H100',
  ㅁ: 'M0 0 H100 V100 H0 Z',
  ㅅ: 'M52 0 Q48 63 0 100 M43 40 Q62 78 100 100',
  ㅈ: 'M0 0 H100 M83 0 Q67 68 0 100 M51 61 Q74 87 100 100',
  ㅊ: 'M34 0 H66 M0 29 H100 M80 29 Q65 76 0 100 M48 72 Q72 92 100 100',
  ㅋ: 'M0 0 H100 V100 M0 49 H100',
  ㅌ: 'M100 0 H0 V100 H100 M0 50 H100',
  ㄲ: 'M0 0 H39 V100 M61 0 H100 V100',
  ㅎ: 'M33 0 H67 M0 30 H100 M50 56 A36 22 0 1 1 50 100 A36 22 0 1 1 50 56',
  ㅇ: 'M50 0 A50 50 0 1 1 50 100 A50 50 0 1 1 50 0',
  ㅏ: 'M0 0 V100 M0 47 H100',
  ㅓ: 'M100 0 V100 M0 47 H100',
  ㅣ: 'M0 0 V100',
  ㅗ: 'M0 100 H100 M50 0 V100',
  ㅜ: 'M0 0 H100 M50 0 V100',
  ㅛ: 'M0 100 H100 M30 0 V100 M70 0 V100',
}

function WideChangeDiagram({
  item,
  progress: t,
  focus,
}: {
  item: Demonstration
  progress: number
  focus: string
}) {
  const { cells, parts } = useMemo(() => motionPlan(item), [item])
  const mix = (a: number, b: number) => a + (b - a) * t
  return (
    <svg className="chincha-wide-change-board max-w-[560px]" viewBox="0 0 366 154" aria-hidden="true">
      {cells.map((x) => (
        <rect
          key={x}
          x={x - 53}
          y="8"
          width="106"
          height="136"
          rx="18"
          fill="#ffffff"
          stroke="#cbd7ea"
          strokeWidth="1.8"
        />
      ))}
      {parts.map(({ id, piece: p, end: q, exit, moving, highlight }) => {
        const switchAt = smooth((t - 0.43) / 0.24)
        const x = mix(p.x, q.x)
        const y = mix(p.y, q.y) + (moving ? 24 * Math.sin(t * Math.PI) : 0)
        const w = mix(p.w, q.w)
        const h = mix(p.h, q.h)
        const bend = smooth((h - w) / 15)
        const selected = focus ? id === focus : highlight
        const color = selected ? '#d9684c' : '#1e3a8a'
        return (
          <g
            key={id}
            className={p.h <= 32 && h <= 34 ? 'compact-strokes' : ''}
            opacity={exit ? 1 - smooth(t * 2) : 1}
          >
            {selected && (
              <rect
                x={x - w / 2 - 6}
                y={y - h / 2 - 6}
                width={w + 12}
                height={h + 12}
                rx="10"
                fill="#ffead1"
              />
            )}
            <g
              transform={`translate(${x - w / 2} ${y - h / 2}) scale(${(w || h) / 100} ${h / 100})`}
              stroke={color}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            >
              {[...new Set([p.letter, q.letter])].map((letter) => (
                <path
                  key={letter}
                  d={
                    letter === 'ㄱ'
                      ? `M0 0 H100 Q${100 - 8 * bend} 70 ${100 - 100 * bend} 100`
                      : CHANGE_PATHS[letter]
                  }
                  opacity={p.letter === q.letter ? 1 : letter === p.letter ? 1 - switchAt : switchAt}
                />
              ))}
            </g>
          </g>
        )
      })}
    </svg>
  )
}

// ============================================================================
// Inner Active Track Player (remounted cleanly per track via `key`)
// ============================================================================
interface InnerTrackPlayerProps {
  track: BeginnerMotionTrackSpec
  doorOpened: boolean
  autoPlayOnMount: boolean
  stepPauseEnabled: boolean
  hasNextTrack: boolean
  nextTrackLabel?: string
  onOpenDoor: () => void
  onAdvanceTrack: () => void
}

function InnerTrackPlayer({
  track,
  doorOpened,
  autoPlayOnMount,
  stepPauseEnabled,
  hasNextTrack,
  nextTrackLabel,
  onOpenDoor,
  onAdvanceTrack,
}: InnerTrackPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentMs, setCurrentMs] = useState(0)
  const [rate, setRate] = useState<0.85 | 1 | 1.15>(1)
  const [changeIdx, setChangeIdx] = useState(0)
  const [pausedAtStepEndIdx, setPausedAtStepEndIdx] = useState<number | null>(null)
  const [trackEnded, setTrackEnded] = useState(false)

  const stepPauseRef = useRef(stepPauseEnabled)
  const activeStepFloorRef = useRef(0)
  const chaptersRef = useRef<Array<{ badge: string; title: string; startMs: number }>>([])

  useEffect(() => {
    stepPauseRef.current = stepPauseEnabled
  }, [stepPauseEnabled])

  // Resolve audio source & duration for each track type
  const changeList = track.kind === 'change' ? changeDemonstrations[track.ruleNo] : null
  const activeChangeItem = changeList ? (changeList[changeIdx] ?? changeList[0]) : null
  const activeChangeNarration = useMemo(
    () =>
      activeChangeItem
        ? changeNarrations.find((row) => row.key === activeChangeItem.key) ?? null
        : null,
    [activeChangeItem]
  )

  const lectureScript = useMemo(
    () =>
      track.kind === 'lecture'
        ? ALL_LECTURE_SCRIPTS.find((s) => s.no === track.no) ?? null
        : null,
    [track]
  )
  const lectureTiming = useMemo(
    () =>
      track.kind === 'lecture'
        ? ALL_LECTURE_TIMINGS.find((t) => t.no === track.no) ?? null
        : null,
    [track]
  )
  const miniGuide = useMemo(
    () =>
      track.kind === 'mini' ? MINI_GUIDES.find((g) => g.track.no === track.no) ?? null : null,
    [track]
  )

  const audioSrc = useMemo(() => {
    if (track.kind === 'intro') return '/guides/lesson-01.mp3'
    if (track.kind === 'lecture') return `/guides/lesson-${pad2(track.no)}.mp3`
    if (track.kind === 'mini') return `/guides/lesson-${pad2(track.no)}.mp3`
    if (activeChangeItem) return `/guides/${activeChangeItem.key}.mp3`
    return '/guides/lesson-01.mp3'
  }, [track, activeChangeItem])

  const totalDurationMs = useMemo(() => {
    if (track.kind === 'intro') return INTRO_TOTAL_MS
    if (track.kind === 'lecture') return lectureTiming?.duration ?? 30000
    if (track.kind === 'mini') return miniGuide?.track.duration ?? 30000
    return activeChangeNarration?.duration ?? 15000
  }, [track, lectureTiming, miniGuide, activeChangeNarration])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = rate
    }
  }, [rate])

  useEffect(() => {
    const audioEl = audioRef.current
    if (autoPlayOnMount && doorOpened && audioEl) {
      activeStepFloorRef.current = 0
      audioEl.currentTime = 0
      audioEl.play().catch(() => {})
    }
  }, [autoPlayOnMount, doorOpened, audioSrc])

  useEffect(() => {
    const audioEl = audioRef.current
    return () => { audioEl?.pause() }
  }, [audioSrc])

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
      return
    }
    const tick = () => {
      const a = audioRef.current
      if (a) {
        const rawMs = Math.round(a.currentTime * 1000)
        const chs = chaptersRef.current
        const floorIdx = activeStepFloorRef.current
        const nextCh = chs[floorIdx + 1]

        if (stepPauseRef.current && nextCh && rawMs >= nextCh.startMs - 55) {
          a.pause()
          const holdMs = Math.max(chs[floorIdx]?.startMs ?? 0, nextCh.startMs - 65)
          a.currentTime = holdMs / 1000
          setCurrentMs(holdMs)
          setPausedAtStepEndIdx(floorIdx)
          setIsPlaying(false)
          return
        }

        for (let i = floorIdx; i < chs.length; i++) {
          if (rawMs >= chs[i].startMs - 20) {
            activeStepFloorRef.current = i
          }
        }
        setCurrentMs(rawMs)
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [isPlaying])

  const speakStandaloneKorean = useCallback((clipPath: string, fallbackKo: string) => {
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause()
      setIsPlaying(false)
    }
    playKoreanClip(clipPath, { fallbackText: fallbackKo })
  }, [])

  const findChapterForMs = (ms: number): number => {
    const chs = chaptersRef.current
    let idx = 0
    for (let i = 0; i < chs.length; i++) {
      if (ms >= chs[i].startMs - 25) idx = i
    }
    return idx
  }

  const handleOpenAndStart = () => {
    stopGlobalAudio()
    playUiTone('shoji')
    onOpenDoor()
    activeStepFloorRef.current = 0
    setPausedAtStepEndIdx(null)
    setTrackEnded(false)
    window.setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.currentTime = 0
        audioRef.current.play().catch(() => {})
      }
    }, 240)
  }

  const seekToMs = (ms: number, explicitChapterIdx?: number) => {
    stopGlobalAudio()
    if (!doorOpened) onOpenDoor()
    const clamped = Math.max(0, Math.min(totalDurationMs, ms))
    activeStepFloorRef.current =
      explicitChapterIdx !== undefined ? explicitChapterIdx : findChapterForMs(clamped)
    setPausedAtStepEndIdx(null)
    setTrackEnded(false)
    setCurrentMs(clamped)
    if (audioRef.current) {
      audioRef.current.currentTime = clamped / 1000
      audioRef.current.play().catch(() => {})
    }
  }

  const advanceToNextStep = () => {
    if (pausedAtStepEndIdx === null) return
    const nextIdx = pausedAtStepEndIdx + 1
    const nextCh = chaptersRef.current[nextIdx]
    if (!nextCh) return
    playUiTone('click')
    seekToMs(nextCh.startMs, nextIdx)
  }

  const replayCurrentStep = () => {
    const idx = pausedAtStepEndIdx ?? activeStepFloorRef.current
    const ch = chaptersRef.current[idx]
    playUiTone('click')
    seekToMs(ch?.startMs ?? 0, idx)
  }

  const togglePlay = () => {
    const a = audioRef.current
    if (!a) return
    stopGlobalAudio()
    playUiTone('click')
    if (!doorOpened) onOpenDoor()
    if (a.paused) {
      if (pausedAtStepEndIdx !== null && chaptersRef.current[pausedAtStepEndIdx + 1]) {
        const nextIdx = pausedAtStepEndIdx + 1
        const nextStart = chaptersRef.current[nextIdx].startMs
        activeStepFloorRef.current = nextIdx
        setPausedAtStepEndIdx(null)
        setTrackEnded(false)
        setCurrentMs(nextStart)
        a.currentTime = nextStart / 1000
        a.play().catch(() => {})
        return
      }
      if (currentMs >= totalDurationMs - 120 || trackEnded) {
        activeStepFloorRef.current = 0
        setPausedAtStepEndIdx(null)
        setTrackEnded(false)
        a.currentTime = 0
        setCurrentMs(0)
      } else {
        activeStepFloorRef.current = findChapterForMs(Math.round(a.currentTime * 1000))
        setPausedAtStepEndIdx(null)
      }
      a.play().catch(() => {})
    } else {
      a.pause()
    }
  }

  const selectChangeWord = (idx: number) => {
    stopGlobalAudio()
    playUiTone('click')
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
    activeStepFloorRef.current = 0
    setPausedAtStepEndIdx(null)
    setTrackEnded(false)
    setIsPlaying(false)
    setCurrentMs(0)
    setChangeIdx(idx)
    if (doorOpened) {
      window.setTimeout(() => {
        audioRef.current?.play().catch(() => {})
      }, 120)
    }
  }

  // Build chapter jump buttons for the current track
  const chapters = useMemo(() => {
    if (track.kind === 'intro') {
      return INTRO_CHAPTERS.map((ch) => ({
        badge: ch.badge,
        title: ch.title,
        startMs: ch.startMs,
      }))
    }
    if (track.kind === 'lecture' && lectureScript && lectureTiming) {
      return [
        ...lectureScript.scenes.map(([, kind], i) => ({
          badge: `STEP 0${i + 1}`,
          title: SCENE_KIND_LABELS[kind],
          startMs: lectureTiming.starts[i] ?? 0,
        })),
        {
          badge: `STEP 0${lectureScript.scenes.length + 1}`,
          title: '韓国語の完成例文',
          startMs: lectureTiming.starts[lectureScript.scenes.length] ?? 0,
        },
      ]
    }
    if (track.kind === 'mini' && miniGuide) {
      return [
        ...miniGuide.chapters.map((name, i) => ({
          badge: `STEP 0${i + 1}`,
          title: name,
          startMs: miniGuide.track.starts[i] ?? 0,
        })),
        {
          badge: `STEP 0${miniGuide.chapters.length + 1}`,
          title: '韓国語の完成例文',
          startMs: miniGuide.track.starts[miniGuide.chapters.length] ?? 0,
        },
      ]
    }
    if (track.kind === 'change' && activeChangeNarration) {
      return [
        ...activeChangeNarration.starts.map((st, i) => ({
          badge: `STEP 0${i + 1}`,
          title: i === 0 ? '元のつづり確認' : i === 1 ? '音の移動・変化' : 'つなげて発音',
          startMs: st,
        })),
        {
          badge: 'ネイティブ音',
          title: `[${activeChangeNarration.reading}]`,
          startMs: activeChangeNarration.readAt,
        },
      ]
    }
    return []
  }, [track, lectureScript, lectureTiming, miniGuide, activeChangeNarration])

  useEffect(() => {
    chaptersRef.current = chapters
  }, [chapters])

  const activeChapterIdx = useMemo(() => {
    if (pausedAtStepEndIdx !== null) return pausedAtStepEndIdx
    let idx = 0
    for (let i = 0; i < chapters.length; i++) {
      if (currentMs >= chapters[i].startMs - 60) idx = i
    }
    return idx
  }, [chapters, currentMs, pausedAtStepEndIdx])

  // Compute live visual stage & coaching inspector content
  let stageVisual: React.ReactNode = null
  let liveCaption = ''
  let liveCaptionLang: 'ja' | 'ko' = 'ja'
  let focusTitleJa = ''
  let focusMainKo = ''
  let focusSubJa = ''
  let replayClips: Array<{ labelJa: string; ko: string; src: string }> = []

  if (track.kind === 'intro') {
    let cueIdx = 0
    for (let i = 0; i < INTRO_CUES.length; i++) {
      if (currentMs >= INTRO_CUES[i][0]) cueIdx = i
    }
    const [word, stage, caption, koreanClip] = INTRO_SCRIPT[cueIdx]
    const localMs = Math.max(0, currentMs - INTRO_CUES[cueIdx][0])
    const meta = INTRO_WORD_META[word] ?? INTRO_WORD_META['가방']
    const isWordCard = word === '가방' || word === '나무'
    const joinProgress =
      stage === 'join'
        ? smooth((localMs - 140) / 760)
        : stage === 'base' || stage === 'tail' || stage === 'say' || stage === 'hold'
          ? 1
          : 0
    const tailProgress =
      stage === 'tail' ? smooth((localMs - 80) / 780) : stage === 'say' || stage === 'hold' ? 1 : 0

    liveCaption =
      currentMs === 0
        ? '「授業を聞く」を押すと、日本語解説に合わせて立体ハングルブロックがリアルタイムに組み立てられます。'
        : caption
    liveCaptionLang = koreanClip ? 'ko' : 'ja'
    focusTitleJa = meta.structureLabel
    focusMainKo = word
    focusSubJa = `${meta.meaningJa}（${meta.kana}） — ${meta.tip}`
    replayClips = [
      { labelJa: `「${word}」全体`, ko: word, src: `/voice/${koreanClip ?? meta.clip}.mp3` },
      ...meta.parts.map((p) => ({
        labelJa: `${p.role} ${p.glyph}`,
        ko: p.glyph,
        src: `/voice/${p.clip}.mp3`,
      })),
    ]

    stageVisual = isWordCard ? (
      <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-7 py-4 px-2">
        <button
          type="button"
          onClick={() => speakStandaloneKorean(`/voice/${meta.clip}.mp3`, word)}
          className="group relative w-36 h-36 sm:w-40 sm:h-40 rounded-3xl bg-gradient-to-br from-[#f4f8f7] to-[#e4efe9] border-2 border-[#cfddd8] p-3 shadow-md flex items-center justify-center hover:border-[#1e3a8a] transition cursor-pointer shrink-0"
        >
          <img
            src={word === '나무' ? '/art/item-2.webp' : '/art/item-1.webp'}
            alt={meta.meaningJa}
            className="w-full h-full object-contain drop-shadow-md group-hover:scale-105 transition-transform"
          />
          <span className="absolute -bottom-2.5 inset-x-3 rounded-full bg-[#1e3a8a] text-white text-xs font-black py-1 text-center shadow whitespace-nowrap">
            {meta.meaningJa}
          </span>
        </button>

        <div className="flex flex-col items-center sm:items-start gap-3 min-w-0">
          <div
            className="flex items-center transition-all duration-500"
            style={{
              gap: stage === 'split' || stage === 'first' || stage === 'last' ? '14px' : '6px',
            }}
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
                  onClick={() =>
                    speakStandaloneKorean(`/voice/${partInfo?.clip ?? meta.clip}.mp3`, ch)
                  }
                  className={`relative w-24 h-28 sm:w-28 sm:h-30 rounded-3xl border-2 flex flex-col items-center justify-center px-2 transition-all duration-300 cursor-pointer ${
                    highlighted
                      ? 'bg-[#fff7ed] border-[#ea580c] scale-105 shadow-[0_12px_28px_rgba(234,88,12,0.24)]'
                      : 'bg-white border-[#cbd7ea] hover:border-[#1e3a8a] shadow-sm'
                  }`}
                >
                  <span className="text-4xl sm:text-5xl font-black text-[#0f172a] leading-none">
                    {ch}
                  </span>
                  <span className="mt-2 text-[10px] font-extrabold text-[#1e3a8a] bg-[#eff6ff] px-2 py-0.5 rounded-full whitespace-nowrap">
                    {partInfo?.desc}
                  </span>
                </button>
              )
            })}
          </div>
          <p className="text-xs font-bold text-[#64748b]">
            各ブロックやイラストをタップすると発音を単体で確認できます
          </p>
        </div>
      </div>
    ) : (
      <svg
        viewBox="0 0 680 250"
        className="w-full max-w-[650px] h-auto select-none"
        role="img"
        aria-label={`${word} のハングル組み立てアニメーション`}
      >
        <defs>
          <pattern id="wideHangulGrid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#e5ecf6" strokeWidth="1" />
          </pattern>
        </defs>
        <rect
          x="8"
          y="8"
          width="664"
          height="234"
          rx="22"
          fill="url(#wideHangulGrid)"
          stroke="#cbd7ea"
        />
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
              onClick={() => speakStandaloneKorean(`/voice/${p.clip}.mp3`, p.glyph)}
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
        <g transform="translate(392, 120)">
          <line
            x1="-16"
            y1="0"
            x2="26"
            y2="0"
            stroke="#1e3a8a"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M18 -9 L30 0 L18 9"
            fill="none"
            stroke="#1e3a8a"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text x="7" y="-16" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3a8a">
            1枠に合体
          </text>
        </g>
        <g
          transform="translate(454, 26)"
          style={{ cursor: 'pointer' }}
          onClick={() => speakStandaloneKorean(`/voice/${meta.clip}.mp3`, word)}
        >
          <rect
            width="190"
            height="190"
            rx="28"
            fill={stage === 'say' ? '#fff7ed' : '#ffffff'}
            stroke={stage === 'say' ? '#ea580c' : '#1e3a8a'}
            strokeWidth={stage === 'say' ? 4 : 2.5}
          />
          <line x1="95" y1="14" x2="95" y2="176" stroke="#e2e8f0" strokeDasharray="5 5" />
          <line x1="14" y1="95" x2="176" y2="95" stroke="#e2e8f0" strokeDasharray="5 5" />
          <g
            opacity={
              0.28 +
              0.72 * Math.max(joinProgress, tailProgress, stage === 'apart' ? 0.35 : 0.75)
            }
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
              fill={stage === 'say' ? '#ea580c' : '#0f172a'}
            >
              {stage === 'base' && word === '방' ? '바' : word}
            </text>
          </g>
          <rect x="44" y="156" width="102" height="24" rx="12" fill="#1e3a8a" />
          <text x="95" y="172" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">
            [{meta.kana}] 🔊
          </text>
        </g>
      </svg>
    )
  } else if (track.kind === 'lecture' && lectureScript && lectureTiming) {
    const { starts, spoken } = lectureTiming
    const { example, scenes } = lectureScript
    const exampleMeaningJa = findExampleMeaningJa(track.no, example)
    const exLayout = sentenceLayout(example, spoken)
    const exampleAudioSrc = `/voice/${courseKey(example)}.mp3`

    let step = 0
    for (let i = 0; i < starts.length; i++) {
      if (currentMs >= starts[i]) step = i
    }

    if (step >= scenes.length) {
      liveCaption = `${example}（${exampleMeaningJa}）`
      liveCaptionLang = 'ja'
      focusTitleJa = '完成例文カラオケ同期'
      focusMainKo = example
      focusSubJa = `意味：${exampleMeaningJa}`
      replayClips = [{ labelJa: '完成例文を聞く', ko: example, src: exampleAudioSrc }]
      stageVisual = (
        <svg
          className="chincha-wide-mini-board max-w-[660px]"
          viewBox="0 0 400 214"
          role="img"
          lang="ko"
          aria-label={example}
        >
          <SyncedKaraokeExample {...exLayout} ms={currentMs} />
        </svg>
      )
    } else {
      const [narration, kind, a, b, c] = scenes[step]
      const cue = SOUND_CUES[String(track.no)]?.[step]
      const caption = cue?.caption ?? narration
      const nextStart = starts[step + 1] ?? lectureTiming.duration
      const t = fraction(currentMs, starts[step], cue?.until ?? nextStart)
      const showingSoundCards = Boolean(cue && currentMs >= cue.until)

      liveCaption =
        currentMs === 0
          ? `「授業を聞く」を押すと、音声解説に合わせて【${SCENE_KIND_LABELS[kind]}】がリアルタイムに動きます。`
          : caption
      liveCaptionLang = 'ja'
      focusTitleJa = SCENE_KIND_LABELS[kind]
      focusMainKo = [a, b, c].filter((x) => x && /[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(x)).join(' · ') || example
      focusSubJa = `この課のゴール例文：${example}（${exampleMeaningJa}）`

      const cueClips =
        cue?.sounds.map((s) => ({
          labelJa: `発音「${s.ko}」`,
          ko: s.ko,
          src: `/voice/piece-${s.ko.charCodeAt(0)}.mp3`,
        })) ?? []
      replayClips = [
        ...cueClips,
        { labelJa: '完成例文を聞く', ko: example, src: exampleAudioSrc },
      ]

      stageVisual = (
        <svg
          className="chincha-wide-mini-board max-w-[660px]"
          viewBox="0 0 400 214"
          role="img"
          aria-label={caption}
        >
          {showingSoundCards && cue ? (
            <SyncedSoundCards
              onset={track.no === 5 && kind === 'compare'}
              cue={cue}
              ms={currentMs}
              onPick={(ko) =>
                speakStandaloneKorean(`/voice/piece-${ko.charCodeAt(0)}.mp3`, ko)
              }
            />
          ) : (
            <LectureSceneBoard
              no={track.no}
              kind={kind}
              a={a}
              b={b}
              c={c}
              t={t}
              reduced={Boolean(cue && kind === 'row')}
            />
          )}
        </svg>
      )
    }
  } else if (track.kind === 'mini' && miniGuide) {
    const { starts, captions } = miniGuide.track
    const koSentence = captions[captions.length - 1]
    const exampleAudioSrc = `/voice/${courseKey(koSentence)}.mp3`
    let step = 0
    for (let i = 0; i < starts.length; i++) {
      if (currentMs >= starts[i]) step = i
    }
    const isKoFinal = step === starts.length - 1
    const frame = { ms: currentMs, reduced: false, step }

    liveCaption =
      currentMs === 0
        ? '「授業を聞く」を押すと、語順や語尾・時計の針が音声に合わせてリアルタイムに動きます。'
        : captions[step]
    liveCaptionLang = isKoFinal ? 'ko' : 'ja'
    focusTitleJa = miniGuide.chapters[Math.min(step, miniGuide.chapters.length - 1)]
    focusMainKo = koSentence
    focusSubJa = track.summaryJa
    replayClips = [{ labelJa: '完成例文を聞く', ko: koSentence, src: exampleAudioSrc }]

    stageVisual = (
      <svg
        className="chincha-wide-mini-board max-w-[660px]"
        viewBox="0 0 400 214"
        role="img"
        aria-label={captions[step]}
      >
        {track.no === 22 ? (
          <WordOrder {...frame} />
        ) : track.no === 44 ? (
          <TimeBoard {...frame} />
        ) : (
          <Ending {...frame} wish={track.no === 51} />
        )}
      </svg>
    )
  } else if (track.kind === 'change' && activeChangeItem) {
    const narr = activeChangeNarration
    const [begin, finish] = narr?.move ?? [1460, 2860]
    const progress = smooth((currentMs - begin) / Math.max(1, finish - begin))
    let line = -1
    if (narr) {
      for (let i = 0; i < narr.starts.length; i++) {
        if (currentMs >= narr.starts[i]) line = i
      }
    }
    const focusSlot = narr && line === 1 ? narr.focus : ''
    const isReadingPhase = Boolean(narr && currentMs >= narr.readAt)

    liveCaption =
      currentMs === 0
        ? `「授業を聞く」を押すと、「${activeChangeItem.ko}」のパッチムが移動して「[${activeChangeItem.reading}]」に変わる瞬間がアニメーションで分かります。`
        : isReadingPhase
          ? `実際のネイティブ発音： [${activeChangeItem.reading}]`
          : narr && line >= 0
            ? narr.captions[line]
            : currentMs < begin
              ? activeChangeItem.cue
              : activeChangeItem.caption
    liveCaptionLang = isReadingPhase ? 'ko' : 'ja'
    focusTitleJa = `${activeChangeItem.name}（${activeChangeItem.ja}）`
    focusMainKo = `${activeChangeItem.ko} → [${activeChangeItem.reading}]`
    focusSubJa = activeChangeItem.caption
    replayClips = [
      {
        labelJa: `「${activeChangeItem.ko}」の実際の発音`,
        ko: activeChangeItem.ko,
        src: `/voice/${activeChangeItem.key}.mp3`,
      },
    ]

    stageVisual = (
      <div className="w-full flex flex-col items-center gap-3 py-2">
        {/* 発音変化ルール内の複数単語切替ピル */}
        {changeList && changeList.length > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-2 pb-1">
            {changeList.map((row, i) => {
              const selected = i === changeIdx
              return (
                <button
                  key={row.key}
                  type="button"
                  lang="ko"
                  onClick={() => selectChangeWord(i)}
                  className={`rounded-xl px-3.5 py-1.5 text-sm font-black border-2 transition cursor-pointer ${
                    selected
                      ? 'bg-[#1e3a8a] border-[#1e3a8a] text-white shadow-xs'
                      : 'bg-[#f8fafd] border-[#cbd7ea] text-[#1e3a8a] hover:border-[#3b82f6]'
                  }`}
                >
                  {row.ko} → [{row.reading}]
                </button>
              )
            })}
          </div>
        )}

        {/* 書き方 vs 実際の音 ヘッダー */}
        <div className="flex items-center justify-center gap-4 rounded-2xl bg-[#f8fafd] border border-[#dbe4f0] px-5 py-2.5">
          <div className="text-center">
            <span className="block text-[11px] font-bold text-[#64748b]">書き方（表記）</span>
            <b lang="ko" className="text-2xl sm:text-3xl font-black text-[#1e3a8a]">
              {activeChangeItem.ko}
            </b>
          </div>
          <ArrowRight className="w-5 h-5 text-[#94a3b8]" />
          <div className="text-center">
            <span className="block text-[11px] font-bold text-[#c2410c]">実際の音（発音）</span>
            <b lang="ko" className="text-2xl sm:text-3xl font-black text-[#d9684c]">
              [{activeChangeItem.reading}]
            </b>
          </div>
        </div>

        <div
          onClick={() =>
            speakStandaloneKorean(`/voice/${activeChangeItem.key}.mp3`, activeChangeItem.ko)
          }
          className="w-full flex justify-center cursor-pointer"
          title="タップして韓国語の発音だけ聞く"
        >
          <WideChangeDiagram item={activeChangeItem} progress={progress} focus={focusSlot} />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3.5">
      <style>{WIDE_MOTION_SVG_CSS}</style>
      <audio
        ref={audioRef}
        src={audioSrc}
        preload="metadata"
        onPlay={() => {
          setTrackEnded(false)
          setIsPlaying(true)
        }}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false)
          setPausedAtStepEndIdx(null)
          setTrackEnded(true)
        }}
      />

      {/* ステップ（チャプター）ジャンプバー */}
      {chapters.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {chapters.map((ch, idx) => {
            const active = idx === activeChapterIdx
            return (
              <button
                key={`${ch.badge}-${idx}`}
                type="button"
                onClick={() => seekToMs(ch.startMs, idx)}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-left border transition cursor-pointer ${
                  active
                    ? 'bg-[#1e3a8a] border-[#1e3a8a] text-white shadow-xs'
                    : 'bg-white border-[#cbd7ea] text-[#1e3a8a] hover:bg-[#eff6ff]'
                }`}
              >
                <span
                  className={`block text-[10px] font-mono font-extrabold ${
                    active ? 'text-[#93c5fd]' : 'text-[#64748b]'
                  }`}
                >
                  {ch.badge}
                </span>
                <span className="block text-xs font-black mt-0.5">{ch.title}</span>
              </button>
            )
          })}
        </div>
      )}

      {/* 16:9 ワイドシネマ・リアルモーションステージ */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-[#1e3a8a]/25 bg-gradient-to-br from-[#0f172a] via-[#172e6e] to-[#0f292e] text-white shadow-[0_16px_40px_rgba(15,23,42,0.18)]">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(rgba(147,197,253,0.14)_1px,transparent_1px)] [background-size:26px_26px] pointer-events-none"
        />

        {/* 初回オープン時のスタジオ講義スタート扉オーバーレイ */}
        {!doorOpened && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-gradient-to-br from-[#0f172a]/96 via-[#1e3a8a]/95 to-[#133a36]/96 backdrop-blur-xs p-6 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fde047]/20 border border-[#fde047]/50 px-3.5 py-1 text-xs font-extrabold text-[#fde047] mb-3">
              <Headphones className="w-3.5 h-3.5" />
              <span>ワイド画面リアル・モーション音声講義（日本語解説＋口の形・文字合体アニメ）</span>
            </span>
            <h3 className="text-xl sm:text-3xl font-black tracking-tight text-white max-w-2xl">
              {track.badgeJa} · {track.titleJa}
            </h3>
            <p className="mt-2 max-w-xl text-xs sm:text-sm text-blue-100/90 leading-relaxed">
              {track.summaryJa}
            </p>
            <button
              type="button"
              onClick={handleOpenAndStart}
              className="mt-6 inline-flex items-center gap-2.5 rounded-full bg-[#fde047] hover:bg-[#facc15] px-7 py-3.5 text-sm sm:text-base font-black text-[#0f172a] shadow-[0_10px_28px_rgba(0,0,0,0.35)] transition hover:scale-105 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>モーション音声講義をスタート（{formatMs(totalDurationMs)}）</span>
            </button>
          </div>
        )}

        {/* メイン2カラム: [左] 大型モーションホワイトボード / [右] リアルタイム発音・構造コーチ */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.85fr)] gap-5 p-4 sm:p-7 min-h-[400px] sm:min-h-[440px] items-center">
          {/* [左] 大型モーションホワイトボード */}
          <div className="flex flex-col items-center justify-center rounded-2xl bg-white text-[#0f172a] border border-white/60 p-4 sm:p-6 shadow-xl min-h-[310px] sm:min-h-[350px] relative overflow-hidden">
            <div className="w-full flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#e5ecf6]">
              <div className="flex items-center gap-2 min-w-0">
                <span className="rounded-lg bg-[#1e3a8a] px-2.5 py-0.5 text-[11px] font-black text-white shrink-0">
                  {chapters[activeChapterIdx]?.badge ?? track.badgeJa}
                </span>
                <span className="text-xs sm:text-sm font-extrabold text-[#1e3a8a] truncate">
                  {focusTitleJa}
                </span>
              </div>
              {replayClips[0] && (
                <button
                  type="button"
                  onClick={() =>
                    speakStandaloneKorean(replayClips[0].src, replayClips[0].ko)
                  }
                  className="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 rounded-full bg-[#eff6ff] hover:bg-[#dbeafe] border border-[#bfdbfe] px-3 py-1 text-xs font-extrabold text-[#1e3a8a] cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5 shrink-0" />
                  <span>韓国語の音だけ聞く</span>
                </button>
              )}
            </div>

            <div className="w-full flex-1 flex items-center justify-center">{stageVisual}</div>
          </div>

          {/* [右] リアルタイム同期コーチングパネル */}
          <div className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/20 p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#fde047]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>リアルタイム解説フォーカス</span>
              </span>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-blue-100">
                {track.badgeJa}
              </span>
            </div>

            <div
              lang="ko"
              className="text-2xl sm:text-3xl font-black text-white tracking-tight break-words"
            >
              {focusMainKo}
            </div>

            <p className="text-xs sm:text-sm font-semibold text-blue-100/95 leading-relaxed">
              {focusSubJa}
            </p>

            {replayClips.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-white/15">
                <span className="block text-[11px] font-extrabold text-blue-200">
                  🔊 単体ネイティブ発音をすぐ確認
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5">
                  {replayClips.slice(0, 4).map((clip, i) => (
                    <button
                      key={`${clip.ko}-${i}`}
                      type="button"
                      onClick={() => speakStandaloneKorean(clip.src, clip.ko)}
                      className="w-full flex items-center justify-between gap-2 rounded-xl bg-white/95 hover:bg-white text-[#0f172a] px-3 py-2 text-left transition cursor-pointer shadow-2xs"
                    >
                      <div className="min-w-0 truncate">
                        <span className="text-xs font-extrabold text-[#475569] mr-2">
                          {clip.labelJa}
                        </span>
                        <b lang="ko" className="text-sm font-black text-[#1e3a8a]">
                          {clip.ko}
                        </b>
                      </div>
                      <Volume2 className="w-4 h-4 text-[#245e57] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 下部：リアルタイム同期字幕バー＆STEP別一時停止ナビ＆タイムライン */}
        <div className="relative z-10 border-t border-white/15 bg-slate-950/70 backdrop-blur-md px-5 sm:px-7 py-4 space-y-3">
          {/* STEP終了時の考える・復習タイム案内バー */}
          {pausedAtStepEndIdx !== null && chapters[pausedAtStepEndIdx + 1] && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-2xl bg-[#fde047]/15 border border-[#fde047]/50 px-4 py-3">
              <div className="text-xs sm:text-sm font-black text-[#fde047]">
                ⏸ {chapters[pausedAtStepEndIdx]?.badge} 完了！画面の文字や発音ボタンを押して確認したら、次のステップへ進みましょう
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={replayCurrentStep}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 px-3.5 py-1.5 text-xs font-black text-white cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>このSTEPをもう一度</span>
                </button>
                <button
                  type="button"
                  onClick={advanceToNextStep}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#fde047] hover:bg-[#facc15] px-4 py-1.5 text-xs sm:text-sm font-black text-[#0f172a] shadow-sm cursor-pointer"
                >
                  <span>
                    次へ（{chapters[pausedAtStepEndIdx + 1].badge} ·{' '}
                    {chapters[pausedAtStepEndIdx + 1].title}）
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* パート最終STEP完了時の案内バー */}
          {trackEnded && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-2xl bg-emerald-400/15 border border-emerald-300/45 px-4 py-3">
              <div className="text-xs sm:text-sm font-black text-emerald-200">
                ✅ {track.badgeJa}「{track.titleJa}」を最後まで学習しました！
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => seekToMs(0, 0)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 px-3.5 py-1.5 text-xs font-black text-white cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>最初から復習</span>
                </button>
                {hasNextTrack && (
                  <button
                    type="button"
                    onClick={onAdvanceTrack}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#fde047] hover:bg-[#facc15] px-4 py-1.5 text-xs sm:text-sm font-black text-[#0f172a] shadow-sm cursor-pointer"
                  >
                    <span>次のパート（{nextTrackLabel}）へ進む</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 min-h-[2.25rem]">
            <p
              lang={liveCaptionLang}
              className={`text-sm sm:text-lg font-black leading-snug ${
                liveCaptionLang === 'ko' ? 'text-[#fde047] sm:text-xl' : 'text-white'
              }`}
            >
              {liveCaption}
            </p>
            {replayClips[0] && (
              <button
                type="button"
                onClick={() =>
                  speakStandaloneKorean(replayClips[0].src, replayClips[0].ko)
                }
                className="self-start sm:self-auto shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-1.5 text-xs font-extrabold text-[#fde047] cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>発音だけもう一度</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex items-center gap-2 rounded-full bg-[#fde047] hover:bg-[#facc15] px-5 py-2 text-xs sm:text-sm font-black text-[#0f172a] cursor-pointer shadow-xs"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 fill-current" />
              )}
              <span>
                {isPlaying
                  ? '一時停止'
                  : pausedAtStepEndIdx !== null && chapters[pausedAtStepEndIdx + 1]
                    ? `次のSTEP（${chapters[pausedAtStepEndIdx + 1].badge}）を再生`
                    : '授業を聞く'}
              </span>
            </button>

            <button
              type="button"
              onClick={replayCurrentStep}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 px-3 py-2 text-xs font-extrabold text-white cursor-pointer"
              title="現在のSTEPの先頭から聞き直す"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>このSTEP最初から</span>
            </button>

            <span className="text-xs font-mono font-bold text-blue-100">
              {formatMs(currentMs)} / {formatMs(totalDurationMs)}
            </span>

            <input
              type="range"
              aria-label="モーション音声講義の再生位置"
              min={0}
              max={totalDurationMs}
              value={Math.min(currentMs, totalDurationMs)}
              onChange={(e) => seekToMs(Number(e.target.value))}
              className="flex-1 min-w-[140px] accent-[#fde047] h-2 cursor-pointer"
            />

            <div className="inline-flex rounded-full bg-white/10 p-0.5 border border-white/15">
              {([0.85, 1, 1.15] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRate(r)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold cursor-pointer ${
                    rate === r ? 'bg-[#fde047] text-[#0f172a]' : 'text-white/80 hover:text-white'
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

// ============================================================================
// Exported Wrapper Component: Multi-Track Motion Theater for Any Lesson (01~12)
// ============================================================================
export interface WideSyncedMotionTheaterProps {
  lessonId: string
  tracks: BeginnerMotionTrackSpec[]
}

export function WideSyncedMotionTheater({ lessonId, tracks }: WideSyncedMotionTheaterProps) {
  const [selectedTrackIdx, setSelectedTrackIdx] = useState(0)
  const [doorOpened, setDoorOpened] = useState(false)
  const [autoPlayNext, setAutoPlayNext] = useState(false)
  const [stepPauseEnabled, setStepPauseEnabled] = useState(true)

  const safeIdx = selectedTrackIdx < tracks.length ? selectedTrackIdx : 0
  const activeTrack = tracks[safeIdx] ?? tracks[0]
  const nextTrack = safeIdx + 1 < tracks.length ? tracks[safeIdx + 1] : null

  const handleSelectTrack = (idx: number) => {
    stopGlobalAudio()
    playUiTone('click')
    setSelectedTrackIdx(idx)
    setDoorOpened(true)
    setAutoPlayNext(true)
  }

  return (
    <div className="space-y-4">
      {/* 上部：この課のモーション音声講義トラック選択バー */}
      <div className="rounded-2xl border border-[#c8d6ea] bg-white p-3.5 sm:p-4 space-y-2.5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-black text-[#1e3a8a]">
            <Headphones className="w-4 h-4 text-[#d9684c]" />
            <span>
              この課のモーション音声講義（全{tracks.length}パート · STEPごとに自動で止まってじっくり確認できます）
            </span>
          </span>
          <button
            type="button"
            aria-pressed={stepPauseEnabled}
            onClick={() => {
              playUiTone('click')
              setStepPauseEnabled((v) => !v)
            }}
            className={`rounded-full px-3 py-1 text-xs font-extrabold border transition cursor-pointer ${
              stepPauseEnabled
                ? 'bg-[#eff6ff] border-[#1e3a8a] text-[#1e3a8a]'
                : 'bg-[#f8fafd] border-[#cbd7ea] text-[#64748b]'
            }`}
          >
            {stepPauseEnabled ? '⏸ STEPごと一時停止 ON' : '▶ 最後まで連続再生'}
          </button>
        </div>

        <div
          className={`grid gap-2 ${
            tracks.length === 2
              ? 'grid-cols-1 sm:grid-cols-2'
              : tracks.length === 3
                ? 'grid-cols-1 sm:grid-cols-3'
                : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4'
          }`}
        >
          {tracks.map((tr, idx) => {
            const active = idx === safeIdx
            return (
              <button
                key={tr.id}
                type="button"
                onClick={() => handleSelectTrack(idx)}
                className={`rounded-xl px-3.5 py-2.5 text-left border-2 transition cursor-pointer flex items-start gap-2.5 ${
                  active
                    ? 'bg-[#1e3a8a] border-[#1e3a8a] text-white shadow-xs'
                    : 'bg-[#f8fafd] border-[#dbe4f0] text-[#0f172a] hover:border-[#3b82f6] hover:bg-white'
                }`}
              >
                <span
                  className={`mt-0.5 rounded-md px-2 py-0.5 font-mono text-[10px] font-black shrink-0 ${
                    active ? 'bg-[#fde047] text-[#0f172a]' : 'bg-[#e0e7ff] text-[#1e3a8a]'
                  }`}
                >
                  {tr.badgeJa}
                </span>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-black leading-snug truncate">
                    {tr.titleJa}
                  </div>
                  <div
                    className={`text-[11px] font-medium truncate mt-0.5 ${
                      active ? 'text-blue-100' : 'text-[#64748b]'
                    }`}
                  >
                    {tr.summaryJa}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* アクティブトラックの16:9モーションステージ */}
      <InnerTrackPlayer
        key={`${lessonId}:${activeTrack.id}`}
        track={activeTrack}
        doorOpened={doorOpened}
        autoPlayOnMount={autoPlayNext}
        stepPauseEnabled={stepPauseEnabled}
        hasNextTrack={Boolean(nextTrack)}
        nextTrackLabel={nextTrack ? `${nextTrack.badgeJa} · ${nextTrack.titleJa}` : undefined}
        onOpenDoor={() => setDoorOpened(true)}
        onAdvanceTrack={() => {
          if (nextTrack) handleSelectTrack(safeIdx + 1)
        }}
      />
    </div>
  )
}
