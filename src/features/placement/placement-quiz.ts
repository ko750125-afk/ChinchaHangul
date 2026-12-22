import { courseKey } from '../../shared/audio/course-key.ts'
import { labKey } from '../step01-hangul/phonics.ts'

export type PlacementQuestion = {
  id: number
  tier: 1 | 2 | 3
  tag: string
  prompt: string
  audioKey: string
  spokenText: string
  options: [string, string, string]
  correct: 0 | 1 | 2
  explain: string
}

export type PlacementRecommendation = {
  startLesson: 1 | 11 | 21 | 31
  levelLabel: string
  headline: string
  reason: string
}

export const PLACEMENT_QUESTIONS: readonly PlacementQuestion[] = [
  {
    id: 1,
    tier: 1,
    tag: 'ハングル文字 ①',
    prompt: '聞こえた音のハングルはどれですか？',
    audioKey: labKey('나'),
    spokenText: '나',
    options: ['가', '나', '다'],
    correct: 1,
    explain: '「ㄴ（n）＋ ㅏ（a）」で「나（ナ）」です。',
  },
  {
    id: 2,
    tier: 1,
    tag: 'ハングル母音 ②',
    prompt: '聞こえた単語はどれですか？',
    audioKey: courseKey('고기'),
    spokenText: '고기',
    options: ['아기（赤ちゃん）', '나무（木）', '고기（肉）'],
    correct: 2,
    explain: '「고（コ）＋ 기（ギ）」で「고기（コギ＝肉）」と読みます。',
  },
  {
    id: 3,
    tier: 2,
    tag: 'パッチムと連音 ①',
    prompt: '聞こえた文（連音化）として正しいハングル表記は？',
    audioKey: courseKey('옷이 예뻐요.'),
    spokenText: '옷이 예뻐요.',
    options: ['옷이 예뻐요.', '오디 예뻐요.', '방이 있어요?'],
    correct: 0,
    explain: '「옷이」はパッチム ㅅ が次に移って [오시] と発音されます。',
  },
  {
    id: 4,
    tier: 2,
    tag: '鼻音化・流音化 ②',
    prompt: '聞こえた文（流音化・連音化）として正しいハングル表記は？',
    audioKey: courseKey('신림에서 내려요.'),
    spokenText: '신림에서 내려요.',
    options: [
      '설날에 만나요.（旧正月に会いましょう）',
      '종로에 가요.（鍾路に行きます）',
      '신림에서 내려요.（新林で降ります）',
    ],
    correct: 2,
    explain: '「신림」は ㄴ と ㄹ が隣り合って [실림] に変わり、さらに連音化で [실리메서] と聞こえます。',
  },
  {
    id: 5,
    tier: 3,
    tag: '基本の会話と助詞 ①',
    prompt: '「日本から来ました」を韓国語で言うと？',
    audioKey: courseKey('일본에서 왔습니다.'),
    spokenText: '일본에서 왔습니다.',
    options: ['일본이 고향입니다.', '일본에서 왔습니다.', '저는 회사원입니다.'],
    correct: 1,
    explain: '出発地「〜から」は助詞「에서」を使って「일본에서 왔습니다」と言います。',
  },
  {
    id: 6,
    tier: 3,
    tag: '動詞・ヘヨ体 ②',
    prompt: '聞こえた文の意味として正しいものはどれですか？',
    audioKey: courseKey('김밥을 먹어요.'),
    spokenText: '김밥을 먹어요.',
    options: ['窓際に座ります。', '天気がいいです。', 'キンパを食べます。'],
    correct: 2,
    explain: '目的語の「을」と「먹다 → 먹어요（食べます）」を使ったヘヨ体の文です。',
  },
]

export function evaluatePlacement(answers: readonly number[]): PlacementRecommendation {
  const tierScore = (tier: 1 | 2 | 3) =>
    PLACEMENT_QUESTIONS.filter(q => q.tier === tier).reduce(
      (acc, q) => acc + (answers[PLACEMENT_QUESTIONS.indexOf(q)] === q.correct ? 1 : 0),
      0
    )

  const t1 = tierScore(1)
  const t2 = tierScore(2)
  const t3 = tierScore(3)

  if (t1 < 2) {
    return {
      startLesson: 1,
      levelLabel: 'LEVEL 01 ・ 第1課',
      headline: 'ハングルの仕組みから楽しくスタート！',
      reason: '文字の組み合わせと母音・子音の音を第1課から順番に身につけると、最短で読めるようになります。',
    }
  }
  if (t2 < 2) {
    return {
      startLesson: 11,
      levelLabel: 'LEVEL 02 ・ 第11課',
      headline: '基本の文字はOK！パッチムと発音変化から始めよう',
      reason: '基本のハングルは読めています。日本人がつまずきやすいパッチムと連音化（LEVEL 02）から始めると会話が一気に聞き取れます。',
    }
  }
  if (t3 < 2) {
    return {
      startLesson: 21,
      levelLabel: 'LEVEL 03 ・ 第21課',
      headline: 'ハングルと発音はバッチリ！基本会話・文法へ進もう',
      reason: '文字と発音の基礎ができています。あいさつ・自己紹介・助詞を使って文を作る LEVEL 03（第21課）からのスタートが最適です。',
    }
  }
  return {
    startLesson: 31,
    levelLabel: 'LEVEL 04 ・ 第31課',
    headline: '基礎クリア！動詞・形容詞のヘヨ体から実践会話へ',
    reason: 'ハングルも基本表現もしっかり理解できています。会話の核となる動詞・形容詞の活用（LEVEL 04・第31課）から始めましょう！',
  }
}
