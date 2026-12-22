import type { Lesson, Dialogue } from '../../shared/types/practice.ts'

export const course = {
  "name": "基本の単語と文法",
  "units": [
    "あいさつとお礼",
    "日本語と韓国語の語順",
    "自己紹介",
    "質問と返事",
    "名詞の否定",
    "ふだんの丁寧語",
    "これ・それ・あれ",
    "誰・何・どこ・いつ",
    "あります・ありません",
    "家族と身近な人"
  ],
  "final": "自分と家族を紹介する"
}

export const sample: Lesson = {
  "no": 23,
  "prompt": "職業を伝えよう",
  "combine": "自己紹介を作ろう",
  "labels": [
    "私は",
    "職業",
    "です"
  ],
  "items": [
    {
      "id": 5,
      "ko": "학생",
      "ja": "学生",
      "parts": [
        "저는",
        "학생",
        "입니다"
      ],
      "answer": "저는 학생입니다.",
      "tip": "「저는」は「私は」。職業のあとに「입니다」をつけて丁寧に伝えます。"
    },
    {
      "id": 6,
      "ko": "회사원",
      "ja": "会社員",
      "parts": [
        "저는",
        "회사원",
        "입니다"
      ],
      "answer": "저는 회사원입니다.",
      "tip": "「학생」を「회사원」に替えると「私は会社員です」になります。"
    }
  ]
}

export const dialogue: Dialogue = {
  "letters": [
    "학",
    "생"
  ],
  "first": "학",
  "scene": "初めての自己紹介",
  "prompt": [
    "직업이 뭐예요?",
    "お仕事は何ですか？",
    "チゴビ ムォイェヨ？"
  ],
  "reply": [
    "저는 학생입니다.",
    "私は学生です。",
    "チョヌン ハクセンイムニダ。"
  ],
  "highlight": "학생"
}
