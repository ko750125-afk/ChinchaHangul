import type { SpokenLine } from './scenes.ts'

// Each 200 × 200 path is a single pen movement shared by the animated
// example and the matcher. Give compact vowels and final consonants room.
export const strokes = {
  'ㄱ': ['M47 51 Q94 51 145 49 Q153 49 153 57 L152 153'],
  'ㅏ': ['M84 27 Q85 96 83 173','M85 94 Q111 94 142 92'],
  '가': ['M29 54 Q55 54 90 51 Q98 50 97 59 Q92 111 33 145','M137 26 Q138 98 136 174','M138 92 Q155 92 175 90'],
  'ㄴ': ['M48 46 L48 144 Q48 152 56 152 Q107 152 155 149'],
  '나': ['M31 52 Q32 86 31 132 Q31 142 41 142 Q74 141 108 134','M137 26 Q138 97 136 174','M138 92 Q155 92 175 90'],
  '무': ['M54 34 L55 93','M54 34 Q95 34 139 32 Q146 32 146 39 L144 91','M55 93 Q100 92 144 91','M22 121 Q105 121 178 118','M100 122 L99 175'],
  'ㄹ': ['M50 44 Q95 44 144 42 Q152 42 152 50 L151 99','M51 101 Q95 101 151 99','M51 101 L51 151 Q51 159 59 159 Q108 159 156 156'],
  '물': ['M57 22 L58 61','M57 22 Q95 22 136 21 Q143 21 143 27 L142 60','M58 61 L142 60','M23 82 Q100 82 177 80','M100 82 L99 104','M53 120 Q94 120 140 118 Q147 118 147 124 L146 146','M54 147 L146 146','M54 147 L54 170 Q54 176 60 176 Q102 176 151 174'],
  '문': ['M56 25 L57 71','M56 25 Q96 25 137 23 Q144 23 144 30 L143 69','M57 71 L143 69','M23 96 Q107 96 177 93','M100 96 L99 137','M51 122 L51 163 Q51 171 59 171 Q101 171 151 169'],
  '학': ['M48 23 Q69 23 86 22','M25 45 Q65 45 111 43','M68 60 C28 60 28 104 67 104 C107 104 108 60 68 60','M136 24 L135 110','M136 66 L172 64','M48 130 Q92 130 130 128 Q137 128 137 135 L136 176'],
  '생': ['M65 32 Q61 72 23 98','M55 66 Q72 80 89 94','M109 30 L108 105','M110 63 L153 61','M154 24 Q155 73 153 110','M102 121 C42 121 41 176 101 176 C161 176 162 121 102 121'],
  '먹': ['M29 39 L30 99','M29 39 Q55 39 81 37 Q88 37 88 44 L87 97','M30 99 Q56 99 87 97','M107 68 L147 66','M148 24 Q149 64 147 111','M47 131 Q104 131 140 129 Q147 129 147 136 L146 176'],
  '어': ['M64 53 C17 53 16 144 63 144 C111 144 112 53 64 53','M101 95 L147 93','M148 26 Q149 104 147 174'],
  '요': ['M101 29 C41 29 40 103 99 103 C159 103 161 29 101 29','M69 123 L69 159','M132 122 L131 158','M22 160 Q96 160 178 157'],
  '한': ['M48 23 Q69 23 86 22','M25 45 Q65 45 111 43','M68 60 C28 60 28 104 67 104 C107 104 108 60 68 60','M136 24 Q137 90 135 132','M136 66 L172 64','M52 126 L52 164 Q52 172 60 172 Q103 172 146 169'],
  '잔': ['M27 39 Q60 39 94 36 Q102 36 99 44 Q80 89 24 109','M77 76 Q92 91 111 104','M137 24 Q138 80 136 132','M138 69 L173 67','M52 126 L52 164 Q52 172 60 172 Q103 172 146 169'],
  '두': ['M55 36 Q100 36 144 33','M55 36 L55 85 Q55 93 63 93 Q109 93 148 90','M22 121 Q101 121 178 118','M100 121 L99 175'],
  '주': ['M51 33 Q99 33 141 30 Q150 30 145 38 Q118 80 40 98','M111 69 Q134 81 161 93','M22 122 Q105 122 178 119','M100 122 L99 175'],
  '세': ['M65 45 Q61 106 23 145','M53 95 Q72 118 92 140','M82 87 L114 85','M115 34 L114 163','M156 26 Q157 100 155 173'],
} as const
export type Letter = keyof typeof strokes
export function guideWidth(letter:Letter){
  const count=strokes[letter].length
  return count<4 ? 16 : count<6 ? 15 : 13
}
export const letters=Object.keys(strokes) as Letter[]
const names:Partial<Record<Letter,string>>={'ㄱ':'기역','ㄴ':'니은','ㄹ':'리을','ㅏ':'아'}
export const spokenName=(letter:Letter)=>names[letter] ?? letter
export const letterId=(letter:Letter)=>letter.codePointAt(0)!

type Dialogue = {
  letters: Letter[]
  first: Letter
  scene: string
  prompt: SpokenLine
  reply: SpokenLine
  highlight: string
}

export const practice:Record<number,Dialogue> = {
  1:{letters:['ㄱ','ㅏ','가','ㄴ','나'], first:'가', scene:'友だちと',
    prompt:['누가 가?','誰が行く？','ヌガ カ？'], reply:['나!','私！','ナ！'],highlight:'나'},
  11:{letters:['무','ㄹ','물','ㄴ','문'], first:'물', scene:'レストランで',
    prompt:['뭐 드릴까요?','何をお持ちしましょうか？','ムォ トゥリルッカヨ？'], reply:['물 주세요.','お水をください。','ムル ジュセヨ。'],highlight:'물'},
  23:{letters:['학','생'], first:'학', scene:'初めての自己紹介',
    prompt:['직업이 뭐예요?','お仕事は何ですか？','チゴビ ムォエヨ？'], reply:['저는 학생입니다.','私は学生です。','チョヌン ハクセンイムニダ。'],highlight:'학생'},
  35:{letters:['먹','어','요'], first:'먹', scene:'お昼の電話',
    prompt:['지금 뭐 해요?','今、何をしていますか？','チグム ムォ ヘヨ？'], reply:['밥 먹어요.','ご飯を食べています。','パム モゴヨ。'],highlight:'먹어요'},
  43:{letters:['한','두','잔'], first:'한', scene:'カフェで',
    prompt:['주문하시겠어요?','ご注文はお決まりですか？','チュムンハシゲッソヨ？'],reply:['차 한 잔 주세요.','お茶を一杯ください。','チャ ハン ジャン ジュセヨ。'],highlight:'한 잔'},
  56:{letters:['주','세','요'], first:'주', scene:'パン屋さんで',
    prompt:['드시고 가세요?','店内でお召し上がりですか？','トゥシゴ カセヨ？'],reply:['아니요, 포장해 주세요.','いいえ、持ち帰りでお願いします。','アニヨ、ポジャンヘ ジュセヨ。'],highlight:'포장해 주세요'},
}

export const newClips:Record<string,string> = Object.fromEntries([
  ...letters.map(letter=>['letter-'+letterId(letter),spokenName(letter)]),
  ...Object.entries(practice).flatMap(([no,d])=>[
    ['prompt-'+no,d.prompt[0]],['reply-'+no,d.reply[0]]
  ])
])
