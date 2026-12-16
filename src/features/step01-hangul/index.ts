import type { Lesson, Dialogue } from '../../shared/types/practice.ts'

export const course = {
  "name": "ハングル入門",
  "units": [
    "ハングルのしくみ",
    "基本母音① ㅏ・ㅓ・ㅗ・ㅜ・ㅡ・ㅣ",
    "基本母音② ㅑ・ㅕ・ㅛ・ㅠ",
    "基本子音① ㄱ・ㄴ・ㄷ・ㄹ・ㅁ",
    "基本子音② ㅂ・ㅅ・ㅇ・ㅈ・ㅎ",
    "子音と母音の組み合わせ",
    "激音 ㅋ・ㅌ・ㅍ・ㅊ",
    "濃音 ㄲ・ㄸ・ㅃ・ㅆ・ㅉ",
    "母音の組み合わせ① ㅐ・ㅔ・ㅒ・ㅖ",
    "母音の組み合わせ② ㅘ・ㅙ・ㅚ・ㅝ・ㅞ・ㅟ・ㅢ"
  ],
  "final": "自分の名前を書いて、韓国のメニューを読む"
}

export const sample: Lesson = {
  "no": 1,
  "prompt": "子音と母音を合わせよう",
  "combine": "聞こえた文字を作ろう",
  "labels": [
    "子音",
    "母音"
  ],
  "items": [
    {
      "id": 1,
      "ko": "가방",
      "ja": "かばん",
      "parts": [
        "ㄱ",
        "ㅏ"
      ],
      "answer": "가",
      "tip": "左に子音 ㄱ、右に母音 ㅏ。「가」は「カ」に近い音です。"
    },
    {
      "id": 2,
      "ko": "나무",
      "ja": "木",
      "parts": [
        "ㄴ",
        "ㅏ"
      ],
      "answer": "나",
      "tip": "左の子音を ㄴ に替えると「나」。「ナ」に近い音です。"
    }
  ]
}

export const dialogue: Dialogue = {
  "letters": [
    "ㄱ",
    "ㅏ",
    "가",
    "ㄴ",
    "나"
  ],
  "first": "가",
  "scene": "友だちと",
  "prompt": [
    "누가 가?",
    "誰が行く？",
    "ヌガ カ？"
  ],
  "reply": [
    "나!",
    "私！",
    "ナ！"
  ],
  "highlight": "나"
}
