# -*- coding: utf-8 -*-
"""
Master Spec for COURSE 04: コア文型スピーキング (02課 ~ 24課)
- 4 Chapters x 6 Lessons = 24 Lessons total (01課 preserved in grammar-lessons.ts, 02~24課 built here)
- 3 visual scene sentences + 2 extra examples per lesson
- 100% natural modern Korean daily speech + accurate Japanese grammar explanations
- ZERO text/letters inside image prompts
"""

CHAPTER_META = [
    {"id": 1, "label": "Chapter 01 · 動作・状態・試み", "range": (1, 6), "thumb": "/nb/grammar/g02-cut1.webp"},
    {"id": 2, "label": "Chapter 02 · 意図・可能・義務", "range": (7, 12), "thumb": "/nb/grammar/g07-cut1.webp"},
    {"id": 3, "label": "Chapter 03 · 理由・条件・対比", "range": (13, 18), "thumb": "/nb/grammar/g13-cut1.webp"},
    {"id": 4, "label": "Chapter 04 · 修飾・引用・実戦拡張", "range": (19, 24), "thumb": "/nb/grammar/g19-cut1.webp"},
]

GRAMMAR_LESSONS_02_24 = [
    # =========================================================================
    # CHAPTER 1 · 動作・状態・試み (02〜06課)
    # =========================================================================
    {
        "id": 2,
        "chapterId": 1,
        "levelLabel": "TOPIK I〜II（初中級）",
        "chapterLabel": "Chapter 01 · 動作・状態・試み",
        "tabTitle": "02. 〜아/어 있어요（結果状態の持続）",
        "cleanPattern": "自動詞語幹 + 아/어 있어요",
        "grammarNameJa": "動作が完了した後の状態が続いている（〜ている）",
        "connectRuleJa": "陽母音(ㅏ/ㅗ)語幹には【아 있어요】、それ以外は【어 있어요】、하다動詞は【해 있어요】を接続（例：앉다 → 앉아 있어요 / 열리다 → 열려 있어요）",
        "summaryJa": "「座っている」「立っている」「ドアが開いている」「花が咲いている」など、動作が終わった後の状態がそのまま続いているときに使う必須文型です。",
        "nuancePointsJa": [
            "目的語（을/를）を取らない自動詞・受身動詞（앉다 座る・서다 立つ・열리다 開く・켜지다 つく・피다 咲く）とセットで使います。",
            "日本語は「読んでいる（進行）」も「座っている（状態）」も全部「〜ている」ですが、韓国語では進行は「-고 있어요」、姿勢や変化後の状態の持続は「-아/어 있어요」と明確に分けます。",
        ],
        "cautionJa": [
            "❌ 誤用例：「문이 열고 있어요」は不自然。ドアが開いた状態なら受身動詞を使って「문이 열려 있어요」と言います。",
            "⭕ 姿勢の定番：「의자에 앉아 있어요（椅子に座っています）」「문 앞에 서 있어요（ドアの前に立っています）」。",
        ],
        "extraExamples": [
            {"ko": "카페 문이 활짝 열려 있어요.", "kana": "カペ ムニ ファルッチャク ヨルリョ イッソヨ。", "ja": "カフェのドアが大きく開いています。"},
            {"ko": "거실 불이 아직 켜져 있어요.", "kana": "コシル プリ アジク キョジョ イッソヨ。", "ja": "リビングの電気がまだついています。"},
        ],
        "sentences": [
            {
                "id": 1,
                "japanesePrompt": "猫が暖かい窓辺に座っています。",
                "koreanAnswer": "고양이가 따뜻한 창가에 앉아 있어요.",
                "kanaReading": "コヤンイガ タットゥタン チャンッカエ アンジャ イッソヨ。",
                "imgPrompt": "Warm sunlit Korean apartment window sill, a cute ginger tabby cat sitting peacefully curled on a wooden ledge with soft morning sunlight and green potted plants.",
                "words": [
                    {"ko": "고양이", "kana": "コヤンイ", "ja": "猫"},
                    {"ko": "창가", "kana": "チャンッカ", "ja": "窓辺"},
                    {"ko": "앉아 있어요", "kana": "アンジャ イッソヨ", "ja": "座っています"},
                ],
            },
            {
                "id": 2,
                "japanesePrompt": "公園の桜がきれいに咲いています。",
                "koreanAnswer": "공원에 벚꽃이 예쁘게 피어 있어요.",
                "kanaReading": "コンウォネ ポッコチ イェップゲ ピオ イッソヨ。",
                "imgPrompt": "Beautiful spring Seoul riverside park lined with blooming pale pink cherry blossom trees under a clear blue sky, sunlit walking path with petals drifting.",
                "words": [
                    {"ko": "벚꽃", "kana": "ポッコッ", "ja": "桜"},
                    {"ko": "예쁘게", "kana": "イェップゲ", "ja": "きれいに"},
                    {"ko": "피어 있어요", "kana": "ピオ イッソヨ", "ja": "咲いています"},
                ],
            },
            {
                "id": 3,
                "japanesePrompt": "友だちが駅の出口の前に立っています。",
                "koreanAnswer": "친구가 역 출구 앞에 서 있어요.",
                "kanaReading": "チングガ ヨク チュルグ アペ ソ イッソヨ。",
                "imgPrompt": "Sunny Seoul neighborhood subway exit entrance, a friendly young Korean woman in a cream cardigan standing cheerfully waiting near the steps.",
                "words": [
                    {"ko": "역 출구", "kana": "ヨク チュルグ", "ja": "駅の出口"},
                    {"ko": "앞에", "kana": "アペ", "ja": "前に"},
                    {"ko": "서 있어요", "kana": "ソ イッソヨ", "ja": "立っています"},
                ],
            },
        ],
    },
    {
        "id": 3,
        "chapterId": 1,
        "levelLabel": "TOPIK I〜II（初中級）",
        "chapterLabel": "Chapter 01 · 動作・状態・試み",
        "tabTitle": "03. 〜아/어 봤어요（経験・試み）",
        "cleanPattern": "動詞語幹 + 아/어 봤어요",
        "grammarNameJa": "〜してみました・〜したことがあります（試みと経験）",
        "connectRuleJa": "陽母音(ㅏ/ㅗ)は【아 봤어요】、その他は【어 봤어요】、하다は【해 봤어요】（例：먹다 → 먹어 봤어요 / 가다 → 가 봤어요）",
        "summaryJa": "「食べてみました」「行ってみました」「着てみました」のように、試しにやってみたことや過去の経験を話すときに毎日使う超頻出表現です。",
        "nuancePointsJa": [
            "現在・提案なら「〜아/어 보세요（〜してみてください）」、過去なら「〜아/어 봤어요（〜してみました／したことがあります）」になります。",
            "「〜아/어 본 적이 있어요」よりも会話では短くて自然な「〜아/어 봤어요」が圧倒的によく使われます。",
        ],
        "cautionJa": [
            "❌ 誤用例：「보다（見る）」にそのまま重ねる「보아 봤어요」は不自然なので、映画を見た経験なら「그 영화 봤어요?」とシンプルに言います。",
            "⭕ 旅行トーク最強フレーズ：「부산에 가 봤어요?（釜山に行ったことありますか？）」「네, 작년에 가 봤어요!（はい、昨年行ってみました！）」。",
        ],
        "extraExamples": [
            {"ko": "제주도에 한 번 가 봤어요.", "kana": "チェジュドエ ハン ボン カ パッソヨ。", "ja": "済州島に一度行ってみました。"},
            {"ko": "이 옷을 한번 입어 봤어요.", "kana": "イ オスル ハンボン イボ パッソヨ。", "ja": "この服を一度試着してみました。"},
        ],
        "sentences": [
            {
                "id": 1,
                "japanesePrompt": "市場で辛いトッポッキを食べてみました。",
                "koreanAnswer": "시장에서 매운 떡볶이를 먹어 봤어요.",
                "kanaReading": "シジャンエソ メウン ットッポッキルル モゴ パッソヨ。",
                "imgPrompt": "Lively warm Korean traditional street food market stall, a smiling young woman tasting glossy red tteokbokki from a small paper cup with a wooden skewer.",
                "words": [
                    {"ko": "시장", "kana": "シジャン", "ja": "市場"},
                    {"ko": "매운 떡볶이", "kana": "メウン ットッポッキ", "ja": "辛いトッポッキ"},
                    {"ko": "먹어 봤어요", "kana": "モゴ パッソヨ", "ja": "食べてみました"},
                ],
            },
            {
                "id": 2,
                "japanesePrompt": "景福宮で韓服を着てみました。",
                "koreanAnswer": "경복궁에서 한복을 입어 봤어요.",
                "kanaReading": "キョンボックンエソ ハンボグル イボ パッソヨ。",
                "imgPrompt": "Sunny traditional Korean palace courtyard with colorful wooden eaves, a cheerful young woman wearing a pastel pink and ivory hanbok smiling brightly.",
                "words": [
                    {"ko": "경복궁", "kana": "キョンボックン", "ja": "景福宮"},
                    {"ko": "한복", "kana": "ハンボク", "ja": "韓服"},
                    {"ko": "입어 봤어요", "kana": "イボ パッソヨ", "ja": "着てみました"},
                ],
            },
            {
                "id": 3,
                "japanesePrompt": "家で初めてキムチチゲを作ってみました。",
                "koreanAnswer": "집에서 처음으로 김치찌개를 만들어 봤어요.",
                "kanaReading": "チベソ チョウムロ キムチッチゲルル マンドゥロ パッソヨ。",
                "imgPrompt": "Cozy modern Korean home kitchen, a happy young man in a beige apron smiling proudly next to a bubbling earthen pot of homemade kimchi jjigae on the stove.",
                "words": [
                    {"ko": "처음으로", "kana": "チョウムロ", "ja": "初めて"},
                    {"ko": "김치찌개", "kana": "キムチッチゲ", "ja": "キムチチゲ"},
                    {"ko": "만들어 봤어요", "kana": "マンドゥロ パッソヨ", "ja": "作ってみました"},
                ],
            },
        ],
    },
    {
        "id": 4,
        "chapterId": 1,
        "levelLabel": "TOPIK I〜II（初中級）",
        "chapterLabel": "Chapter 01 · 動作・状態・試み",
        "tabTitle": "04. 〜아/어 주세요（丁寧な依頼）",
        "cleanPattern": "動詞語幹 + 아/어 주세요",
        "grammarNameJa": "〜してください（お願い・依頼の基本）",
        "connectRuleJa": "陽母音は【아 주세요】、その他は【어 주세요】、하다は【해 주세요】（例：찍다 → 찍어 주세요 / 돕다 → 도와주세요）",
        "summaryJa": "写真を撮ってもらう、道を教えてもらう、料理を温めてもらうなど、韓国旅行や日常で一番頼りになる丁寧なお願い文型です。",
        "nuancePointsJa": [
            "動詞の前に「좀（ちょっと）」を入れると「사진 좀 찍어 주세요」のように柔らかく親しみやすい響きになります。",
            "さらに丁寧に頼みたいときは「〜아/어 주실 수 있어요?（〜していただけますか？）」にレベルアップできます。",
        ],
        "cautionJa": [
            "❌ 誤用例：「도와 주세요」のように ㅂ変則動詞は「돕다 → 도와주세요」と活用に注意！",
            "⭕ 定番リクエスト：「덜 맵게 해 주세요（辛さ控えめにしてください）」「포장해 주세요（テイクアウトにしてください）」。",
        ],
        "extraExamples": [
            {"ko": "천천히 말씀해 주세요.", "kana": "チョンチョニ マルスムヘ ジュセヨ。", "ja": "ゆっくり話してください。"},
            {"ko": "이거 포장해 주세요.", "kana": "イゴ ポジャンヘ ジュセヨ。", "ja": "これをお持ち帰り用に包んでください。"},
        ],
        "sentences": [
            {
                "id": 1,
                "japanesePrompt": "すみません、ここで写真を1枚撮ってください。",
                "koreanAnswer": "저기요, 여기서 사진 한 장만 찍어 주세요.",
                "kanaReading": "チョギヨ、ヨギソ サジン ハン ジャンマン ッチゴ ジュセヨ。",
                "imgPrompt": "Sunny scenic Seoul Namsan tower overlook, a smiling young couple politely handing a smartphone to a friendly passerby to take their photo.",
                "words": [
                    {"ko": "한 장만", "kana": "ハン ジャンマン", "ja": "1枚だけ"},
                    {"ko": "찍어 주세요", "kana": "ッチゴ ジュセヨ", "ja": "撮ってください"},
                ],
            },
            {
                "id": 2,
                "japanesePrompt": "ちょっと寒いですね。窓を閉めてください。",
                "koreanAnswer": "좀 춥네요. 창문 좀 닫아 주세요.",
                "kanaReading": "チョム チュムネヨ。チャンムン チョム タダ ジュセヨ。",
                "imgPrompt": "Cozy autumn Seoul café interior, a young woman gently rubbing her arms near a large glass window while a smiling friend reaches up to close the window.",
                "words": [
                    {"ko": "좀 춥네요", "kana": "チョム チュムネヨ", "ja": "ちょっと寒いですね"},
                    {"ko": "창문", "kana": "チャンムン", "ja": "窓"},
                    {"ko": "닫아 주세요", "kana": "タダ ジュセヨ", "ja": "閉めてください"},
                ],
            },
            {
                "id": 3,
                "japanesePrompt": "このメニューを少し辛さ控えめにしてください。",
                "koreanAnswer": "이 메뉴는 덜 맵게 해 주세요.",
                "kanaReading": "イ メニュヌン トル メプケ ヘ ジュセヨ。",
                "imgPrompt": "Warm neighborhood Korean restaurant table, a smiling diner pointing gently at a colorful food table while speaking politely to a kind server in an apron.",
                "words": [
                    {"ko": "덜 맵게", "kana": "トル メプケ", "ja": "辛さ控えめに"},
                    {"ko": "해 주세요", "kana": "ヘ ジュセヨ", "ja": "してください"},
                ],
            },
        ],
    },
    {
        "id": 5,
        "chapterId": 1,
        "levelLabel": "TOPIK I〜II（初中級）",
        "chapterLabel": "Chapter 01 · 動作・状態・試み",
        "tabTitle": "05. 〜고 싶어요 / 〜고 싶어해요（願望）",
        "cleanPattern": "動詞語幹 + 고 싶어요 / 고 싶어해요",
        "grammarNameJa": "〜したいです（1・2人称） / 〜したがっています（3人称）",
        "connectRuleJa": "自分の希望を言うときや相手の希望を尋ねるときは【語幹＋고 싶어요】、主語が「彼・彼女・友だち（3人称）」なら【語幹＋고 싶어해요】を使います。",
        "summaryJa": "自分の希望を伝える「〜고 싶어요」と、第三者の希望を客観的に表す「〜고 싶어해요」の2つをセットでマスターする重要文型です。",
        "nuancePointsJa": [
            "パッチムの有無に関係なく語幹にそのまま「-고 싶어요」をつけるだけなので接続がとても簡単です。",
            "「すごく会いたい」は「너무 보고 싶어요（直訳：すごく見たいです）」と言います。",
        ],
        "cautionJa": [
            "❌ 誤用例：「민수 씨가 한국에 가고 싶어요」は主語が3人称なので不自然。「민수 씨가 한국에 가고 싶어해요」が正解！",
            "⭕ 質問するとき：「오늘 저녁에 뭐 먹고 싶어요?（今夜何を食べたいですか？）」。",
        ],
        "extraExamples": [
            {"ko": "주말에는 집에서 푹 쉬고 싶어요.", "kana": "チュマレヌン チベソ プク シィゴ シポヨ。", "ja": "週末は家でゆっくり休みたいです。"},
            {"ko": "동생이 강아지를 키우고 싶어해요.", "kana": "トンセンイ カンアジルル キウゴ シポヘヨ。", "ja": "妹（弟）が子犬を飼いたがっています。"},
        ],
        "sentences": [
            {
                "id": 1,
                "japanesePrompt": "今年の夏は海へ旅行に行きたいです。",
                "koreanAnswer": "올여름에는 바다로 여행 가고 싶어요.",
                "kanaReading": "オルヨルメヌン パダロ ヨヘン カゴ シポヨ。",
                "imgPrompt": "Bright turquoise Korean coastal beach in summer with gentle white waves, a cheerful young woman holding a straw hat looking excitedly toward the sparkling sea.",
                "words": [
                    {"ko": "올여름", "kana": "オルヨルム", "ja": "今年の夏"},
                    {"ko": "바다", "kana": "パダ", "ja": "海"},
                    {"ko": "가고 싶어요", "kana": "カゴ シポヨ", "ja": "行きたいです"},
                ],
            },
            {
                "id": 2,
                "japanesePrompt": "仕事の後で冷たいアイスコーヒーが飲みたいです。",
                "koreanAnswer": "퇴근하고 시원한 아이스커피를 마시고 싶어요.",
                "kanaReading": "テグナゴ シウォナン アイスコピルル マシゴ シポヨ。",
                "imgPrompt": "Warm golden-hour Seoul street café window, a smiling office worker holding a tall iced Americano with condensation droplets gleaming in the evening light.",
                "words": [
                    {"ko": "퇴근하고", "kana": "テグナゴ", "ja": "退勤して"},
                    {"ko": "시원한", "kana": "シウォナン", "ja": "冷たい・爽やかな"},
                    {"ko": "마시고 싶어요", "kana": "マシゴ シポヨ", "ja": "飲みたいです"},
                ],
            },
            {
                "id": 3,
                "japanesePrompt": "ジミンさんは韓国語をもっと上手に話したがっています。",
                "koreanAnswer": "지민 씨가 한국어를 더 잘하고 싶어해요.",
                "kanaReading": "チミン ッシガ ハングゴルル ト チャラゴ シポヘヨ。",
                "imgPrompt": "Cozy bright study desk with open notebooks, colorful highlighters, and a laptop, an enthusiastic young woman smiling while practicing speaking out loud.",
                "words": [
                    {"ko": "더", "kana": "ト", "ja": "もっと"},
                    {"ko": "잘하다", "kana": "チャラダ", "ja": "上手にする"},
                    {"ko": "싶어해요", "kana": "シポヘヨ", "ja": "〜したがっています（3人称）"},
                ],
            },
        ],
    },
    {
        "id": 6,
        "chapterId": 1,
        "levelLabel": "TOPIK I〜II（初中級）",
        "chapterLabel": "Chapter 01 · 動作・状態・試み",
        "tabTitle": "06. 〜(으)ㄹ게요 / 〜(으)ㄹ까요?（約束・提案）",
        "cleanPattern": "動詞語幹 + (으)ㄹ게요 / (으)ㄹ까요?",
        "grammarNameJa": "〜しますね（相手への約束・意志） / 〜しましょうか？（提案・相談）",
        "connectRuleJa": "パッチムなし（ㄹ語幹はㄹを重ねない）は【ㄹ게요 / ㄹ까요?】、パッチムありは【을게요 / 을까요?】（例：가다 → 갈게요 / 먹다 → 먹을까요?）",
        "summaryJa": "「私が先に連絡しますね（연락할게요）」「何を食べましょうか？（뭐 먹을까요?）」など、相手とやり取りする会話で1日に何度も使う黄金ペアです。",
        "nuancePointsJa": [
            "「-(으)ㄹ게요」は話し手（私）が相手を意識して「〜しますね」と約束・宣言するときに使います。",
            "「-(으)ㄹ까요?」は「一緒に〜しましょうか？」と誘ったり、「私が〜しましょうか？」と申し出るときに使います。",
        ],
        "cautionJa": [
            "❌ 誤用例：3人称を主語にして「민수 씨가 갈게요」とは言えません。「-(으)ㄹ게요」の主語は通常、話し手自身または話し手を含むグループです。",
            "⭕ 発音ポイント：「갈게요」は濃音化して [갈께요（カルッケヨ）] と発音します。",
        ],
        "extraExamples": [
            {"ko": "도착하면 바로 연락할게요.", "kana": "トチャカミョン パロ ヨルラカルッケヨ。", "ja": "着いたらすぐ連絡しますね。"},
            {"ko": "제가 무거운 짐 좀 들어 드릴까요?", "kana": "チェガ ムゴウン チム チョム トゥロ ドゥリルッカヨ？", "ja": "私が重い荷物を持ちましょうか？"},
        ],
        "sentences": [
            {
                "id": 1,
                "japanesePrompt": "今日のコーヒー代は私が出しますね。",
                "koreanAnswer": "오늘 커피는 제가 살게요.",
                "kanaReading": "オヌル コピヌン チェガ サルッケヨ。",
                "imgPrompt": "Bright cozy Seoul café counter, a cheerful young woman smiling warmly while tapping her card at the counter to treat her friend standing beside her.",
                "words": [
                    {"ko": "제가", "kana": "チェガ", "ja": "私が"},
                    {"ko": "살게요", "kana": "サルッケヨ", "ja": "買いますね・おごりますね"},
                ],
            },
            {
                "id": 2,
                "japanesePrompt": "週末に一緒に映画を見ましょうか？",
                "koreanAnswer": "주말에 같이 영화 볼까요?",
                "kanaReading": "チュマレ カチ ヨンファ ポルッカヨ？",
                "imgPrompt": "Sunny Seoul park bench, two cheerful friends chatting warmly over iced drinks, one excitedly suggesting a movie outing.",
                "words": [
                    {"ko": "같이", "kana": "カチ", "ja": "一緒に"},
                    {"ko": "영화 볼까요?", "kana": "ヨンファ ポルッカヨ？", "ja": "映画を見ましょうか？"},
                ],
            },
            {
                "id": 3,
                "japanesePrompt": "明日の朝は遅れずに早く行きますね。",
                "koreanAnswer": "내일 아침에는 늦지 않고 일찍 갈게요.",
                "kanaReading": "ネイル アチメヌン ヌッチ アンコ イルッチク カルッケヨ。",
                "imgPrompt": "Bright morning Seoul subway entrance, a smiling young office worker giving a cheerful thumbs-up gesture as morning sunlight illuminates the street.",
                "words": [
                    {"ko": "늦지 않고", "kana": "ヌッチ アンコ", "ja": "遅れずに"},
                    {"ko": "일찍", "kana": "イルッチク", "ja": "早く"},
                    {"ko": "갈게요", "kana": "カルッケヨ", "ja": "行きますね"},
                ],
            },
        ],
    },

    # =========================================================================
    # CHAPTER 2 · 意図・可能・義務 (07〜12課)
    # =========================================================================
    {
        "id": 7,
        "chapterId": 2,
        "levelLabel": "TOPIK I〜II（初中級）",
        "chapterLabel": "Chapter 02 · 意図・可能・義務",
        "tabTitle": "07. 〜(으)려고 해요（意図・計画）",
        "cleanPattern": "動詞語幹 + (으)려고 해요",
        "grammarNameJa": "〜しようと思っています（話し手の意図・計画）",
        "connectRuleJa": "パッチムなし・ㄹ語幹は【려고 해요】、パッチムありは【으려고 해요】（例：배우다 → 배우려고 해요 / 먹다 → 먹으려고 해요）",
        "summaryJa": "「これから〜しようと思っています」「休みに旅行に行こうと思っています」と、自分の計画や予定をやわらかく伝えるときに使う定番文型です。",
        "nuancePointsJa": [
            "会話では後ろの「해요」を省略して「지금 나가려고요（今出かけようと思ってます）」と短く言うのも超ネイティブ的です。",
            "「-(으)려고」だけで「〜するために」という目的節（例：한국어를 배우려고 왔어요）にも使えます。",
        ],
        "cautionJa": [
            "❌ 誤用例：「ㄹ」パッチム動詞（살다, 만들다）に「으」は入れません。「만드려고 해요（×）」ではなく「만들려고 해요（⭕）」。",
            "⭕ 近い予定トーク：「이번 주말에 뭐 하려고 해요?（今週末何をする予定ですか？）」。",
        ],
        "extraExamples": [
            {"ko": "올해부터 매일 운동하려고 해요.", "kana": "オレブト メイル ウンドンハリョゴ ヘヨ。", "ja": "今年から毎日運動しようと思っています。"},
            {"ko": "저녁에는 집에서 파스타를 만들려고 해요.", "kana": "チョニョゲヌン チベソ パスタルル マンドゥルリョゴ ヘヨ。", "ja": "夜は家でパスタを作ろうと思っています。"},
        ],
        "sentences": [
            {
                "id": 1,
                "japanesePrompt": "来月から韓国語教室に通おうと思っています。",
                "koreanAnswer": "다음 달부터 한국어 학원에 다니려고 해요.",
                "kanaReading": "タウム タルブト ハングゴ ハグォネ タニリョゴ ヘヨ。",
                "imgPrompt": "Bright cozy room with a desk calendar and neat Korean textbooks, a smiling young woman planning her study schedule happily with a pen.",
                "words": [
                    {"ko": "다음 달부터", "kana": "タウム タルブト", "ja": "来月から"},
                    {"ko": "학원", "kana": "ハグォン", "ja": "教室・塾"},
                    {"ko": "다니려고 해요", "kana": "タニリョゴ ヘヨ", "ja": "通おうと思っています"},
                ],
            },
            {
                "id": 2,
                "japanesePrompt": "連休に友だちと釜山へ行こうと思っています。",
                "koreanAnswer": "연휴에 친구랑 부산에 가려고 해요.",
                "kanaReading": "ヨニュエ チングラン プサネ カリョゴ ヘヨ。",
                "imgPrompt": "Cozy café table with a travel guidebook and a small suitcase sketch, two happy friends smiling while looking at seaside travel photos on a tablet.",
                "words": [
                    {"ko": "연휴", "kana": "ヨニュ", "ja": "連休"},
                    {"ko": "부산", "kana": "プサン", "ja": "釜山"},
                    {"ko": "가려고 해요", "kana": "カリョゴ ヘヨ", "ja": "行こうと思っています"},
                ],
            },
            {
                "id": 3,
                "japanesePrompt": "今日は早めに寝ようと思っています。",
                "koreanAnswer": "오늘은 일찍 자려고 해요.",
                "kanaReading": "オヌルン イルッチク チャリョゴ ヘヨ。",
                "imgPrompt": "Warm softly lit Korean bedroom at night with a cozy lamp, neat fluffy bedding, and a relaxed young person stretching comfortably before sleep.",
                "words": [
                    {"ko": "일찍", "kana": "イルッチク", "ja": "早めに・早く"},
                    {"ko": "자려고 해요", "kana": "チャリョゴ ヘヨ", "ja": "寝ようと思っています"},
                ],
            },
        ],
    },
    {
        "id": 8,
        "chapterId": 2,
        "levelLabel": "TOPIK I〜II（初中級）",
        "chapterLabel": "Chapter 02 · 意図・可能・義務",
        "tabTitle": "08. 〜기로 했어요（決定・約束）",
        "cleanPattern": "動詞語幹 + 기로 했어요",
        "grammarNameJa": "〜することにしました（決心・約束の決定）",
        "connectRuleJa": "パッチムの有無に関係なく【動詞の語幹 ＋ 기로 했어요】（例：만나다 → 만나기로 했어요 / 먹다 → 먹기로 했어요）",
        "summaryJa": "自分自身で決めた決心（「毎日歩くことにした」）や、友だちと決めた約束（「6時に駅で会うことにした」）を話すときに欠かせない文型です。",
        "nuancePointsJa": [
            "「-(으)려고 해요（〜しようと思っている）」より決意や約束がしっかり確定しているニュアンスです。",
            "決定済みの予定には「기로 했어요」、その場での提案には「기로 해요」を使えます。",
        ],
        "cautionJa": [
            "「내일 만나기로 해요」は「明日会うことにしましょう」、「내일 만나기로 했어요」は「明日会うことにしました」です。",
            "⭕ 定番フレーズ：「내일 다시 얘기하기로 했어요（明日また話すことにしました）」。",
        ],
        "extraExamples": [
            {"ko": "다음 주에 다 같이 등산하기로 했어요.", "kana": "タウム チュエ タ ガチ トゥンサナギロ ヘッソヨ。", "ja": "来週みんなで一緒に登山することにしました。"},
            {"ko": "이제부터 밤에 야식을 안 먹기로 했어요.", "kana": "イジェブト パメ ヤシグル アン モッキロ ヘッソヨ。", "ja": "これからは夜に夜食を食べないことにしました。"},
        ],
        "sentences": [
            {
                "id": 1,
                "japanesePrompt": "今日6時に江南駅で会うことにしました。",
                "koreanAnswer": "오늘 여섯 시에 강남역에서 만나기로 했어요.",
                "kanaReading": "オヌル ヨソッシエ カンナムニョゲソ マンナギロ ヘッソヨ。",
                "imgPrompt": "Golden-hour modern Seoul city intersection near a bright subway exit, a cheerful young woman checking her watch happily while awaiting her friend.",
                "words": [
                    {"ko": "강남역", "kana": "カンナムニョク", "ja": "江南駅"},
                    {"ko": "만나기로 했어요", "kana": "マンナギロ ヘッソヨ", "ja": "会うことにしました"},
                ],
            },
            {
                "id": 2,
                "japanesePrompt": "健康のために毎日30分歩くことにしました。",
                "koreanAnswer": "건강을 위해 매일 삼십 분씩 걷기로 했어요.",
                "kanaReading": "コンガンウル ウィヘ メイル サムシップンッシク コッキロ ヘッソヨ。",
                "imgPrompt": "Fresh sunny morning along a tree-lined Seoul riverside walking path, a smiling young man in comfortable sneakers briskly walking in the crisp sunlight.",
                "words": [
                    {"ko": "건강을 위해", "kana": "コンガンウル ウィヘ", "ja": "健康のために"},
                    {"ko": "걷기로 했어요", "kana": "コッキロ ヘッソヨ", "ja": "歩くことにしました"},
                ],
            },
            {
                "id": 3,
                "japanesePrompt": "お昼はみんなでビビンバを食べることにしました。",
                "koreanAnswer": "점심은 다 같이 비빔밥을 먹기로 했어요.",
                "kanaReading": "チョムシムン タ ガチ ピビムパブル モッキロ ヘッソヨ。",
                "imgPrompt": "Bright cozy Korean eatery table, three cheerful coworkers smiling around colorful bowls of fresh bibimbap topped with vegetables and fried eggs.",
                "words": [
                    {"ko": "다 같이", "kana": "タ ガチ", "ja": "みんなで一緒に"},
                    {"ko": "비빔밥", "kana": "ピビムパプ", "ja": "ビビンバ"},
                    {"ko": "먹기로 했어요", "kana": "モッキロ ヘッソヨ", "ja": "食べることにしました"},
                ],
            },
        ],
    },
    {
        "id": 9,
        "chapterId": 2,
        "levelLabel": "TOPIK I〜II（初中級）",
        "chapterLabel": "Chapter 02 · 意図・可能・義務",
        "tabTitle": "09. 〜(으)ㄹ 수 있어요 / 없어요（可能・不可能）",
        "cleanPattern": "動詞語幹 + (으)ㄹ 수 있어요 / 없어요",
        "grammarNameJa": "〜できます / 〜できません（能力・状況の可能・不可能）",
        "connectRuleJa": "パッチムなし（ㄹ語幹はㄹを重ねない）は【ㄹ 수 있어요】、パッチムありは【을 수 있어요】（例：하다 → 할 수 있어요 / 먹다 → 먹을 수 없어요）",
        "summaryJa": "「辛いものが食べられます」「今日は残業で行けません」など、能力や状況による可能・不可能を表す超基本文型です。",
        "nuancePointsJa": [
            "会話では「-(으)ㄹ 수 없어요」の代わりに短い「못＋動詞」（例：못 가요 行けません）も非常によく使われます。",
            "質問の「〜(으)ㄹ 수 있어요?」は「〜できますか？」と相手の能力や都合を丁寧に尋ねられます。",
        ],
        "cautionJa": [
            "❌ 誤用例：ㄷ変則動詞「듣다（聞く）」は「들을 수 있어요」、걷다は「걸을 수 있어요」に変化します。",
            "⭕ 応援フレーズ：「할 수 있어요!（できますよ！／やればできる！）」。",
        ],
        "extraExamples": [
            {"ko": "여기서 무료 와이파이를 쓸 수 있어요.", "kana": "ヨギソ ムリョ ワイパイルル ッスル ス イッソヨ。", "ja": "ここで無料Wi-Fiを使えます。"},
            {"ko": "오늘은 약속이 있어서 갈 수 없어요.", "kana": "オヌルン ヤクソギ イッソソ カル ス オプソヨ。", "ja": "今日は約束があるので行けません。"},
        ],
        "sentences": [
            {
                "id": 1,
                "japanesePrompt": "私は辛い韓国料理もおいしく食べられます。",
                "koreanAnswer": "저는 매운 한국 음식도 맛있게 먹을 수 있어요.",
                "kanaReading": "チョヌン メウン ハングク ウムシクト マシッケ モグル ス イッソヨ。",
                "imgPrompt": "Cozy Korean restaurant table, a smiling young woman happily enjoying a steaming bowl of red spicy kimchi stew with rice and side dishes.",
                "words": [
                    {"ko": "한국 음식", "kana": "ハングク ウムシク", "ja": "韓国料理"},
                    {"ko": "먹을 수 있어요", "kana": "モグル ス イッソヨ", "ja": "食べられます"},
                ],
            },
            {
                "id": 2,
                "japanesePrompt": "ここではクレジットカードで支払うことができます。",
                "koreanAnswer": "여기서는 신용카드로 결제할 수 있어요.",
                "kanaReading": "ヨギソヌン シニョンカドゥロ キョルチェハル ス イッソヨ。",
                "imgPrompt": "Modern bright Korean boutique counter, a friendly staff member smiling as a customer taps a sleek credit card onto a neat terminal.",
                "words": [
                    {"ko": "신용카드", "kana": "シニョンカドゥ", "ja": "クレジットカード"},
                    {"ko": "결제할 수 있어요", "kana": "キョルチェハル ス イッソヨ", "ja": "決済できます"},
                ],
            },
            {
                "id": 3,
                "japanesePrompt": "雨がひどく降っていて外に出られません。",
                "koreanAnswer": "비가 너무 많이 와서 밖에 나갈 수 없어요.",
                "kanaReading": "ピガ ノム マニ ワソ パッケ ナガル ス オプソヨ。",
                "imgPrompt": "Cozy indoor apartment window with heavy rain pouring outside on a grey Seoul street, a young person holding a warm mug looking out wistfully.",
                "words": [
                    {"ko": "너무 많이", "kana": "ノム マニ", "ja": "あまりにも多く"},
                    {"ko": "나갈 수 없어요", "kana": "ナガル ス オプソヨ", "ja": "外に出られません"},
                ],
            },
        ],
    },
    {
        "id": 10,
        "chapterId": 2,
        "levelLabel": "TOPIK I〜II（初中級）",
        "chapterLabel": "Chapter 02 · 意図・可能・義務",
        "tabTitle": "10. 〜아/어야 해요 / 돼요（義務・必要）",
        "cleanPattern": "動詞語幹 + 아/어야 해요 / 돼요",
        "grammarNameJa": "〜しなければなりません・〜しないと（義務・必要）",
        "connectRuleJa": "陽母音は【아야 돼요】、その他は【어야 돼요】、하다は【해야 돼요】（例：가다 → 가야 돼요 / 공부하다 → 공부해야 돼요）",
        "summaryJa": "「もう帰らないといけません」「パスポートを持っていかなければなりません」など、日常で必ず使う義務・必要の表現です。",
        "nuancePointsJa": [
            "「〜아/어야 해요」と「〜아/어야 돼요」はほぼ同じ意味ですが、口語会話では「〜아/어야 돼요」がさらに自然でよく使われます。",
            "「〜しなくてもいいです」は「안 〜아/어도 돼요（例：안 가도 돼요）」になります。",
        ],
        "cautionJa": [
            "❌ 誤用例：「해야 되요」は綴りミス。正しくは「해야 돼요（되어요の縮約）」と書きます！",
            "⭕ 定番切り上げ：「저 이제 가야 돼요（私もう行かないといけません）」。",
        ],
        "extraExamples": [
            {"ko": "공항에 갈 때 여권을 챙겨야 돼요.", "kana": "コンハンエ カル ッテ ヨグォヌル チェンギョヤ トェヨ。", "ja": "空港に行くときパスポートを持っていかなければなりません。"},
            {"ko": "이 약은 식후에 먹어야 해요.", "kana": "イ ヤグン シクエ モゴヤ ヘヨ。", "ja": "この薬は食後に飲まなければなりません。"},
        ],
        "sentences": [
            {
                "id": 1,
                "japanesePrompt": "明日は早いので今すぐ帰らないといけません。",
                "koreanAnswer": "내일 일찍 일어나야 해서 지금 가야 돼요.",
                "kanaReading": "ネイル イルッチク イロナヤ ヘソ チグム カヤ トェヨ。",
                "imgPrompt": "Warm evening Seoul café entrance, a polite young woman checking her wristwatch and waving goodbye warmly to her friends as she prepares to head home.",
                "words": [
                    {"ko": "일어나야 해서", "kana": "イロナヤ ヘソ", "ja": "起きないといけないので"},
                    {"ko": "가야 돼요", "kana": "カヤ トェヨ", "ja": "行かないといけません"},
                ],
            },
            {
                "id": 2,
                "japanesePrompt": "試験が近いので毎日復習しなければなりません。",
                "koreanAnswer": "시험이 가까워서 매일 복습해야 해요.",
                "kanaReading": "シホミ カッカウォソ メイル ポクスプヘヤ ヘヨ。",
                "imgPrompt": "Bright quiet Seoul library study table, a focused young student neatly writing notes in a Korean workbook with a warm desk lamp.",
                "words": [
                    {"ko": "시험", "kana": "シホム", "ja": "試験"},
                    {"ko": "복습해야 해요", "kana": "ポクスプヘヤ ヘヨ", "ja": "復習しなければなりません"},
                ],
            },
            {
                "id": 3,
                "japanesePrompt": "地下鉄に乗るとき交通カードをタッチしないといけません。",
                "koreanAnswer": "지하철 탈 때 교통카드를 찍어야 돼요.",
                "kanaReading": "チハチョル タル ッテ キョトンカドゥルル ッチゴヤ トェヨ。",
                "imgPrompt": "Clean modern Seoul subway ticket gate, a smiling commuter tapping a sleek transit card onto the glowing blue gate sensor.",
                "words": [
                    {"ko": "교통카드", "kana": "キョトンカドゥ", "ja": "交通カード"},
                    {"ko": "찍어야 돼요", "kana": "ッチゴヤ トェヨ", "ja": "タッチしないといけません"},
                ],
            },
        ],
    },
    {
        "id": 11,
        "chapterId": 2,
        "levelLabel": "TOPIK I〜II（初中級）",
        "chapterLabel": "Chapter 02 · 意図・可能・義務",
        "tabTitle": "11. 〜(으)면 안 돼요 / 〜아/어도 돼요（禁止・許可）",
        "cleanPattern": "語幹 + (으)면 안 돼요 / 아/어도 돼요",
        "grammarNameJa": "〜してはいけません（禁止） / 〜してもいいです（許可）",
        "connectRuleJa": "禁止は【(으)면 안 돼요】、許可は【아/어도 돼요】（例：찍으면 안 돼요 撮ってはダメ / 찍어도 돼요 撮ってもいいです）",
        "summaryJa": "「ここに座ってもいいですか？」「写真を撮ってもいいですか？」「遅れてはいけません」など、マナーや許可の確認によく使うペア文型です。",
        "nuancePointsJa": [
            "お店や観光地で一番使える質問が「여기 앉아도 돼요?（ここに座ってもいいですか？）」「사진 찍어도 돼요?（写真撮ってもいいですか？）」。",
            "許可を出す返事は「네, 그러셔도 돼요（はい、そうしてもいいですよ）」や「네, 괜찮아요」。",
        ],
        "cautionJa": [
            "❌ 誤用例：禁止を表す「안 돼요」はスペースを空けて「안 돼요」と書きます（例：가면 안 돼요）。",
            "⭕ 丁寧な確認：「이거 입어 봐도 돼요?（これ試着してもいいですか？）」。",
        ],
        "extraExamples": [
            {"ko": "여기 사진 찍어도 돼요?", "kana": "ヨギ サジン ッチゴド トェヨ？", "ja": "ここで写真を撮ってもいいですか？"},
            {"ko": "도서관에서는 크게 말하면 안 돼요.", "kana": "トソグァネソヌン クゲ マラミョン アン トェヨ。", "ja": "図書館では大きな声で話してはいけません。"},
        ],
        "sentences": [
            {
                "id": 1,
                "japanesePrompt": "すみません、この席に座ってもいいですか？",
                "koreanAnswer": "저기요, 이 자리에 앉아도 돼요?",
                "kanaReading": "チョギヨ、イ チャリエ アンジャド トェヨ？",
                "imgPrompt": "Bright cozy Seoul café interior, a polite young woman gesturing gently toward an empty wooden chair near the sunny window while smiling.",
                "words": [
                    {"ko": "이 자리", "kana": "イ チャリ", "ja": "この席"},
                    {"ko": "앉아도 돼요?", "kana": "アンジャド トェヨ？", "ja": "座ってもいいですか？"},
                ],
            },
            {
                "id": 2,
                "japanesePrompt": "美術館の中ではフラッシュを使ってはいけません。",
                "koreanAnswer": "미술관 안에서는 플래시를 쓰면 안 돼요.",
                "kanaReading": "ミスルグァン アネソヌン プルレシルル ッスミョン アン トェヨ。",
                "imgPrompt": "Quiet bright modern Korean art gallery with warm spotlights on framed paintings, a thoughtful visitor admiring the artwork calmly with camera lowered.",
                "words": [
                    {"ko": "미술관", "kana": "ミスルグァン", "ja": "美術館"},
                    {"ko": "쓰면 안 돼요", "kana": "ッスミョン アン トェヨ", "ja": "使ってはいけません"},
                ],
            },
            {
                "id": 3,
                "japanesePrompt": "このジャケットを試着してみてもいいですか？",
                "koreanAnswer": "이 재킷 한번 입어 봐도 돼요?",
                "kanaReading": "イ チェキッ ハンボン イボ パド トェヨ？",
                "imgPrompt": "Stylish bright Seoul clothing boutique in Seongsu, a smiling young shopper holding a neat beige jacket politely showing it to a friendly store clerk.",
                "words": [
                    {"ko": "한번", "kana": "ハンボン", "ja": "一度・ちょっと"},
                    {"ko": "입어 봐도 돼요?", "kana": "イボ パド トェヨ？", "ja": "試着してみてもいいですか？"},
                ],
            },
        ],
    },
    {
        "id": 12,
        "chapterId": 2,
        "levelLabel": "TOPIK I〜II（初中級）",
        "chapterLabel": "Chapter 02 · 意図・可能・義務",
        "tabTitle": "12. 〜(으)ㄹ 것 같아요（推量・意見）",
        "cleanPattern": "用言語幹 + (으)ㄹ 것 같아요",
        "grammarNameJa": "〜だと思います・〜しそうです（推量・やわらかい意見）",
        "connectRuleJa": "未来・推量は【(으)ㄹ 것 같아요】、現在の状態は動詞【는 것 같아요】・形容詞【(으)ㄴ 것 같아요】（例：비가 올 것 같아요 / 맛있는 것 같아요）",
        "summaryJa": "韓国人が会話で最もよく使うクッション表現！「雨が降りそうです」「少し遅れそうです」「これが一番いいと思います」をやわらかく伝えられます。",
        "nuancePointsJa": [
            "口語では「것 같아요」を縮めて「거 같아요（例：비가 올 거 같아요）」と発音・表記することも多いです。",
            "断定を避けて上品に意見を言うときの最強フレーズです。",
        ],
        "cautionJa": [
            "❌ 誤用例：現在形「美味しいと思う」は形容詞なので「맛있을 것 같아요（未来：美味しそう）」と「맛있는 것 같아요（今食べて：美味しいと思う）」を使い分けます。",
            "⭕ 天気・時間トーク：「조금 늦을 것 같아요（少し遅れそうです）」「오늘 추울 것 같아요（今日寒くなりそうです）」。",
        ],
        "extraExamples": [
            {"ko": "길이 막혀서 십 분쯤 늦을 것 같아요.", "kana": "キリ マキョソ シップンッチュム ヌジュル コッ カタヨ。", "ja": "道が混んでいて10分ほど遅れそうです。"},
            {"ko": "이 색깔이 훨씬 잘 어울리는 것 같아요.", "kana": "イ セッカリ フウォルッシン チャル オウルリヌン コッ カタヨ。", "ja": "この色の方がずっとよく似合うと思います。"},
        ],
        "sentences": [
            {
                "id": 1,
                "japanesePrompt": "空が曇っているので午後から雨が降りそうです。",
                "koreanAnswer": "하늘이 흐려서 오후에 비가 올 것 같아요.",
                "kanaReading": "ハヌリ フリョソ オフエ ピガ オル コッ カタヨ。",
                "imgPrompt": "Seoul street under soft overcast grey clouds, a young woman holding a folded umbrella looking up calmly at the cloudy sky.",
                "words": [
                    {"ko": "흐려서", "kana": "フリョソ", "ja": "曇っているので"},
                    {"ko": "비가 올 것 같아요", "kana": "ピガ オル コッ カタヨ", "ja": "雨が降りそうです"},
                ],
            },
            {
                "id": 2,
                "japanesePrompt": "このお店は人気なので少し待ちそうです。",
                "koreanAnswer": "이 가게는 인기가 많아서 좀 기다릴 것 같아요.",
                "kanaReading": "イ カゲヌン インギガ マナソ チョム キダリル コッ カタヨ。",
                "imgPrompt": "Charming popular bakery café in Seoul with a cheerful queue of young customers outside the sunlit glass storefront.",
                "words": [
                    {"ko": "인기가 많아서", "kana": "インギガ マナソ", "ja": "人気が多くて"},
                    {"ko": "기다릴 것 같아요", "kana": "キダリル コッ カタヨ", "ja": "待ちそうです"},
                ],
            },
            {
                "id": 3,
                "japanesePrompt": "このケーキ、本当においしそうですね！",
                "koreanAnswer": "이 케이크 진짜 맛있을 것 같아요!",
                "kanaReading": "イ ケイク チンチャ マシッスル コッ カタヨ！",
                "imgPrompt": "Warm Seoul dessert café display case filled with fresh strawberry shortcakes and tarts, a delighted young woman gazing happily at the cakes.",
                "words": [
                    {"ko": "진짜", "kana": "チンチャ", "ja": "本当に"},
                    {"ko": "맛있을 것 같아요", "kana": "マシッスル コッ カタヨ", "ja": "おいしそうです"},
                ],
            },
        ],
    },

    # =========================================================================
    # CHAPTER 3 · 理由・条件・対比 (13〜18課)
    # =========================================================================
    {
        "id": 13,
        "chapterId": 3,
        "levelLabel": "TOPIK I〜II（初中級）",
        "chapterLabel": "Chapter 03 · 理由・条件・対比",
        "tabTitle": "13. 〜아/어서（理由・順序）",
        "cleanPattern": "用言語幹 + 아/어서",
        "grammarNameJa": "〜なので（理由） / 〜して（動作の順序）",
        "connectRuleJa": "陽母音は【아서】、その他は【어서】、하다は【해서】（例：바쁘다 → 바빠서 / 만나다 → 만나서）",
        "summaryJa": "「天気が良くて気分がいい」「友だちに会ってご飯を食べた」など、理由と動作の連続を最も自然に繋ぐ韓国語会話の背骨となる文型です。",
        "nuancePointsJa": [
            "感謝（감사해요）や謝罪（죄송해요）の理由にはよく「-아/어서」を使います（例：도와주셔서 감사합니다）。",
            "理由を述べる基本形では、後ろの節で過去を表します。",
        ],
        "cautionJa": [
            "昨日忙しくて行けなかったことは「어제 바빠서 못 갔어요」と表せます。",
            "命令や勧誘の理由には「-(으)니까」が自然です。動作の順序なら「가서 보세요（行って見てください）」のように使えます。",
        ],
        "extraExamples": [
            {"ko": "늦어서 정말 죄송해요.", "kana": "ヌジョソ チョンマル チェソンヘヨ。", "ja": "遅れて本当に申し訳ありません。"},
            {"ko": "시장에 가서 신선한 과일을 샀어요.", "kana": "シジャンエ カソ シンソナン クァイルル サッソヨ。", "ja": "市場に行って新鮮な果物を買いました。"},
        ],
        "sentences": [
            {
                "id": 1,
                "japanesePrompt": "今日は天気が良くて気分がいいです。",
                "koreanAnswer": "오늘 날씨가 좋아서 기분이 좋아요.",
                "kanaReading": "オヌル ナルッシガ チョアソ キブニ チョアヨ。",
                "imgPrompt": "Bright crisp blue-sky Seoul riverside park in spring, a smiling young woman walking happily along the sunlit green grass with gentle breeze.",
                "words": [
                    {"ko": "날씨", "kana": "ナルッシ", "ja": "天気"},
                    {"ko": "좋아서", "kana": "チョアソ", "ja": "良くて・良いので"},
                    {"ko": "기분", "kana": "キブン", "ja": "気分"},
                ],
            },
            {
                "id": 2,
                "japanesePrompt": "カフェで友だちに会っておしゃべりしました。",
                "koreanAnswer": "카페에서 친구를 만나서 수다를 떨었어요.",
                "kanaReading": "カペエソ チングルル マンナソ スダルル ットロッソヨ。",
                "imgPrompt": "Warm sunlit Korean wooden café table with two lattes and pastries, two close female friends laughing warmly while chatting together.",
                "words": [
                    {"ko": "만나서", "kana": "マンナソ", "ja": "会って"},
                    {"ko": "수다를 떨었어요", "kana": "スダルル ットロッソヨ", "ja": "おしゃべりしました"},
                ],
            },
            {
                "id": 3,
                "japanesePrompt": "昨日は疲れていて早く寝ました。",
                "koreanAnswer": "어제는 피곤해서 일찍 잤어요.",
                "kanaReading": "オジェヌン ピゴネソ イルッチク チャッソヨ。",
                "imgPrompt": "Peaceful dimly lit cozy bedroom at night, a young person sleeping soundly under a warm soft duvet with moonlight through curtains.",
                "words": [
                    {"ko": "피곤해서", "kana": "ピゴネソ", "ja": "疲れていて・疲れたので"},
                    {"ko": "일찍 잤어요", "kana": "イルッチク チャッソヨ", "ja": "早く寝ました"},
                ],
            },
        ],
    },
    {
        "id": 14,
        "chapterId": 3,
        "levelLabel": "TOPIK I〜II（初中級）",
        "chapterLabel": "Chapter 03 · 理由・条件・対比",
        "tabTitle": "14. 〜(으)니까（根拠・勧誘の理由）",
        "cleanPattern": "用言語幹 + (으)니까",
        "grammarNameJa": "〜だから（提案・命令・判断の理由）",
        "connectRuleJa": "パッチムなしは【니까】、ㄹ語幹はㄹを取って【니까】（살다 → 사니까）、パッチムありは【으니까】（例：춥다 → 추우니까 / 먹다 → 먹으니까）",
        "summaryJa": "「寒いからコートを着てください」「もう遅いからタクシーに乗りましょう」など、後ろに提案・命令・勧誘が来るときの理由に必須の文型です。",
        "nuancePointsJa": [
            "後ろに「〜세요（〜してください）」「〜(으)ㄹ까요?（〜しましょうか？）」「〜자（〜しよう）」が来るとき、理由を示すには「-(으)니까」を使います！",
            "「-아/어서」と違って、過去形（았/었으니까）もそのまま接続できます。",
        ],
        "cautionJa": [
            "❌ 誤用例：「바쁘니까 미안해요」より「바빠서 미안해요」が自然。感謝・謝罪は13課の「-아/어서」を使います。",
            "⭕ 優しい気遣い：「비 오니까 우산 챙기세요!（雨が降るから傘を持って行ってくださいね！）」。",
        ],
        "extraExamples": [
            {"ko": "시간이 없으니까 빨리 가요.", "kana": "シガニ オプスニッカ ッパルリ カヨ。", "ja": "時間がないから早く行きましょう。"},
            {"ko": "여기가 조용하니까 여기서 공부할까요?", "kana": "ヨギガ チョヨンハニッカ ヨギソ コンブハルッカヨ？", "ja": "ここは静かだからここで勉強しましょうか？"},
        ],
        "sentences": [
            {
                "id": 1,
                "japanesePrompt": "外は寒いから暖かいコートを着てください。",
                "koreanAnswer": "밖이 추우니까 따뜻한 코트를 입으세요.",
                "kanaReading": "パッキ チュウニッカ タットゥタン コトゥルル イブセヨ。",
                "imgPrompt": "Crisp winter morning apartment hallway, a smiling young woman putting on a warm beige wool coat and cozy scarf before stepping out.",
                "words": [
                    {"ko": "밖이", "kana": "パッキ", "ja": "外が"},
                    {"ko": "추우니까", "kana": "チュウニッカ", "ja": "寒いから（ㅂ変則）"},
                    {"ko": "입으세요", "kana": "イブセヨ", "ja": "着てください"},
                ],
            },
            {
                "id": 2,
                "japanesePrompt": "道が混んでいるから地下鉄で行きましょう。",
                "koreanAnswer": "길이 막히니까 지하철 타고 가요.",
                "kanaReading": "キリ マキニッカ チハチョル タゴ カヨ。",
                "imgPrompt": "Busy late-afternoon Seoul boulevard with slow traffic, two smiling young coworkers walking briskly toward the clean subway station stairs.",
                "words": [
                    {"ko": "길이 막히니까", "kana": "キリ マキニッカ", "ja": "道が混んでいるから"},
                    {"ko": "타고 가요", "kana": "タゴ カヨ", "ja": "乗って行きましょう"},
                ],
            },
            {
                "id": 3,
                "japanesePrompt": "この店は本当においしいから食べてみてください。",
                "koreanAnswer": "이 집은 진짜 맛있으니까 꼭 드셔 보세요.",
                "kanaReading": "イ チブン チンチャ マシッスニッカ ッコク トゥショ ボセヨ。",
                "imgPrompt": "Warm inviting Seoul neighborhood dumpling restaurant table, a smiling friend happily recommending a steaming bamboo basket of handmade dumplings.",
                "words": [
                    {"ko": "맛있으니까", "kana": "マシッスニッカ", "ja": "おいしいから"},
                    {"ko": "꼭 드셔 보세요", "kana": "ッコク トゥショ ボセヨ", "ja": "ぜひ召し上がってみてください"},
                ],
            },
        ],
    },
    {
        "id": 15,
        "chapterId": 3,
        "levelLabel": "TOPIK I〜II（初中級）",
        "chapterLabel": "Chapter 03 · 理由・条件・対比",
        "tabTitle": "15. 〜(으)면（条件・仮定）",
        "cleanPattern": "用言語幹 + (으)면",
        "grammarNameJa": "〜すれば・〜したら（条件・仮定の基本）",
        "connectRuleJa": "パッチムなし・ㄹ語幹は【면】、パッチムありは【으면】（例：가다 → 가면 / 먹다 → 먹으면 / 살다 → 살면）",
        "summaryJa": "「時間があれば会おう」「まっすぐ行けば駅がある」「着いたら連絡して」など、条件や道案内で毎日使う基本中の基本文型です。",
        "nuancePointsJa": [
            "「もし〜なら」と強調したいときは文頭に「만약（もし）」をつけます（例：만약 비가 오면）。",
            "願望を表す「〜(으)면 좋겠어요（〜だったらいいな）」もこの文型の超重要応用です！",
        ],
        "cautionJa": [
            "❌ 誤用例：すでに起きた過去の出来事（「駅に着いたら友だちがいた」）には「-(으)면」ではなく「-(으)니까」を使います。",
            "⭕ 道案内フレーズ：「오른쪽으로 돌면 바로 보여요（右に曲がればすぐ見えますよ）」。",
        ],
        "extraExamples": [
            {"ko": "내일 날씨가 맑으면 좋겠어요.", "kana": "ネイル ナルッシガ マルグミョン チョケッソヨ。", "ja": "明日天気が晴れたらいいなと思います。"},
            {"ko": "모르는 게 있으면 언제든 물어보세요.", "kana": "モルヌン ゲ イッスミョン オンジェドゥン ムロボセヨ。", "ja": "わからないことがあればいつでも聞いてください。"},
        ],
        "sentences": [
            {
                "id": 1,
                "japanesePrompt": "まっすぐ行けば右側にカフェがあります。",
                "koreanAnswer": "쭉 가면 오른쪽에 카페가 있어요.",
                "kanaReading": "ッチュク カミョン オルンッチョゲ カペガ イッソヨ。",
                "imgPrompt": "Sunny tree-lined Seoul neighborhood street, a friendly local smiling and pointing straight down the sidewalk toward a charming glass café on the right.",
                "words": [
                    {"ko": "쭉 가면", "kana": "ッチュク カミョン", "ja": "まっすぐ行けば"},
                    {"ko": "오른쪽에", "kana": "オルンッチョゲ", "ja": "右側に"},
                ],
            },
            {
                "id": 2,
                "japanesePrompt": "週末に時間があれば一緒にご飯を食べましょう。",
                "koreanAnswer": "주말에 시간이 있으면 같이 밥 먹어요.",
                "kanaReading": "チュマレ シガニ イッスミョン カチ パプ モゴヨ。",
                "imgPrompt": "Bright cozy office hallway, two smiling friends chatting warmly while holding smartphones to check their weekend schedules.",
                "words": [
                    {"ko": "시간이 있으면", "kana": "シガニ イッスミョン", "ja": "時間があれば"},
                    {"ko": "밥 먹어요", "kana": "パプ モゴヨ", "ja": "ご飯を食べましょう"},
                ],
            },
            {
                "id": 3,
                "japanesePrompt": "春になれば桜を見に行きたいです。",
                "koreanAnswer": "봄이 되면 벚꽃을 보러 가고 싶어요.",
                "kanaReading": "ポミ トェミョン ポッコチュル ポロ カゴ シポヨ。",
                "imgPrompt": "Dreamy sunlit Seoul spring park pathway beneath full pink cherry blossom arches, a cheerful young couple walking hand in hand.",
                "words": [
                    {"ko": "봄이 되면", "kana": "ポミ トェミョン", "ja": "春になれば"},
                    {"ko": "보러", "kana": "ポロ", "ja": "見に"},
                ],
            },
        ],
    },
    {
        "id": 16,
        "chapterId": 3,
        "levelLabel": "TOPIK I〜II（初中級）",
        "chapterLabel": "Chapter 03 · 理由・条件・対比",
        "tabTitle": "16. 〜지만 / 〜는데（逆接・前置き）",
        "cleanPattern": "語幹 + 지만 / (으)ㄴ데・는데",
        "grammarNameJa": "〜けれど（明確な対比） / 〜ですが（状況の前置き・やわらかい逆接）",
        "connectRuleJa": "【지만】はパッチム無関係でそのまま接続。【는데】は動詞語幹＋는데、形容詞語幹＋(으)ㄴ데（例：비싸지만 高いけれど / 맛있는데 おいしいけど）",
        "summaryJa": "「辛いけれどおいしい（맵지만 맛있어요）」の明確な逆接「-지만」と、「すみませんが…（죄송한데요）」の前置きに大活躍する「-는데」を使い分けます。",
        "nuancePointsJa": [
            "会話のクッション前置きには「-지만」より「-는데」がよく使われます（例：지금 카페에 있는데 어디예요? 今カフェにいるんだけどどこですか？）。",
            "文末を「〜는데요」で止めると、相手の反応を待つやわらかいニュアンスになります。",
        ],
        "cautionJa": [
            "❌ 誤用例：形容詞に「는데」を直接つけないよう注意！예쁘다 → 예쁜데（⭕）、크다 → 큰데（⭕）、있다/없다 → 있는데/없는데（⭕）。",
            "⭕ 対比フレーズ：「조금 비싸지만 품질이 좋아요（少し高いけれど品質が良いです）」。",
        ],
        "extraExamples": [
            {"ko": "한국어는 조금 어렵지만 재미있어요.", "kana": "ハングゴヌン チョグム オリョプチマン チェミイッソヨ。", "ja": "韓国語は少し難しいけれど面白いです。"},
            {"ko": "지금 역 앞에 도착했는데 어디세요?", "kana": "チグム ヨク アペ トチャケンヌンデ オディセヨ？", "ja": "今駅前に着いたのですが、どちらですか？"},
        ],
        "sentences": [
            {
                "id": 1,
                "japanesePrompt": "この料理は少し辛いけれど本当においしいです。",
                "koreanAnswer": "이 음식은 좀 맵지만 진짜 맛있어요.",
                "kanaReading": "イ ウムシグン チョム メプチマン チンチャ マシッソヨ。",
                "imgPrompt": "Lively warm Korean restaurant table with a glowing red spicy stir-fried dish, a happy diner smiling brightly while enjoying the flavorful meal.",
                "words": [
                    {"ko": "맵지만", "kana": "メプチマン", "ja": "辛いけれど"},
                    {"ko": "진짜 맛있어요", "kana": "チンチャ マシッソヨ", "ja": "本当においしいです"},
                ],
            },
            {
                "id": 2,
                "japanesePrompt": "この服はきれいですが、少し小さいです。",
                "koreanAnswer": "이 옷은 예쁜데 좀 작아요.",
                "kanaReading": "イ オスン イェップンデ チョム チャガヨ。",
                "imgPrompt": "Bright stylish Seoul clothing shop mirror, a young woman holding up a pretty pastel blouse smiling thoughtfully while checking the size.",
                "words": [
                    {"ko": "예쁜데", "kana": "イェップンデ", "ja": "きれいですが・可愛いけど"},
                    {"ko": "작아요", "kana": "チャガヨ", "ja": "小さいです"},
                ],
            },
            {
                "id": 3,
                "japanesePrompt": "雨が降っているのに傘を忘れてしまいました。",
                "koreanAnswer": "비가 오는데 우산을 깜빡했어요.",
                "kanaReading": "ピガ オヌンデ ウサヌル ッカムッパケッソヨ。",
                "imgPrompt": "Rainy Seoul building entrance awning, a young man looking out at the falling rain tapping his forehead lightly with a cute surprised smile.",
                "words": [
                    {"ko": "비가 오는데", "kana": "ピガ オヌンデ", "ja": "雨が降っているのに"},
                    {"ko": "깜빡했어요", "kana": "ッカムッパケッソヨ", "ja": "うっかり忘れました"},
                ],
            },
        ],
    },
    {
        "id": 17,
        "chapterId": 3,
        "levelLabel": "TOPIK I〜II（初中級）",
        "chapterLabel": "Chapter 03 · 理由・条件・対比",
        "tabTitle": "17. 〜기 전에 / 〜(으)ㄴ 후에（前後関係）",
        "cleanPattern": "動詞語幹 + 기 전에 / (으)ㄴ 후에",
        "grammarNameJa": "〜する前に / 〜した後に（時間の前後関係）",
        "connectRuleJa": "前はパッチム無関係【語幹＋기 전에】、後はパッチムなし【ㄴ 후에】・ㄹ語幹はㄹを取って【ㄴ 후에】（만들다 → 만든 후에）・その他のパッチムあり【은 후에】（例：자기 전에 寝る前に / 먹은 후에 食べた後に）",
        "summaryJa": "「寝る前にストレッチをする」「ご飯を食べた後にコーヒーを飲む」など、1日のルーティンや手順を整理して話すときの必須ペアです。",
        "nuancePointsJa": [
            "会話では「-(으)ㄴ 후에」よりも「-(으)ㄴ 뒤에」や「-고 나서（〜してから）」も非常によく使われます。",
            "名詞につけるときは「식사 전에（食事の前に）」「수업 후에（授業の後に）」と「기/(으)ㄴ」なしで直接つきます。",
        ],
        "cautionJa": [
            "❌ 誤用例：「먹은 전에」はNG！「전（前）」には必ず「-기 전에」、「후（後）」には必ず「-(으)ㄴ 후에」です。",
            "⭕ ルーティン表現：「출근하기 전에 커피 한 잔 마셔요（出勤する前にコーヒーを一杯飲みます）」。",
        ],
        "extraExamples": [
            {"ko": "집에 들어가기 전에 마트에 들렀어요.", "kana": "チベ トゥロガギ チョネ マトゥエ トゥルロッソヨ。", "ja": "家に帰る前にマートに寄りました。"},
            {"ko": "운동한 후에 시원한 물을 마셨어요.", "kana": "ウンドンハン フエ シウォナン ムルル マショッソヨ。", "ja": "運動した後に冷たい水を飲みました。"},
        ],
        "sentences": [
            {
                "id": 1,
                "japanesePrompt": "寝る前にいつも温かいお茶を飲みます。",
                "koreanAnswer": "자기 전에 항상 따뜻한 차를 마셔요.",
                "kanaReading": "チャギ チョネ ハンサン タットゥタン チャルル マショヨ。",
                "imgPrompt": "Cozy warm softly lit bedroom desk at night, a relaxed young woman holding a steaming ceramic mug of herbal tea with a peaceful smile.",
                "words": [
                    {"ko": "자기 전에", "kana": "チャギ チョネ", "ja": "寝る前に"},
                    {"ko": "항상", "kana": "ハンサン", "ja": "いつも"},
                ],
            },
            {
                "id": 2,
                "japanesePrompt": "ご飯を食べる前に手をきれいに洗います。",
                "koreanAnswer": "밥을 먹기 전에 손을 깨끗이 씻어요.",
                "kanaReading": "パブル モッキ チョネ ソヌル ッケックシ シッソヨ。",
                "imgPrompt": "Clean bright modern Korean bathroom sink with soft sunlight, a cheerful person washing hands neatly with foamy soap and sparkling water.",
                "words": [
                    {"ko": "먹기 전에", "kana": "モッキ チョネ", "ja": "食べる前に"},
                    {"ko": "깨끗이 씻어요", "kana": "ッケックシ シッソヨ", "ja": "きれいに洗います"},
                ],
            },
            {
                "id": 3,
                "japanesePrompt": "昼食を食べた後に公園を散歩しました。",
                "koreanAnswer": "점심을 먹은 후에 공원을 산책했어요.",
                "kanaReading": "チョムシムル モグン フエ コンウォヌル サンチェケッソヨ。",
                "imgPrompt": "Sunny green Seoul neighborhood park pathway at noon, two smiling office workers strolling leisurely under leafy trees holding iced coffees.",
                "words": [
                    {"ko": "먹은 후에", "kana": "モグン フエ", "ja": "食べた後に"},
                    {"ko": "산책했어요", "kana": "サンチェケッソヨ", "ja": "散歩しました"},
                ],
            },
        ],
    },
    {
        "id": 18,
        "chapterId": 3,
        "levelLabel": "TOPIK I〜II（初中級）",
        "chapterLabel": "Chapter 03 · 理由・条件・対比",
        "tabTitle": "18. 〜(으)ㄹ 때 / 〜(으)면서（時点・同時）",
        "cleanPattern": "語幹 + (으)ㄹ 때 / (으)면서",
        "grammarNameJa": "〜するとき（時点） / 〜しながら（同時進行）",
        "connectRuleJa": "パッチムなし（ㄹ語幹はㄹを重ねない）は【ㄹ 때 / 면서】、パッチムありは【을 때 / 으면서】（例：갈 때 行くとき / 들으면서 聞きながら）",
        "summaryJa": "「時間があるとき」「音楽を聴きながら歩く」など、タイミングや「ながら動作」を生き生きと描写する表現です。",
        "nuancePointsJa": [
            "同時に行う二つの動作を表す「-(으)면서」は通常、前後の主語が同じ人（自分が音楽を聴きながら自分が歩く）のときに使います。",
            "過去のある時点（「学生だったとき」など）は「어렸을 때（幼かったとき）」「학생 때（学生のとき）」と過去形や名詞にもつきます。",
        ],
        "cautionJa": [
            "❌ 誤用例：ㄷ変則動詞「듣다（聞く）」は「들을 때（聞くとき）」「들으면서（聞きながら）」と変化します。",
            "⭕ 定番ライフスタイル：「음악을 들으면서 산책해요（音楽を聴きながら散歩します）」。",
        ],
        "extraExamples": [
            {"ko": "시간이 날 때마다 한국 드라마를 봐요.", "kana": "シガニ ナル ッテマダ ハングク トゥラマルル パヨ。", "ja": "時間があるたびに韓国ドラマを見ます。"},
            {"ko": "커피를 마시면서 노트북으로 일해요.", "kana": "コピルル マシミョンソ ノトゥブグロ イレヨ。", "ja": "コーヒーを飲みながらノートパソコンで仕事をします。"},
        ],
        "sentences": [
            {
                "id": 1,
                "japanesePrompt": "私は音楽を聴きながら漢江を走ります。",
                "koreanAnswer": "저는 음악을 들으면서 한강을 달려요.",
                "kanaReading": "チョヌン ウマグル トゥルミョンソ ハンガンウル タルリョヨ。",
                "imgPrompt": "Golden-hour Seoul Han River jogging path, an energetic smiling young runner wearing wireless earbuds jogging smoothly alongside the sparkling river.",
                "words": [
                    {"ko": "들으면서", "kana": "トゥルミョンソ", "ja": "聴きながら（듣다 ㄷ変則）"},
                    {"ko": "달려요", "kana": "タルリョヨ", "ja": "走ります"},
                ],
            },
            {
                "id": 2,
                "japanesePrompt": "韓国へ旅行するとき必ずカメラを持って行きます。",
                "koreanAnswer": "한국 여행 갈 때 꼭 카메라를 챙겨요.",
                "kanaReading": "ハングク ヨヘン カル ッテ ッコク カメラルル チェンギョヨ。",
                "imgPrompt": "Bright cozy room with an open travel suitcase neatly packed with clothes, a smiling traveler carefully placing a compact camera inside.",
                "words": [
                    {"ko": "갈 때", "kana": "カル ッテ", "ja": "行くとき"},
                    {"ko": "챙겨요", "kana": "チェンギョヨ", "ja": "用意して持って行きます"},
                ],
            },
            {
                "id": 3,
                "japanesePrompt": "私たちは笑顔で一緒に写真を撮りました。",
                "koreanAnswer": "우리는 웃으면서 같이 사진을 찍었어요.",
                "kanaReading": "ウリヌン ウスミョンソ カチ サジヌル ッチゴッソヨ。",
                "imgPrompt": "Sunny picturesque Bukchon Hanok Village lane in Seoul, two close friends laughing brightly together while taking a joyful selfie.",
                "words": [
                    {"ko": "웃으면서", "kana": "ウスミョンソ", "ja": "笑いながら"},
                    {"ko": "찍었어요", "kana": "ッチゴッソヨ", "ja": "撮りました"},
                ],
            },
        ],
    },

    # =========================================================================
    # CHAPTER 4 · 修飾・引用・実戦拡張 (19〜24課)
    # =========================================================================
    {
        "id": 19,
        "chapterId": 4,
        "levelLabel": "TOPIK II（中級入門）",
        "chapterLabel": "Chapter 04 · 修飾・引用・実戦拡張",
        "tabTitle": "19. 〜(으)ㄴ / 〜는 / 〜(으)ㄹ + 名詞（連体修飾）",
        "cleanPattern": "動詞語幹 + (으)ㄴ(過去) / 는(現在) / (으)ㄹ(未来) + 名詞",
        "grammarNameJa": "〜した〇〇 / 〜している〇〇 / 〜する〇〇（名詞を詳しく説明する）",
        "connectRuleJa": "動詞の過去修飾は【(으)ㄴ】、現在は【는】、未来は【(으)ㄹ】＋名詞（例：어제 본 영화 昨日見た映画 / 지금 듣는 노래 今聴いている曲 / 내일 입을 옷 明日着る服）",
        "summaryJa": "「昨日買った服」「今住んでいる家」「明日食べる料理」のように、名詞を後ろからではなく前からピタッと修飾する韓国語中級突破の要となる文型です。",
        "nuancePointsJa": [
            "形容詞の現在修飾は原則「-(으)ㄴ（例：예쁜 카페）」、있다・없다で終わるものは「-는（例：맛있는 음식）」、動詞の現在修飾は「-는（例：자주 가는 카페）」と区別します。",
            "これを使いこなせると一気に中級ネイティブの表現力に跳ね上がります！",
        ],
        "cautionJa": [
            "❌ 誤用例：「어제 먹는 밥」は現在形なので不自然。昨日食べたご飯なら過去連体形「어제 먹은 밥」が正解！",
            "⭕ よく使うセット：「가장 좋아하는 음식（一番好きな食べ物）」「자주 가는 카페（よく行くカフェ）」。",
        ],
        "extraExamples": [
            {"ko": "여기가 제가 자주 가는 단골 카페예요.", "kana": "ヨギガ チェガ チャジュ カヌン タンゴル カペイェヨ。", "ja": "ここが私がよく行く行きつけのカフェです。"},
            {"ko": "내일 친구한테 줄 선물을 샀어요.", "kana": "ネイル チングハンテ チュル ソンムルル サッソヨ。", "ja": "明日友だちに渡すプレゼントを買いました。"},
        ],
        "sentences": [
            {
                "id": 1,
                "japanesePrompt": "これは昨日聖水洞で買ったかばんです。",
                "koreanAnswer": "이건 어제 성수동에서 산 가방이에요.",
                "kanaReading": "イゴン オジェ ソンスドンエソ サン カバンイエヨ。",
                "imgPrompt": "Bright cozy room with morning sunlight, a smiling young woman happily showing off a stylish new cream leather tote bag.",
                "words": [
                    {"ko": "산 가방", "kana": "サン カバン", "ja": "買ったかばん（過去修飾）"},
                    {"ko": "성수동", "kana": "ソンスドン", "ja": "聖水洞"},
                ],
            },
            {
                "id": 2,
                "japanesePrompt": "今聴いている歌は最近韓国で人気です。",
                "koreanAnswer": "지금 듣는 노래가 요즘 한국에서 인기예요.",
                "kanaReading": "チグム トゥンヌン ノレガ ヨジュム ハングゲソ インギイェヨ。",
                "imgPrompt": "Sunny Seoul café window seat, a smiling young person wearing sleek headphones listening happily to music on a smartphone.",
                "words": [
                    {"ko": "듣는 노래", "kana": "トゥンヌン ノレ", "ja": "聴いている歌（現在修飾）"},
                    {"ko": "인기예요", "kana": "インギイェヨ", "ja": "人気です"},
                ],
            },
            {
                "id": 3,
                "japanesePrompt": "週末に着る服をあらかじめ選びました。",
                "koreanAnswer": "주말에 입을 옷을 미리 골랐어요.",
                "kanaReading": "チュマレ イブル オスル ミリ コルラッソヨ。",
                "imgPrompt": "Neat sunlit modern bedroom wardrobe, a cheerful young woman holding up a pretty pastel dress on a wooden hanger deciding her weekend outfit.",
                "words": [
                    {"ko": "입을 옷", "kana": "イブル オッ", "ja": "着る服（未来修飾）"},
                    {"ko": "미리 골랐어요", "kana": "ミリ コルラッソヨ", "ja": "あらかじめ選びました"},
                ],
            },
        ],
    },
    {
        "id": 20,
        "chapterId": 4,
        "levelLabel": "TOPIK II（中級入門）",
        "chapterLabel": "Chapter 04 · 修飾・引用・実戦拡張",
        "tabTitle": "20. 〜(으)ㄹ 줄 알아요 / 몰라요（方法・能力）",
        "cleanPattern": "動詞語幹 + (으)ㄹ 줄 알아요 / 몰라요",
        "grammarNameJa": "〜のやり方を知っています・〜できます / 〜できません（技能・方法）",
        "connectRuleJa": "パッチムなし（ㄹ語幹はㄹを重ねない）は【ㄹ 줄 알아요/몰라요】、パッチムありは【을 줄 알아요/몰라요】（例：타다 → 탈 줄 알아요 / 읽다 → 읽을 줄 알아요）",
        "summaryJa": "「ハングルを読めます」「自転車に乗れます」「料理の仕方を知りません」のように、身につけたスキルややり方の有無を自然に表現します。",
        "nuancePointsJa": [
            "09課の「-(으)ㄹ 수 있어요」は状況の可能も含みますが、「-(으)ㄹ 줄 알아요」は『やり方・スキルを知っているか』に特化しています。",
            "例：「운전할 줄 알아요（運転の仕方を知っています＝運転できます）」。",
        ],
        "cautionJa": [
            "❌ 誤用例：状況的にできないこと（「忙しくて行けません」）には「갈 줄 몰라요（×）」ではなく「갈 수 없어요（⭕）」を使います。",
            "⭕ 自己紹介で使える：「한글을 읽을 줄 알아요!（ハングルを読めます！）」。",
        ],
        "extraExamples": [
            {"ko": "저는 자전거를 탈 줄 알아요.", "kana": "チョヌン チャジョンゴルル タル チュル アラヨ。", "ja": "私は自転車に乗ることができます。"},
            {"ko": "아직 운전할 줄 몰라요.", "kana": "アジク ウンジョナル チュル モルラヨ。", "ja": "まだ運転の仕方を知りません（できません）。"},
        ],
        "sentences": [
            {
                "id": 1,
                "japanesePrompt": "私は簡単な韓国料理を作ることができます。",
                "koreanAnswer": "저는 간단한 한국 요리를 만들 줄 알아요.",
                "kanaReading": "チョヌン カンダナン ハングク ヨリルル マンドゥル チュル アラヨ。",
                "imgPrompt": "Warm sunny home kitchen counter, a smiling young person neatly rolling colorful fresh Korean gimbap on a bamboo mat.",
                "words": [
                    {"ko": "간단한", "kana": "カンダナン", "ja": "簡単な"},
                    {"ko": "만들 줄 알아요", "kana": "マンドゥル チュル アラヨ", "ja": "作ることができます"},
                ],
            },
            {
                "id": 2,
                "japanesePrompt": "私はこの機械の使い方を知りません（使えません）。",
                "koreanAnswer": "저는 이 기계를 쓸 줄 몰라요.",
                "kanaReading": "チョヌン イ キゲルル ッスル チュル モルラヨ。",
                "imgPrompt": "Modern bright Seoul café self-order kiosk screen, a slightly puzzled young traveler tilting their head thoughtfully while looking at the sleek touchscreen.",
                "words": [
                    {"ko": "기계", "kana": "キゲ", "ja": "機械"},
                    {"ko": "쓸 줄 몰라요", "kana": "ッスル チュル モルラヨ", "ja": "使い方を知りません（使えません）"},
                ],
            },
            {
                "id": 3,
                "japanesePrompt": "ハナさんはもうハングルをすらすら読めます。",
                "koreanAnswer": "하나 씨는 이제 한글을 술술 읽을 줄 알아요.",
                "kanaReading": "ハナ ッシヌン イジェ ハングルル スルスル イルグル チュル アラヨ。",
                "imgPrompt": "Warm sunlit Korean bookstore aisle, a bright smiling young woman comfortably reading an open Korean novel with a confident joyful expression.",
                "words": [
                    {"ko": "술술", "kana": "スルスル", "ja": "すらすら（擬態語）"},
                    {"ko": "읽을 줄 알아요", "kana": "イルグル チュル アラヨ", "ja": "読むことができます"},
                ],
            },
        ],
    },
    {
        "id": 21,
        "chapterId": 4,
        "levelLabel": "TOPIK II（中級入門）",
        "chapterLabel": "Chapter 04 · 修飾・引用・実戦拡張",
        "tabTitle": "21. 〜아/어지다 / 〜게 되다（変化・成り行き）",
        "cleanPattern": "形容詞 + 아/어졌어요 / 動詞 + 게 됐어요",
        "grammarNameJa": "〜くなりました（状態の変化） / 〜することになりました（状況の変化）",
        "connectRuleJa": "形容詞の変化は【아/어지다】（例：따뜻하다 → 따뜻해졌어요 暖かくなった）、動詞の成り行きは【게 되다】（例：살다 → 살게 됐어요 住むことになった）",
        "summaryJa": "「天気が暖かくなりました」「ソウルで働くことになりました」など、自然の変化や環境・習慣の変化を生き生きと語る表現です。",
        "nuancePointsJa": [
            "「-기로 했어요（08課：自分で決めた）」に対し、「-게 됐어요」は『状況やご縁で自然とそうなった』という謙虚で柔らかいニュアンスになります。",
            "形容詞の変化「좋아졌어요（良くなった）」「편해졌어요（楽になった）」は毎日使います。",
        ],
        "cautionJa": [
            "❌ 誤用例：形容詞に「게 되다」より「아/어지다」が自然！「예뻐졌어요（可愛くなった）」「추워졌어요（寒くなった）」。",
            "⭕ 成長報告：「한국어 실력이 많이 늘게 됐어요 / 좋아졌어요（韓国語の実力がすごく良くなりました）」。",
        ],
        "extraExamples": [
            {"ko": "요즘 날씨가 많이 따뜻해졌어요.", "kana": "ヨジュム ナルッシガ マニ ッタットゥテジョッソヨ。", "ja": "最近天気がずいぶん暖かくなりました。"},
            {"ko": "이번에 서울 지사로 발령받게 됐어요.", "kana": "イボネ ソウル チサロ パルリョンパッケ トェッソヨ。", "ja": "今度ソウル支社に配属されることになりました。"},
        ],
        "sentences": [
            {
                "id": 1,
                "japanesePrompt": "秋になって朝晩がずいぶん涼しくなりました。",
                "koreanAnswer": "가을이 돼서 아침저녁으로 많이 시원해졌어요.",
                "kanaReading": "カウリ トェソ アチムチョニョグロ マニ シウォネジョッソヨ。",
                "imgPrompt": "Golden autumn Seoul street lined with bright yellow ginkgo trees, a smiling young woman in a light trench coat enjoying the crisp cool breeze.",
                "words": [
                    {"ko": "아침저녁으로", "kana": "アチムチョニョグロ", "ja": "朝晩に"},
                    {"ko": "시원해졌어요", "kana": "シウォネジョッソヨ", "ja": "涼しくなりました"},
                ],
            },
            {
                "id": 2,
                "japanesePrompt": "毎日練習して韓国語がずっと自然になりました。",
                "koreanAnswer": "매일 연습해서 한국어가 훨씬 자연스러워졌어요.",
                "kanaReading": "メイル ヨンスペソ ハングゴガ フウォルッシン チャヨンスロウォジョッソヨ。",
                "imgPrompt": "Bright sunny café terrace, a confident smiling young woman chatting smoothly and happily with Korean friends over coffee.",
                "words": [
                    {"ko": "훨씬", "kana": "フウォルッシン", "ja": "ずっと・はるかに"},
                    {"ko": "자연스러워졌어요", "kana": "チャヨンスロウォジョッソヨ", "ja": "自然になりました"},
                ],
            },
            {
                "id": 3,
                "japanesePrompt": "来月から新しい会社で働くことになりました。",
                "koreanAnswer": "다음 달부터 새 회사에서 일하게 됐어요.",
                "kanaReading": "タウム タルブト セ フェサエソ イラゲ トェッソヨ。",
                "imgPrompt": "Sunlit modern glass office district in Seoul, a cheerful young woman holding a neat leather bag looking excitedly toward her new workplace.",
                "words": [
                    {"ko": "새 회사", "kana": "セ フェサ", "ja": "新しい会社"},
                    {"ko": "일하게 됐어요", "kana": "イラゲ トェッソヨ", "ja": "働くことになりました"},
                ],
            },
        ],
    },
    {
        "id": 22,
        "chapterId": 4,
        "levelLabel": "TOPIK II（中級入門）",
        "chapterLabel": "Chapter 04 · 修飾・引用・実戦拡張",
        "tabTitle": "22. 〜네요 / 〜군요（感嘆・気づき）",
        "cleanPattern": "用言語幹 + 네요 / 군요・는군요",
        "grammarNameJa": "〜ですね！（直接見た驚き・感嘆） / 〜なんですね！（聞いて納得した気づき）",
        "connectRuleJa": "【네요】は語幹に接続し、ㄹパッチムは脱落（例：맛있네요!）。【군요】は形容詞＋군요、動詞＋는군요（例：잘하시네요! / 그렇군요!）",
        "summaryJa": "「わあ、本当にきれいですね！」「韓国語お上手ですね！」「そうなんですね！」など、会話のリアクション力を一気にネイティブ級にする相槌の魔法です。",
        "nuancePointsJa": [
            "目の前で直接見て・食べて感じた感嘆には「-네요!」、相手から話を聞いて初めて知った納得には「-군요!（그렇군요!）」がピッタリです。",
            "「잘하시네요!（お上手ですね！）」は韓国人から褒められるときにも一番よく聞く言葉です。",
        ],
        "cautionJa": [
            "❌ 誤用例：ㄹ語幹の用言（살다, 멀다）に「네요」がつくとㄹが脱落します！멀다 → 머네요（遠いですね）、달다 → 다네요（甘いですね）。",
            "⭕ 定番リアクション：「와, 진짜 맛있네요!（わあ、本当においしいですね！）」「아, 그렇군요!（ああ、そうなんですね！）」。",
        ],
        "extraExamples": [
            {"ko": "오늘 옷이 정말 잘 어울리네요!", "kana": "オヌル オシ チョンマル チャル オウルリネヨ！", "ja": "今日の服、本当によく似合っていますね！"},
            {"ko": "아, 두 분이 대학교 동창이시군요!", "kana": "ア、トゥ ブニ テハッキョ トンチャンイシグニョ！", "ja": "あ、お二人は大学の同級生なんですね！"},
        ],
        "sentences": [
            {
                "id": 1,
                "japanesePrompt": "わあ、ここから見える夜景が本当にきれいですね！",
                "koreanAnswer": "와, 여기서 보는 야경이 진짜 예쁘네요!",
                "kanaReading": "ワ、ヨギソ ポヌン ヤギョンイ チンチャ イェップネヨ！",
                "imgPrompt": "Breathtaking panoramic evening view of sparkling Seoul city lights and Namsan tower from a warm observatory terrace, a delighted young woman smiling in awe.",
                "words": [
                    {"ko": "야경", "kana": "ヤギョン", "ja": "夜景"},
                    {"ko": "예쁘네요!", "kana": "イェップネヨ！", "ja": "きれいですね！"},
                ],
            },
            {
                "id": 2,
                "japanesePrompt": "韓国語の発音が本当にお上手ですね！",
                "koreanAnswer": "한국어 발음이 정말 좋으시네요!",
                "kanaReading": "ハングゴ パルミ チョンマル チョウシネヨ！",
                "imgPrompt": "Warm bright Seoul café table, a friendly Korean colleague smiling warmly and giving an impressed nod to a smiling Japanese friend.",
                "words": [
                    {"ko": "발음", "kana": "パルム", "ja": "発音"},
                    {"ko": "좋으시네요!", "kana": "チョウシネヨ！", "ja": "お上手ですね・良いですね！"},
                ],
            },
            {
                "id": 3,
                "japanesePrompt": "ああ、それで今日こんなに人が多いんですね！",
                "koreanAnswer": "아, 그래서 오늘 이렇게 사람이 많군요!",
                "kanaReading": "ア、クレソ オヌル イロケ サラミ マンクニョ！",
                "imgPrompt": "Lively sunny weekend festival plaza in Seoul with colorful banners and cheerful crowds strolling happily, a smiling visitor nodding in realization.",
                "words": [
                    {"ko": "그래서", "kana": "クレソ", "ja": "それで"},
                    {"ko": "많군요!", "kana": "マンクニョ！", "ja": "多いんですね！"},
                ],
            },
        ],
    },
    {
        "id": 23,
        "chapterId": 4,
        "levelLabel": "TOPIK II（中級入門）",
        "chapterLabel": "Chapter 04 · 修飾・引用・実戦拡張",
        "tabTitle": "23. 〜잖아요 / 〜거든요（共有・理由説明）",
        "cleanPattern": "用言語幹 + 잖아요 / 거든요",
        "grammarNameJa": "〜じゃないですか（お互い知っている確認） / 〜なんです（相手が知らない理由の説明）",
        "connectRuleJa": "どちらもパッチム無関係でそのまま接続！（例：좋잖아요 いいじゃないですか / 바쁘거든요 忙しいんです）",
        "summaryJa": "韓国ドラマのセリフでよく出てくる2大ネイティブ語尾！「美味しいじゃないですか（맛있잖아요）」「実は今日誕生日なんです（오늘 제 생일이거든요）」を自然に使い分けます。",
        "nuancePointsJa": [
            "「-잖아요」は『相手も知っている事実』を軽く確認・同意を求めるときに使います。",
            "「-거든요」は『相手がまだ知らない背景や理由』をさりげなく補足説明するときに使います。",
        ],
        "cautionJa": [
            "❌ 誤用例：相手が知らないことを「-잖아요」で言うと少しぶっきらぼうに聞こえることがあります。初出しの理由には「-거든요」を使いましょう！",
            "⭕ ドラマ頻出句：「원래 그렇잖아요（もともとそうじゃないですか）」「사실 제가 처음이거든요（実は私初めてなんです）」。",
        ],
        "extraExamples": [
            {"ko": "여기는 원래 줄이 길잖아요.", "kana": "ヨギヌン ウォルレ チュリ キルジャナヨ。", "ja": "ここはもともと行列が長いじゃないですか。"},
            {"ko": "오늘 일찍 가야 돼요. 가족 모임이 있거든요.", "kana": "オヌル イルッチク カヤ トェヨ。カジョク モイミ イッコドゥンニョ。", "ja": "今日早く帰らないといけないんです。家族の集まりがあるんです。"},
        ],
        "sentences": [
            {
                "id": 1,
                "japanesePrompt": "ここは駅からも近いじゃないですか。",
                "koreanAnswer": "여기는 역에서도 가깝잖아요.",
                "kanaReading": "ヨギヌン ヨゲソド カッカプチャナヨ。",
                "imgPrompt": "Bright sunny Seoul neighborhood street right next to a clean modern subway station entrance, two friends smiling while walking to a nearby café.",
                "words": [
                    {"ko": "역에서도", "kana": "ヨゲソド", "ja": "駅からも"},
                    {"ko": "가깝잖아요", "kana": "カッカプチャナヨ", "ja": "近いじゃないですか"},
                ],
            },
            {
                "id": 2,
                "japanesePrompt": "今日は私がおごります。実は給料日なんです。",
                "koreanAnswer": "오늘은 제가 살게요. 사실 오늘 월급날이거든요.",
                "kanaReading": "オヌルン チェガ サルッケヨ。サシル オヌル ウォルグムナリゴドゥンニョ。",
                "imgPrompt": "Warm cozy Korean BBQ restaurant table at evening, a cheerful smiling friend raising a glass playfully while treating colleagues to dinner.",
                "words": [
                    {"ko": "월급날", "kana": "ウォルグムナル", "ja": "給料日"},
                    {"ko": "〜거든요", "kana": "〜ゴドゥンニョ", "ja": "〜なんです（理由説明）"},
                ],
            },
            {
                "id": 3,
                "japanesePrompt": "毎日少しずつの練習が一番大事じゃないですか。",
                "koreanAnswer": "매일 조금씩 연습하는 게 제일 중요하잖아요.",
                "kanaReading": "メイル チョグムッシク ヨンスパヌン ゲ チェイル チュンヨハジャナヨ。",
                "imgPrompt": "Warm sunlit study desk with an open Korean notebook, a cup of tea, and a smiling learner nodding warmly with encouragement.",
                "words": [
                    {"ko": "조금씩", "kana": "チョグムッシク", "ja": "少しずつ"},
                    {"ko": "중요하잖아요", "kana": "チュンヨハジャナヨ", "ja": "大事じゃないですか"},
                ],
            },
        ],
    },
    {
        "id": 24,
        "chapterId": 4,
        "levelLabel": "TOPIK II（中級入門）",
        "chapterLabel": "Chapter 04 · 修飾・引用・実戦拡張",
        "tabTitle": "24. 〜다고 해요 / 〜(으)라고 해요（間接話法の基本）",
        "cleanPattern": "平叙：〜(ㄴ/는)다고 해요 / 命令：〜(으)라고 해요",
        "grammarNameJa": "〜だそうです・〜と言っています（伝聞・間接引用）",
        "connectRuleJa": "形容詞は【다고 해요】、動詞現在は【ㄴ/는다고 해요】、過去は【았/었다고 해요】、命令は【(으)라고 해요】（例：맛있다고 해요 / 오라고 해요）",
        "summaryJa": "「明日は晴れるそうです」「ミンスさんが先に始めてくださいと言っていました」など、人から聞いた話やニュースを伝える総仕上げの必須文型です。",
        "nuancePointsJa": [
            "ネイティブの日常会話では「다고 해요」を短く縮約した「-대요（例：내일 맑대요 明日晴れるって）」も超頻出です！",
            "命令の「-(으)라고 해요」も「-래요（例：먼저 먹으래요 先に食べてって）」と縮約してよく使われます。",
        ],
        "cautionJa": [
            "❌ 誤用例：動詞の現在形に「다고」を直接つけないよう注意！가다 → 간다고 해요（⭕）、먹다 → 먹는다고 해요（⭕）。",
            "⭕ ニュース・口コミ：「이 집 떡볶이가 진짜 맛있다고 해요（この店のトッポッキ本当においしいそうです）」。",
        ],
        "extraExamples": [
            {"ko": "뉴스에서 내일 눈이 온다고 해요.", "kana": "ニュスエソ ネイル ヌニ オンダゴ ヘヨ。", "ja": "ニュースで明日雪が降るそうです。"},
            {"ko": "선생님이 큰 소리로 따라 읽으라고 하셨어요.", "kana": "ソンセンニミ クン ソリロ ッタラ イルグラゴ ハショッソヨ。", "ja": "先生が大きな声で真似して読んでくださいとおっしゃいました。"},
        ],
        "sentences": [
            {
                "id": 1,
                "japanesePrompt": "天気予報で明日はすごく暖かいそうです。",
                "koreanAnswer": "일기예보에서 내일은 아주 따뜻하다고 해요.",
                "kanaReading": "イルギイェボエソ ネイルン アジュ ッタットゥタダゴ ヘヨ。",
                "imgPrompt": "Bright cozy morning living room, a smiling young woman glancing at a sunny weather forecast icon on her smartphone while sipping morning coffee.",
                "words": [
                    {"ko": "일기예보", "kana": "イルギイェボ", "ja": "天気予報"},
                    {"ko": "따뜻하다고 해요", "kana": "ッタットゥタダゴ ヘヨ", "ja": "暖かいそうです"},
                ],
            },
            {
                "id": 2,
                "japanesePrompt": "ミンスさんが10分ほど遅れると言っていました。",
                "koreanAnswer": "민수 씨가 십 분쯤 늦는다고 했어요.",
                "kanaReading": "ミンス ッシガ シップンッチュム ヌンヌンダゴ ヘッソヨ。",
                "imgPrompt": "Warm sunlit Seoul café table, a calm smiling young woman looking at a friendly chat message on her smartphone while waiting comfortably.",
                "words": [
                    {"ko": "늦는다고 했어요", "kana": "ヌンヌンダゴ ヘッソヨ", "ja": "遅れると言っていました"},
                ],
            },
            {
                "id": 3,
                "japanesePrompt": "店員さんがこちらに座ってくださいと言いました。",
                "koreanAnswer": "직원이 이쪽에 앉으라고 했어요.",
                "kanaReading": "チグォニ イッチョゲ アンジュラゴ ヘッソヨ。",
                "imgPrompt": "Bright cozy modern Seoul restaurant interior, a smiling friend gesturing warmly toward a sunny window booth just shown by the staff.",
                "words": [
                    {"ko": "직원", "kana": "チグォン", "ja": "店員・スタッフ"},
                    {"ko": "앉으라고 했어요", "kana": "アンジュラゴ ヘッソヨ", "ja": "座ってくださいと言いました"},
                ],
            },
        ],
    },
]

