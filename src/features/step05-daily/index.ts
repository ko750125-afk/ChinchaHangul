import type { Lesson, Dialogue } from '../../shared/types/practice.ts'

export const course = {
  "name": "数字と日常生活",
  "units": [
    "漢数詞",
    "固有数詞",
    "数と助数詞",
    "時刻",
    "日付と曜日",
    "年齢と誕生日",
    "値段と支払い",
    "〜から〜まで",
    "位置と方向",
    "日本語に似た漢字語"
  ],
  "final": "カフェで注文して、待ち合わせの時間を決める"
}

export const sample: Lesson = {
  "no": 43,
  "prompt": "飲み物を数えよう",
  "combine": "飲み物と数を並べよう",
  "labels": [
    "飲み物",
    "数",
    "単位"
  ],
  "items": [
    {
      "id": 9,
      "ko": "차",
      "ja": "お茶",
      "parts": [
        "차",
        "한",
        "잔"
      ],
      "answer": "차 한 잔",
      "tip": "飲み物を数えるときは 잔（杯）。「一杯」は 하나 が 한 に変わって 한 잔。"
    },
    {
      "id": 10,
      "ko": "라떼",
      "ja": "ラテ",
      "parts": [
        "라떼",
        "두",
        "잔"
      ],
      "answer": "라떼 두 잔",
      "tip": "「二杯」は 둘 が 두 に変わって 두 잔。飲み物の後ろに置きます。"
    }
  ]
}

export const dialogue: Dialogue = {
  "letters": [
    "한",
    "두",
    "잔"
  ],
  "first": "한",
  "scene": "カフェで",
  "prompt": [
    "주문하시겠어요?",
    "ご注文はお決まりですか？",
    "チュムンハシゲッソヨ？"
  ],
  "reply": [
    "차 한 잔 주세요.",
    "お茶を一杯ください。",
    "チャ ハン ジャン ジュセヨ。"
  ],
  "highlight": "한 잔"
}
