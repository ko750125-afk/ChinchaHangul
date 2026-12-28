import type { BeginnerLessonId } from './modules/beginner-lab/beginner-curriculum'
import type { LinkedStepKey } from './modules/real-voca/RealVocaWorkspace'

export type ModuleId =
  | 'real-voca'
  | 'beginner-lab'
  | 'ani-drama'
  | 'travel-roleplay'
  | 'grammar-scene'
  | 'kdrama-nuance'

export type BeginnerSubCourseId = BeginnerLessonId

export type CourseGroupKey = 'parallel-voca' | 'start-here' | 'step-up'

export interface CourseLessonItem {
  id: string
  code: string
  title: string
  ready: boolean
  badge?: string
  beginnerSub?: BeginnerSubCourseId
  vocaTrack?: 'basic' | 'step-linked'
  vocaBasicTopicId?: string
  vocaLinkedStep?: LinkedStepKey
}

export interface CourseCurriculumSection {
  id: string
  heading: string
  items: CourseLessonItem[]
}

export interface StudioCourseMeta {
  moduleId: ModuleId
  group: CourseGroupKey
  orderCode: string
  railLabel: string
  navTitle: string
  fullTitle: string
  oneLineDesc: string
  levelTag: string
  countBadge: string
  thumbSrc: string
  linkedPreviewStep?: LinkedStepKey
  sections: CourseCurriculumSection[]
}

export const COURSE_GROUP_HEADERS: Array<{
  key: CourseGroupKey
  codeLabel: string
  jaLabel: string
}> = [
  {
    key: 'parallel-voca',
    codeLabel: 'VOCA & PRE-STUDY',
    jaLabel: '実戦ボカ（自然場面図鑑18編 ＆ コース予習）',
  },
  {
    key: 'start-here',
    codeLabel: 'START HERE',
    jaLabel: '超入門・基礎（01〜02）',
  },
  {
    key: 'step-up',
    codeLabel: 'STEP UP',
    jaLabel: '実践会話・文型・ドラマ（03〜05）',
  },
]

export const STUDIO_COURSES: StudioCourseMeta[] = [
  {
    moduleId: 'real-voca',
    group: 'parallel-voca',
    orderCode: 'VOCA',
    railLabel: '実戦ボカ',
    navTitle: '実戦ボカ（図鑑・予習）',
    fullTitle: '実戦ボカ（自然場面タッチ図鑑18テーマ180語 ＋ STEP連動予習524語）',
    oneLineDesc: '韓国の自然な日常風景を直接タッチして学ぶ18テーマ180語と、各コース連動の予習ボカ',
    levelTag: '常時並行・全公開',
    countBadge: '704語',
    thumbSrc: '/nb/real-voca-scenes/mart-fruits.webp',
    sections: [
      {
        id: 'voca-basic-food',
        heading: 'BASIC 1 · 韓国グルメ・買い物（6場面）',
        items: [
          { id: 'voca-b-01', code: '図鑑 01', title: '果物屋・マートの果物コーナー', ready: true, vocaTrack: 'basic', vocaBasicTopicId: 'mart-fruits' },
          { id: 'voca-b-02', code: '図鑑 02', title: 'マートの野菜・食材コーナー', ready: true, vocaTrack: 'basic', vocaBasicTopicId: 'mart-veggies' },
          { id: 'voca-b-03', code: '図鑑 03', title: '韓国カフェの注文カウンター', ready: true, vocaTrack: 'basic', vocaBasicTopicId: 'korean-cafe' },
          { id: 'voca-b-04', code: '図鑑 04', title: 'サムギョプサル食堂のテーブル', ready: true, vocaTrack: 'basic', vocaBasicTopicId: 'samgyeopsal' },
          { id: 'voca-b-05', code: '図鑑 05', title: '韓国粉食（ブンシク）店の食卓', ready: true, vocaTrack: 'basic', vocaBasicTopicId: 'bunsik' },
          { id: 'voca-b-06', code: '図鑑 06', title: '韓国コンビニの棚＆イートイン', ready: true, vocaTrack: 'basic', vocaBasicTopicId: 'convenience' },
        ],
      },
      {
        id: 'voca-basic-home',
        heading: 'BASIC 2 · 住まい・服・身体（7場面）',
        items: [
          { id: 'voca-b-07', code: '図鑑 07', title: 'ワンルームの寝室とデスク', ready: true, vocaTrack: 'basic', vocaBasicTopicId: 'bedroom' },
          { id: 'voca-b-08', code: '図鑑 08', title: 'リビングと生活家電', ready: true, vocaTrack: 'basic', vocaBasicTopicId: 'living-room' },
          { id: 'voca-b-09', code: '図鑑 09', title: 'キッチンと調理器具', ready: true, vocaTrack: 'basic', vocaBasicTopicId: 'kitchen' },
          { id: 'voca-b-10', code: '図鑑 10', title: '浴室と洗面台', ready: true, vocaTrack: 'basic', vocaBasicTopicId: 'bathroom' },
          { id: 'voca-b-11', code: '図鑑 11', title: 'クローゼットと毎日の服', ready: true, vocaTrack: 'basic', vocaBasicTopicId: 'fashion' },
          { id: 'voca-b-12', code: '図鑑 12', title: '玄関と外出の持ち物', ready: true, vocaTrack: 'basic', vocaBasicTopicId: 'entryway-items' },
          { id: 'voca-b-13', code: '図鑑 13', title: '顔と身体のパーツ', ready: true, vocaTrack: 'basic', vocaBasicTopicId: 'body-parts' },
        ],
      },
      {
        id: 'voca-basic-seoul',
        heading: 'BASIC 3 · ソウル交通・街・空港（5場面）',
        items: [
          { id: 'voca-b-14', code: '図鑑 14', title: 'ソウル地下鉄駅の改札・構内', ready: true, vocaTrack: 'basic', vocaBasicTopicId: 'seoul-subway' },
          { id: 'voca-b-15', code: '図鑑 15', title: 'ソウルの街角とバス停', ready: true, vocaTrack: 'basic', vocaBasicTopicId: 'seoul-street' },
          { id: 'voca-b-16', code: '図鑑 16', title: 'K-ビューティー店舗のコスメ棚', ready: true, vocaTrack: 'basic', vocaBasicTopicId: 'k-beauty' },
          { id: 'voca-b-17', code: '図鑑 17', title: '韓国の薬局と常備薬', ready: true, vocaTrack: 'basic', vocaBasicTopicId: 'pharmacy' },
          { id: 'voca-b-18', code: '図鑑 18', title: '空港の出発ロビーと旅行荷物', ready: true, vocaTrack: 'basic', vocaBasicTopicId: 'airport' },
        ],
      },
      {
        id: 'voca-step-linked',
        heading: 'PRE-STUDY · 各コース連動予習（全524語）',
        items: [
          { id: 'voca-link-ani', code: '02予習', title: 'アニメドラマ EP01〜12（192語）', ready: true, vocaTrack: 'step-linked', vocaLinkedStep: 'ani-drama' },
          { id: 'voca-link-trv', code: '03予習', title: '旅行会話 EP01〜10（60語）', ready: true, vocaTrack: 'step-linked', vocaLinkedStep: 'travel-roleplay' },
          { id: 'voca-link-grm', code: '04予習', title: 'コア文型 全24課（80語）', ready: true, vocaTrack: 'step-linked', vocaLinkedStep: 'grammar-scene' },
          { id: 'voca-link-kd', code: '05予習', title: '実写K-ドラマ EP01〜12（192語）', ready: true, vocaTrack: 'step-linked', vocaLinkedStep: 'kdrama-nuance' },
        ],
      },
    ],
  },
  {
    moduleId: 'beginner-lab',
    group: 'start-here',
    orderCode: '01',
    railLabel: '01 入門',
    navTitle: 'ハングル入門ルーム',
    fullTitle: 'ハングル入門・初級専用ルーム（全12課・音声講義＆原稿用紙筆順）',
    oneLineDesc: '文字・発音変化から助詞・2種類の数字・아요/어요活用まで全12課で基礎を完全制覇',
    levelTag: '全12課 完成',
    countBadge: '全12課',
    thumbSrc: '/nb/hero/hero-beginner-hangul.webp',
    sections: [
      {
        id: 'beg-part1',
        heading: 'PART 1 · 文字と発音（01〜06課）',
        items: [
          { id: 'beg-01', code: '01課', title: 'ハングルのしくみ＆基本母音10字', ready: true, beginnerSub: 'beg-01' },
          { id: 'beg-02', code: '02課', title: '基本子音10字と音節組み立て', ready: true, beginnerSub: 'beg-02' },
          { id: 'beg-03', code: '03課', title: '激音・濃音・複合母音マスター', ready: true, beginnerSub: 'beg-03' },
          { id: 'beg-04', code: '04課', title: 'パッチム7代表音パーフェクト区分', ready: true, beginnerSub: 'beg-04' },
          { id: 'beg-05', code: '05課', title: '耳が開く！発音変化4大ルール', ready: true, beginnerSub: 'beg-05' },
          { id: 'beg-06', code: '06課', title: 'ソウル街角の看板・メニュー解読', ready: true, beginnerSub: 'beg-06' },
        ],
      },
      {
        id: 'beg-part2',
        heading: 'PART 2 · 会話の基礎骨格（07〜12課）',
        items: [
          { id: 'beg-07', code: '07課', title: '이에요/예요 と指示語（これ・それ）', ready: true, beginnerSub: 'beg-07' },
          { id: 'beg-08', code: '08課', title: 'パッチムで変わる必須助詞（は・が・を）', ready: true, beginnerSub: 'beg-08' },
          { id: 'beg-09', code: '09課', title: '場所と存在（에/에서・있어요/없어요）', ready: true, beginnerSub: 'beg-09' },
          { id: 'beg-10', code: '10課', title: '2種類の数字と単位（하나 vs 일）', ready: true, beginnerSub: 'beg-10' },
          { id: 'beg-11', code: '11課', title: '現在形 아요/어요/해요 と ㅂ不規則', ready: true, beginnerSub: 'beg-11' },
          { id: 'beg-12', code: '12課', title: 'お願い・過去・未来・否定（総仕上げ）', ready: true, beginnerSub: 'beg-12' },
        ],
      },
    ],
  },
  {
    moduleId: 'ani-drama',
    group: 'start-here',
    orderCode: '02',
    railLabel: '02 アニメ',
    navTitle: '初心者アニメドラマ',
    fullTitle: '初心者専用アニメドラマ『ハナのソウル暮らし』（全12話 完成）',
    oneLineDesc: '文を作る前に丸ごと覚える！韓国人が毎日使う定番挨拶・注文・日常会話（全12話）',
    levelTag: '全12話 完成',
    countBadge: '全12話',
    thumbSrc: '/ani-drama/hana-ep01/poster.jpg',
    linkedPreviewStep: 'ani-drama',
    sections: [
      {
        id: 'ani-part1',
        heading: 'PART A · 一日の挨拶と注文（EP 01〜04）',
        items: [
          { id: 'ani-ep01', code: 'EP 01', title: '初出勤の朝とカフェ注文', ready: true },
          { id: 'ani-ep02', code: 'EP 02', title: '会社到着とはじめての挨拶', ready: true },
          { id: 'ani-ep03', code: 'EP 03', title: 'お昼休みの定番食堂注文', ready: true },
          { id: 'ani-ep04', code: 'EP 04', title: 'コンビニ会計と交通カード充電', ready: true },
        ],
      },
      {
        id: 'ani-part2',
        heading: 'PART B · 退勤・買い物・週末（EP 05〜08）',
        items: [
          { id: 'ani-ep05', code: 'EP 05', title: '退勤の挨拶と地下鉄下車', ready: true },
          { id: 'ani-ep06', code: 'EP 06', title: '近所のマートで買い物', ready: true },
          { id: 'ani-ep07', code: 'EP 07', title: '同僚と週末の約束', ready: true },
          { id: 'ani-ep08', code: 'EP 08', title: '雨の日にタクシーに乗る', ready: true },
        ],
      },
      {
        id: 'ani-part3',
        heading: 'PART C · 体調・トラブル・総復習（EP 09〜12）',
        items: [
          { id: 'ani-ep09', code: 'EP 09', title: '薬局で風邪薬と絆創膏を買う', ready: true },
          { id: 'ani-ep10', code: 'EP 10', title: 'カフェに忘れた傘を探す', ready: true },
          { id: 'ani-ep11', code: 'EP 11', title: '宅配とデリバリーを受け取る', ready: true },
          { id: 'ani-ep12', code: 'EP 12', title: 'ソウル暮らし1ヶ月・サムギョプサル乾杯', ready: true },
        ],
      },
    ],
  },
  {
    moduleId: 'travel-roleplay',
    group: 'step-up',
    orderCode: '03',
    railLabel: '03 旅行',
    navTitle: '旅行会話ロールプレイ',
    fullTitle: '旅行韓国語会話（3視点ピンポン・ロールプレイング 全10話 完成）',
    oneLineDesc: '3〜5語節の超初級フレーズで練習！聖水洞・空港・弘大・乙支路・蚕室など3視点10場面',
    levelTag: '全10話 完成',
    countBadge: '全10話',
    thumbSrc: '/nb/roleplay/ep01-seongsu-side.webp',
    linkedPreviewStep: 'travel-roleplay',
    sections: [
      {
        id: 'trv-day1',
        heading: 'DAY 1–2 · カフェ・空港・ホテル・買い物（EP 01〜05）',
        items: [
          { id: 'trv-ep01', code: 'EP 01', title: '聖水洞のセンイルカフェで注文', ready: true },
          { id: 'trv-ep02', code: 'EP 02', title: '仁川空港鉄道＆交通カードチャージ', ready: true },
          { id: 'trv-ep03', code: 'EP 03', title: 'ホテルチェックイン＆荷物預け', ready: true },
          { id: 'trv-ep04', code: 'EP 04', title: '弘大オリヤン買い物＆免税', ready: true },
          { id: 'trv-ep05', code: 'EP 05', title: '乙支路サムギョプサル食堂注文', ready: true },
        ],
      },
      {
        id: 'trv-day2-4',
        heading: 'DAY 3–4 · 推し活・市場・帰国（EP 06〜10）',
        items: [
          { id: 'trv-ep06', code: 'EP 06', title: '蚕室K-POPコンサート入場＆グッズ', ready: true },
          { id: 'trv-ep07', code: 'EP 07', title: '北村韓屋村で韓服レンタル', ready: true },
          { id: 'trv-ep08', code: 'EP 08', title: '広蔵市場の屋台グルメ', ready: true },
          { id: 'trv-ep09', code: 'EP 09', title: 'ソウルでタクシー乗車', ready: true },
          { id: 'trv-ep10', code: 'EP 10', title: '仁川空港でお土産購入＆帰国', ready: true },
        ],
      },
    ],
  },
  {
    moduleId: 'grammar-scene',
    group: 'step-up',
    orderCode: '04',
    railLabel: '04 文型',
    navTitle: 'コア文型スピーキング',
    fullTitle: '韓国語コア文型＆3カット場面描写スピーキング（全24課 完成）',
    oneLineDesc: '日常イラストと日本語を見て、韓国語の必須文型24種を自分の口で組み立てる訓練',
    levelTag: '全24課 完成',
    countBadge: '全24課',
    thumbSrc: '/nb/grammar/g01-cut3.webp',
    linkedPreviewStep: 'grammar-scene',
    sections: [
      {
        id: 'grm-ch1',
        heading: 'CHAPTER 1 · 動作・状態・試み（01〜06課）',
        items: [
          { id: 'grm-01', code: '01課', title: '〜고 있어요（動作の進行・着用）', ready: true },
          { id: 'grm-02', code: '02課', title: '〜아/어 있어요（結果状態の持続）', ready: true },
          { id: 'grm-03', code: '03課', title: '〜아/어 봤어요（経験・試み）', ready: true },
          { id: 'grm-04', code: '04課', title: '〜아/어 주세요（丁寧な依頼）', ready: true },
          { id: 'grm-05', code: '05課', title: '〜고 싶어요 / 〜고 싶어해요（願望）', ready: true },
          { id: 'grm-06', code: '06課', title: '〜(으)ㄹ게요 / 〜(으)ㄹ까요?（約束・提案）', ready: true },
        ],
      },
      {
        id: 'grm-ch2',
        heading: 'CHAPTER 2 · 意図・可能・義務（07〜12課）',
        items: [
          { id: 'grm-07', code: '07課', title: '〜(으)려고 해요（意図・計画）', ready: true },
          { id: 'grm-08', code: '08課', title: '〜기로 했어요（決定・約束）', ready: true },
          { id: 'grm-09', code: '09課', title: '〜(으)ㄹ 수 있어요 / 없어요（可能・不可能）', ready: true },
          { id: 'grm-10', code: '10課', title: '〜아/어야 해요 / 돼요（義務・必要）', ready: true },
          { id: 'grm-11', code: '11課', title: '〜(으)면 안 돼요 / 〜아/어도 돼요（禁止・許可）', ready: true },
          { id: 'grm-12', code: '12課', title: '〜(으)ㄹ 것 같아요（推量・意見）', ready: true },
        ],
      },
      {
        id: 'grm-ch3',
        heading: 'CHAPTER 3 · 理由・条件・対比（13〜18課）',
        items: [
          { id: 'grm-13', code: '13課', title: '〜아/어서（理由・順序）', ready: true },
          { id: 'grm-14', code: '14課', title: '〜(으)니까（根拠・勧誘の理由）', ready: true },
          { id: 'grm-15', code: '15課', title: '〜(으)면（条件・仮定）', ready: true },
          { id: 'grm-16', code: '16課', title: '〜지만 / 〜는데（逆接・前置き）', ready: true },
          { id: 'grm-17', code: '17課', title: '〜기 전에 / 〜(으)ㄴ 후에（前後関係）', ready: true },
          { id: 'grm-18', code: '18課', title: '〜(으)ㄹ 때 / 〜(으)면서（時点・同時）', ready: true },
        ],
      },
      {
        id: 'grm-ch4',
        heading: 'CHAPTER 4 · 修飾・引用・実戦拡張（19〜24課）',
        items: [
          { id: 'grm-19', code: '19課', title: '〜(으)ㄴ / 〜는 / 〜(으)ㄹ + 名詞（連体修飾）', ready: true },
          { id: 'grm-20', code: '20課', title: '〜(으)ㄹ 줄 알아요 / 몰라요（方法・能力）', ready: true },
          { id: 'grm-21', code: '21課', title: '〜아/어지다 / 〜게 되다（変化・成り行き）', ready: true },
          { id: 'grm-22', code: '22課', title: '〜네요 / 〜군요（感嘆・気づき）', ready: true },
          { id: 'grm-23', code: '23課', title: '〜잖아요 / 〜거든요（共有・理由説明）', ready: true },
          { id: 'grm-24', code: '24課', title: '〜다고 해요 / 〜(으)라고 해요（間接話法）', ready: true },
        ],
      },
    ],
  },
  {
    moduleId: 'kdrama-nuance',
    group: 'step-up',
    orderCode: '05',
    railLabel: '05 ドラマ',
    navTitle: '実写K-ドラマ表現',
    fullTitle: 'よく出るK-ドラマ・日常リアル表現（35mm実写シネマ 全12話 完成）',
    oneLineDesc: '1セリフごとに場面が動く実写ドラマ映像と同期台本で、韓国人のリアル口語を完全体得',
    levelTag: '全12話 完成',
    countBadge: '全12話',
    thumbSrc: '/kdrama/ep01/poster.jpg',
    linkedPreviewStep: 'kdrama-nuance',
    sections: [
      {
        id: 'kd-part1',
        heading: 'PART 1 · 偶然と気遣い（EP 01〜04）',
        items: [
          { id: 'kd-ep01', code: 'EP 01', title: '어쩌다 보니 / 기왕 만난 김에', ready: true },
          { id: 'kd-ep02', code: 'EP 02', title: '그럴 수도 있지 / 마음 쓰지 마', ready: true },
          { id: 'kd-ep03', code: 'EP 03', title: '갈수록 태산이네 / 어쩔 수 없지', ready: true },
          { id: 'kd-ep04', code: 'EP 04', title: '눈치 보지 마 / 편하게 해', ready: true },
        ],
      },
      {
        id: 'kd-part2',
        heading: 'PART 2 · 本音と共感（EP 05〜08）',
        items: [
          { id: 'kd-ep05', code: 'EP 05', title: '설마 〜겠어? / 혹시 모르잖아', ready: true },
          { id: 'kd-ep06', code: 'EP 06', title: '솔직히 말하면 / 〜하긴 한데', ready: true },
          { id: 'kd-ep07', code: 'EP 07', title: '말 나온 김에 / 그러고 보니', ready: true },
          { id: 'kd-ep08', code: 'EP 08', title: '다행이다 / 큰일 날 뻔했네', ready: true },
        ],
      },
      {
        id: 'kd-part3',
        heading: 'PART 3 · 駆け引きと決意（EP 09〜12）',
        items: [
          { id: 'kd-ep09', code: 'EP 09', title: '괜히 그랬나 봐 / 신경 쓰이네', ready: true },
          { id: 'kd-ep10', code: 'EP 10', title: '딱 봐도 / 티가 나네', ready: true },
          { id: 'kd-ep11', code: 'EP 11', title: '일단 해 보자 / 밑져야 본전이지', ready: true },
          { id: 'kd-ep12', code: 'EP 12', title: '덕분에 살았어 / 고생 많았어', ready: true },
        ],
      },
    ],
  },
]

export function getCourseMeta(moduleId: ModuleId): StudioCourseMeta {
  return STUDIO_COURSES.find((c) => c.moduleId === moduleId) ?? STUDIO_COURSES[0]
}
