import type { Lesson, Dialogue } from '../../shared/types/practice.ts'

export const course = {
  "name": "動詞と形容詞",
  "units": [
    "基本形と語幹",
    "よく使う動詞",
    "よく使う形容詞",
    "かしこまった言い方",
    "ヘヨ体の作り方",
    "ヘヨ体の縮約",
    "目的語を示す 을・를",
    "場所と移動",
    "しない・〜くない",
    "過去のこと"
  ],
  "final": "一日の流れと昨日の出来事を話す"
}

export const sample: Lesson = {
  "no": 35,
  "prompt": "丁寧な言い方に変えよう",
  "combine": "ヘヨ体を作ろう",
  "labels": [
    "語幹",
    "語尾"
  ],
  "items": [
    {
      "id": 7,
      "ko": "앉다",
      "ja": "座る",
      "parts": [
        "앉",
        "아요"
      ],
      "answer": "앉아요",
      "tip": "다 を取って、最後の母音が ㅏ・ㅗ なら 아요。「座ります」と言えます。"
    },
    {
      "id": 8,
      "ko": "먹다",
      "ja": "食べる",
      "parts": [
        "먹",
        "어요"
      ],
      "answer": "먹어요",
      "tip": "먹 の母音は ㅓ なので 어요 をつけます。「食べます」という意味です。"
    }
  ]
}

export const dialogue: Dialogue = {
  "letters": [
    "먹",
    "어",
    "요"
  ],
  "first": "먹",
  "scene": "お昼の電話",
  "prompt": [
    "지금 뭐 해요?",
    "今、何をしていますか？",
    "チグム ムォ ヘヨ？"
  ],
  "reply": [
    "밥 먹어요.",
    "ご飯を食べています。",
    "パム モゴヨ。"
  ],
  "highlight": "먹어요"
}
