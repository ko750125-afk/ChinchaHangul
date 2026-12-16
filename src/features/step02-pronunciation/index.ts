import type { Lesson, Dialogue } from '../../shared/types/practice.ts'

export const course = {
  "name": "パッチムと発音",
  "units": [
    "パッチムのしくみ",
    "パッチム① ㄴ・ㄹ・ㅁ・ㅇ",
    "パッチム② ㄱ・ㄷ・ㅂ",
    "二重パッチム",
    "어 と 오、으 と 우",
    "平音・激音・濃音",
    "連音化",
    "子音同化（鼻音化・流音化）",
    "濃音化と激音化",
    "口蓋音化と ㅎ の脱落"
  ],
  "final": "看板や駅名を読んで、聞き取った音を書く"
}

export const sample: Lesson = {
  "no": 11,
  "prompt": "下に子音を足そう",
  "combine": "パッチムを組み合わせよう",
  "labels": [
    "もとの文字",
    "パッチム"
  ],
  "items": [
    {
      "id": 3,
      "ko": "물",
      "ja": "水",
      "parts": [
        "무",
        "ㄹ"
      ],
      "answer": "물",
      "tip": "무 の下に ㄹ を入れて「물」。舌先を上の歯ぐきにつけて止めます。"
    },
    {
      "id": 4,
      "ko": "문",
      "ja": "ドア",
      "parts": [
        "무",
        "ㄴ"
      ],
      "answer": "문",
      "tip": "下の子音を ㄴ に替えて「문」。鼻に音を抜いて終えます。"
    }
  ]
}

export const dialogue: Dialogue = {
  "letters": [
    "무",
    "ㄹ",
    "물",
    "ㄴ",
    "문"
  ],
  "first": "물",
  "scene": "レストランで",
  "prompt": [
    "뭐 드릴까요?",
    "何をお持ちしましょうか？",
    "ムォ トゥリルッカヨ？"
  ],
  "reply": [
    "물 주세요.",
    "お水をください。",
    "ムル ジュセヨ。"
  ],
  "highlight": "물"
}
