import type { BeginnerMotionTrackSpec } from './WideSyncedMotionTheater'

export type BeginnerLessonId =
  | 'beg-01'
  | 'beg-02'
  | 'beg-03'
  | 'beg-04'
  | 'beg-05'
  | 'beg-06'
  | 'beg-07'
  | 'beg-08'
  | 'beg-09'
  | 'beg-10'
  | 'beg-11'
  | 'beg-12'

export interface BeginnerLectureCard {
  ko: string
  /** Actual surface pronunciation if different from spelling, e.g. [머거요] */
  pronKo?: string
  kana: string
  meaningJa: string
  tagJa?: string
  audioSrc: string
}

export interface BeginnerLectureSlide {
  badge: string
  titleJa: string
  explanationJa: string
  tipJa: string
  layout: 'compare' | 'series' | 'transform' | 'signs'
  guideAudioSrc?: string
  guideLabelJa?: string
  cards: BeginnerLectureCard[]
}

export interface BeginnerWritingItem {
  /** Single Hangul jamo or single syllable block traced on the 200x200 manuscript grid */
  glyph: string
  kana: string
  nameJa: string
  hintJa: string
  exampleWordKo: string
  exampleWordJa: string
  audioSrc: string
}

export interface BeginnerQuizItem {
  id: string
  promptJa: string
  subHintJa?: string
  audioSrc: string
  spokenKo: string
  choices: string[]
  correctChoice: string
  explanationJa: string
}

export interface BeginnerLessonData {
  id: BeginnerLessonId
  lessonNumber: number
  code: string
  part: 'PART 1 · 文字と発音' | 'PART 2 · 会話の基礎骨格'
  titleJa: string
  subtitleJa: string
  goalJa: string
  hasClassicBlockMotion?: boolean
  motionTracks: BeginnerMotionTrackSpec[]
  slides: BeginnerLectureSlide[]
  writingItems: BeginnerWritingItem[]
  quizzes: BeginnerQuizItem[]
}

export const BEGINNER_12_LESSONS: BeginnerLessonData[] = [
  // ===========================================================================
  // 01課 · ハングルのしくみ＆基本母音10字
  // ===========================================================================
  {
    id: 'beg-01',
    lessonNumber: 1,
    code: '01課',
    part: 'PART 1 · 文字と発音',
    titleJa: 'ハングルのしくみ＆基本母音10字',
    subtitleJa: '日本人が一番迷う「ㅓ vs ㅗ」「ㅡ vs ㅜ」を口の形から完全攻略',
    goalJa: '無音の丸「ㅇ」と10個の基本母音を組み合わせて、正確な口の形ですべて読める・書けるようになります。',
    hasClassicBlockMotion: true,
    motionTracks: [
      {
        id: 'm01-intro',
        badgeJa: '講義 1',
        titleJa: 'ハングルが1分で読める「ブロック合体」の法則',
        summaryJa: 'かばん（가방）・左右型（가/나）・上下型（고）・無音の丸（아）・パッチム（방）を立体アニメで理解',
        kind: 'intro',
      },
      {
        id: 'm01-l02',
        badgeJa: '講義 2',
        titleJa: '基本母音6字（아・어・오・우・으・이）と口の断面モーション',
        summaryJa: '「어（縦口）vs 오（丸口）」を横顔の舌・唇断面アニメーションでリアルタイム確認',
        kind: 'lecture',
        no: 2,
      },
      {
        id: 'm01-l15',
        badgeJa: '講義 3',
        titleJa: '日本人が一番迷う「으 vs 우」「오 vs 어」唇モーション比較',
        summaryJa: '2種類の「ウ」と2種類の「オ」の顎と唇の動きを拡大断面アニメで徹底比較',
        kind: 'lecture',
        no: 15,
      },
      {
        id: 'm01-l03',
        badgeJa: '講義 4',
        titleJa: '線を1本足すだけ！Y母音（야・여・요・유）変身モーション',
        summaryJa: '「아→야」「여 vs 요」「우 vs 유」の線の変化と発音を動きと音でマスター',
        kind: 'lecture',
        no: 3,
      },
    ],
    slides: [
      {
        badge: 'STEP 1 · 2つの「オ」',
        titleJa: '短い線の向きで口が変わる！「아 / 어 / 오」',
        explanationJa:
          '日本語の「オ」は1つですが、韓国語には口を縦に大きく開ける「어（オ）」と、唇を丸く前に突き出す「오（オ）」の2種類があります。先頭の丸「ㅇ」は無音カバーなので母音の音だけが響きます。',
        tipJa: '「아（ア）」の口のまま声だけ「オ」を出すと、ネイティブそっくりの「어」になります！',
        layout: 'series',
        guideAudioSrc: '/guides/lesson-02.mp3',
        guideLabelJa: '日本語音声ガイド（36秒）',
        cards: [
          { ko: '아', kana: 'ア', meaningJa: '口を自然に大きく開ける「ア」', tagJa: '右向き ㅏ', audioSrc: '/audio/beginner-ko/b01-a.mp3' },
          { ko: '어', kana: 'オ（縦口）', meaningJa: '唇を丸めず、縦に開いて出す「オ」', tagJa: '左向き ㅓ', audioSrc: '/audio/beginner-ko/b01-eo.mp3' },
          { ko: '오', kana: 'オ（丸口）', meaningJa: '唇をしっかり丸めて前に出す「オ」', tagJa: '上向き ㅗ', audioSrc: '/audio/beginner-ko/b01-o.mp3' },
        ],
      },
      {
        badge: 'STEP 2 · 2つの「ウ」と「イ」',
        titleJa: '唇をすぼめる「우」vs 横に引く「으」',
        explanationJa:
          '下向きの線「ㅜ」は唇を前にすぼめる「ウ」。真横の1本線「ㅡ」は「イ」の口のまま「ウ」と声を出す、日本語の「う」に近い音です。',
        tipJa: '横線「ㅡ」の文字の形そのままに、唇を横にピンと引いて発音しましょう！',
        layout: 'series',
        cards: [
          { ko: '우', kana: 'ウ（丸口）', meaningJa: '唇を前に突き出してすぼめる「ウ」', tagJa: '下向き ㅜ', audioSrc: '/audio/beginner-ko/b01-u.mp3' },
          { ko: '으', kana: 'ウ（横口）', meaningJa: '唇を横に引いて出す「ウ」', tagJa: '横一文字 ㅡ', audioSrc: '/audio/beginner-ko/b01-eu.mp3' },
          { ko: '이', kana: 'イ', meaningJa: '日本語の「い」と同じクリアな「イ」', tagJa: '縦一文字 ㅣ', audioSrc: '/audio/beginner-ko/b01-i.mp3' },
        ],
      },
      {
        badge: 'STEP 3 · 短い線を1本足すと「Y音」',
        titleJa: '線が2本になると「ヤ・ヨ・ユ」に変身！',
        explanationJa:
          '基本母音（ㅏ・ㅓ・ㅗ・ㅜ）の短い線をもう1本増やすだけで、先頭に「y」がついた「야・여・요・유」になります。これだけで基本母音10字すべて制覇です！',
        tipJa: '丁寧語尾「〜です・〜ます」で毎日使う「요（ヨ）」は丸口の「ㅗ」の仲間です。',
        layout: 'compare',
        guideAudioSrc: '/guides/lesson-03.mp3',
        guideLabelJa: '日本語音声ガイド（30秒）',
        cards: [
          { ko: '야', kana: 'ヤ', meaningJa: 'ㅏ に1本プラス → ヤ', tagJa: 'ㅑ (ya)', audioSrc: '/audio/beginner-ko/b01-ya.mp3' },
          { ko: '여', kana: 'ヨ（縦口）', meaningJa: 'ㅓ に1本プラス → 唇を丸めないヨ', tagJa: 'ㅕ (yeo)', audioSrc: '/audio/beginner-ko/b01-yeo.mp3' },
          { ko: '요', kana: 'ヨ（丸口）', meaningJa: 'ㅗ に1本プラス → 唇を丸めるヨ', tagJa: 'ㅛ (yo)', audioSrc: '/audio/beginner-ko/b01-yo.mp3' },
          { ko: '유', kana: 'ユ', meaningJa: 'ㅜ に1本プラス → 唇をすぼめるユ', tagJa: 'ㅠ (yu)', audioSrc: '/audio/beginner-ko/b01-yu.mp3' },
        ],
      },
      {
        badge: 'STEP 4 · 母音だけで読める韓国語',
        titleJa: '今日習った母音だけで本物の韓国語単語が読める！',
        explanationJa:
          '子音をまだ1つも習っていなくても、無音の「ㅇ」＋基本母音だけで日常単語がこれだけ読めます。クリックしてネイティブの音を確かめてみましょう。',
        tipJa: '「우유（牛乳）」「오이（きゅうり）」「아이（子ども）」はそのまま覚えましょう！',
        layout: 'compare',
        cards: [
          { ko: '아이', kana: 'アイ', meaningJa: '子ども', tagJa: '아＋이', audioSrc: '/audio/beginner-ko/b01-w-ai.mp3' },
          { ko: '오이', kana: 'オイ', meaningJa: 'きゅうり', tagJa: '오＋이', audioSrc: '/audio/beginner-ko/b01-w-oi.mp3' },
          { ko: '우유', kana: 'ウユ', meaningJa: '牛乳（ミルク）', tagJa: '우＋유', audioSrc: '/audio/beginner-ko/b01-w-uyu.mp3' },
          { ko: '여유', kana: 'ヨユ', meaningJa: '余裕・ゆとり', tagJa: '여＋유', audioSrc: '/audio/beginner-ko/b01-w-yeoyu.mp3' },
        ],
      },
    ],
    writingItems: [
      { glyph: '아', kana: 'ア', nameJa: '母音ブロック 아（ㅇ＋ㅏ）', hintJa: '左に丸「ㅇ」、右に縦長「ㅏ」をバランスよく並べます。', exampleWordKo: '아이（子ども）', exampleWordJa: '明るく口を開けるア', audioSrc: '/audio/beginner-ko/b01-a.mp3' },
      { glyph: '어', kana: 'オ（縦口）', nameJa: '母音ブロック 어（ㅇ＋ㅓ）', hintJa: '短い横線を先に引いてから縦線を下ろします。', exampleWordKo: '어머니（お母さん）', exampleWordJa: '口を縦に開けるオ', audioSrc: '/audio/beginner-ko/b01-eo.mp3' },
      { glyph: '오', kana: 'オ（丸口）', nameJa: '上下ブロック 오（ㅇ＋ㅗ）', hintJa: '上に丸「ㅇ」、下に「ㅗ（縦→横）」を支えるように書きます。', exampleWordKo: '오이（きゅうり）', exampleWordJa: '唇を丸めるオ', audioSrc: '/audio/beginner-ko/b01-o.mp3' },
      { glyph: '우', kana: 'ウ（丸口）', nameJa: '上下ブロック 우（ㅇ＋ㅜ）', hintJa: '上の丸の下に長い横線を引き、中央から下へ短い縦線を下ろします。', exampleWordKo: '우유（牛乳）', exampleWordJa: '唇をすぼめるウ', audioSrc: '/audio/beginner-ko/b01-u.mp3' },
      { glyph: '으', kana: 'ウ（横口）', nameJa: '上下ブロック 으（ㅇ＋ㅡ）', hintJa: '丸の下にまっすぐ真横の1本線を引きます。', exampleWordKo: '으뜸（一番）', exampleWordJa: '唇を横に引くウ', audioSrc: '/audio/beginner-ko/b01-eu.mp3' },
      { glyph: '이', kana: 'イ', nameJa: '左右ブロック 이（ㅇ＋ㅣ）', hintJa: '左に丸、右にまっすぐな縦線1本です。', exampleWordKo: '이（歯・2）', exampleWordJa: 'すっきり伸ばすイ', audioSrc: '/audio/beginner-ko/b01-i.mp3' },
      { glyph: '야', kana: 'ヤ', nameJa: 'Y母音ブロック 야（ㅇ＋ㅑ）', hintJa: '縦線の右側に短い横線を上から2本並べます。', exampleWordKo: '야구（野球）', exampleWordJa: '漢字語「野球」も同じ！', audioSrc: '/audio/beginner-ko/b01-ya.mp3' },
      { glyph: '여', kana: 'ヨ（縦口）', nameJa: 'Y母音ブロック 여（ㅇ＋ㅕ）', hintJa: '短い横線2本を先に書いてから右の縦線を下ろします。', exampleWordKo: '여름（夏）', exampleWordJa: '唇を丸めないヨ', audioSrc: '/audio/beginner-ko/b01-yeo.mp3' },
      { glyph: '요', kana: 'ヨ（丸口）', nameJa: '上下ブロック 요（ㅇ＋ㅛ）', hintJa: '丸の下に短い縦線2本→長い横線で受け止めます。', exampleWordKo: '요리（料理）', exampleWordJa: '丁寧語尾「〜요」でも必須', audioSrc: '/audio/beginner-ko/b01-yo.mp3' },
      { glyph: '유', kana: 'ユ', nameJa: '上下ブロック 유（ㅇ＋ㅠ）', hintJa: '丸の下に長い横線を引き、短い縦線を2本下ろします。', exampleWordKo: '우유（牛乳）', exampleWordJa: '唇を丸く突き出すユ', audioSrc: '/audio/beginner-ko/b01-yu.mp3' },
    ],
    quizzes: [
      { id: 'q01-1', promptJa: '音声を聞いて、正しいハングルを選んでください', subHintJa: '唇をしっかり丸めて出す「オ」の音です', audioSrc: '/audio/beginner-ko/b01-o.mp3', spokenKo: '오', choices: ['아', '어', '오', '우'], correctChoice: '오', explanationJa: '唇を丸めて出す「オ」は上向きの線「오（ㅗ）」です。' },
      { id: 'q01-2', promptJa: '音声を聞いて、「牛乳（ウユ）」のハングルを選んでください', audioSrc: '/audio/beginner-ko/b01-w-uyu.mp3', spokenKo: '우유', choices: ['오이', '우유', '아이', '여유'], correctChoice: '우유', explanationJa: '下向き1本線「우（ウ）」＋下向き2本線「유（ユ）」で「우유（牛乳）」です！' },
      { id: 'q01-3', promptJa: '唇を横に引いて発音する「ウ」はどれですか？', audioSrc: '/audio/beginner-ko/b01-eu.mp3', spokenKo: '으', choices: ['우', '으', '이', '어'], correctChoice: '으', explanationJa: '真横の1本線「으（ㅡ）」が唇を横に引いて出す「ウ」です。' },
      { id: 'q01-4', promptJa: '音声を聞いて、「きゅうり（オイ）」を選んでください', audioSrc: '/audio/beginner-ko/b01-w-oi.mp3', spokenKo: '오이', choices: ['아이', '오이', '우유', '오요'], correctChoice: '오이', explanationJa: '丸口の「오」＋「이」で「오이（きゅうり）」になります。' },
      { id: 'q01-5', promptJa: '口を丸めず、縦に開いて出す「ヨ」はどれですか？', audioSrc: '/audio/beginner-ko/b01-yeo.mp3', spokenKo: '여', choices: ['요', '여', '야', '유'], correctChoice: '여', explanationJa: '左向き2本線の「여（ㅕ）」が唇を丸めない「ヨ」です。' },
    ],
  },

  // ===========================================================================
  // 02課 · 基本子音10字と音節ブロック組み立て
  // ===========================================================================
  {
    id: 'beg-02',
    lessonNumber: 2,
    code: '02課',
    part: 'PART 1 · 文字と発音',
    titleJa: '基本子音10字と「가나다」音節組み立て',
    subtitleJa: '発音器官の形から生まれた10個の基本子音を一気にマスター',
    goalJa: '基本子音（ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅇ ㅈ ㅎ）と母音を左右・上下に合体させて日常単語が読めるようになります。',
    motionTracks: [
      {
        id: 'm02-l04',
        badgeJa: '講義 1',
        titleJa: '前半5子音（가・나・다・라・마）舌と唇の位置モーション',
        summaryJa: '舌の奥・舌先・両唇・鼻への響きの違いをアニメーションと聞き比べで攻略',
        kind: 'lecture',
        no: 4,
      },
      {
        id: 'm02-l05',
        badgeJa: '講義 2',
        titleJa: '後半5子音（바・사・아・자・하）と無音「ㅇ」合体モーション',
        summaryJa: '「ㅇ＋ㅏ→아」の合体アニメと、息を添える「아 vs 하」の違いを視覚化',
        kind: 'lecture',
        no: 5,
      },
      {
        id: 'm02-l06',
        badgeJa: '講義 3',
        titleJa: '上下合体（ㅅ＋ㅗ→소）と左右合体（ㄹ＋ㅏ→라）',
        summaryJa: '横母音と縦母音でブロックの組み方が変わる瞬間をリアル合体モーションで確認',
        kind: 'lecture',
        no: 6,
      },
    ],
    slides: [
      {
        badge: 'STEP 1 · 前半5子音',
        titleJa: '가・나・다・라・마（カ・ナ・タ・ラ・マ行）',
        explanationJa:
          'ハングルの子音は舌や唇の形をそのまま文字にしています。「ㄱ」は舌の奥、「ㄴ」は舌先を上の歯茎につける形、「ㅁ」は唇（口）の形です！',
        tipJa: '「ㄱ・ㄷ」は単語の先頭では濁らず「カ・タ」に近く、単語の途中では「ガ・ダ」と柔らかく濁ります。',
        layout: 'series',
        guideAudioSrc: '/guides/lesson-04.mp3',
        guideLabelJa: '日本語音声ガイド（25秒）',
        cards: [
          { ko: '가', kana: 'カ / ガ', meaningJa: 'ㄱ(k/g) ＋ ㅏ → 가방（かばん）', tagJa: '子音 ㄱ', audioSrc: '/audio/beginner-ko/b02-ga.mp3' },
          { ko: '나', kana: 'ナ', meaningJa: 'ㄴ(n) ＋ ㅏ → 나（私）・나무（木）', tagJa: '子音 ㄴ', audioSrc: '/audio/beginner-ko/b02-na.mp3' },
          { ko: '다', kana: 'タ / ダ', meaningJa: 'ㄷ(t/d) ＋ ㅏ → 다리（脚・橋）', tagJa: '子音 ㄷ', audioSrc: '/audio/beginner-ko/b02-da.mp3' },
          { ko: '라', kana: 'ラ', meaningJa: 'ㄹ(r/l) ＋ ㅏ → 라면（ラーメン）', tagJa: '子音 ㄹ', audioSrc: '/audio/beginner-ko/b02-ra.mp3' },
          { ko: '마', kana: 'マ', meaningJa: 'ㅁ(m) ＋ ㅏ → 마음（心）', tagJa: '子音 ㅁ', audioSrc: '/audio/beginner-ko/b02-ma.mp3' },
        ],
      },
      {
        badge: 'STEP 2 · 後半5子音',
        titleJa: '바・사・아・자・하（パ・サ・ア・チャ・ハ行）',
        explanationJa:
          '「ㅂ（パ/バ）」「ㅅ（サ）」「ㅇ（無音）」「ㅈ（チャ/ジャ）」「ㅎ（ハ）」の5つを合わせると、韓国語の五十音にあたる「가나다라마바사아자하」が完成します！',
        tipJa: '「ㅅ」に「이（ㅣ）」がついた「시」は「スィ」ではなく日本語と同じ「シ（時計＝시계）」になります。',
        layout: 'series',
        guideAudioSrc: '/guides/lesson-05.mp3',
        guideLabelJa: '日本語音声ガイド（29秒）',
        cards: [
          { ko: '바', kana: 'パ / バ', meaningJa: 'ㅂ(p/b) ＋ ㅏ → 바지（ズボン）', tagJa: '子音 ㅂ', audioSrc: '/audio/beginner-ko/b02-ba.mp3' },
          { ko: '사', kana: 'サ', meaningJa: 'ㅅ(s) ＋ ㅏ → 사과（りんご）', tagJa: '子音 ㅅ', audioSrc: '/audio/beginner-ko/b02-sa.mp3' },
          { ko: '아', kana: 'ア', meaningJa: 'ㅇ(無音) ＋ ㅏ → 아이（子ども）', tagJa: '無音 ㅇ', audioSrc: '/audio/beginner-ko/b02-a.mp3' },
          { ko: '자', kana: 'チャ / ジャ', meaningJa: 'ㅈ(ch/j) ＋ ㅏ → 자두（すもも）', tagJa: '子音 ㅈ', audioSrc: '/audio/beginner-ko/b02-ja.mp3' },
          { ko: '하', kana: 'ハ', meaningJa: 'ㅎ(h) ＋ ㅏ → 하나（ひとつ）', tagJa: '子音 ㅎ', audioSrc: '/audio/beginner-ko/b02-ha.mp3' },
        ],
      },
      {
        badge: 'STEP 3 · 左右型と上下型',
        titleJa: '縦母音は「右隣」へ、横母音は「真下」へ合体！',
        explanationJa:
          '縦に長い母音（ㅏ・ㅓ・ㅣなど）は子音の右側に並べ、横に長い母音（ㅗ・ㅜ・ㅡなど）は子音の真下に置いて1つの四角いブロックを作ります。',
        tipJa: '漢字の「偏と旁」「冠と脚」と同じ感覚で1マスに収めましょう！',
        layout: 'compare',
        guideAudioSrc: '/guides/lesson-06.mp3',
        guideLabelJa: '日本語音声ガイド（23秒）',
        cards: [
          { ko: '고기', kana: 'コギ', meaningJa: 'お肉（上下型 고 ＋ 左右型 기）', tagJa: 'ㄱ+ㅗ / ㄱ+ㅣ', audioSrc: '/audio/beginner-ko/b02-w-gogi.mp3' },
          { ko: '나무', kana: 'ナム', meaningJa: '木（左右型 나 ＋ 上下型 무）', tagJa: 'ㄴ+ㅏ / ㅁ+ㅜ', audioSrc: '/audio/beginner-ko/b02-w-namu.mp3' },
          { ko: '바지', kana: 'パジ', meaningJa: 'ズボン（語頭ㅂ＝パ、語中ㅈ＝ジ）', tagJa: '語中有声化', audioSrc: '/audio/beginner-ko/b02-w-baji.mp3' },
          { ko: '두부', kana: 'トゥブ', meaningJa: '豆腐（語頭ㄷ＝トゥ、語中ㅂ＝ブ）', tagJa: '語中有声化', audioSrc: '/audio/beginner-ko/b02-w-dubu.mp3' },
        ],
      },
    ],
    writingItems: [
      { glyph: 'ㄱ', kana: 'キヨク (k/g)', nameJa: '基本子音 ㄱ', hintJa: '左から右へ引き、角を折って下へ1画で書きます。', exampleWordKo: '가방（かばん）', exampleWordJa: 'カ行・ガ行の基本子音', audioSrc: '/audio/beginner-ko/b02-ga.mp3' },
      { glyph: 'ㄴ', kana: 'ニウン (n)', nameJa: '基本子音 ㄴ', hintJa: '上から下へ降りて右へ折れる1画です。', exampleWordKo: '나무（木）', exampleWordJa: 'ナ行の子音', audioSrc: '/audio/beginner-ko/b02-na.mp3' },
      { glyph: 'ㄷ', kana: 'ティグッ (t/d)', nameJa: '基本子音 ㄷ', hintJa: '上の横線→「ㄴ」の形で2画です。', exampleWordKo: '두부（豆腐）', exampleWordJa: 'タ行・ダ行の子音', audioSrc: '/audio/beginner-ko/b02-da.mp3' },
      { glyph: 'ㄹ', kana: 'リウル (r/l)', nameJa: '基本子音 ㄹ', hintJa: '「ㄱ」→真ん中の横線→「ㄴ」の3画で整えます。', exampleWordKo: '라면（ラーメン）', exampleWordJa: 'ラ行の子音', audioSrc: '/audio/beginner-ko/b02-ra.mp3' },
      { glyph: 'ㅁ', kana: 'ミウム (m)', nameJa: '基本子音 ㅁ', hintJa: '漢字の「口」と同じく左縦→上右折れ→下閉じの3画！', exampleWordKo: '모자（帽子）', exampleWordJa: 'マ行の子音', audioSrc: '/audio/beginner-ko/b02-ma.mp3' },
      { glyph: 'ㅂ', kana: 'ピウプ (p/b)', nameJa: '基本子音 ㅂ', hintJa: '左縦→右縦→真ん中横→下横の4画です。', exampleWordKo: '바지（ズボン）', exampleWordJa: 'パ行・バ行の子音', audioSrc: '/audio/beginner-ko/b02-ba.mp3' },
      { glyph: 'ㅅ', kana: 'シオッ (s)', nameJa: '基本子音 ㅅ', hintJa: '漢字の「人」のように左払い→右払いの2画です。', exampleWordKo: '사과（りんご）', exampleWordJa: 'サ行の子音', audioSrc: '/audio/beginner-ko/b02-sa.mp3' },
      { glyph: 'ㅈ', kana: 'チウッ (ch/j)', nameJa: '基本子音 ㅈ', hintJa: '横線から左へ払い、最後に右下の払いを添えます。', exampleWordKo: '지도（地図）', exampleWordJa: 'チャ行・ジャ行の子音', audioSrc: '/audio/beginner-ko/b02-ja.mp3' },
      { glyph: 'ㅎ', kana: 'ヒウッ (h)', nameJa: '基本子音 ㅎ', hintJa: '短い点（横線）→長い横線→下に丸「ㅇ」の3画です。', exampleWordKo: '하나（ひとつ）', exampleWordJa: 'ハ行の子音', audioSrc: '/audio/beginner-ko/b02-ha.mp3' },
      { glyph: '고', kana: 'コ / ゴ', nameJa: '上下音節 고（ㄱ＋ㅗ）', hintJa: '上に「ㄱ」、真下に「ㅗ」を置いて1ブロックにまとめます。', exampleWordKo: '고기（お肉）', exampleWordJa: '焼肉店でも毎日見る文字！', audioSrc: '/audio/beginner-ko/b02-w-gogi.mp3' },
    ],
    quizzes: [
      { id: 'q02-1', promptJa: '音声を聞いて、「お肉（コギ）」のハングルを選んでください', audioSrc: '/audio/beginner-ko/b02-w-gogi.mp3', spokenKo: '고기', choices: ['고기', '나무', '바지', '두부'], correctChoice: '고기', explanationJa: 'ㄱ＋ㅗ＝고、ㄱ＋ㅣ＝기 で「고기（お肉）」です！' },
      { id: 'q02-2', promptJa: '唇の形から生まれた「マ行（m）」の子音を使った文字はどれですか？', audioSrc: '/audio/beginner-ko/b02-ma.mp3', spokenKo: '마', choices: ['나', '다', '마', '바'], correctChoice: '마', explanationJa: '四角い口の形「ㅁ」＋「ㅏ」で「마（マ）」です。' },
      { id: 'q02-3', promptJa: '音声を聞いて、「豆腐（トゥブ）」を選んでください', audioSrc: '/audio/beginner-ko/b02-w-dubu.mp3', spokenKo: '두부', choices: ['나무', '두부', '바지', '고기'], correctChoice: '두부', explanationJa: 'ㄷ＋ㅜ＝두、ㅂ＋ㅜ＝부 で「두부（豆腐）」です。' },
      { id: 'q02-4', promptJa: '「ズボン（パジ）」を表す韓国語はどれですか？', audioSrc: '/audio/beginner-ko/b02-w-baji.mp3', spokenKo: '바지', choices: ['바지', '모자', '사과', '다리'], correctChoice: '바지', explanationJa: '語頭のㅂは「パ」、語中のㅈは濁って「ジ」になり「바지［パジ］」と読みます。' },
      { id: 'q02-5', promptJa: '音声を聞いて、正しい文字を選んでください', audioSrc: '/audio/beginner-ko/b02-ha.mp3', spokenKo: '하', choices: ['아', '사', '자', '하'], correctChoice: '하', explanationJa: '帽子をかぶったような「ㅎ」＋「ㅏ」で息を吐く「하（ハ）」です。' },
    ],
  },

  // ===========================================================================
  // 03課 · 激音・濃音・複合母音マスター
  // ===========================================================================
  {
    id: 'beg-03',
    lessonNumber: 3,
    code: '03課',
    part: 'PART 1 · 文字と発音',
    titleJa: '激音・濃音・複合母音の3段コントラスト',
    subtitleJa: '「가 / 카 / 까」「사요（買います）vs 싸요（安いです）」を耳と口で完全区別',
    goalJa: '息を強く吐く激音（ㅋㅌㅍㅊ）、息を詰める濃音（ㄲㄸㅃㅆㅉ）、複合母音（ㅐㅔㅘㅝㅟㅢ）を使いこなせます。',
    motionTracks: [
      {
        id: 'm03-l07',
        badgeJa: '講義 1',
        titleJa: '激音（카・타・차・파）強い息の噴射＆口断面モーション',
        summaryJa: '口から強い息が飛び出す激音の断面アニメーションと「바 vs 파」聞き比べ',
        kind: 'lecture',
        no: 7,
      },
      {
        id: 'm03-l08',
        badgeJa: '講義 2',
        titleJa: '濃音（까・따・빠・싸・짜）息止め断面モーション',
        summaryJa: '「사요（買います）vs 싸요（安いです）」と喉を締める濃音「짜」の口の動き',
        kind: 'lecture',
        no: 8,
      },
      {
        id: 'm03-l16',
        badgeJa: '講義 3',
        titleJa: '平音・激音・濃音「달・탈・딸」3段階コントラスト',
        summaryJa: '月（달）・仮面（탈）・娘（딸）の3段階発音を口断面アニメで一発整理',
        kind: 'lecture',
        no: 16,
      },
      {
        id: 'm03-l09',
        badgeJa: '講義 4',
        titleJa: '複合母音（ㅐ/ㅔ・ㅒ/ㅖ・와/워・의/위）線描画モーション',
        summaryJa: '短い線の位置がリアルタイムに描かれる複合母音アニメーション（예, 알겠습니다）',
        kind: 'lecture',
        no: 9,
      },
    ],
    slides: [
      {
        badge: 'STEP 1 · 平音・激音・濃音',
        titleJa: '息の強さで意味が変わる！3段階の子音',
        explanationJa:
          '韓国語の子音には①力を抜いて優しく出す「平音（가・다・바・자）」、②ティッシュが揺れるほど強く息を吐く「激音（카・타・파・차）」、③小さい「ッ」を前に置くように喉を締めて息を出さない「濃音（까・따・빠・짜）」の3段階があります。',
        tipJa: '平音は少し低めのトーン、激音と濃音は少し高めのトーンで発音すると一瞬でネイティブに伝わります！',
        layout: 'series',
        guideAudioSrc: '/guides/lesson-07.mp3',
        guideLabelJa: '激音ガイド（29秒）',
        cards: [
          { ko: '가', kana: 'カ（優しく低く）', meaningJa: '平音：力を抜いて息を少なく', tagJa: '平音 ㄱ', audioSrc: '/audio/beginner-ko/b03-ga.mp3' },
          { ko: '카', kana: 'カʰ（息を強く！）', meaningJa: '激音：カフェ（카페）・カード（카드）', tagJa: '激音 ㅋ', audioSrc: '/audio/beginner-ko/b03-ka.mp3' },
          { ko: '까', kana: 'ッカ（息ゼロ！）', meaningJa: '濃音：息を止めて鋭く出す', tagJa: '濃音 ㄲ', audioSrc: '/audio/beginner-ko/b03-kka.mp3' },
        ],
      },
      {
        badge: 'STEP 2 · 実戦ミニマルペア',
        titleJa: 'ここを間違えると逆の意味に！「사요 vs 싸요」',
        explanationJa:
          '平音と激音・濃音の違いで単語の意味がガラッと変わります。特に買い物で使う「사요（買います）」と「싸요（安いです）」は超重要ペアです！',
        tipJa: '「커피（コーヒー）」「티셔츠（Tシャツ）」「피자（ピザ）」など英語外来語はほぼ激音（ㅋ・ㅌ・ㅍ）になります。',
        layout: 'compare',
        guideAudioSrc: '/guides/lesson-08.mp3',
        guideLabelJa: '濃音ガイド（23秒）',
        cards: [
          { ko: '사요', kana: 'サヨ（優しく）', meaningJa: '買います（사다）', tagJa: '平音 ㅅ', audioSrc: '/audio/beginner-ko/b03-w-sayo.mp3' },
          { ko: '싸요', kana: 'ッサヨ（鋭く高く）', meaningJa: '安いです（싸다）', tagJa: '濃音 ㅆ', audioSrc: '/audio/beginner-ko/b03-w-ssayo.mp3' },
          { ko: '차', kana: 'チャʰ（息強く）', meaningJa: 'お茶・車', tagJa: '激音 ㅊ', audioSrc: '/audio/beginner-ko/b03-w-cha.mp3' },
          { ko: '짜요', kana: 'ッチャヨ（息止め）', meaningJa: 'しょっぱいです（짜다）', tagJa: '濃音 ㅉ', audioSrc: '/audio/beginner-ko/b03-w-jjayo.mp3' },
        ],
      },
      {
        badge: 'STEP 3 · 必須の複合母音',
        titleJa: '会話に毎日出る複合母音「ㅐ/ㅔ・ㅘ・ㅝ・ㅟ・ㅢ」',
        explanationJa:
          '現代ソウル韓国語では「ㅐ」と「ㅔ」はどちらも日本語の「エ」と同じ音でOK！また「ㅗ＋ㅏ＝ㅘ（ワ）」「ㅜ＋ㅓ＝ㅝ（ウォ）」「ㅜ＋ㅣ＝ㅟ（ウィ）」は2つの母音を滑らかにつなげるだけです。',
        tipJa: '「네（はい）」「왜（なぜ）」「뭐（何）」「위（上）」「의자（椅子）」の5単語で一気に覚えられます！',
        layout: 'compare',
        guideAudioSrc: '/guides/lesson-10.mp3',
        guideLabelJa: '複合母音ガイド（31秒）',
        cards: [
          { ko: '네', kana: 'ネ', meaningJa: 'はい（返事の基本・ㅔ＝エ）', tagJa: 'ㅔ (e)', audioSrc: '/audio/beginner-ko/b03-w-ne.mp3' },
          { ko: '왜요?', kana: 'ウェヨ？', meaningJa: 'なぜですか？（ㅘ/ㅙ/ㅚ/ㅞ＝ウェ）', tagJa: 'ㅙ (wae)', audioSrc: '/audio/beginner-ko/b03-w-waeyo.mp3' },
          { ko: '뭐예요?', kana: 'ムォイェヨ？', meaningJa: '何ですか？（ㅝ＝ウォ・ㅖ＝イェ）', tagJa: 'ㅝ (wo)', audioSrc: '/audio/beginner-ko/b03-w-mwoyeyo.mp3' },
          { ko: '의자 위', kana: 'ウィジャ ウィ', meaningJa: '椅子のうえ（의＝ウィ・위＝ウィ）', tagJa: 'ㅢ / ㅟ', audioSrc: '/audio/beginner-ko/b03-w-uija.mp3' },
        ],
      },
    ],
    writingItems: [
      { glyph: '카', kana: 'カʰ', nameJa: '激音 카（ㅋ＋ㅏ）', hintJa: '「ㄱ」の中央に横線を1本足して激音「ㅋ」を作ります。', exampleWordKo: '카드（カード）・카페（カフェ）', exampleWordJa: '息を強く吐き出すカ', audioSrc: '/audio/beginner-ko/b03-ka.mp3' },
      { glyph: '타', kana: 'タʰ', nameJa: '激音 타（ㅌ＋ㅏ）', hintJa: 'アルファベットの「E」のように横線が3本並ぶ「ㅌ」です。', exampleWordKo: '타다（乗る）', exampleWordJa: '息を強く吐き出すタ', audioSrc: '/audio/beginner-ko/b03-ta.mp3' },
      { glyph: '파', kana: 'パʰ', nameJa: '激音 파（ㅍ＋ㅏ）', hintJa: '上横→縦2本→下横の順で「ㅍ」を書きます。', exampleWordKo: '파（ねぎ）・파스（湿布）', exampleWordJa: '唇を弾いて息を出すパ', audioSrc: '/audio/beginner-ko/b03-pa.mp3' },
      { glyph: '차', kana: 'チャʰ', nameJa: '激音 차（ㅊ＋ㅏ）', hintJa: '「ㅈ」の上に短い点（横線）を1本乗せます。', exampleWordKo: '차（お茶・車）', exampleWordJa: '息を強く出すチャ', audioSrc: '/audio/beginner-ko/b03-w-cha.mp3' },
      { glyph: '까', kana: 'ッカ', nameJa: '濃音 까（ㄲ＋ㅏ）', hintJa: 'スリムな「ㄱ」を2つ並べて濃音「ㄲ」を書きます。', exampleWordKo: '얼마입니까（いくらですか）', exampleWordJa: '息を止めて鋭く出すッカ', audioSrc: '/audio/beginner-ko/b03-kka.mp3' },
      { glyph: '따', kana: 'ッタ', nameJa: '濃音 따（ㄸ＋ㅏ）', hintJa: '「ㄷ」を左右コンパクトに2つ並べます。', exampleWordKo: '따뜻해요（暖かいです）', exampleWordJa: '息を止めて出すッタ', audioSrc: '/audio/beginner-ko/b03-tta.mp3' },
      { glyph: '빠', kana: 'ッパ', nameJa: '濃音 빠（ㅃ＋ㅏ）', hintJa: '「ㅂ」を2つ並べて「빠」を書きます。', exampleWordKo: '오빠（お兄さん）・빵（パン）', exampleWordJa: '超頻出の濃音ッパ！', audioSrc: '/audio/beginner-ko/b03-ppa.mp3' },
      { glyph: '싸', kana: 'ッサ', nameJa: '濃音 싸（ㅆ＋ㅏ）', hintJa: '「ㅅ」を2つ並べて鋭い摩擦音「ㅆ」にします。', exampleWordKo: '싸요（安いです）', exampleWordJa: '「사요（買います）」と区別！', audioSrc: '/audio/beginner-ko/b03-w-ssayo.mp3' },
      { glyph: '네', kana: 'ネ', nameJa: '複合母音 네（ㄴ＋ㅔ）', hintJa: '左に「ㄴ」、右に「ㅔ（ㅓ＋ㅣ）」を並べます。', exampleWordKo: '네, 알겠습니다（はい、分かりました）', exampleWordJa: '毎日一番使う返事「はい」', audioSrc: '/audio/beginner-ko/b03-w-ne.mp3' },
      { glyph: '와', kana: 'ワ', nameJa: '複合母音 와（ㅇ＋ㅘ）', hintJa: '左上に丸「ㅇ」、下に「ㅗ」、右に「ㅏ」を組み合わせます。', exampleWordKo: '와, 맛있다!（わあ、美味しい！）', exampleWordJa: 'ㅗ(オ)＋ㅏ(ア)＝와(ワ)', audioSrc: '/audio/beginner-ko/b03-wa.mp3' },
    ],
    quizzes: [
      { id: 'q03-1', promptJa: '音声を聞いて、「安いです（ッサヨ）」を選んでください', audioSrc: '/audio/beginner-ko/b03-w-ssayo.mp3', spokenKo: '싸요', choices: ['사요', '싸요', '자요', '짜요'], correctChoice: '싸요', explanationJa: '濃音「ㅆ」で高く鋭く発音する「싸요」が「安いです」です！' },
      { id: 'q03-2', promptJa: '音声を聞いて、強く息を吐く激音の文字を選んでください', audioSrc: '/audio/beginner-ko/b03-ka.mp3', spokenKo: '카', choices: ['가', '카', '까', '하'], correctChoice: '카', explanationJa: '強く息が出るのは激音「카（ㅋ＋ㅏ）」です。' },
      { id: 'q03-3', promptJa: '韓国語で「はい（ネ）」と返事するときの文字はどれですか？', audioSrc: '/audio/beginner-ko/b03-w-ne.mp3', spokenKo: '네', choices: ['나', '너', '네', '노'], correctChoice: '네', explanationJa: 'ㄴ＋ㅔ で「네（はい）」になります。' },
      { id: 'q03-4', promptJa: '音声を聞いて、「しょっぱいです（ッチャヨ）」を選んでください', audioSrc: '/audio/beginner-ko/b03-w-jjayo.mp3', spokenKo: '짜요', choices: ['차요', '자요', '짜요', '싸요'], correctChoice: '짜요', explanationJa: '濃音「ㅉ」を使った「짜요」が「しょっぱいです」です。' },
      { id: 'q03-5', promptJa: '「何ですか？（ムォイェヨ？）」のハングルを選んでください', audioSrc: '/audio/beginner-ko/b03-w-mwoyeyo.mp3', spokenKo: '뭐예요?', choices: ['왜요?', '뭐예요?', '어디예요?', '누구예요?'], correctChoice: '뭐예요?', explanationJa: 'ㅁ＋ㅝ＝뭐（何）＋예요?（ですか？）で「뭐예요?」です。' },
    ],
  },

  // ===========================================================================
  // 04課 · パッチム（終声）7代表音トレーニング
  // ===========================================================================
  {
    id: 'beg-04',
    lessonNumber: 4,
    code: '04課',
    part: 'PART 1 · 文字と発音',
    titleJa: 'パッチム（終声）7代表音パーフェクト区分',
    subtitleJa: '日本人最大の壁！3種類の「ン（ㄴ/ㅁ/ㅇ）」と母音をつけない「ㄱ/ㄷ/ㅂ/ㄹ」',
    goalJa: '文字の下に敷く子音「パッチム」の7つの終わり方を口の形ごと体得し、カタカナ発音から卒業します。',
    motionTracks: [
      {
        id: 'm04-l11',
        badgeJa: '講義 1',
        titleJa: 'パッチムの仕組み（무＋ㄴ→문）と「ㄹ（물）」舌先モーション',
        summaryJa: '下に子音が入る合体アニメと、舌先を歯茎につけて終える「물」の口断面',
        kind: 'lecture',
        no: 11,
      },
      {
        id: 'm04-l12',
        badgeJa: '講義 2',
        titleJa: '3種類の「ン」パッチム（산・삼・상／밤 vs 방）完全区別',
        summaryJa: '舌先・両唇・鼻の奥で響きが変わる3つの「ン」をアニメーションで徹底比較',
        kind: 'lecture',
        no: 12,
      },
      {
        id: 'm04-l13',
        badgeJa: '講義 3',
        titleJa: '息をピタッと止めるパッチム（국・옷/꽃・밥）断面モーション',
        summaryJa: '舌の奥で止める「국」と両唇を閉じて止める「밥」のリアル口断面アニメ',
        kind: 'lecture',
        no: 13,
      },
      {
        id: 'm04-l14',
        badgeJa: '講義 4',
        titleJa: '二重パッチム（이＋ㄺ→읽）合体＆変化モーション',
        summaryJa: '「읽다→［익따］」と「읽어요→［일거요］」の切り替わりを動きで理解',
        kind: 'lecture',
        no: 14,
      },
    ],
    slides: [
      {
        badge: 'STEP 1 · 3種類の「ン」',
        titleJa: '同じ「ン」に聞こえても口の形がまったく違う！「산 / 삼 / 상」',
        explanationJa:
          '日本語ではどれも「サン」と書きますが、韓国語では①舌先を上の歯茎につける「ㄴ（산＝山）」、②両唇をピタッと閉じる「ㅁ（삼＝3）」、③口を開けたまま鼻の奥に響かせる「ㅇ（상＝賞・テーブル）」を明確に区別します！',
        tipJa: '「김치（キムチ）」や「감사합니다（カムサハムニダ）」は唇を閉じる「ㅁ」パッチムです！',
        layout: 'series',
        guideAudioSrc: '/guides/lesson-12.mp3',
        guideLabelJa: '3つのン音声解説（30秒）',
        cards: [
          { ko: '산', kana: 'サン（舌先↑）', meaningJa: '山 — 舌先を上の歯茎につけて止める (n)', tagJa: 'パッチム ㄴ', audioSrc: '/audio/beginner-ko/b04-san.mp3' },
          { ko: '삼', kana: 'サム（唇閉じる）', meaningJa: '三（3） — 両唇を閉じて鼻に抜く (m)', tagJa: 'パッチム ㅁ', audioSrc: '/audio/beginner-ko/b04-sam.mp3' },
          { ko: '상', kana: 'サン（口開け鼻音）', meaningJa: 'テーブル・賞 — 口を開けたまま奥で響かせる (ng)', tagJa: 'パッチム ㅇ', audioSrc: '/audio/beginner-ko/b04-sang.mp3' },
        ],
      },
      {
        badge: 'STEP 2 · 息をピタッと止める3音',
        titleJa: '母音を足さない！「국(ㄱ) / 옷(ㄷ) / 밥(ㅂ)」',
        explanationJa:
          '日本語で「スープ＝クク」「服＝オツ」「ご飯＝パプ」と母音（ウ）を足してしまうと通じません！韓国語のパッチム ㄱ・ㄷ（ㅅ/ㅈ/ㅊ/ㅌ/ㅎも同じ）・ㅂ は、息の通り道を閉じた瞬間に音をピタッと止めます。',
        tipJa: '「밥（ご飯）」は「パ」と言った直後に唇をパクッと閉じるだけで完成です！',
        layout: 'series',
        guideAudioSrc: '/guides/lesson-13.mp3',
        guideLabelJa: '閉鎖パッチム解説（24秒）',
        cards: [
          { ko: '국', kana: 'クk（喉奥で止める）', meaningJa: 'スープ・汁 — 「ク」の直後に舌の奥を上げて止める', tagJa: '代表音 [ㄱ]', audioSrc: '/audio/beginner-ko/b04-guk.mp3' },
          { ko: '옷', kana: 'オt（舌先で止める）', meaningJa: '服 — ㅅ・ㅈ・ㅊ・ㅌパッチムはすべて舌先[ㄷ]で止める', tagJa: '代表音 [ㄷ]', audioSrc: '/audio/beginner-ko/b04-ot.mp3' },
          { ko: '밥', kana: 'パp（唇を閉じて止める）', meaningJa: 'ご飯 — 「パ」の直後に両唇を閉じて止める', tagJa: '代表音 [ㅂ]', audioSrc: '/audio/beginner-ko/b04-bap.mp3' },
        ],
      },
      {
        badge: 'STEP 3 · 「ㄹ」パッチムと食堂必須語',
        titleJa: '「ル」と言わずに舌先を当てるだけ！「물（お水）」',
        explanationJa:
          '食堂で一番使う「물（お水）」！日本語のように「ムル」と「ウ」の母音を入れず、「ム」と言いながら舌先を上の歯茎に軽く当てて止める（英語の l の音）と一発で通じます。',
        tipJa: 'これでパッチムの音は「ㄴ・ㅁ・ㅇ・ㄱ・ㄷ・ㅂ・ㄹ」のたった7種類すべて制覇です！',
        layout: 'compare',
        guideAudioSrc: '/guides/lesson-11.mp3',
        guideLabelJa: '물の音声解説（26秒）',
        cards: [
          { ko: '물', kana: 'ムl（舌先ピタッ）', meaningJa: 'お水（食堂注文No.1単語）', tagJa: 'パッチム ㄹ', audioSrc: '/audio/beginner-ko/b04-mul.mp3' },
          { ko: '문', kana: 'ムn（舌先＋鼻音）', meaningJa: 'ドア・門（물との違いを聞き比べ！）', tagJa: 'パッチム ㄴ', audioSrc: '/audio/beginner-ko/b04-mun.mp3' },
          { ko: '밤', kana: 'パm（唇閉じる）', meaningJa: '夜・栗', tagJa: 'パッチム ㅁ', audioSrc: '/audio/beginner-ko/b04-bam.mp3' },
          { ko: '방', kana: 'パン（口を開けたまま）', meaningJa: '部屋（밤と방の違いに注目！）', tagJa: 'パッチム ㅇ', audioSrc: '/audio/beginner-ko/b04-bang.mp3' },
        ],
      },
    ],
    writingItems: [
      { glyph: '물', kana: 'ムl', nameJa: '3階建てパッチム 물（水）', hintJa: '「ㅁ」＋「ㅜ」の下にパッチム「ㄹ」をバランスよく収めます。', exampleWordKo: '물 주세요（お水ください）', exampleWordJa: '「ル」を足さず舌先を当てる', audioSrc: '/audio/beginner-ko/b04-mul.mp3' },
      { glyph: '문', kana: 'ムn', nameJa: 'パッチムㄴ 문（ドア）', hintJa: '「무」の下に「ㄴ」を1画で添えます。', exampleWordKo: '문을 열어요（ドアを開けます）', exampleWordJa: '鼻に抜ける n の音', audioSrc: '/audio/beginner-ko/b04-mun.mp3' },
      { glyph: '산', kana: 'サン (n)', nameJa: 'パッチムㄴ 산（山）', hintJa: '上に「사」、下に「ㄴ」を置きます。', exampleWordKo: '남산（南山）', exampleWordJa: '舌先を歯茎につけるン', audioSrc: '/audio/beginner-ko/b04-san.mp3' },
      { glyph: '밤', kana: 'パm', nameJa: 'パッチムㅁ 밤（夜・栗）', hintJa: '上に「바」、下に四角い「ㅁ」を書きます。', exampleWordKo: '오늘 밤（今夜）', exampleWordJa: '両唇をしっかり閉じる！', audioSrc: '/audio/beginner-ko/b04-bam.mp3' },
      { glyph: '방', kana: 'パン (ng)', nameJa: 'パッチムㅇ 방（部屋）', hintJa: '上に「바」、下に丸「ㅇ」を書くと ng の鼻音になります。', exampleWordKo: '가방（かばん）・노래방（カラオケ）', exampleWordJa: '口を開けたまま響かせるン', audioSrc: '/audio/beginner-ko/b04-bang.mp3' },
      { glyph: '밥', kana: 'パp', nameJa: 'パッチムㅂ 밥（ご飯）', hintJa: '上も下も「ㅂ」が入る象徴的な1文字です。', exampleWordKo: '비빔밥（ビビンバ）・김밥（キンパ）', exampleWordJa: '最後に唇を閉じてピタッと止める', audioSrc: '/audio/beginner-ko/b04-bap.mp3' },
      { glyph: '국', kana: 'クk', nameJa: 'パッチムㄱ 국（スープ・国）', hintJa: '「ㄱ」＋「ㅜ」の下にもう一度「ㄱ」を書きます。', exampleWordKo: '한국（韓国）・미역국（わかめスープ）', exampleWordJa: '喉の奥で音を止める', audioSrc: '/audio/beginner-ko/b04-guk.mp3' },
      { glyph: '옷', kana: 'オt', nameJa: 'パッチムㅅ 옷（服）', hintJa: '「오」の下に「ㅅ」を書きます（終わり方は舌先ストップ）。', exampleWordKo: '옷장（クローゼット）', exampleWordJa: 'ㅅパッチムは舌先で止める[ㄷ]音', audioSrc: '/audio/beginner-ko/b04-ot.mp3' },
      { glyph: '한', kana: 'ハン', nameJa: '重要文字 한（韓・1つ）', hintJa: '「하」の下に「ㄴ」。「한국（韓国）」「한 잔（1杯）」で大活躍！', exampleWordKo: '한국어（韓国語）・한 잔（1杯）', exampleWordJa: '最もよく書くパッチム文字の1つ', audioSrc: '/audio/beginner-ko/b04-han.mp3' },
      { glyph: '잔', kana: 'チャン', nameJa: '単位文字 잔（杯）', hintJa: '「자」の下に「ㄴ」を書きます。', exampleWordKo: '커피 한 잔（コーヒー1杯）', exampleWordJa: 'カフェ注文の必須文字！', audioSrc: '/audio/beginner-ko/b04-jan.mp3' },
    ],
    quizzes: [
      { id: 'q04-1', promptJa: '発音し終わった瞬間に「両唇がピタッと閉じている」単語はどれですか？', audioSrc: '/audio/beginner-ko/b04-bam.mp3', spokenKo: '밤', choices: ['산', '밤', '방', '물'], correctChoice: '밤', explanationJa: 'パッチム「ㅁ（口の形）」で終わる「밤（夜・栗）」は両唇を閉じて終わります！' },
      { id: 'q04-2', promptJa: '音声を聞いて、「部屋（パン）」を選んでください', audioSrc: '/audio/beginner-ko/b04-bang.mp3', spokenKo: '방', choices: ['밤', '방', '밥', '발'], correctChoice: '방', explanationJa: '口を開けたまま鼻の奥に響かせる丸パッチム「방（部屋）」です。' },
      { id: 'q04-3', promptJa: '音声を聞いて、「お水（ムl）」を選んでください', audioSrc: '/audio/beginner-ko/b04-mul.mp3', spokenKo: '물', choices: ['문', '물', '무', '목'], correctChoice: '물', explanationJa: '舌先を上の歯茎に軽く当てて止める「ㄹ」パッチムの「물（水）」です。' },
      { id: 'q04-4', promptJa: '「옷（服）」のパッチム「ㅅ」はどの方法で音を止めますか？', audioSrc: '/audio/beginner-ko/b04-ot.mp3', spokenKo: '옷', choices: ['「オス」とスを発音する', '舌先を歯茎につけて音を止める', '両唇を閉じて止める', '鼻に抜く'], correctChoice: '舌先を歯茎につけて音を止める', explanationJa: 'パッチムのㅅ・ㅈ・ㅊ・ㅌ・ㄷはすべて代表音［ㄷ］として舌先でピタッと音を止めます。' },
      { id: 'q04-5', promptJa: '音声を聞いて、「ご飯（パp）」を選んでください', audioSrc: '/audio/beginner-ko/b04-bap.mp3', spokenKo: '밥', choices: ['바', '밤', '방', '밥'], correctChoice: '밥', explanationJa: '最後に両唇を閉じて息を止める「ㅂ」パッチムの「밥（ご飯）」です。' },
    ],
  },

  // ===========================================================================
  // 05課 · 耳が開く！発音変化4大ルール
  // ===========================================================================
  {
    id: 'beg-05',
    lessonNumber: 5,
    code: '05課',
    part: 'PART 1 · 文字と発音',
    titleJa: '耳が一気に開く！発音変化4大ルール',
    subtitleJa: 'なぜ「먹어요」が［モゴヨ］、「입니다」が［イムニダ］に聞こえるのか？',
    goalJa: '連音化・鼻音化・濃音化・激音化（＆ㅎ脱落／口蓋音化）の4原則を理解し、ネイティブの自然なつながり音が聞き取れるようになります。',
    motionTracks: [
      {
        id: 'm05-c17',
        badgeJa: '法則 1',
        titleJa: '連音化ジャンプモーション（먹어요・옷이・앉아요・읽어요）',
        summaryJa: 'パッチムが隣の丸「ㅇ」へ放物線を描いて飛び移る瞬間をリアルタイム可視化',
        kind: 'change',
        ruleNo: 17,
      },
      {
        id: 'm05-c18',
        badgeJa: '法則 2',
        titleJa: '鼻音化・流音化変身モーション（국물→궁물・설날→설랄）',
        summaryJa: '後ろの鼻音・流音につられて子音が柔らかく変身する瞬間をアニメーション解説',
        kind: 'change',
        ruleNo: 18,
      },
      {
        id: 'm05-c19',
        badgeJa: '法則 3',
        titleJa: '濃音化＆激音化合体モーション（학교→학꾜・축하→추카）',
        summaryJa: '息止め後の濃音化と「ㄱ＋ㅎ→ㅋ」が1つに合体する瞬間を動きで確認',
        kind: 'change',
        ruleNo: 19,
      },
      {
        id: 'm05-c20',
        badgeJa: '法則 4',
        titleJa: '口蓋音化＆ㅎ脱落モーション（같이→가치・좋아요→조아요）',
        summaryJa: '「ㅌ＋이→치」の合体と母音の前で「ㅎ」がフワッと消える瞬間を視覚化',
        kind: 'change',
        ruleNo: 20,
      },
    ],
    slides: [
      {
        badge: 'RULE 1 · 連音化（一番大事！）',
        titleJa: 'パッチムの後ろに「ㅇ（母音）」が来たら、そのまま横へお引っ越し！',
        explanationJa:
          '韓国語の発音変化の7割はこの「連音化」です！パッチムのすぐ後ろに無音の丸「ㅇ」で始まる文字が続くと、パッチムが次の丸の位置にスッと滑り込んで合体します。',
        tipJa: '1文字ずつ区切って［モク・オ・ヨ］と読まず、最初から一息で［モゴヨ］と読むのが鉄則です！',
        layout: 'transform',
        guideAudioSrc: '/guides/rule-1700.mp3',
        guideLabelJa: '連音化モーション解説音声',
        cards: [
          { ko: '먹어요', pronKo: '머거요', kana: 'モゴヨ', meaningJa: '食べます（먹のㄱが어へ移動！）', tagJa: 'ㄱ → 거', audioSrc: '/audio/beginner-ko/b05-meogeoyo.mp3' },
          { ko: '있어요', pronKo: '이써요', kana: 'イッソヨ', meaningJa: 'あります・います（있のㅆが어へ移動！）', tagJa: 'ㅆ → 써', audioSrc: '/audio/beginner-ko/b05-isseoyo.mp3' },
          { ko: '읽어요', pronKo: '일거요', kana: 'イルゴヨ', meaningJa: '読みます（二重パッチムㄺの右のㄱだけ移動！）', tagJa: 'ㄺ → ㄹ+거', audioSrc: '/audio/beginner-ko/b05-ilgeoyo.mp3' },
        ],
      },
      {
        badge: 'RULE 2 · 鼻音化',
        titleJa: '「입니다」が［イムニダ］になる理由！ㄴ・ㅁの前で柔らかい鼻音に変身',
        explanationJa:
          '息を止めるパッチム（ㄱ・ㄷ・ㅂ）のすぐ後ろに鼻音「ㄴ・ㅁ」が来ると、言いやすいようにそれぞれ同じ口の位置の鼻音（ㄱ→ㅇ、ㄷ→ㄴ、ㅂ→ㅁ）に柔らかく変わります。',
        tipJa: '「감사합니다（ありがとうございます）」の「합（ㅂ）」が「니（ㄴ）」の前で［ハム］になる仕組みがこれです！',
        layout: 'transform',
        guideAudioSrc: '/guides/rule-1800.mp3',
        guideLabelJa: '鼻音化モーション解説音声',
        cards: [
          { ko: '입니다', pronKo: '임니다', kana: 'イムニダ', meaningJa: '〜です（ㅂがㄴの前でㅁに変身！）', tagJa: 'ㅂ+ㄴ → ㅁㄴ', audioSrc: '/audio/beginner-ko/b05-imnida.mp3' },
          { ko: '감사합니다', pronKo: '감사함니다', kana: 'カムサハムニダ', meaningJa: 'ありがとうございます（합＋니 → 함니）', tagJa: 'ㅂ+ㄴ → ㅁㄴ', audioSrc: '/audio/beginner-ko/b05-gamsahamnida.mp3' },
          { ko: '국물', pronKo: '궁물', kana: 'クンムル', meaningJa: 'スープ・汁（ㄱがㅁの前でㅇに変身！）', tagJa: 'ㄱ+ㅁ → ㅇㅁ', audioSrc: '/audio/beginner-ko/b05-gungmul.mp3' },
        ],
      },
      {
        badge: 'RULE 3 · 濃音化',
        titleJa: '息止めパッチム（ㄱ・ㄷ・ㅂ）の直後は自然に濃音に詰まる！',
        explanationJa:
          'ㄱ・ㄷ・ㅂで一度息をピタッと止めた直後に次の子音（ㄱ・ㄷ・ㅂ・ㅅ・ㅈ）を発音すると、自動的に息が詰まって濃音（ㄲ・ㄸ・ㅃ・ㅆ・ㅉ）になります。',
        tipJa: 'わざわざ暗記しなくても、前のパッチムでしっかり息を止めれば自動的にこの音になります！',
        layout: 'transform',
        guideAudioSrc: '/guides/rule-1900.mp3',
        guideLabelJa: '濃音化モーション解説音声',
        cards: [
          { ko: '학교', pronKo: '학꾜', kana: 'ハッキョ', meaningJa: '学校（학のㄱの後ろで교→꾜）', tagJa: 'ㄱ+ㄱ → ㄱㄲ', audioSrc: '/audio/beginner-ko/b05-hakgyo.mp3' },
          { ko: '국밥', pronKo: '국빱', kana: 'クッパp', meaningJa: 'クッパ（국のㄱの後ろで밥→빱）', tagJa: 'ㄱ+ㅂ → ㄱㅃ', audioSrc: '/audio/beginner-ko/b05-gukbap.mp3' },
          { ko: '식당', pronKo: '식땅', kana: 'シクッタン', meaningJa: '食堂（식のㄱの後ろで당→땅）', tagJa: 'ㄱ+ㄷ → ㄱㄸ', audioSrc: '/audio/beginner-ko/b05-sikdang.mp3' },
        ],
      },
      {
        badge: 'RULE 4 · ㅎの合体（激音化・脱落）＆口蓋音化',
        titleJa: '「좋아요→조아요」「축하→추카」「같이→가치」',
        explanationJa:
          '息の音「ㅎ」は①子音（ㄱ・ㄷ・ㅂ・ㅈ）とぶつかると合体して激音（ㅋ・ㅌ・ㅍ・ㅊ）になり、②母音（ㅇ）の前では消えて無音になります。また「ㅌ＋이」は「치」に変わります。',
        tipJa: 'この3単語（좋아요・축하해요・같이）を丸ごと口に馴染ませれば発音変化は完璧です！',
        layout: 'transform',
        guideAudioSrc: '/guides/rule-2010.mp3',
        guideLabelJa: 'ㅎ脱落・激音化解説音声',
        cards: [
          { ko: '좋아요', pronKo: '조아요', kana: 'チョアヨ', meaningJa: 'いいです・好きです（母音の前でㅎが消える！）', tagJa: 'ㅎ脱落', audioSrc: '/audio/beginner-ko/b05-joayo.mp3' },
          { ko: '축하해요', pronKo: '추카해요', kana: 'チュカヘヨ', meaningJa: 'おめでとうございます（ㄱ＋ㅎが合体してㅋに！）', tagJa: '激音化 ㄱ+ㅎ→ㅋ', audioSrc: '/audio/beginner-ko/b05-chukahaeyo.mp3' },
          { ko: '같이', pronKo: '가치', kana: 'カチ', meaningJa: '一緒に（ㅌ＋이が出会って치に変身！）', tagJa: '口蓋音化 ㅌ+이→치', audioSrc: '/audio/beginner-ko/b05-gachi.mp3' },
        ],
      },
    ],
    writingItems: [
      { glyph: '먹', kana: 'モk', nameJa: '重要動詞語幹 먹（食べる）', hintJa: '「머」の下に「ㄱ」。「어요」が続くと［머거요］と連音化します。', exampleWordKo: '먹어요［머거요］（食べます）', exampleWordJa: '連音化の代表文字', audioSrc: '/audio/beginner-ko/b05-meogeoyo.mp3' },
      { glyph: '있', kana: 'イt', nameJa: '存在語幹 있（ある・いる）', hintJa: '「이」の下に双子音の「ㅆ」を書きます。', exampleWordKo: '있어요［이써요］（あります）', exampleWordJa: '毎日何十回も使う超重要字！', audioSrc: '/audio/beginner-ko/b05-isseoyo.mp3' },
      { glyph: '입', kana: 'イp', nameJa: '丁寧語尾の頭 입（〜です）', hintJa: '「이」の下に「ㅂ」。「니다」の前で［임］と鼻音化します。', exampleWordKo: '입니다［임니다］（〜です）', exampleWordJa: '鼻音化の代表文字', audioSrc: '/audio/beginner-ko/b05-imnida.mp3' },
      { glyph: '합', kana: 'ハp', nameJa: '感謝の 합（합니다）', hintJa: '「하」の下に「ㅂ」を書きます。', exampleWordKo: '감사합니다［감사함니다］', exampleWordJa: '「니」の前で［함］に変化', audioSrc: '/audio/beginner-ko/b05-gamsahamnida.mp3' },
      { glyph: '학', kana: 'ハk', nameJa: '漢字語 학（学）', hintJa: '「하」の下に「ㄱ」を書きます。', exampleWordKo: '학교［학꾜］（学校）・학생（学生）', exampleWordJa: '後ろの子音を濃音化させる', audioSrc: '/audio/beginner-ko/b05-hakgyo.mp3' },
      { glyph: '식', kana: 'シk', nameJa: '漢字語 식（食）', hintJa: '「시」の下に「ㄱ」を書きます。', exampleWordKo: '식당［식땅］（食堂）', exampleWordJa: '旅行中毎日見かける文字', audioSrc: '/audio/beginner-ko/b05-sikdang.mp3' },
      { glyph: '좋', kana: 'チョt', nameJa: '形容詞語幹 좋（良い）', hintJa: '「조」の下に「ㅎ」を書きます。', exampleWordKo: '좋아요［조아요］（いいです）', exampleWordJa: '母音の前でㅎが消える！', audioSrc: '/audio/beginner-ko/b05-joayo.mp3' },
      { glyph: '같', kana: 'カt', nameJa: '副詞・語幹 같（同じ・一緒）', hintJa: '「가」の下に「ㅌ」を書きます。', exampleWordKo: '같이［가치］（一緒に）', exampleWordJa: '「이」が続くと［가치］に！', audioSrc: '/audio/beginner-ko/b05-gachi.mp3' },
    ],
    quizzes: [
      { id: 'q05-1', promptJa: '「먹어요（食べます）」の実際の自然な発音はどれですか？', audioSrc: '/audio/beginner-ko/b05-meogeoyo.mp3', spokenKo: '먹어요', choices: ['［먹어요（モク・オヨ）］', '［머거요（モゴヨ）］', '［머꺼요（モッコヨ）］', '［멍어요（モンオヨ）］'], correctChoice: '［머거요（モゴヨ）］', explanationJa: 'パッチム「ㄱ」が後ろの無音「ㅇ」の位置に連音化して［머거요（モゴヨ）］になります！' },
      { id: 'q05-2', promptJa: '「감사합니다（ありがとうございます）」の実際の発音表記はどれですか？', audioSrc: '/audio/beginner-ko/b05-gamsahamnida.mp3', spokenKo: '감사합니다', choices: ['［감사합니다］', '［감사함니다］', '［감사하니다］', '［감싸함니다］'], correctChoice: '［감사함니다］', explanationJa: '「합」のㅂが「니（ㄴ）」の前で鼻音化して［감사함니다（カムサハムニダ）］になります。' },
      { id: 'q05-3', promptJa: '「좋아요（いいです）」はどう発音されますか？', audioSrc: '/audio/beginner-ko/b05-joayo.mp3', spokenKo: '좋아요', choices: ['［조하요］', '［조타요］', '［조아요］', '［좋아요］'], correctChoice: '［조아요］', explanationJa: '母音「아」の前でパッチム「ㅎ」が脱落し、滑らかに［조아요（チョアヨ）］と発音します。' },
      { id: 'q05-4', promptJa: '音声を聞いて、［カチ（一緒に）］と発音している正しいつづりを選んでください', audioSrc: '/audio/beginner-ko/b05-gachi.mp3', spokenKo: '같이', choices: ['가치', '같이', '갖이', '가티'], correctChoice: '같이', explanationJa: 'つづりは「같이」で、口蓋音化によって発音が［가치（カチ）］になります！' },
      { id: 'q05-5', promptJa: '「축하해요（おめでとうございます）」の実際の発音はどれですか？', audioSrc: '/audio/beginner-ko/b05-chukahaeyo.mp3', spokenKo: '축하해요', choices: ['［추카해요］', '［축아해요］', '［추까해요］', '［궁하해요］'], correctChoice: '［추카해요］', explanationJa: '「축」のㄱと「하」のㅎが合体（激音化）して「ㅋ」になり［추카해요（チュカヘヨ）］と響きます。' },
    ],
  },

  // ===========================================================================
  // 06課 · ソウル街角の看板・メニュー実戦解読
  // ===========================================================================
  {
    id: 'beg-06',
    lessonNumber: 6,
    code: '06課',
    part: 'PART 1 · 文字と発音',
    titleJa: 'ソウル街角の看板・メニュー実戦解読',
    subtitleJa: 'PART 1 総仕上げ！ソウルの地下鉄・カフェ・食堂・お店の文字を自力で読む',
    goalJa: 'これまで学んだ文字と発音ルールを使って、韓国旅行や街中で実際に見かける12大看板・メニューを即座に読めるようになります。',
    motionTracks: [
      {
        id: 'm06-l24',
        badgeJa: '講義 1',
        titleJa: '駅の「입구（入口）vs 출구（出口）」と疑問イントネーション',
        summaryJa: '街角サインの読み分けと「여기가 입구예요?」の組み立てをモーション解説',
        kind: 'lecture',
        no: 24,
      },
      {
        id: 'm06-l21',
        badgeJa: '講義 2',
        titleJa: '別れ際の基本挨拶（안녕히 가세요 vs 안녕히 계세요）',
        summaryJa: '帰る人と残る人で使い分ける挨拶の仕組みをアニメーションで整理',
        kind: 'lecture',
        no: 21,
      },
      {
        id: 'm06-l10',
        badgeJa: '講義 3',
        titleJa: '看板頻出のW母音（왜/외/웨・와/워・의/위）見分けモーション',
        summaryJa: '「편의점」「화장실」で必須の複合母音を形と唇の動きで総仕上げ',
        kind: 'lecture',
        no: 10,
      },
    ],
    slides: [
      {
        badge: 'SCENE 1 · カフェメニュー解読',
        titleJa: '韓国カフェのメニューボードを読んでみよう！',
        explanationJa:
          '外来語は音がそのまま意味につながるので、ハングルが読めた瞬間に「あ、アメリカーノだ！」「テイクアウトだ！」と意味が飛び込んできます！',
        tipJa: '英語の「f」は韓国語では「ㅍ（pʰ）」、「r/l」は「ㄹ」で書かれるのがポイントです。',
        layout: 'signs',
        cards: [
          { ko: '아메리카노', kana: 'アメリカノ', meaningJa: 'アメリカーノ', tagJa: 'CAFE MENU', audioSrc: '/audio/beginner-ko/b06-americano.mp3' },
          { ko: '카페라떼', kana: 'カペラッテ', meaningJa: 'カフェラテ（f→ㅍ、ッテ→떼）', tagJa: 'CAFE MENU', audioSrc: '/audio/beginner-ko/b06-cafelatte.mp3' },
          { ko: '테이크아웃', kana: 'テイクアウt', meaningJa: 'テイクアウト（お持ち帰り）', tagJa: 'CAFE SIGN', audioSrc: '/audio/beginner-ko/b06-takeout.mp3' },
          { ko: '화장실', kana: 'ファジャンシル', meaningJa: 'トイレ（カフェの壁で真っ先に探す文字！）', tagJa: 'MUST KNOW', audioSrc: '/audio/beginner-ko/b06-hwajangsil.mp3' },
        ],
      },
      {
        badge: 'SCENE 2 · 韓国食堂メニュー解読',
        titleJa: '食堂の定番看板メニュー4選！',
        explanationJa:
          'パッチムと濃音・連音化に気をつけて、韓国食堂の壁に貼られた人気メニューを声に出して読んでみましょう。',
        tipJa: '「비빔밥（ビビンバ）」は最後が「ㅂ」なので唇を閉じて終わります！',
        layout: 'signs',
        cards: [
          { ko: '김치찌개', kana: 'キムチッチゲ', meaningJa: 'キムチチゲ（찌＝濃音ㅉ）', tagJa: 'K-FOOD', audioSrc: '/audio/beginner-ko/b06-kimchijjigae.mp3' },
          { ko: '삼겹살', kana: 'サムギョプサル', meaningJa: 'サムギョプサル（豚バラ焼肉）', tagJa: 'K-FOOD', audioSrc: '/audio/beginner-ko/b06-samgyeopsal.mp3' },
          { ko: '비빔밥', kana: 'ピビムパp', meaningJa: 'ビビンバ（混ぜご飯）', tagJa: 'K-FOOD', audioSrc: '/audio/beginner-ko/b06-bibimbap.mp3' },
          { ko: '물 셀프', kana: 'ムl セルプ', meaningJa: 'お水はセルフです（食堂の壁の定番貼り紙！）', tagJa: 'DINING SIGN', audioSrc: '/audio/beginner-ko/b06-mulself.mp3' },
        ],
      },
      {
        badge: 'SCENE 3 · 地下鉄・街角サイン解読',
        titleJa: '駅と街中で迷わない最重要サイン4選！',
        explanationJa:
          '地下鉄の「入口（입구）」「出口（출구）」、そして街角の「コンビニ（편의점）」「薬局（약국）」が読めれば、もうソウルを一人で歩けます！',
        tipJa: '「편의점（コンビニ）」は連音化して［펴늬점／펴니점（ピョニジョム）］と読みます。',
        layout: 'signs',
        cards: [
          { ko: '성수역', kana: 'ソンスヨk', meaningJa: '聖水（ソンス）駅（「〜역」＝〜駅）', tagJa: 'SUBWAY', audioSrc: '/audio/beginner-ko/b06-seongsuyeok.mp3' },
          { ko: '출구 / 입구', pronKo: '출구 / 입꾸', kana: 'チュルグ / イプック', meaningJa: '出口 ／ 入口（漢字語「出口・入口」）', tagJa: 'WAYFINDING', audioSrc: '/audio/beginner-ko/b06-chulguipgu.mp3' },
          { ko: '편의점', pronKo: '펴니점', kana: 'ピョニジョム', meaningJa: 'コンビニ（漢字語「便宜店」）', tagJa: 'STREET SIGN', audioSrc: '/audio/beginner-ko/b06-pyeonijeom.mp3' },
          { ko: '약국', pronKo: '약꾹', kana: 'ヤックk', meaningJa: '薬局（ㄱ＋ㄱで濃音化［약꾹］）', tagJa: 'STREET SIGN', audioSrc: '/audio/beginner-ko/b06-yakguk.mp3' },
        ],
      },
    ],
    writingItems: [
      { glyph: '역', kana: 'ヨk', nameJa: '地下鉄の「駅」 역', hintJa: '「여」の下に「ㄱ」。「서울역（ソウル駅）」「성수역（聖水駅）」の역！', exampleWordKo: '성수역（聖水駅）', exampleWordJa: '地図アプリで毎日見る1文字', audioSrc: '/audio/beginner-ko/b06-seongsuyeok.mp3' },
      { glyph: '출', kana: 'チュl', nameJa: '出口の「出」 출', hintJa: '「ㅊ」＋「ㅜ」の下に「ㄹ」を書きます。', exampleWordKo: '출구（出口）', exampleWordJa: '駅の黄色い出口看板の文字', audioSrc: '/audio/beginner-ko/b06-chulguipgu.mp3' },
      { glyph: '구', kana: 'ク / グ', nameJa: '出入口の「口」 구', hintJa: '上に「ㄱ」、下に「ㅜ」をシンプルに組んだ上下ブロックです。', exampleWordKo: '출구（出口）・입구（入口）', exampleWordJa: '漢字「口」の韓国語読み', audioSrc: '/audio/beginner-ko/b06-chulguipgu.mp3' },
      { glyph: '화', kana: 'ファ', nameJa: 'トイレの頭文字 화', hintJa: '左上に「ㅎ」、下に「ㅗ」、右に「ㅏ」を組み合わせます。', exampleWordKo: '화장실（トイレ・化粧室）', exampleWordJa: '漢字「化」の音（화장＝化粧）', audioSrc: '/audio/beginner-ko/b06-hwajangsil.mp3' },
      { glyph: '실', kana: 'シl', nameJa: '部屋の「室」 실', hintJa: '「시」の下に「ㄹ」を書きます。', exampleWordKo: '화장실（化粧室）・교실（教室）', exampleWordJa: '漢字「室」は韓国語で「실」', audioSrc: '/audio/beginner-ko/b06-hwajangsil.mp3' },
      { glyph: '편', kana: 'ピョン', nameJa: 'コンビニの頭文字 편', hintJa: '「ㅍ」＋「ㅕ」の下に「ㄴ」を書きます。', exampleWordKo: '편의점（コンビニ）', exampleWordJa: '「편해요（楽です）」にも使う文字', audioSrc: '/audio/beginner-ko/b06-pyeonijeom.mp3' },
      { glyph: '약', kana: 'ヤk', nameJa: '薬局の「薬」 약', hintJa: '「야」の下に「ㄱ」を書きます。', exampleWordKo: '약국（薬局）', exampleWordJa: '街中の「약」の大きな看板が目印！', audioSrc: '/audio/beginner-ko/b06-yakguk.mp3' },
      { glyph: '김', kana: 'キム', nameJa: '海苔・金さんの 김', hintJa: '「기」の下に四角い「ㅁ」を書きます。', exampleWordKo: '김치（キムチ）・김밥（キンパ）', exampleWordJa: '韓国料理看板の王様文字！', audioSrc: '/audio/beginner-ko/b06-kimchijjigae.mp3' },
    ],
    quizzes: [
      { id: 'q06-1', promptJa: 'カフェや駅で「トイレ」を探すとき、どの看板を見つければいいですか？', audioSrc: '/audio/beginner-ko/b06-hwajangsil.mp3', spokenKo: '화장실', choices: ['편의점', '화장실', '약국', '출구'], correctChoice: '화장실', explanationJa: '漢字語「化粧室」にあたる「화장실（ファジャンシル）」がトイレの看板です！' },
      { id: 'q06-2', promptJa: '地下鉄で外に出るときに探す「出口」のハングルはどれですか？', audioSrc: '/audio/beginner-ko/b06-chulguipgu.mp3', spokenKo: '출구', choices: ['입구', '출구', '역', '셀프'], correctChoice: '출구', explanationJa: '「출구（チュルグ）」が出口、「입구（イプック）」が入口です。' },
      { id: 'q06-3', promptJa: '音声を聞いて、「コンビニ（ピョニジョム）」の看板を選んでください', audioSrc: '/audio/beginner-ko/b06-pyeonijeom.mp3', spokenKo: '편의점', choices: ['백화점', '면세점', '편의점', '약국'], correctChoice: '편의점', explanationJa: '「편의점（便宜店）」が韓国語でコンビニを意味します。' },
      { id: 'q06-4', promptJa: '食堂の壁に「물 셀프」と貼ってありました。どういう意味ですか？', audioSrc: '/audio/beginner-ko/b06-mulself.mp3', spokenKo: '물 셀프', choices: ['お水は有料です', 'お水はセルフサービスです', 'お湯に注意してください', '飲み物持ち込み禁止'], correctChoice: 'お水はセルフサービスです', explanationJa: '「물（お水）」＋「셀프（Self）」＝お水は浄水器からセルフでどうぞ、という意味です！' },
      { id: 'q06-5', promptJa: '音声を聞いて、注文しているメニューを選んでください', audioSrc: '/audio/beginner-ko/b06-takeout.mp3', spokenKo: '테이크아웃', choices: ['아메리카노', '카페라떼', '테이크아웃', '비빔밥'], correctChoice: '테이크아웃', explanationJa: '「테이크아웃（テイクアウト＝お持ち帰り）」です！これでPART 1の文字解読は完璧です！' },
    ],
  },

  // ===========================================================================
  // 07課 · 「〜です・〜ではありません」と指示語
  // ===========================================================================
  {
    id: 'beg-07',
    lessonNumber: 7,
    code: '07課',
    part: 'PART 2 · 会話の基礎骨格',
    titleJa: '「〜です（이에요/예요）」と指示語「이거・그거・저거」',
    subtitleJa: '今日から文が作れる！パッチムの有無で切り替わる2つの「です」',
    goalJa: '名詞の後ろに「이에요 / 예요」を正しくつなげ、「これ・それ・あれ」を使って自己紹介や質問ができるようになります。',
    motionTracks: [
      {
        id: 'm07-l26',
        badgeJa: '講義 1',
        titleJa: '2通りの「です」合体モーション（책이에요 vs 녹차예요）',
        summaryJa: 'パッチムの有無で「이에요」と「예요」が切り替わる瞬間を矢印合体アニメで理解',
        kind: 'lecture',
        no: 26,
      },
      {
        id: 'm07-l23',
        badgeJa: '講義 2',
        titleJa: '改まった自己紹介の組み立て（저는 회사원입니다）',
        summaryJa: '「私は＋職業＋です」のブロック合体アニメーション',
        kind: 'lecture',
        no: 23,
      },
      {
        id: 'm07-l25',
        badgeJa: '講義 3',
        titleJa: '丁寧な否定の組み立て（이건 커피가 아니에요）',
        summaryJa: '「〜ではありません」を作るときの助詞と分かち書きモーション',
        kind: 'lecture',
        no: 25,
      },
    ],
    slides: [
      {
        badge: 'STEP 1 · 2通りの「〜です」',
        titleJa: '直前の文字にパッチムがあれば「이에요」、なければ「예요」！',
        explanationJa:
          '日本語の「〜です」にあたる丁寧表現は、前の名詞の最後の文字にパッチムがあるかないかで決まります。パッチムあり（가방・학생）にはクッション母音付きの「이에요」、パッチムなし（커피・나）には短い「예요」をくっつけて書きます！',
        tipJa: '疑問文にしたいときは文字を一切変えず、語尾を上げて「〜이에요? / 〜예요?（〜ですか？）」と言うだけです！',
        layout: 'transform',
        guideAudioSrc: '/guides/lesson-26.mp3',
        guideLabelJa: '이에요/예요 音声解説（22秒）',
        cards: [
          { ko: '가방이에요.', pronKo: '가방이에요', kana: 'カバンイエヨ', meaningJa: 'かばんです（가방＝パッチムㅇあり ＋ 이에요）', tagJa: 'パッチムあり + 이에요', audioSrc: '/audio/beginner-ko/b07-gabangieyo.mp3' },
          { ko: '커피예요.', kana: 'コピイェヨ', meaningJa: 'コーヒーです（커피＝パッチムなし ＋ 예요）', tagJa: 'パッチムなし + 예요', audioSrc: '/audio/beginner-ko/b07-keopiyeyo.mp3' },
          { ko: '학생이에요?', pronKo: '학쌩이에요?', kana: 'ハクセンイエヨ？', meaningJa: '学生ですか？（語尾を上げるだけで質問！）', tagJa: '疑問形 ？', audioSrc: '/audio/beginner-ko/b07-haksaengieyo.mp3' },
        ],
      },
      {
        badge: 'STEP 2 · これ・それ・あれ',
        titleJa: '指さして何でも聞ける！「이거 / 그거 / 저거」',
        explanationJa:
          '日本語の「コ・ソ・ア」と使い分けは100%同じです！自分の近くは「이거（これ）」、相手の近くは「그거（それ）」、両方から離れた所は「저거（あれ）」を使います。',
        tipJa: '「이거 뭐예요?（これ何ですか？）」は韓国旅行や友達との会話で一番使える魔法の質問です！',
        layout: 'series',
        cards: [
          { ko: '이거 뭐예요?', kana: 'イゴ ムォイェヨ？', meaningJa: 'これは何ですか？（自分の近く）', tagJa: '이거＝これ', audioSrc: '/audio/beginner-ko/b07-igeomwoyeyo.mp3' },
          { ko: '그거 제 거예요.', kana: 'クゴ チェ ッコイェヨ', meaningJa: 'それは私のものです（相手の近く）', tagJa: '그거＝それ', audioSrc: '/audio/beginner-ko/b07-geugeo.mp3' },
          { ko: '저거 카페예요?', kana: 'チョゴ カペイェヨ？', meaningJa: 'あれはカフェですか？（遠くを指して）', tagJa: '저거＝あれ', audioSrc: '/audio/beginner-ko/b07-jeogocafe.mp3' },
        ],
      },
      {
        badge: 'STEP 3 · 丁寧な否定＆フォーマル体',
        titleJa: '「〜ではありません（아니에요）」と改まった「〜입니다」',
        explanationJa:
          '初対面の挨拶やビジネスでは、パッチムの有無に関係なく使える「〜입니다（イムニダ）」も便利！また否定するときは「〜이/가 아니에요（〜ではありません）」と言います。',
        tipJa: '自己紹介は「안녕하세요, 저는 ○○예요 / 입니다（こんにちは、私は○○です）」で完璧です！',
        layout: 'compare',
        guideAudioSrc: '/guides/lesson-23.mp3',
        guideLabelJa: '自己紹介の音声解説（24秒）',
        cards: [
          { ko: '저는 회사원입니다.', pronKo: '저는 회사워님니다', kana: 'チョヌン フェサウォニムニダ', meaningJa: '私は会社員です（改まった丁寧体）', tagJa: '名詞＋입니다', audioSrc: '/audio/beginner-ko/b07-hoesawon.mp3' },
          { ko: '커피가 아니에요.', kana: 'コピガ アニエヨ', meaningJa: 'コーヒーではありません（否定）', tagJa: '〜이/가 아니에요', audioSrc: '/audio/beginner-ko/b07-anieyo.mp3' },
        ],
      },
    ],
    writingItems: [
      { glyph: '예', kana: 'イェ', nameJa: '「です」の語尾 예（예요）', hintJa: '丸「ㅇ」の右に「ㅖ（短い横線2本＋縦線2本）」を書きます。', exampleWordKo: '커피예요（コーヒーです）', exampleWordJa: 'パッチムなし名詞の後ろにつく', audioSrc: '/audio/beginner-ko/b07-keopiyeyo.mp3' },
      { glyph: '이', kana: 'イ', nameJa: '「これ」の頭文字 이（이거）', hintJa: '「이거（これ）」「이에요（です）」の両方で使う最重要文字。', exampleWordKo: '이거（これ）・이에요（です）', exampleWordJa: '自分の近くを指す「이」', audioSrc: '/audio/beginner-ko/b07-igeomwoyeyo.mp3' },
      { glyph: '거', kana: 'コ / ゴ', nameJa: '「もの」を表す 거（것の口語）', hintJa: '「ㄱ」の右に「ㅓ」を書きます。', exampleWordKo: '이거（これ）・그거（それ）・저거（あれ）', exampleWordJa: '会話で毎日使う口語形', audioSrc: '/audio/beginner-ko/b07-igeomwoyeyo.mp3' },
      { glyph: '그', kana: 'ク', nameJa: '「それ」の頭文字 그（그거）', hintJa: '上に「ㄱ」、真下に横線「ㅡ」を書きます。', exampleWordKo: '그거（それ）・그 사람（その人）', exampleWordJa: '相手の近くを指す「그」', audioSrc: '/audio/beginner-ko/b07-geugeo.mp3' },
      { glyph: '저', kana: 'チョ', nameJa: '「あれ・わたくし」の 저', hintJa: '左に「ㅈ」、右に「ㅓ」を書きます。', exampleWordKo: '저거（あれ）・저는（私は）', exampleWordJa: '謙譲の「私（저）」にも同じ字を使う！', audioSrc: '/audio/beginner-ko/b07-hoesawon.mp3' },
      { glyph: '뭐', kana: 'ムォ', nameJa: '疑問詞 뭐（何）', hintJa: '上に「ㅁ」、下に「ㅝ（ㅜ＋ㅓ）」を組み合わせます。', exampleWordKo: '이거 뭐예요?（これ何ですか？）', exampleWordJa: '「무엇（何）」の会話短縮形', audioSrc: '/audio/beginner-ko/b07-igeomwoyeyo.mp3' },
      { glyph: '니', kana: 'ニ', nameJa: '否定・丁寧語の 니', hintJa: '左に「ㄴ」、右に縦線「ㅣ」です。', exampleWordKo: '아니에요（違います）・입니다（です）', exampleWordJa: '아니요（いいえ）にも使う基本字', audioSrc: '/audio/beginner-ko/b07-anieyo.mp3' },
      { glyph: '제', kana: 'チェ', nameJa: '「私の」を表す 제', hintJa: '左に「ㅈ」、右に「ㅔ」を書きます。', exampleWordKo: '제 거예요（私のものです）', exampleWordJa: '丁寧な「私の（저의→제）」', audioSrc: '/audio/beginner-ko/b07-geugeo.mp3' },
    ],
    quizzes: [
      { id: 'q07-1', promptJa: '「김밥（キンパ）」に「〜です」をつなげた正しい形はどれですか？', subHintJa: '最後の文字「밥」にパッチムがあるかに注目！', audioSrc: '/audio/beginner-ko/b07-q-gimbapieyo.mp3', spokenKo: '김밥이에요.', choices: ['김밥예요.', '김밥이에요.', '김밥이예요.', '김밥아니에요.'], correctChoice: '김밥이에요.', explanationJa: '「밥」にはパッチム「ㅂ」があるので「이에요」をつけて「김밥이에요」になります！' },
      { id: 'q07-2', promptJa: '「우유（牛乳）」に「〜です」をつなげた正しい形はどれですか？', audioSrc: '/audio/beginner-ko/b07-q-uyuyeyo.mp3', spokenKo: '우유예요.', choices: ['우유이에요.', '우유예요.', '우유이예요.', '우유다요.'], correctChoice: '우유예요.', explanationJa: '「유」にはパッチムがないので短い「예요」をつけて「우유예요」になります！' },
      { id: 'q07-3', promptJa: '手元の品物を指さして「これは何ですか？」と聞く表現はどれですか？', audioSrc: '/audio/beginner-ko/b07-igeomwoyeyo.mp3', spokenKo: '이거 뭐예요?', choices: ['저거 뭐예요?', '이거 뭐예요?', '그거 누구예요?', '이거 어디예요?'], correctChoice: '이거 뭐예요?', explanationJa: '自分の近くは「이거（これ）」＋「뭐예요?（何ですか？）」です。' },
      { id: 'q07-4', promptJa: '相手の近くにある物を指して「それ」と言う韓国語はどれですか？', audioSrc: '/audio/beginner-ko/b07-geugeo.mp3', spokenKo: '그거 제 거예요.', choices: ['이거', '그거', '저거', '여기'], correctChoice: '그거', explanationJa: '이거（これ）・그거（それ）・저거（あれ）の3つセットで覚えましょう！' },
      { id: 'q07-5', promptJa: '「コーヒーではありません」と否定する正しい文はどれですか？', audioSrc: '/audio/beginner-ko/b07-anieyo.mp3', spokenKo: '커피가 아니에요.', choices: ['커피 아니요.', '커피가 아니에요.', '커피 안 이에요.', '커피 없어요.'], correctChoice: '커피가 아니에요.', explanationJa: '名詞の否定は「名詞＋이/가 아니에요（〜ではありません）」を使います。' },
    ],
  },

  // ===========================================================================
  // 08課 · パッチムで変わる必須助詞
  // ===========================================================================
  {
    id: 'beg-08',
    lessonNumber: 8,
    code: '08課',
    part: 'PART 2 · 会話の基礎骨格',
    titleJa: 'パッチムで切り替わる必須助詞（は・が・を・も・と）',
    subtitleJa: '語順は日本語と100%同じ！助詞のペアだけ選べば文がつながる',
    goalJa: '日本語の「は（은/는）・が（이/가）・を（을/를）・も（도）・と（하고/랑）」を自在に使い分けられるようになります。',
    motionTracks: [
      {
        id: 'm08-m22',
        badgeJa: '講義 1',
        titleJa: '日本語と100%同じ語順＆助詞「을/를」モーション（パンを食べます）',
        summaryJa: '「私は・パンを・食べます」の3ブロックがそのまま韓国語に変わる立体図解',
        kind: 'mini',
        no: 22,
      },
      {
        id: 'm08-l27',
        badgeJa: '講義 2',
        titleJa: '指示語＋助詞の会話短縮モーション（이것＋을 → 이걸 주세요）',
        summaryJa: '3文字「이것을」が会話で「이걸」にキュッと縮まる変化アニメーション',
        kind: 'lecture',
        no: 27,
      },
      {
        id: 'm08-l30',
        badgeJa: '講義 3',
        titleJa: '「〜と」の助詞合体モーション（주말에는 오빠랑 영화를 봐요）',
        summaryJa: '会話でよく使う「(이)랑」と目的語「를」のつなぎ方を動きで確認',
        kind: 'lecture',
        no: 30,
      },
    ],
    slides: [
      {
        badge: 'STEP 1 · 助詞の黄金ルール',
        titleJa: 'パッチムあり→「ㅇ（丸）」で始まる助詞！パッチムなし→子音で始まる助詞！',
        explanationJa:
          'なぜ「は・が・を」がそれぞれ2つあるのか？理由は発音しやすくするためです！前の文字にパッチムがあるときは連音化しやすい丸付きの「은・이・을」、パッチムがない母音終わりのときは子音付きの「는・가・를」を選びます！',
        tipJa: '「パッチムがあれば丸（은・이・을）で受ける！」と覚えると一瞬で迷わなくなります！',
        layout: 'compare',
        cards: [
          { ko: '저는 / 학생은', pronKo: '저는 / 학쌩은', kana: 'チョヌン / ハクセンウン', meaningJa: '「〜は」：パッチムなし＋는 ／ あり＋은', tagJa: 'は＝은 / 는', audioSrc: '/audio/beginner-ko/b08-eunneun.mp3' },
          { ko: '커피가 / 물이', pronKo: '커피가 / 무리', kana: 'コピガ / ムリ', meaningJa: '「〜が」：パッチムなし＋가 ／ あり＋이', tagJa: 'が＝이 / 가', audioSrc: '/audio/beginner-ko/b08-iga.mp3' },
          { ko: '영화를 / 밥을', pronKo: '영화를 / 바블', kana: 'ヨンファルル / パブル', meaningJa: '「〜を」：パッチムなし＋를 ／ あり＋을', tagJa: 'を＝을 / 를', audioSrc: '/audio/beginner-ko/b08-eulreul.mp3' },
        ],
      },
      {
        badge: 'STEP 2 · 形が変わらない便利な助詞',
        titleJa: 'パッチムに関係なく使える「도（〜も）」と「하고（〜と）」',
        explanationJa:
          '「〜も」を表す「도」と、「AとB」をつなぐ会話表現「하고」は、パッチムがあってもなくても形が変わりません！注文で「キンパとラーメンください」と言うときに大活躍します。',
        tipJa: '親しい会話では「〜と」に「(이)랑」（パッチムあり＋이랑／なし＋랑）もよく使います。',
        layout: 'compare',
        guideAudioSrc: '/guides/lesson-30.mp3',
        guideLabelJa: '「〜と」の音声解説（24秒）',
        cards: [
          { ko: '저도 좋아요!', pronKo: '저도 조아요!', kana: 'チョド チョアヨ！', meaningJa: '私もいいです！（저＋도＝私も）', tagJa: '〜も＝도', audioSrc: '/audio/beginner-ko/b08-jeodo.mp3' },
          { ko: '빵하고 우유 주세요.', kana: 'ッパンハゴ ウユ ジュセヨ', meaningJa: 'パンと牛乳をください（パッチム不問で「하고」！）', tagJa: '〜と＝하고', audioSrc: '/audio/beginner-ko/b08-ppanghago.mp3' },
          { ko: '친구랑 같이 가요.', pronKo: '친구랑 가치 가요', kana: 'チングラン カチ カヨ', meaningJa: '友達と一緒に行きます（母音終わり＋랑）', tagJa: '〜と＝(이)랑', audioSrc: '/audio/beginner-ko/b08-chingurang.mp3' },
        ],
      },
      {
        badge: 'STEP 3 · 会話の短縮形',
        titleJa: 'ネイティブ会話で毎日聞く短縮「이건・이걸」',
        explanationJa:
          '「이것은（これは）→ 이건」「이것을（これを）→ 이걸」「나는（私は）→ 난」「저는（私は）→ 전」のように、日常会話では助詞が前の文字と合体してスッキリ短くなります！',
        tipJa: 'お店のメニューを指さして「이걸로 주세요（これでください）」と言えたら超スマートです！',
        layout: 'transform',
        guideAudioSrc: '/guides/lesson-27.mp3',
        guideLabelJa: '이걸 주세요 音声解説（21秒）',
        cards: [
          { ko: '이건 제 거예요.', kana: 'イゴン チェ ッコイェヨ', meaningJa: 'これは私のものです（이것은 → 이건）', tagJa: 'は の短縮 ㄴ', audioSrc: '/audio/beginner-ko/b08-igeon.mp3' },
          { ko: '이걸 주세요.', kana: 'イゴル ジュセヨ', meaningJa: 'これをください（이것을 → 이걸）', tagJa: 'を の短縮 ㄹ', audioSrc: '/audio/beginner-ko/b08-igeol.mp3' },
        ],
      },
    ],
    writingItems: [
      { glyph: '은', kana: 'ウン', nameJa: '助詞「は」 은（パッチムあり用）', hintJa: '「으」の下に「ㄴ」を書きます。', exampleWordKo: '오늘은（今日は）・학생은（学生は）', exampleWordJa: 'パッチムを丸ㅇで受け止める「は」', audioSrc: '/audio/beginner-ko/b08-eunneun.mp3' },
      { glyph: '는', kana: 'ヌン', nameJa: '助詞「は」 는（パッチムなし用）', hintJa: '「느」の下に「ㄴ」を書きます。', exampleWordKo: '저는（私は）・나는（僕は）', exampleWordJa: '自己紹介で必ず書く1文字！', audioSrc: '/audio/beginner-ko/b08-eunneun.mp3' },
      { glyph: '가', kana: 'ガ', nameJa: '助詞「が」 가（パッチムなし用）', hintJa: '「ㄱ」＋「ㅏ」。母音終わりの名詞につきます。', exampleWordKo: '커피가（コーヒーが）・날씨가（天気が）', exampleWordJa: 'パッチムありの時は「이」を使う', audioSrc: '/audio/beginner-ko/b08-iga.mp3' },
      { glyph: '을', kana: 'ウル', nameJa: '助詞「を」 을（パッチムあり用）', hintJa: '「으」の下に「ㄹ」をバランスよく書きます。', exampleWordKo: '밥을 먹어요（ご飯を食べます）', exampleWordJa: 'パッチムを丸ㅇで受ける「を」', audioSrc: '/audio/beginner-ko/b08-eulreul.mp3' },
      { glyph: '를', kana: 'ルル', nameJa: '助詞「を」 를（パッチムなし用）', hintJa: '上も下も「ㄹ」、真ん中に横線「ㅡ」の有名な文字！', exampleWordKo: '커피를 마셔요（コーヒーを飲みます）', exampleWordJa: '韓国語らしい見た目の代表助詞', audioSrc: '/audio/beginner-ko/b08-eulreul.mp3' },
      { glyph: '도', kana: 'ド', nameJa: '助詞「も」 도（共通）', hintJa: '上に「ㄷ」、真下に「ㅗ」を書きます。', exampleWordKo: '저도요!（私もです！）', exampleWordJa: 'パッチムに関係なくいつでも「도」', audioSrc: '/audio/beginner-ko/b08-jeodo.mp3' },
      { glyph: '랑', kana: 'ラン', nameJa: '口語助詞「と」 랑', hintJa: '「라」の下に丸「ㅇ」を書きます。', exampleWordKo: '친구랑（友達と）・오빠랑（兄と）', exampleWordJa: 'パッチムありなら「이랑」', audioSrc: '/audio/beginner-ko/b08-chingurang.mp3' },
      { glyph: '걸', kana: 'ゴル', nameJa: '短縮形 걸（이걸＝これを）', hintJa: '「거」の下に「ㄹ」を書きます。', exampleWordKo: '이걸 주세요（これをください）', exampleWordJa: '이것을 が縮まった会話形', audioSrc: '/audio/beginner-ko/b08-igeol.mp3' },
    ],
    quizzes: [
      { id: 'q08-1', promptJa: '「ご飯（밥）を食べます」の空欄に入る正しい助詞は？ → 밥（　） 먹어요.', audioSrc: '/audio/beginner-ko/b08-eulreul.mp3', spokenKo: '밥을', choices: ['를', '을', '는', '가'], correctChoice: '을', explanationJa: '「밥」にはパッチム「ㅂ」があるので、丸「ㅇ」で始まる「을」をつけて「밥을［바블］」になります！' },
      { id: 'q08-2', promptJa: '「私は（저＋は）」の正しい韓国語はどれですか？', audioSrc: '/audio/beginner-ko/b08-eunneun.mp3', spokenKo: '저는', choices: ['저은', '저는', '저을', '저이'], correctChoice: '저는', explanationJa: '「저」にはパッチムがないので子音で始まる「는」をつけて「저는（私は）」になります。' },
      { id: 'q08-3', promptJa: '「お水（물）があります」の正しい形はどれですか？', audioSrc: '/audio/beginner-ko/b08-iga.mp3', spokenKo: '물이', choices: ['물가 있어요', '물이 있어요', '물는 있어요', '물을 있어요'], correctChoice: '물이 있어요', explanationJa: '「물」にはパッチム「ㄹ」があるので「이」がつき、連音化して［무리 이써요］と響きます。' },
      { id: 'q08-4', promptJa: '音声を聞いて、「私もいいです！」を選んでください', audioSrc: '/audio/beginner-ko/b08-jeodo.mp3', spokenKo: '저도 좋아요!', choices: ['저는 좋아요!', '저도 좋아요!', '저만 좋아요!', '저랑 좋아요!'], correctChoice: '저도 좋아요!', explanationJa: '「〜も」はパッチムの有無に関係なく「도」を使います。' },
      { id: 'q08-5', promptJa: '「パンと牛乳をください」の正しい文を選んでください', audioSrc: '/audio/beginner-ko/b08-ppanghago.mp3', spokenKo: '빵하고 우유 주세요.', choices: ['빵을 우유 주세요.', '빵하고 우유 주세요.', '빵은 우유 주세요.', '빵도 우유 있어요.'], correctChoice: '빵하고 우유 주세요.', explanationJa: '名詞と名詞を「〜と」でつなぐときはパッチム不問で使える「하고」が一番便利です！' },
    ],
  },

  // ===========================================================================
  // 09課 · 場所と存在の表現（에 / 에서・있어요 / 없어요）
  // ===========================================================================
  {
    id: 'beg-09',
    lessonNumber: 9,
    code: '09課',
    part: 'PART 2 · 会話の基礎骨格',
    titleJa: '場所と存在の表現（여기/어디・에/에서・있어요/없어요）',
    subtitleJa: '「駅はどこですか？」「カフェで勉強します」「カードがありません！」',
    goalJa: '場所の「ここ・そこ・あそこ・どこ」、助詞「에（に/へ）vs 에서（で）」、存在「있어요 / 없어요」を使って道尋ねや日常描写ができます。',
    motionTracks: [
      {
        id: 'm09-l29',
        badgeJa: '講義 1',
        titleJa: '存在場所「〜에」と存在「있어요」モーション（가방에 지갑이 있어요）',
        summaryJa: '「かばんに＋財布が＋あります」の助詞合体アニメーション',
        kind: 'lecture',
        no: 29,
      },
      {
        id: 'm09-l28',
        badgeJa: '講義 2',
        titleJa: '動作場所「〜에서」と疑問詞「어디」変化モーション（어디에서 만나요?）',
        summaryJa: '「역에서（駅で）」を「어디에서（どこで）」に入れ替える質問組み立てアニメ',
        kind: 'lecture',
        no: 28,
      },
      {
        id: 'm09-l38',
        badgeJa: '講義 3',
        titleJa: '場所の「에서」vs 交通手段の「(으)로」（공항까지 지하철로 가요）',
        summaryJa: '日本語では同じ「で」になる2つの助詞の使い分けをモーション比較',
        kind: 'lecture',
        no: 38,
      },
    ],
    slides: [
      {
        badge: 'STEP 1 · ここ・そこ・あそこ・どこ',
        titleJa: '場所を尋ねる最強フレーズ「〜은/는 어디예요?」',
        explanationJa:
          '先ほどの「이・그・저」に「기」をつけると場所を表す「여기（ここ）・거기（そこ）・저기（あそこ）」になり、疑問詞は「어디（どこ）」です！店員さんを呼ぶときの「すみません！」も「저기요!（あそこ＋よ）」を使います！',
        tipJa: '探している場所＋「어디예요?（どこですか？）」だけで韓国中どこでも道を聞けます！',
        layout: 'compare',
        cards: [
          { ko: '화장실은 어디예요?', kana: 'ファジャンシルン オディイェヨ？', meaningJa: 'トイレはどこですか？', tagJa: '어디＝どこ', audioSrc: '/audio/beginner-ko/b09-eodiyeyo.mp3' },
          { ko: '여기예요!', kana: 'ヨギイェヨ！', meaningJa: 'ここです！（手渡すときの「はいどうぞ」にも使う）', tagJa: '여기＝ここ', audioSrc: '/audio/beginner-ko/b09-yeogiyeyo.mp3' },
          { ko: '저기요!', kana: 'チョギヨ！', meaningJa: 'すみません！（食堂やお店で店員さんを呼ぶ一言）', tagJa: '店員呼びかけ', audioSrc: '/audio/beginner-ko/b09-jeogiyo.mp3' },
        ],
      },
      {
        badge: 'STEP 2 · 「에」と「에서」の使い分け',
        titleJa: 'いる場所・行き先は「에（に/へ）」、アクションする場所は「에서（で）」！',
        explanationJa:
          '日本語の「に／で」とほぼ同じ感覚で区別できます！①「ある・いる（있어요）」や「行く・来る（가요・와요）」の目的地には「에」、②「食べる・飲む・勉強する・会う」など動作をする場所には「에서」をつけます！',
        tipJa: '「どこで会いますか？」は「会う（動作）」なので「어디에서 만나요?」になります！',
        layout: 'compare',
        guideAudioSrc: '/guides/lesson-28.mp3',
        guideLabelJa: '에서 の音声解説（22秒）',
        cards: [
          { ko: '서울역에 가요.', pronKo: '서울려게 가요', kana: 'ソウルリョゲ カヨ', meaningJa: 'ソウル駅に行きます（行き先＝에）', tagJa: '目的地 + 에', audioSrc: '/audio/beginner-ko/b09-seoulyeoge.mp3' },
          { ko: '가방에 지갑이 있어요.', pronKo: '가방에 지가비 이써요', kana: 'カバンエ チガビ イッソヨ', meaningJa: 'かばんに財布があります（存在場所＝에）', tagJa: '存在場所 + 에', audioSrc: '/audio/beginner-ko/b09-gabange.mp3' },
          { ko: '카페에서 커피를 마셔요.', kana: 'カペエソ コピルル マショヨ', meaningJa: 'カフェでコーヒーを飲みます（動作場所＝에서）', tagJa: '動作場所 + 에서', audioSrc: '/audio/beginner-ko/b09-cafeeseo.mp3' },
        ],
      },
      {
        badge: 'STEP 3 · あります vs ありません',
        titleJa: 'モノにも人にも時間にも使える！「있어요 / 없어요」',
        explanationJa:
          '日本語は「物がある／人がいる」と分けますが、韓国語は物も人もすべて「있어요（あります・います）」と「없어요［업써요］（ありません・いません）」の1ペアだけで表現できます！',
        tipJa: '「없어요」の二重パッチム「ㅄ」は左のㅂで音を止め、右のㅅが連音化して［업써요（オプソヨ）］と発音します！',
        layout: 'compare',
        cards: [
          { ko: '시간 있어요?', pronKo: '시간 이써요?', kana: 'シガン イッソヨ？', meaningJa: '時間ありますか？（お誘いの定番フレーズ）', tagJa: '있어요＝ある・いる', audioSrc: '/audio/beginner-ko/b09-siganisseoyo.mp3' },
          { ko: '현금이 없어요.', pronKo: '현그미 업써요', kana: 'ヒョングミ オプソヨ', meaningJa: '現金がありません（ㅄ連音化→［업써요］）', tagJa: '없어요＝ない・いない', audioSrc: '/audio/beginner-ko/b09-eopseoyo.mp3' },
          { ko: '창가 자리 있어요?', pronKo: '창까 자리 이써요?', kana: 'チャンッカ チャリ イッソヨ？', meaningJa: '窓際の席はありますか？（カフェ・食堂で！）', tagJa: '在庫・空席確認', audioSrc: '/audio/beginner-ko/b09-jariisseoyo.mp3' },
        ],
      },
    ],
    writingItems: [
      { glyph: '여', kana: 'ヨ', nameJa: '「ここ」の頭文字 여（여기）', hintJa: '「여기（ここ）」「여행（旅行）」で使う基本字です。', exampleWordKo: '여기（ここ）', exampleWordJa: '自分のいる場所を指す', audioSrc: '/audio/beginner-ko/b09-yeogiyeyo.mp3' },
      { glyph: '기', kana: 'キ / ギ', nameJa: '場所語尾の 기', hintJa: '左に「ㄱ」、右に「ㅣ」をまっすぐ書きます。', exampleWordKo: '여기（ここ）・거기（そこ）・저기（あそこ）', exampleWordJa: '3つの場所指示語すべてに共通！', audioSrc: '/audio/beginner-ko/b09-yeogiyeyo.mp3' },
      { glyph: '어', kana: 'オ', nameJa: '「どこ」の頭文字 어（어디）', hintJa: '「어디（どこ）」の第1音節です。', exampleWordKo: '어디예요?（どこですか？）', exampleWordJa: '縦口の「어」で始める', audioSrc: '/audio/beginner-ko/b09-eodiyeyo.mp3' },
      { glyph: '디', kana: 'ディ', nameJa: '「どこ」の2文字目 디（어디）', hintJa: '左に「ㄷ」、右に「ㅣ」です（語中なので濁ってディ！）。', exampleWordKo: '어디（どこ）', exampleWordJa: '「チ」ではなく「ディ」と読む！', audioSrc: '/audio/beginner-ko/b09-eodiyeyo.mp3' },
      { glyph: '에', kana: 'エ', nameJa: '場所助詞 에（〜に・〜へ）', hintJa: '丸「ㅇ」の右に「ㅔ」を書きます。', exampleWordKo: '서울역에 가요（ソウル駅に行きます）', exampleWordJa: '存在場所・行き先を表す助詞', audioSrc: '/audio/beginner-ko/b09-seoulyeoge.mp3' },
      { glyph: '서', kana: 'ソ', nameJa: '動作場所の 서（에서＝〜で）', hintJa: '左に「ㅅ」、右に「ㅓ」を書きます。', exampleWordKo: '카페에서（カフェで）・서울에서（ソウルで）', exampleWordJa: '「에」とセットで「〜で」になる', audioSrc: '/audio/beginner-ko/b09-cafeeseo.mp3' },
      { glyph: '없', kana: 'オp', nameJa: '「ない」の語幹 없（없어요）', hintJa: '「어」の下に「ㅂ」と「ㅅ」を並べて二重パッチム「ㅄ」を書きます。', exampleWordKo: '없어요［업써요］（ありません）', exampleWordJa: '있어요 の反対語として超重要！', audioSrc: '/audio/beginner-ko/b09-eopseoyo.mp3' },
      { glyph: '자', kana: 'チャ', nameJa: '「席」の頭文字 자（자리）', hintJa: '「ㅈ」＋「ㅏ」で「자리（席）」の자です。', exampleWordKo: '자리 있어요?（席ありますか？）', exampleWordJa: 'お店に入ったら使える実用字', audioSrc: '/audio/beginner-ko/b09-jariisseoyo.mp3' },
    ],
    quizzes: [
      { id: 'q09-1', promptJa: '「カフェでコーヒーを飲みます」の空欄に入る正しい助詞は？ → 카페（　） 커피를 마셔요.', audioSrc: '/audio/beginner-ko/b09-cafeeseo.mp3', spokenKo: '카페에서 커피를 마셔요.', choices: ['에', '에서', '를', '가'], correctChoice: '에서', explanationJa: '「コーヒーを飲む」という動作をする場所なので「에서（〜で）」を使います！' },
      { id: 'q09-2', promptJa: '食堂で店員さんを呼ぶときの「すみません！」はどれですか？', audioSrc: '/audio/beginner-ko/b09-jeogiyo.mp3', spokenKo: '저기요!', choices: ['이거예요!', '저기요!', '어디예요!', '누구세요!'], correctChoice: '저기요!', explanationJa: '少し離れた店員さんに声をかける定番表現は「저기요!（チョギヨ！）」です。' },
      { id: 'q09-3', promptJa: '「現金がありません」を正しく言っている文はどれですか？', audioSrc: '/audio/beginner-ko/b09-eopseoyo.mp3', spokenKo: '현금이 없어요.', choices: ['현금이 아니에요.', '현금이 없어요.', '현금을 있어요.', '현금에서 없어요.'], correctChoice: '현금이 없어요.', explanationJa: '「〜がありません・いません」は「〜이/가 없어요［업써요］」を使います。' },
      { id: 'q09-4', promptJa: '音声を聞いて、何を尋ねているか選んでください', audioSrc: '/audio/beginner-ko/b09-jariisseoyo.mp3', spokenKo: '창가 자리 있어요?', choices: ['トイレはどこですか？', '窓際の席はありますか？', '時間はありますか？', 'カードはありますか？'], correctChoice: '窓際の席はありますか？', explanationJa: '「창가 자리（窓際の席）」＋「있어요?（ありますか？）」です！' },
      { id: 'q09-5', promptJa: '「ソウル駅に行きます」の正しい韓国語はどれですか？', audioSrc: '/audio/beginner-ko/b09-seoulyeoge.mp3', spokenKo: '서울역에 가요.', choices: ['서울역에서 가요.', '서울역에 가요.', '서울역을 가요.', '서울역이 있어요.'], correctChoice: '서울역에 가요.', explanationJa: '「行く（가요）」の目的地には「에（〜に／〜へ）」をつけます。' },
    ],
  },

  // ===========================================================================
  // 10課 · 2種類の韓国語数字と単位（하나/일）
  // ===========================================================================
  {
    id: 'beg-10',
    lessonNumber: 10,
    code: '10課',
    part: 'PART 2 · 会話の基礎骨格',
    titleJa: '2種類の韓国語数字と単位（하나・둘・셋 vs 일・이・삼）',
    subtitleJa: 'なぜ「2時30分」で2種類の数字を混ぜるのか？注文・金額・時計を一発整理！',
    goalJa: '個数・杯数・人数・時間（〜時）に使う固有語数字と、金額・分・階・号線に使う漢字語数字を迷わず使い分けられます。',
    motionTracks: [
      {
        id: 'm10-l42',
        badgeJa: '講義 1',
        titleJa: '固有語数字の変形＆カウントモーション（하나・둘・셋 → 세 개）',
        summaryJa: '単位「개」の前で「셋→세」に変わり、実物イラストを数えるアニメーション',
        kind: 'lecture',
        no: 42,
      },
      {
        id: 'm10-l41',
        badgeJa: '講義 2',
        titleJa: '漢字語数字の組み立てモーション（이십＋삼 → 이십삼 번 버스）',
        summaryJa: '20（이십）と12（십이）の順序比較とバス番号の読み方アニメ',
        kind: 'lecture',
        no: 41,
      },
      {
        id: 'm10-l47',
        badgeJa: '講義 3',
        titleJa: '韓国ウォン紙幣＆価格モーション（두 개에 오천 원이에요）',
        summaryJa: '₩5,000の価格タグイラストが動きながら「오・천・원」を順番にハイライト',
        kind: 'lecture',
        no: 47,
      },
      {
        id: 'm10-m44',
        badgeJa: '講義 4',
        titleJa: 'アナログ時計の針で学ぶ「固有語（時）＋漢字語（分）」（두 시 이십 분）',
        summaryJa: '時計の短針（두 시）と長針（이십 분）が動き、列車が出発するシネマ解説',
        kind: 'mini',
        no: 44,
      },
    ],
    slides: [
      {
        badge: 'STEP 1 · 固有語数字（1〜4の変形に注意！）',
        titleJa: '個数・杯数・人数・「〜時」は固有語！（한 잔・두 개・세 명）',
        explanationJa:
          '日本語の「ひとつ・ふたつ」にあたるのが「하나・둘・셋・넷・다섯…」です。後ろに単位（개＝個、잔＝杯、명＝人、시＝時）がつくときだけ、1〜4が「한・두・세・네」と短くスッキリ変形します！',
        tipJa: 'カフェや食堂の注文は「한・두・세・네（1・2・3・4）」＋「잔（杯）／개（個）／명（人）」だけで9割通じます！',
        layout: 'series',
        guideAudioSrc: '/guides/lesson-42.mp3',
        guideLabelJa: '個数の数え方ガイド（27秒）',
        cards: [
          { ko: '한 잔 주세요.', kana: 'ハン ジャン ジュセヨ', meaningJa: '1杯ください（하나 → 한 ＋ 잔）', tagJa: '1＝하나 → 한', audioSrc: '/audio/beginner-ko/b10-hanjan.mp3' },
          { ko: '두 명이요.', kana: 'トゥ ミョンイヨ', meaningJa: '2人です（둘 → 두 ＋ 명・入店時の定番！）', tagJa: '2＝둘 → 두', audioSrc: '/audio/beginner-ko/b10-dumyeong.mp3' },
          { ko: '세 개 있어요.', kana: 'セ ゲ イッソヨ', meaningJa: '3つあります（셋 → 세 ＋ 개）', tagJa: '3＝셋 → 세', audioSrc: '/audio/beginner-ko/b10-segae.mp3' },
        ],
      },
      {
        badge: 'STEP 2 · 漢字語数字（日本語とそっくり！）',
        titleJa: '金額（ウォン）・分・階・番・地下鉄号線は漢字語！（일・이・삼）',
        explanationJa:
          '漢字の「一・二・三・四・五・十・百・千・万」を韓国語読みした「일・이・삼・사・오・십・백・천・만」です。日本語のイチ・ニ・サンと音がそっくりで、金額や「〜分」「〜号線」はすべてこちらを使います！',
        tipJa: '「1,000ウォン」「10,000ウォン」は「일천・일만」と言わず、日本語の「千円」と同じく「천 원・만 원」と言います！',
        layout: 'series',
        guideAudioSrc: '/guides/lesson-47.mp3',
        guideLabelJa: '金額の言い方ガイド（26秒）',
        cards: [
          { ko: '이호선', kana: 'イホソン', meaningJa: '（地下鉄）2号線（일・이・삼＋호선）', tagJa: '路線・番号', audioSrc: '/audio/beginner-ko/b10-ihoseon.mp3' },
          { ko: '오천 원이에요.', pronKo: '오처 눠니에요', kana: 'オチョン ウォニエヨ', meaningJa: '5,000ウォンです（오＋천＋원）', tagJa: '金額（ウォン）', audioSrc: '/audio/beginner-ko/b10-ocheonwon.mp3' },
          { ko: '이만 원이요.', pronKo: '이마 눠니요', kana: 'イマン ウォニヨ', meaningJa: '20,000ウォンです（交通カード充電の定番！）', tagJa: '万単位', audioSrc: '/audio/beginner-ko/b10-imanwon.mp3' },
        ],
      },
      {
        badge: 'STEP 3 · 時計のハイブリッド法則',
        titleJa: '時計は「〜時＝固有語」＋「〜分＝漢字語」！',
        explanationJa:
          '韓国語の時刻は「何時」を固有語（한 시・두 시・세 시）で言い、「何分」を漢字語（십 분・삼십 분）で言います！最初は不思議ですが、リズムで覚えるととても気持ちよく言えます。',
        tipJa: '「30分」は漢字語「삼십 분」のほか、日本語と同じく「반（半＝パン）」を使って「두 시 반（2時半）」とも言えます！',
        layout: 'compare',
        cards: [
          { ko: '두 시 삼십 분', kana: 'トゥ シ サムシプ プン', meaningJa: '2時30分（두 시［固有］＋ 삼십 분［漢字］）', tagJa: '時＝固有 / 分＝漢字', audioSrc: '/audio/beginner-ko/b10-dusi30.mp3' },
          { ko: '여덟 시 반', pronKo: '여덜 씨 반', kana: 'ヨドル シ パン', meaningJa: '8時半（여덟＝8・반＝半）', tagJa: '반＝30分', audioSrc: '/audio/beginner-ko/b10-yeodeolsi.mp3' },
        ],
      },
    ],
    writingItems: [
      { glyph: '두', kana: 'トゥ', nameJa: '固有数詞「2」 두（둘の単位形）', hintJa: '上に「ㄷ」、真下に「ㅜ」を書きます。', exampleWordKo: '두 잔（2杯）・두 명（2人）・두 시（2時）', exampleWordJa: '「한（1）」と並ぶ超頻出数詞！', audioSrc: '/audio/beginner-ko/b10-dumyeong.mp3' },
      { glyph: '세', kana: 'セ', nameJa: '固有数詞「3」 세（셋の単位形）', hintJa: '左に「ㅅ」、右に「ㅔ」を書きます。', exampleWordKo: '세 개（3つ）・세 시（3時）', exampleWordJa: '単位の前で셋→세に！', audioSrc: '/audio/beginner-ko/b10-segae.mp3' },
      { glyph: '개', kana: 'ゲ', nameJa: '個数の単位 개（〜個）', hintJa: '左に「ㄱ」、右に「ㅐ」を書きます。', exampleWordKo: '한 개（1個）・세 개（3個）', exampleWordJa: '物を数える万能単位「〜つ／個」', audioSrc: '/audio/beginner-ko/b10-segae.mp3' },
      { glyph: '명', kana: 'ミョン', nameJa: '人数の単位 명（〜名・〜人）', hintJa: '「ㅁ」＋「ㅕ」の下に丸「ㅇ」を書きます。', exampleWordKo: '두 명이요（2名です）', exampleWordJa: '食堂に入った瞬間に使う単位！', audioSrc: '/audio/beginner-ko/b10-dumyeong.mp3' },
      { glyph: '일', kana: 'イル', nameJa: '漢字数詞「1・日」 일', hintJa: '「이」の下に「ㄹ」を書きます。', exampleWordKo: '일호선（1号線）・일 분（1分）', exampleWordJa: '「仕事（일）」という意味もある', audioSrc: '/audio/beginner-ko/b10-ihoseon.mp3' },
      { glyph: '십', kana: 'シp', nameJa: '漢字数詞「10」 십', hintJa: '「시」の下に唇を閉じる「ㅂ」を書きます。', exampleWordKo: '삼십 분（30分）・이십（20）', exampleWordJa: '最後に唇を閉じて止める！', audioSrc: '/audio/beginner-ko/b10-dusi30.mp3' },
      { glyph: '천', kana: 'チョン', nameJa: '金額の「千」 천', hintJa: '「ㅊ」＋「ㅓ」の下に「ㄴ」を書きます。', exampleWordKo: '오천 원（5,000ウォン）', exampleWordJa: 'カフェやコンビニ価格の必須字', audioSrc: '/audio/beginner-ko/b10-ocheonwon.mp3' },
      { glyph: '원', kana: 'ウォン', nameJa: '韓国通貨の単位 원（ウォン）', hintJa: '左上に「ㅇ」、下に「ㅝ」、一番下に「ㄴ」を書きます。', exampleWordKo: '오천 원（5,000ウォン）・이만 원（2万ウォン）', exampleWordJa: '値札や会計で毎日見る通貨単位', audioSrc: '/audio/beginner-ko/b10-ocheonwon.mp3' },
    ],
    quizzes: [
      { id: 'q10-1', promptJa: '食堂に入って「2人です」と伝える正しい韓国語はどれですか？', audioSrc: '/audio/beginner-ko/b10-dumyeong.mp3', spokenKo: '두 명이요.', choices: ['이 명이요.', '둘 명이요.', '두 명이요.', '두 원이요.'], correctChoice: '두 명이요.', explanationJa: '人数（명）には固有語数字を使い、単位の前で「둘」が「두」に変わって「두 명이요」になります！' },
      { id: 'q10-2', promptJa: '「5,000ウォンです」を正しく言っているのはどれですか？', audioSrc: '/audio/beginner-ko/b10-ocheonwon.mp3', spokenKo: '오천 원이에요.', choices: ['다섯천 원이에요.', '오천 원이에요.', '일오천 원이에요.', '오백 원이에요.'], correctChoice: '오천 원이에요.', explanationJa: '金額（ウォン）はすべて漢字語数字（일・이・삼・사・오＋천 원）を使います！' },
      { id: 'q10-3', promptJa: '「2時30分」を韓国語で正しく言っているものはどれですか？', audioSrc: '/audio/beginner-ko/b10-dusi30.mp3', spokenKo: '두 시 삼십 분', choices: ['이 시 삼십 분', '두 시 세십 분', '두 시 삼십 분', '둘 시 삼십 분'], correctChoice: '두 시 삼십 분', explanationJa: '「〜時」は固有語（두 시）、「〜分」は漢字語（삼십 분）を組み合わせます！' },
      { id: 'q10-4', promptJa: 'カフェで「1杯ください」と言うときの正しい形はどれですか？', audioSrc: '/audio/beginner-ko/b10-hanjan.mp3', spokenKo: '한 잔 주세요.', choices: ['하나 잔 주세요.', '일 잔 주세요.', '한 잔 주세요.', '한 원 주세요.'], correctChoice: '한 잔 주세요.', explanationJa: '「하나（1）」は単位「잔（杯）」の前で「한」に縮まり「한 잔 주세요」になります。' },
      { id: 'q10-5', promptJa: 'コンビニで交通カードに「2万ウォン」チャージするときの言い方は？', audioSrc: '/audio/beginner-ko/b10-imanwon.mp3', spokenKo: '이만 원이요.', choices: ['두만 원이요.', '이만 원이요.', '이천 원이요.', '스무 원이요.'], correctChoice: '이만 원이요.', explanationJa: '漢字語で「2（이）＋万（만）＋ウォン（원）＝이만 원이요」です！' },
    ],
  },

  // ===========================================================================
  // 11課 · 現在形 아요 / 어요 / 해요 と ㅂ 不規則
  // ===========================================================================
  {
    id: 'beg-11',
    lessonNumber: 11,
    code: '11課',
    part: 'PART 2 · 会話の基礎骨格',
    titleJa: '現在形「아요 / 어요 / 해요」と「ㅂ」不規則（매워요・추워요）',
    subtitleJa: '韓国語会話の心臓部！動詞も形容詞もたった3パターンで丁寧な「〜ます・〜です」に',
    goalJa: '辞書形（〜다）から「다」を取った語幹の母音を見て「아요 / 어요 / 해요」を自動組み立てでき、頻出のㅂ不規則もマスターします。',
    motionTracks: [
      {
        id: 'm11-m35',
        badgeJa: '講義 1',
        titleJa: '「먹다 → 먹어요」語幹抽出＆母音判定モーション（キンパを食べます）',
        summaryJa: '「다」が外れて母音「ㅓ」が光り、「어요」が合体するアニメーション',
        kind: 'mini',
        no: 35,
      },
      {
        id: 'm11-l36',
        badgeJa: '講義 2',
        titleJa: '母音縮約モーション（배우다 → 배우＋어요 → 배워요）',
        summaryJa: '4文字「배우어요」の母音が1つにまとまって「배워요」に変わる瞬間を可視化',
        kind: 'lecture',
        no: 36,
      },
      {
        id: 'm11-l50',
        badgeJa: '講義 3',
        titleJa: '「〜하다 → 〜해요」変身モーション（카페에서 한국어를 공부해요）',
        summaryJa: '漢字語＋하다動詞が一瞬で丁寧な会話体に変わる組み立てアニメ',
        kind: 'lecture',
        no: 50,
      },
      {
        id: 'm11-l60',
        badgeJa: '講義 4',
        titleJa: '不規則活用モーション（듣다 → 듣고 vs 들어요）',
        summaryJa: '母音語尾の前でパッチムが変化する仕組みをアニメーションでスッキリ理解',
        kind: 'lecture',
        no: 60,
      },
    ],
    slides: [
      {
        badge: 'STEP 1 · 陽母音（ㅏ・ㅗ）は「아요」',
        titleJa: '「다」の直前の母音が明るい「ㅏ または ㅗ」なら「〜아요」！',
        explanationJa:
          '韓国語の動詞・形容詞はすべて「〜다（좋다・가다・보다）」で終わります。「다」を外した最後の文字の母音が「ㅏ」か「ㅗ」のときは、同じ明るい仲間である「아요」をつけます！パッチムがなければ母音同士がキュッと1文字に縮まります。',
        tipJa: '「가다（行く）→ 가＋아요 → 가요」「보다（見る）→ 보＋아요 → 봐요（ㅗ＋ㅏ＝ㅘ）」と合体します！',
        layout: 'transform',
        cards: [
          { ko: '좋아요', pronKo: '조아요', kana: 'チョアヨ', meaningJa: 'いいです・好きです（좋다：母音ㅗ＋パッチムあり → 좋아요）', tagJa: 'ㅗ + 아요', audioSrc: '/audio/beginner-ko/b11-joayo.mp3' },
          { ko: '가요', kana: 'カヨ', meaningJa: '行きます（가다：母音ㅏ＋パッチムなし → 가아요＝가요）', tagJa: 'ㅏ合体 → 가요', audioSrc: '/audio/beginner-ko/b11-gayo.mp3' },
          { ko: '봐요', kana: 'ブァヨ', meaningJa: '見ます（보다：母音ㅗ＋パッチムなし → 보아요＝봐요）', tagJa: 'ㅗ+ㅏ → 봐요', audioSrc: '/audio/beginner-ko/b11-bwayo.mp3' },
        ],
      },
      {
        badge: 'STEP 2 · それ以外は全部「어요」＆「하다→해요」',
        titleJa: 'ㅏ・ㅗ以外の母音はすべて「〜어요」！「〜하다」は万能の「〜해요」！',
        explanationJa:
          '語幹の母音がㅏ・ㅗ以外（ㅓ・ㅜ・ㅡ・ㅣなど）なら、すべて「어요」をつけます！（마시다→마셔요、배우다→배워요）。そして「공부하다（勉強する）」「좋아하다（好む）」など無数にある「〜하다」動詞はすべて「〜해요」にするだけです！',
        tipJa: '迷ったら「ㅏ・ㅗ以外はぜんぶ 어요、하다 は 해요！」これだけで全動詞・形容詞の9割が作れます！',
        layout: 'transform',
        guideAudioSrc: '/guides/lesson-31.mp3',
        guideLabelJa: '어요活用ガイド（21秒）',
        cards: [
          { ko: '맛있어요', pronKo: '마시써요', kana: 'マシッソヨ', meaningJa: '美味しいです（맛있다：母音ㅣ → 맛있어요）', tagJa: 'その他母音 + 어요', audioSrc: '/audio/beginner-ko/b11-masisseoyo.mp3' },
          { ko: '마셔요', kana: 'マショヨ', meaningJa: '飲みます（마시다：시＋어요 → 셔요 に合体！）', tagJa: 'ㅣ+어요 → ㅕ요', audioSrc: '/audio/beginner-ko/b11-masyeoyo.mp3' },
          { ko: '공부해요', kana: 'コンブヘヨ', meaningJa: '勉強します（공부하다 → 공부해요）', tagJa: '하다 → 해요', audioSrc: '/audio/beginner-ko/b11-gongbuhaeyo.mp3' },
        ],
      },
      {
        badge: 'STEP 3 · 旅行・日常必須の「ㅂ」不規則',
        titleJa: '「맵다（辛い）→ 매워요」「춥다（寒い）→ 추워요」！',
        explanationJa:
          '日本の学習者が一番つまずきやすい超頻出ルールです！「辛い（맵다）・寒い（춥다）・暑い（덥다）・近い（가깝다）・ありがたい（고맙다）」など形容詞のパッチム「ㅂ」は、母音語尾の前で「ㅂ」が消えて「워요（ウォヨ）」に変身します！',
        tipJa: 'この4語（매워요・추워요・더워요・고마워요）は会話で毎日使うのでリズムごと丸暗記しましょう！',
        layout: 'compare',
        cards: [
          { ko: '매워요', kana: 'メウォヨ', meaningJa: '辛いです（맵다：ㅂが消えて＋워요！）', tagJa: '맵다 → 매워요', audioSrc: '/audio/beginner-ko/b11-maewoyo.mp3' },
          { ko: '추워요 / 더워요', kana: 'チュウォヨ / トウォヨ', meaningJa: '寒いです ／ 暑いです（춥다 / 덥다）', tagJa: '춥다 / 덥다', audioSrc: '/audio/beginner-ko/b11-chuwoyo.mp3' },
          { ko: '가까워요', kana: 'カッカウォヨ', meaningJa: '近いです（가깝다 → 가까워요）', tagJa: '가깝다 → 가까워요', audioSrc: '/audio/beginner-ko/b11-gakkawoyo.mp3' },
          { ko: '고마워요', kana: 'コマウォヨ', meaningJa: 'ありがとう（親しい丁寧語：고맙다 → 고마워요）', tagJa: '고맙다 → 고마워요', audioSrc: '/audio/beginner-ko/b11-gomawoyo.mp3' },
        ],
      },
    ],
    writingItems: [
      { glyph: '해', kana: 'ヘ', nameJa: '万能活用字 해（해요＝します）', hintJa: '左に「ㅎ」、右に「ㅐ」を書きます。', exampleWordKo: '공부해요（勉強します）・좋아해요（好きです）', exampleWordJa: '하다動詞すべてに使う最重要字！', audioSrc: '/audio/beginner-ko/b11-gongbuhaeyo.mp3' },
      { glyph: '봐', kana: 'ブァ', nameJa: '合体文字 봐（보다→봐요）', hintJa: '左上に「ㅂ」、下に「ㅗ」、右に「ㅏ」を組み合わせます。', exampleWordKo: '영화를 봐요（映画を見ます）', exampleWordJa: '보＋아요 が1文字に合体！', audioSrc: '/audio/beginner-ko/b11-bwayo.mp3' },
      { glyph: '셔', kana: 'ショ', nameJa: '合体文字 셔（마시다→마셔요）', hintJa: '左に「ㅅ」、右に「ㅕ（短い線2本＋縦線）」を書きます。', exampleWordKo: '커피를 마셔요（コーヒーを飲みます）', exampleWordJa: '시＋어요 が縮まった形', audioSrc: '/audio/beginner-ko/b11-masyeoyo.mp3' },
      { glyph: '맛', kana: 'マt', nameJa: '「味」を表す 맛（맛있어요）', hintJa: '「마」の下に「ㅅ」を書きます。', exampleWordKo: '맛있어요［마시써요］（美味しいです）', exampleWordJa: '韓国グルメ旅行の主役文字！', audioSrc: '/audio/beginner-ko/b11-masisseoyo.mp3' },
      { glyph: '매', kana: 'メ', nameJa: '「辛い」の頭文字 매（매워요）', hintJa: '左に「ㅁ」、右に「ㅐ」を書きます。', exampleWordKo: '매워요（辛いです）', exampleWordJa: '맵다 から ㅂ が外れた形', audioSrc: '/audio/beginner-ko/b11-maewoyo.mp3' },
      { glyph: '워', kana: 'ウォ', nameJa: 'ㅂ不規則の変身字 워（〜워요）', hintJa: '左上に「ㅇ」、下に「ㅜ」、右下に「ㅓ」を組んで書きます。', exampleWordKo: '매워요・추워요・더워요・고마워요', exampleWordJa: 'ㅂ不規則すべてに共通する魔法の1字！', audioSrc: '/audio/beginner-ko/b11-maewoyo.mp3' },
      { glyph: '추', kana: 'チュ', nameJa: '「寒い」の頭文字 추（추워요）', hintJa: '上に激音「ㅊ」、真下に「ㅜ」を書きます。', exampleWordKo: '추워요（寒いです）', exampleWordJa: '춥다 → 추워요', audioSrc: '/audio/beginner-ko/b11-chuwoyo.mp3' },
      { glyph: '더', kana: 'ト / ド', nameJa: '「暑い・もっと」の 더', hintJa: '左に「ㄷ」、右に「ㅓ」を書きます。', exampleWordKo: '더워요（暑いです）・더 주세요（もっとください）', exampleWordJa: '「もっと（더）」という意味でも超頻出！', audioSrc: '/audio/beginner-ko/b11-chuwoyo.mp3' },
    ],
    quizzes: [
      { id: 'q11-1', promptJa: '「보다（見る）」を現在丁寧形「見ます」に変えた正しい形はどれですか？', audioSrc: '/audio/beginner-ko/b11-bwayo.mp3', spokenKo: '봐요', choices: ['보어요', '봐요', '보해요', '버요'], correctChoice: '봐요', explanationJa: '母音が「ㅗ」なので「아요」がつき、보＋아요 が合体して「봐요（見ます）」になります！' },
      { id: 'q11-2', promptJa: '「맵다（辛い）」を丁寧形「辛いです」に変えた正しい形はどれですか？', audioSrc: '/audio/beginner-ko/b11-maewoyo.mp3', spokenKo: '매워요', choices: ['맵어요', '매아요', '매워요', '맵해요'], correctChoice: '매워요', explanationJa: 'ㅂ不規則によりパッチム「ㅂ」が消えて「워요」がつき、「매워요（辛いです）」になります！' },
      { id: 'q11-3', promptJa: '「공부하다（勉強する）」の現在丁寧形はどれですか？', audioSrc: '/audio/beginner-ko/b11-gongbuhaeyo.mp3', spokenKo: '공부해요', choices: ['공부하요', '공부해요', '공부어요', '공부워요'], correctChoice: '공부해요', explanationJa: '「〜하다」で終わる動詞・形容詞はすべて「〜해요」になります！' },
      { id: 'q11-4', promptJa: '音声を聞いて、どういう意味か選んでください', audioSrc: '/audio/beginner-ko/b11-masisseoyo.mp3', spokenKo: '맛있어요', choices: ['辛いです', '美味しいです', '寒いです', '近いです'], correctChoice: '美味しいです', explanationJa: '「맛있어요［마시써요］（美味しいです）」です！' },
      { id: 'q11-5', promptJa: '「가깝다（近い）」を「近いです」に変えた正しい形はどれですか？', audioSrc: '/audio/beginner-ko/b11-gakkawoyo.mp3', spokenKo: '가까워요', choices: ['가깝아요', '가까워요', '가까어요', '가깝해요'], correctChoice: '가까워요', explanationJa: '「가깝다」もㅂ不規則なので、ㅂが消えて「가까워요（近いです）」になります！' },
    ],
  },

  // ===========================================================================
  // 12課 · お願い・過去・未来・否定（入門卒業仕上げ）
  // ===========================================================================
  {
    id: 'beg-12',
    lessonNumber: 12,
    code: '12課',
    part: 'PART 2 · 会話の基礎骨格',
    titleJa: 'お願い・過去・未来・否定（入門卒業総仕上げ！）',
    subtitleJa: '「〜ください」「〜しました」「〜しますね」「できません」で会話の骨格が完成！',
    goalJa: '丁寧な依頼（주세요 / ~(으)세요）、過去形（~았/었어요）、自分の意志（~(으)ㄹ게요）、2つの否定（안 / 못）を身につけ、COURSE 02 アニメドラマへ進みます！',
    motionTracks: [
      {
        id: 'm12-l56',
        badgeJa: '講義 1',
        titleJa: '丁寧なお願い「〜아/어 주세요」モーション（이 빵을 좀 데워 주세요）',
        summaryJa: '「温めます（데워요）」から「요」を外して「주세요」をつなぐ実践アニメ',
        kind: 'lecture',
        no: 56,
      },
      {
        id: 'm12-l40',
        badgeJa: '講義 2',
        titleJa: '過去形「〜았/었어요」変身モーション（좋아요 → 좋았어요）',
        summaryJa: '現在形に「았/었」が入って過去形に変わる瞬間をステップ解説',
        kind: 'lecture',
        no: 40,
      },
      {
        id: 'm12-l39',
        badgeJa: '講義 3',
        titleJa: '2つの否定「안 vs 못」使い分けモーション（매운 음식은 못 먹어요）',
        summaryJa: '「食べない（안）」と「辛くて食べられない（못）」の切り替えアニメ',
        kind: 'lecture',
        no: 39,
      },
      {
        id: 'm12-m51',
        badgeJa: '講義 4',
        titleJa: '希望表現「〜고 싶어요」＆屋台トッポッキモーション',
        summaryJa: '湯気の立つ屋台イラストとともに「語幹＋고 싶어요（〜したいです）」を総仕上げ',
        kind: 'mini',
        no: 51,
      },
    ],
    slides: [
      {
        badge: 'STEP 1 · 丁寧なお願い',
        titleJa: '注文の王様「〜주세요（ください）」と相手への「〜(으)세요」',
        explanationJa:
          '①物がほしいときは「名詞＋주세요」、何かしてほしいときは「〜아/어 주세요（〜してください）」！②相手に丁寧に動作を勧めるときは語幹に「~(으)세요」（パッチムなし＋세요、あり＋으세요）をつけます。',
        tipJa: '「가져가다（持って帰る）→ 가져가세요?（お持ち帰りですか？）」のように店員さんの質問でも毎日聞きます！',
        layout: 'compare',
        cards: [
          { ko: '물 좀 주세요.', kana: 'ムl ジョム ジュセヨ', meaningJa: 'お水をちょっとください（「좀」を添えるとさらに柔らかい！）', tagJa: '名詞 + 주세요', audioSrc: '/audio/beginner-ko/b12-muljom.mp3' },
          { ko: '사진 좀 찍어 주세요.', pronKo: '사진 좀 찌거 주세요', kana: 'サジン ジョム ッチゴ ジュセヨ', meaningJa: '写真をちょっと撮ってください（動詞＋아/어 주세요）', tagJa: '〜してください', audioSrc: '/audio/beginner-ko/b12-sajinjom.mp3' },
          { ko: '이쪽으로 앉으세요.', pronKo: '이쪼그로 안즈세요', kana: 'イッチョグロ アンジュセヨ', meaningJa: 'こちらへお座りください（앉다＋으세요）', tagJa: '〜なさってください', audioSrc: '/audio/beginner-ko/b12-anjeuseyo.mp3' },
        ],
      },
      {
        badge: 'STEP 2 · 過去形と未来（意志）',
        titleJa: '過去は「〜았/었어요」、自分が今すぐやる意志は「〜(으)ㄹ게요」！',
        explanationJa:
          '①過去形は現在形（아요/어요/해요）の「요」の前に「ㅆ어」を挟んで「〜았어요 / 었어요 / 했어요」にするだけ！②お店で「カードで払いますね」「持って帰りますね」と自分の行動を伝えるときは「~(으)ㄹ게요（〜しますね）」が最高に自然です！',
        tipJa: '予定や推測（「明日行くつもりです」）は「~(으)ㄹ 거예요（갈 거예요）」を使います。',
        layout: 'compare',
        guideAudioSrc: '/guides/lesson-40.mp3',
        guideLabelJa: '過去形の音声解説（23秒）',
        cards: [
          { ko: '정말 맛있었어요!', pronKo: '정말 마시써써요!', kana: 'チョンマル マシッソッソヨ！', meaningJa: '本当に美味しかったです！（맛있어요 → 맛있었어요）', tagJa: '過去 〜았/었어요', audioSrc: '/audio/beginner-ko/b12-masisseosseoyo.mp3' },
          { ko: '가져갈게요.', pronKo: '가져갈께요', kana: 'カジョガルッケヨ', meaningJa: '持って帰りますね（テイクアウトしますね・発音は［께요］）', tagJa: '意志 〜(으)ㄹ게요', audioSrc: '/audio/beginner-ko/b12-gajyeogalgeyo.mp3' },
          { ko: '내일 갈 거예요.', pronKo: '내일 갈 꺼예요', kana: 'ネイル カル ッコイェヨ', meaningJa: '明日行くつもりです（予定 〜(으)ㄹ 거예요）', tagJa: '予定 〜(으)ㄹ 거예요', audioSrc: '/audio/beginner-ko/b12-galgeoyeyo.mp3' },
        ],
      },
      {
        badge: 'STEP 3 · 2種類の否定「안 vs 못」',
        titleJa: '動詞の直前に置くだけ！自分の意志でしない「안」vs 無理でできない「못」',
        explanationJa:
          '韓国語の否定は超シンプル！動詞・形容詞のすぐ前にたった1文字置くだけです。あえてしない・辛くないときは「안（アン）」、辛すぎたり用事があったりして「〜できない」ときは「못（モt）」を置きます。',
        tipJa: '「勉強する（공부하다）」のような「名詞＋하다」動詞だけは「공부 안 해요 / 공부 못 해요」と하다の直前に置きます！',
        layout: 'compare',
        guideAudioSrc: '/guides/lesson-39.mp3',
        guideLabelJa: '안 vs 못 音声解説（24秒）',
        cards: [
          { ko: '안 매워요.', kana: 'アン メウォヨ', meaningJa: '辛くないです（形容詞の前には「안」！）', tagJa: '否定 안', audioSrc: '/audio/beginner-ko/b12-anmaewoyo.mp3' },
          { ko: '매운 음식은 못 먹어요.', pronKo: '매운 음시근 몬 머거요', kana: 'メウン ウムシグン モン モゴヨ', meaningJa: '辛い料理は食べられません（못のㅅ/ㄷ音がㅁの前で鼻音化［몬］！）', tagJa: '不可能 못', audioSrc: '/audio/beginner-ko/b12-motmeogeoyo.mp3' },
        ],
      },
    ],
    writingItems: [
      { glyph: '주', kana: 'チュ / ジュ', nameJa: '「ください」の頭文字 주（주세요）', hintJa: '上に「ㅈ」、真下に「ㅜ」を書きます。', exampleWordKo: '물 주세요（お水ください）', exampleWordJa: '韓国旅行で一番口にする動詞！', audioSrc: '/audio/beginner-ko/b12-muljom.mp3' },
      { glyph: '았', kana: 'アt', nameJa: '陽母音の過去字 았（〜았어요）', hintJa: '「아」の下に双子音「ㅆ」を書きます。', exampleWordKo: '좋았어요（よかったです）', exampleWordJa: 'ㅏ・ㅗ語幹につく過去の印', audioSrc: '/audio/beginner-ko/b12-masisseosseoyo.mp3' },
      { glyph: '었', kana: 'オt', nameJa: '陰母音の過去字 었（〜었어요）', hintJa: '「어」の下に双子音「ㅆ」を書きます。', exampleWordKo: '먹었어요（食べました）・맛있었어요（美味しかったです）', exampleWordJa: '最もよく使う過去の印！', audioSrc: '/audio/beginner-ko/b12-masisseosseoyo.mp3' },
      { glyph: '했', kana: 'ヘt', nameJa: '하다の過去字 했（〜했어요）', hintJa: '「해」の下に「ㅆ」を書きます。', exampleWordKo: '공부했어요（勉強しました）', exampleWordJa: '하다動詞の過去形すべてに使う', audioSrc: '/audio/beginner-ko/b12-masisseosseoyo.mp3' },
      { glyph: '갈', kana: 'カル', nameJa: '未来連体の 갈（갈게요・갈 거예요）', hintJa: '「가」の下に未来を表すパッチム「ㄹ」を書きます。', exampleWordKo: '가져갈게요（持って帰りますね）・내일 갈 거예요', exampleWordJa: '語幹＋ㄹで未来・意志を表す！', audioSrc: '/audio/beginner-ko/b12-gajyeogalgeyo.mp3' },
      { glyph: '게', kana: 'ケ / ッケ', nameJa: '意志語尾の 게（〜(으)ㄹ게요）', hintJa: '左に「ㄱ」、右に「ㅔ」を書きます（ㄹの後ろなので［께］と発音！）。', exampleWordKo: '할게요（やりますね）・갈게요（行きますね）', exampleWordJa: 'つづりは「께」ではなく「게」！', audioSrc: '/audio/beginner-ko/b12-gajyeogalgeyo.mp3' },
      { glyph: '안', kana: 'アン', nameJa: '一般否定の 안（〜ない）', hintJa: '「아」の下に「ㄴ」を書きます（漢字「不」ではなく必ず「안」）。', exampleWordKo: '안 매워요（辛くないです）・안 가요（行きません）', exampleWordJa: '動詞・形容詞の直前に置くだけ！', audioSrc: '/audio/beginner-ko/b12-anmaewoyo.mp3' },
      { glyph: '못', kana: 'モt', nameJa: '不可能否定の 못（〜できない）', hintJa: '「모」の下に「ㅅ」を書きます。', exampleWordKo: '못 먹어요（食べられません）・못 가요（行けません）', exampleWordJa: '能力・状況的に無理なときの1文字', audioSrc: '/audio/beginner-ko/b12-motmeogeoyo.mp3' },
    ],
    quizzes: [
      { id: 'q12-1', promptJa: '観光地で「写真をちょっと撮ってください」とお願いする正しい文は？', audioSrc: '/audio/beginner-ko/b12-sajinjom.mp3', spokenKo: '사진 좀 찍어 주세요.', choices: ['사진 좀 찍으세요.', '사진 좀 찍어 주세요.', '사진 좀 찍었어요.', '사진 좀 안 찍어요.'], correctChoice: '사진 좀 찍어 주세요.', explanationJa: '自分のために何かしてほしいときは「〜아/어 주세요（찍어 주세요＝撮ってください）」を使います！' },
      { id: 'q12-2', promptJa: 'カフェで店員さんに「店内ですか、お持ち帰りですか？」と聞かれ、「持って帰りますね」と答える一言は？', audioSrc: '/audio/beginner-ko/b12-gajyeogalgeyo.mp3', spokenKo: '가져갈게요.', choices: ['가져갔어요.', '가져가세요.', '가져갈게요.', '못 가져가요.'], correctChoice: '가져갈게요.', explanationJa: '自分のその場の意志を伝える「〜(으)ㄹ게요」を使った「가져갈게요」は、次のCOURSE 02 アニメドラマ第1話にもそのまま登場します！' },
      { id: 'q12-3', promptJa: '「本当に美味しかったです！」と過去の感想を伝える文はどれですか？', audioSrc: '/audio/beginner-ko/b12-masisseosseoyo.mp3', spokenKo: '정말 맛있었어요!', choices: ['정말 맛있어요!', '정말 맛있었어요!', '정말 맛있을게요!', '정말 안 맛있어요!'], correctChoice: '정말 맛있었어요!', explanationJa: '「맛있어요」に過去の「었」が入った「맛있었어요!」で「美味しかったです！」になります。' },
      { id: 'q12-4', promptJa: '辛すぎて無理なときに「辛い料理は食べられません」と言う正しい文は？', audioSrc: '/audio/beginner-ko/b12-motmeogeoyo.mp3', spokenKo: '매운 음식은 못 먹어요.', choices: ['매운 음식은 안 먹어요.', '매운 음식은 못 먹어요.', '매운 음식은 없어요.', '매운 음식은 아니에요.'], correctChoice: '매운 음식은 못 먹어요.', explanationJa: '「〜できない（不可能）」は動詞の前に「못」を置いて「못 먹어요［몬 머거요］」と言います！' },
      { id: 'q12-5', promptJa: '「辛くないです」を韓国語で正しく言っているのはどれですか？', audioSrc: '/audio/beginner-ko/b12-anmaewoyo.mp3', spokenKo: '안 매워요.', choices: ['못 매워요.', '안 매워요.', '매워요 아니에요.', '없어요 매워요.'], correctChoice: '안 매워요.', explanationJa: '形容詞の否定は前に「안」を置くだけで「안 매워요（辛くないです）」！これで入門全12課コンプリートです！' },
    ],
  },
]
