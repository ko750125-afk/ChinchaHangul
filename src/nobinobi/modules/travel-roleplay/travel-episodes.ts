// Auto-generated from scripts/travel_roleplay_spec.py (COURSE 03 · EP 01 ~ EP 10)

export interface RoleplayBridgeGrammar {
  courseCode: string
  pattern: string
  labelJa: string
}

export interface RoleplayTurn {
  id: string
  order: number
  role: 'clerk' | 'customer'
  speakerJa: string
  korean: string
  kana: string
  japanese: string
  tipJa: string
  audioFemale: string
  audioMale: string
  bridge?: RoleplayBridgeGrammar
}

export interface RoleplayMameItem {
  badge: string
  termKo: string
  kana: string
  descJa: string
}

export interface TravelRoleplayEpisode {
  id: string
  epCode: string
  dayLabel: string
  locationJa: string
  titleJa: string
  subtitleJa: string
  bridgeBadge: string
  clerkRoleJa: string
  customerRoleJa: string
  clerkGender: 'male' | 'female'
  images: {
    side: string
    clerk: string
    customer: string
  }
  turns: RoleplayTurn[]
  mameList: RoleplayMameItem[]
}

export const TRAVEL_ROLEPLAY_EPISODES: TravelRoleplayEpisode[] = [
  {
    "id": "ep01",
    "epCode": "EP 01",
    "dayLabel": "DAY 1 · 聖水洞",
    "locationJa": "聖水洞センイルカフェ",
    "titleJa": "聖水洞のセンイルカフェで注文",
    "subtitleJa": "「〜しています」「〜してもいいですか？」につながる基本カフェ注文",
    "bridgeBadge": "~고 있어요 / ~아/어도 돼요?",
    "clerkRoleJa": "カフェ店員",
    "customerRoleJa": "旅行客（あなた）",
    "clerkGender": "male",
    "images": {
      "side": "/nb/roleplay/ep01-seongsu-side.webp",
      "clerk": "/nb/roleplay/ep01-seongsu-clerk.webp",
      "customer": "/nb/roleplay/ep01-seongsu-customer.webp"
    },
    "turns": [
      {
        "id": "ep01-t01",
        "order": 1,
        "role": "clerk",
        "speakerJa": "カフェ店員",
        "korean": "어서 오세요! 주문하시겠어요?",
        "kana": "オソ オセヨ！ チュムナシゲッソヨ？",
        "japanese": "いらっしゃいませ！ご注文なさいますか？",
        "tipJa": "韓国のカフェ・お店で100%最初に聞かれる定番フレーズです。",
        "audioFemale": "/audio/roleplay-ko/seongsu-ep01-t01-female.mp3",
        "audioMale": "/audio/roleplay-ko/seongsu-ep01-t01-male.mp3"
      },
      {
        "id": "ep01-t02",
        "order": 2,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "바닐라라떼 한 잔하고 소금빵 하나 주세요.",
        "kana": "バニララッテ ハン ジャナゴ ソグムッパン ハナ ジュセヨ。",
        "japanese": "バニララテ1杯と塩パンを1つください。",
        "tipJa": "「〜하고（〜と）」で2つまとめて注文！飲み物は「한 잔（1杯）」、パンは「하나（1つ）」。",
        "audioFemale": "/audio/roleplay-ko/seongsu-ep01-t02-female.mp3",
        "audioMale": "/audio/roleplay-ko/seongsu-ep01-t02-male.mp3"
      },
      {
        "id": "ep01-t03",
        "order": 3,
        "role": "clerk",
        "speakerJa": "カフェ店員",
        "korean": "네! 드시고 가실 건가요?",
        "kana": "ネ！ トゥシゴ ガシル ッコンガヨ？",
        "japanese": "はい！店内でお召し上がりですか？",
        "tipJa": "韓国カフェの必須質問。「드시고 가세요?」や「드시고 가실 건가요?」がネイティブ流！店内なら「먹고 갈게요」、持ち帰りなら「포장이요」。",
        "audioFemale": "/audio/roleplay-ko/seongsu-ep01-t03-female.mp3",
        "audioMale": "/audio/roleplay-ko/seongsu-ep01-t03-male.mp3"
      },
      {
        "id": "ep01-t04",
        "order": 4,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "네, 먹고 갈게요. 생일 컵홀더도 있어요?",
        "kana": "ネ、モッコ ガルッケヨ。センイル コプホルドド イッソヨ？",
        "japanese": "はい、飲んでいきます。誕生日カップホルダーもありますか？",
        "tipJa": "「〜도 있어요?（〜もありますか？）」は特典・在庫確認に万能です！",
        "audioFemale": "/audio/roleplay-ko/seongsu-ep01-t04-female.mp3",
        "audioMale": "/audio/roleplay-ko/seongsu-ep01-t04-male.mp3"
      },
      {
        "id": "ep01-t05",
        "order": 5,
        "role": "clerk",
        "speakerJa": "カフェ店員",
        "korean": "네, 있어요! 지금 나눠 드리고 있어요.",
        "kana": "ネ、イッソヨ！ チグム ナヌォ トゥリゴ イッソヨ。",
        "japanese": "はい、ありますよ！今お配りしています。",
        "tipJa": "「〜고 있어요（〜しています）」は今まさに進行中の動作を表します。",
        "audioFemale": "/audio/roleplay-ko/seongsu-ep01-t05-female.mp3",
        "audioMale": "/audio/roleplay-ko/seongsu-ep01-t05-male.mp3",
        "bridge": {
          "courseCode": "COURSE 04 · 01課",
          "pattern": "~고 있어요",
          "labelJa": "進行形「〜しています」"
        }
      },
      {
        "id": "ep01-t06",
        "order": 6,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "와, 좋아요! 여기 사진 찍어도 돼요?",
        "kana": "ワ、チョアヨ！ ヨギ サジン ッチゴド ドェヨ？",
        "japanese": "わあ、いいですね！ここで写真を撮ってもいいですか？",
        "tipJa": "「사진 찍어도 돼요?」は推し活・旅行で一番使う許可フレーズです。",
        "audioFemale": "/audio/roleplay-ko/seongsu-ep01-t06-female.mp3",
        "audioMale": "/audio/roleplay-ko/seongsu-ep01-t06-male.mp3",
        "bridge": {
          "courseCode": "COURSE 04 · 11課",
          "pattern": "~아/어도 돼요?",
          "labelJa": "許可「〜してもいいですか？」"
        }
      },
      {
        "id": "ep01-t07",
        "order": 7,
        "role": "clerk",
        "speakerJa": "カフェ店員",
        "korean": "네, 편하게 찍으세요! 결제는 카드로 하시겠어요?",
        "kana": "ネ、ピョナゲ ッチグセヨ！ キョルチェヌン カドゥロ ハシゲッソヨ？",
        "japanese": "はい、ご自由に撮ってください！お支払いはカードになさいますか？",
        "tipJa": "韓国はキャッシュレス社会。「카드로 하시겠어요?（カードになさいますか？）」が定番です。",
        "audioFemale": "/audio/roleplay-ko/seongsu-ep01-t07-female.mp3",
        "audioMale": "/audio/roleplay-ko/seongsu-ep01-t07-male.mp3"
      },
      {
        "id": "ep01-t08",
        "order": 8,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "네, 여기 카드요! 감사합니다.",
        "kana": "ネ、ヨギ カドゥヨ！ カムサハムニダ。",
        "japanese": "はい、カードお願いします！ありがとうございます。",
        "tipJa": "カードを差し出しながら「여기 카드요!」と明るく言えば完璧です。",
        "audioFemale": "/audio/roleplay-ko/seongsu-ep01-t08-female.mp3",
        "audioMale": "/audio/roleplay-ko/seongsu-ep01-t08-male.mp3"
      }
    ],
    "mameList": [
      {
        "badge": "推し活文化",
        "termKo": "생일 카페 · 컵홀더",
        "kana": "センイル カペ · コプホルド",
        "descJa": "アイドルの誕生日に開催されるイベントカフェ。ドリンク注文で限定カップホルダーがもらえます。"
      },
      {
        "badge": "カフェ注文",
        "termKo": "먹고 갈게요 / 포장이요",
        "kana": "モッコ ガルッケヨ / ポジャンイヨ",
        "descJa": "店内飲食は「먹고 갈게요」、テイクアウトは「포장이요」と短く答えればOKです。"
      },
      {
        "badge": "人気パン",
        "termKo": "소금빵",
        "kana": "ソグムッパン",
        "descJa": "聖水洞のベーカリーカフェで大定番の塩パン。外はカリッと中はバターたっぷり！"
      }
    ]
  },
  {
    "id": "ep02",
    "epCode": "EP 02",
    "dayLabel": "DAY 1 · 仁川空港",
    "locationJa": "仁川空港鉄道＆コンビニ",
    "titleJa": "仁川空港鉄道＆交通カードチャージ",
    "subtitleJa": "「〜できますか？」を使って空港からソウル市内へスムーズ移動",
    "bridgeBadge": "~(으)ㄹ 수 있어요",
    "clerkRoleJa": "案内スタッフ",
    "customerRoleJa": "旅行客（あなた）",
    "clerkGender": "female",
    "images": {
      "side": "/nb/roleplay/ep02-side.webp",
      "clerk": "/nb/roleplay/ep02-clerk.webp",
      "customer": "/nb/roleplay/ep02-customer.webp"
    },
    "turns": [
      {
        "id": "ep02-t01",
        "order": 1,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "저기요, 공항철도 어디에서 타요?",
        "kana": "チョギヨ、コンハンチョルト オディエソ タヨ？",
        "japanese": "すみません、空港鉄道はどこで乗りますか？",
        "tipJa": "呼びかけの「저기요（すみません）」＋「어디에서 타요?（どこで乗りますか？）」は移動の万能フレーズ。",
        "audioFemale": "/audio/roleplay-ko/travel-ep02-t01-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep02-t01-male.mp3"
      },
      {
        "id": "ep02-t02",
        "order": 2,
        "role": "clerk",
        "speakerJa": "案内スタッフ",
        "korean": "저쪽 지하 일 층이에요.",
        "kana": "チョッチョク チハ イル チュンイエヨ。",
        "japanese": "あちらの地下1階です。",
        "tipJa": "階数は漢数詞（일, 이, 삼…）＋「층（階）」。地下は「지하（チハ）」です。",
        "audioFemale": "/audio/roleplay-ko/travel-ep02-t02-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep02-t02-male.mp3"
      },
      {
        "id": "ep02-t03",
        "order": 3,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "교통카드 여기서 살 수 있어요?",
        "kana": "キョトンカドゥ ヨギソ サル ス イッソヨ？",
        "japanese": "交通カードはここで買えますか？",
        "tipJa": "「〜(으)ㄹ 수 있어요?（〜できますか？）」で可能かどうか尋ねられます。",
        "audioFemale": "/audio/roleplay-ko/travel-ep02-t03-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep02-t03-male.mp3",
        "bridge": {
          "courseCode": "COURSE 04 · 09課",
          "pattern": "~(으)ㄹ 수 있어요",
          "labelJa": "可能「〜できますか？」"
        }
      },
      {
        "id": "ep02-t04",
        "order": 4,
        "role": "clerk",
        "speakerJa": "案内スタッフ",
        "korean": "네, 있어요! 충전도 해 드릴까요?",
        "kana": "ネ、イッソヨ！ チュンジョンド ヘ トゥリルッカヨ？",
        "japanese": "はい、ありますよ！チャージもいたしましょうか？",
        "tipJa": "交通カードのチャージは「충전（充電・チャージ）」と言います。",
        "audioFemale": "/audio/roleplay-ko/travel-ep02-t04-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep02-t04-male.mp3"
      },
      {
        "id": "ep02-t05",
        "order": 5,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "네, 이만 원 충전해 주세요.",
        "kana": "ネ、イマン ウォン チュンジョネ ジュセヨ。",
        "japanese": "はい、2万ウォンチャージしてください。",
        "tipJa": "「金額＋충전해 주세요」を覚えればコンビニでも駅でもすぐチャージできます。",
        "audioFemale": "/audio/roleplay-ko/travel-ep02-t05-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep02-t05-male.mp3"
      },
      {
        "id": "ep02-t06",
        "order": 6,
        "role": "clerk",
        "speakerJa": "案内スタッフ",
        "korean": "네! 결제는 어떻게 하시겠어요?",
        "kana": "ネ！ キョルチェヌン オットケ ハシゲッソヨ？",
        "japanese": "はい！お支払いはどうなさいますか？",
        "tipJa": "「결제는 어떻게 하시겠어요?（お支払いはどうなさいますか？）」はレジでよく聞かれる定番フレーズです。",
        "audioFemale": "/audio/roleplay-ko/travel-ep02-t06-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep02-t06-male.mp3"
      },
      {
        "id": "ep02-t07",
        "order": 7,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "현금으로 할 수 있어요?",
        "kana": "ヒョングムロ ハル ス イッソヨ？",
        "japanese": "現金でできますか？",
        "tipJa": "「현금（現金）」＋「으로（〜で）」。カードなら「카드로 할 수 있어요?」。",
        "audioFemale": "/audio/roleplay-ko/travel-ep02-t07-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep02-t07-male.mp3",
        "bridge": {
          "courseCode": "COURSE 04 · 09課",
          "pattern": "~(으)ㄹ 수 있어요",
          "labelJa": "可能「〜できますか？」"
        }
      },
      {
        "id": "ep02-t08",
        "order": 8,
        "role": "clerk",
        "speakerJa": "案内スタッフ",
        "korean": "네, 가능해요! 카드 여기 있습니다.",
        "kana": "ネ、カヌンヘヨ！ カドゥ ヨギ イッスムニダ。",
        "japanese": "はい、大丈夫ですよ！カードこちらです。",
        "tipJa": "「가능해요（可能です・大丈夫です）」は店員さんがよく使う親切表現です。",
        "audioFemale": "/audio/roleplay-ko/travel-ep02-t08-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep02-t08-male.mp3"
      }
    ],
    "mameList": [
      {
        "badge": "空港移動",
        "termKo": "공항철도 (AREX)",
        "kana": "コンハンチョルト",
        "descJa": "仁川空港からソウル駅まで直通列車で約43分。一般列車なら弘大入口にも止まります。"
      },
      {
        "badge": "交通カード",
        "termKo": "교통카드 충전",
        "kana": "キョトンカドゥ チュンジョン",
        "descJa": "T-moneyカードや気候同行カードはコンビニや駅の券売機で現金チャージできます。"
      }
    ]
  },
  {
    "id": "ep03",
    "epCode": "EP 03",
    "dayLabel": "DAY 1 · 明洞ホテル",
    "locationJa": "明洞ブティックホテル",
    "titleJa": "ホテルチェックイン＆荷物預け",
    "subtitleJa": "「〜してください」で荷物預けとWi-Fi確認までスマートに解決",
    "bridgeBadge": "~아/어 주세요",
    "clerkRoleJa": "フロントスタッフ",
    "customerRoleJa": "旅行客（あなた）",
    "clerkGender": "male",
    "images": {
      "side": "/nb/roleplay/ep03-side.webp",
      "clerk": "/nb/roleplay/ep03-clerk.webp",
      "customer": "/nb/roleplay/ep03-customer.webp"
    },
    "turns": [
      {
        "id": "ep03-t01",
        "order": 1,
        "role": "clerk",
        "speakerJa": "フロントスタッフ",
        "korean": "어서 오세요! 체크인이세요?",
        "kana": "オソ オセヨ！ チェクインイセヨ？",
        "japanese": "いらっしゃいませ！チェックインですか？",
        "tipJa": "チェックアウトは「체크아웃이세요?」になります。",
        "audioFemale": "/audio/roleplay-ko/travel-ep03-t01-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep03-t01-male.mp3"
      },
      {
        "id": "ep03-t02",
        "order": 2,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "네, 예약했어요. 여권 여기 있어요.",
        "kana": "ネ、イェヤケッソヨ。ヨクォン ヨギ イッソヨ。",
        "japanese": "はい、予約しました。パスポートはこちらです。",
        "tipJa": "「여권（パスポート）」を出しながら言えば英語なしでも一発で通じます。",
        "audioFemale": "/audio/roleplay-ko/travel-ep03-t02-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep03-t02-male.mp3"
      },
      {
        "id": "ep03-t03",
        "order": 3,
        "role": "clerk",
        "speakerJa": "フロントスタッフ",
        "korean": "감사합니다. 이박 맞으세요?",
        "kana": "カムサハムニダ。イバク マジュセヨ？",
        "japanese": "ありがとうございます。2泊でお間違いないですか？",
        "tipJa": "泊数は漢数詞＋「박（泊）」。1泊＝일박、2泊＝이박、3泊＝삼박。",
        "audioFemale": "/audio/roleplay-ko/travel-ep03-t03-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep03-t03-male.mp3"
      },
      {
        "id": "ep03-t04",
        "order": 4,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "네, 맞아요. 조식도 있어요?",
        "kana": "ネ、マジャヨ。チョシクト イッソヨ？",
        "japanese": "はい、合っています。朝食もありますか？",
        "tipJa": "ホテルの朝食は「조식（朝食）」と言います。",
        "audioFemale": "/audio/roleplay-ko/travel-ep03-t04-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep03-t04-male.mp3"
      },
      {
        "id": "ep03-t05",
        "order": 5,
        "role": "clerk",
        "speakerJa": "フロントスタッフ",
        "korean": "네, 아침 일곱 시부터예요.",
        "kana": "ネ、アチム イルゴプ シブトイェヨ。",
        "japanese": "はい、朝7時からです。",
        "tipJa": "時間は固有数詞＋「시（時）」＋「부터（〜から）」。",
        "audioFemale": "/audio/roleplay-ko/travel-ep03-t05-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep03-t05-male.mp3"
      },
      {
        "id": "ep03-t06",
        "order": 6,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "짐 좀 보관해 주세요.",
        "kana": "チム チョム ポグァネ ジュセヨ。",
        "japanese": "荷物をちょっと預かってください。",
        "tipJa": "韓国のホテルでは「보관해 주세요（保管してください・預かってください）」が自然な定番表現です。",
        "audioFemale": "/audio/roleplay-ko/travel-ep03-t06-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep03-t06-male.mp3",
        "bridge": {
          "courseCode": "COURSE 04 · 04課",
          "pattern": "~아/어 주세요",
          "labelJa": "依頼「〜してください」"
        }
      },
      {
        "id": "ep03-t07",
        "order": 7,
        "role": "clerk",
        "speakerJa": "フロントスタッフ",
        "korean": "네, 알겠습니다! 여기 번호표예요.",
        "kana": "ネ、アルゲッスムニダ！ ヨギ ポノピョエヨ。",
        "japanese": "はい、かしこまりました！こちら番号札です。",
        "tipJa": "「번호표（番号札）」は荷物受け取りまで大切に保管しましょう。",
        "audioFemale": "/audio/roleplay-ko/travel-ep03-t07-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep03-t07-male.mp3"
      },
      {
        "id": "ep03-t08",
        "order": 8,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "와이파이 비밀번호 알려 주세요.",
        "kana": "ワイパイ ピミルボノ アルリョ ジュセヨ。",
        "japanese": "Wi-Fiのパスワードを教えてください。",
        "tipJa": "「알려 주세요（教えてください）」はカフェやホテルで超頻出の依頼フレーズ！",
        "audioFemale": "/audio/roleplay-ko/travel-ep03-t08-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep03-t08-male.mp3",
        "bridge": {
          "courseCode": "COURSE 04 · 04課",
          "pattern": "~아/어 주세요",
          "labelJa": "依頼「〜してください」"
        }
      }
    ],
    "mameList": [
      {
        "badge": "ホテル必須",
        "termKo": "짐 맡기기",
        "kana": "チム マッキギ",
        "descJa": "チェックイン前・チェックアウト後も「짐 좀 보관해 주세요」でフロントにスーツケースを預けられます。"
      },
      {
        "badge": "Wi-Fi確認",
        "termKo": "와이파이 비밀번호",
        "kana": "ワイパイ ピミルボノ",
        "descJa": "パスワードは「비밀번호（秘密番号）」または「비번（ピボン）」と言います。"
      }
    ]
  },
  {
    "id": "ep04",
    "epCode": "EP 04",
    "dayLabel": "DAY 1 · 弘大",
    "locationJa": "弘大オリーブヤング",
    "titleJa": "弘大オリヤンでコスメ買い物＆免税",
    "subtitleJa": "「〜してみる」でテスターお試し＆即時タックスリファンド！",
    "bridgeBadge": "~아/어 보다",
    "clerkRoleJa": "オリヤン店員",
    "customerRoleJa": "旅行客（あなた）",
    "clerkGender": "female",
    "images": {
      "side": "/nb/roleplay/ep04-side.webp",
      "clerk": "/nb/roleplay/ep04-clerk.webp",
      "customer": "/nb/roleplay/ep04-customer.webp"
    },
    "turns": [
      {
        "id": "ep04-t01",
        "order": 1,
        "role": "clerk",
        "speakerJa": "オリヤン店員",
        "korean": "안녕하세요! 찾으시는 거 있어요?",
        "kana": "アンニョンハセヨ！ チャジュシヌン ゴ イッソヨ？",
        "japanese": "こんにちは！お探しのものはありますか？",
        "tipJa": "コスメショップや服屋で必ずかけられる声かけです。",
        "audioFemale": "/audio/roleplay-ko/travel-ep04-t01-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep04-t01-male.mp3"
      },
      {
        "id": "ep04-t02",
        "order": 2,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "인기 있는 선크림 어디 있어요?",
        "kana": "インキ インヌン ソンクリーム オディ イッソヨ？",
        "japanese": "人気の日焼け止めはどこにありますか？",
        "tipJa": "「인기 있는 〜（人気のある〜）」でおすすめコーナーをすぐ聞けます！",
        "audioFemale": "/audio/roleplay-ko/travel-ep04-t02-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep04-t02-male.mp3"
      },
      {
        "id": "ep04-t03",
        "order": 3,
        "role": "clerk",
        "speakerJa": "オリヤン店員",
        "korean": "여기 있어요! 이게 제일 잘 나가요.",
        "kana": "ヨギ イッソヨ！ イゲ チェイル チャル ナガヨ。",
        "japanese": "こちらです！これが一番よく売れています。",
        "tipJa": "「제일 잘 나가요（一番売れています）」はショップ店員の定番フレーズ。",
        "audioFemale": "/audio/roleplay-ko/travel-ep04-t03-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep04-t03-male.mp3"
      },
      {
        "id": "ep04-t04",
        "order": 4,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "이거 한 번 써 봐도 돼요?",
        "kana": "イゴ ハン ボン ッソ ブァド ドェヨ？",
        "japanese": "これ一度使ってみてもいいですか？",
        "tipJa": "「써 보다（使ってみる）」はテスターを試すときの必須フレーズ！",
        "audioFemale": "/audio/roleplay-ko/travel-ep04-t04-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep04-t04-male.mp3",
        "bridge": {
          "courseCode": "COURSE 04 · 03課",
          "pattern": "~아/어 보다",
          "labelJa": "試行「〜してみる」"
        }
      },
      {
        "id": "ep04-t05",
        "order": 5,
        "role": "clerk",
        "speakerJa": "オリヤン店員",
        "korean": "네, 테스터 써 보세요!",
        "kana": "ネ、テスト ッソ ボセヨ！",
        "japanese": "はい、テスターを使ってみてください！",
        "tipJa": "「〜아/어 보세요」は「〜してみてください」という丁寧なすすめ方です。",
        "audioFemale": "/audio/roleplay-ko/travel-ep04-t05-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep04-t05-male.mp3",
        "bridge": {
          "courseCode": "COURSE 04 · 03課",
          "pattern": "~아/어 보다",
          "labelJa": "試行「〜してみてください」"
        }
      },
      {
        "id": "ep04-t06",
        "order": 6,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "촉촉하고 좋아요! 두 개 주세요.",
        "kana": "チョクチョカゴ チョアヨ！ トゥ ゲ ジュセヨ。",
        "japanese": "しっとりしていていいですね！2つください。",
        "tipJa": "「촉촉하다（しっとりしている）」はK-ビューティー最頻出の褒め言葉！",
        "audioFemale": "/audio/roleplay-ko/travel-ep04-t06-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep04-t06-male.mp3"
      },
      {
        "id": "ep04-t07",
        "order": 7,
        "role": "clerk",
        "speakerJa": "オリヤン店員",
        "korean": "여권 있으세요? 면세 돼요.",
        "kana": "ヨクォン イッスセヨ？ ミョンセ ドェヨ。",
        "japanese": "パスポートはお持ちですか？免税できますよ。",
        "tipJa": "オリーブヤングは1万5千ウォン以上でパスポート提示すればレジで即時免税！",
        "audioFemale": "/audio/roleplay-ko/travel-ep04-t07-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep04-t07-male.mp3"
      },
      {
        "id": "ep04-t08",
        "order": 8,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "네, 여기 여권하고 카드요!",
        "kana": "ネ、ヨギ ヨクォナゴ カドゥヨ！",
        "japanese": "はい、パスポートとカードお願いします！",
        "tipJa": "「A하고 B요!（AとBです！）」で2つ一緒に渡せます。",
        "audioFemale": "/audio/roleplay-ko/travel-ep04-t08-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep04-t08-male.mp3"
      }
    ],
    "mameList": [
      {
        "badge": "即時免税",
        "termKo": "즉시 환급 (면세)",
        "kana": "チュクシ ファングプ (ミョンセ)",
        "descJa": "オリーブヤングではパスポート原本をレジで出せば、その場で税金分が引かれた金額で決済できます。"
      },
      {
        "badge": "K-コスメ語彙",
        "termKo": "촉촉해요 / 1+1 (원플러스원)",
        "kana": "チョクチョケヨ / ウォンプロスウォン",
        "descJa": "韓国ドラッグストア名物の「1+1（1個買うと1個おまけ）」ポップも要チェック！"
      }
    ]
  },
  {
    "id": "ep05",
    "epCode": "EP 05",
    "dayLabel": "DAY 2 · 乙支路",
    "locationJa": "乙支路サムギョプサル食堂",
    "titleJa": "乙支路サムギョプサル食堂で注文",
    "subtitleJa": "「이 인분（2人前）」と「焼いてください・おかわりください」をマスター",
    "bridgeBadge": "이 인분 / ~아/어 주세요",
    "clerkRoleJa": "食堂のおばちゃん",
    "customerRoleJa": "旅行客（あなた）",
    "clerkGender": "female",
    "images": {
      "side": "/nb/roleplay/ep05-side.webp",
      "clerk": "/nb/roleplay/ep05-clerk.webp",
      "customer": "/nb/roleplay/ep05-customer.webp"
    },
    "turns": [
      {
        "id": "ep05-t01",
        "order": 1,
        "role": "clerk",
        "speakerJa": "食堂のおばちゃん",
        "korean": "어서 오세요! 몇 분이세요?",
        "kana": "オソ オセヨ！ ミョッ プニセヨ？",
        "japanese": "いらっしゃいませ！何名様ですか？",
        "tipJa": "「몇 분이세요?（何名様ですか？）」は食堂に入ると必ず聞かれます。",
        "audioFemale": "/audio/roleplay-ko/travel-ep05-t01-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep05-t01-male.mp3"
      },
      {
        "id": "ep05-t02",
        "order": 2,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "두 명이요. 자리 있어요?",
        "kana": "トゥ ミョンイヨ。チャリ イッソヨ？",
        "japanese": "2名です。席はありますか？",
        "tipJa": "人数は固有数詞＋「명（名）」。1人＝한 명、2人＝두 명、3人＝세 명。",
        "audioFemale": "/audio/roleplay-ko/travel-ep05-t02-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep05-t02-male.mp3"
      },
      {
        "id": "ep05-t03",
        "order": 3,
        "role": "clerk",
        "speakerJa": "食堂のおばちゃん",
        "korean": "네, 이쪽 앉으세요! 뭐 드실래요?",
        "kana": "ネ、イッチョク アンジュセヨ！ ムォ トゥシルレヨ？",
        "japanese": "はい、こちらにどうぞ！何になさいますか？",
        "tipJa": "「뭐 드실래요?（何になさいますか？）」は食堂の定番注文確認です。",
        "audioFemale": "/audio/roleplay-ko/travel-ep05-t03-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep05-t03-male.mp3"
      },
      {
        "id": "ep05-t04",
        "order": 4,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "삼겹살 이 인분하고 콜라 하나 주세요.",
        "kana": "サムギョプサル イ インブナゴ コルラ ハナ ジュセヨ。",
        "japanese": "サムギョプサル2人前とコーラ1本ください。",
        "tipJa": "超重要！「인분（人前）」は必ず漢数詞（일, 이, 삼）を使います！×두 인분 → ○이 인분。",
        "audioFemale": "/audio/roleplay-ko/travel-ep05-t04-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep05-t04-male.mp3"
      },
      {
        "id": "ep05-t05",
        "order": 5,
        "role": "clerk",
        "speakerJa": "食堂のおばちゃん",
        "korean": "네! 김치찌개는 안 필요하세요?",
        "kana": "ネ！ キムチチゲヌン アン ピリョハセヨ？",
        "japanese": "はい！キムチチゲはいりませんか？",
        "tipJa": "韓国の焼肉屋さんではチゲやご飯を一緒に頼むのが定番です。",
        "audioFemale": "/audio/roleplay-ko/travel-ep05-t05-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep05-t05-male.mp3"
      },
      {
        "id": "ep05-t06",
        "order": 6,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "네, 하나 주세요! 공기밥도 두 개 주세요.",
        "kana": "ネ、ハナ ジュセヨ！ コンギパプト トゥ ゲ ジュセヨ。",
        "japanese": "はい、1つください！ご飯も2つください。",
        "tipJa": "食堂で白ご飯を頼むときは「공기밥（コンギパプ）」と言います！",
        "audioFemale": "/audio/roleplay-ko/travel-ep05-t06-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep05-t06-male.mp3",
        "bridge": {
          "courseCode": "COURSE 04 · 04課",
          "pattern": "~아/어 주세요",
          "labelJa": "依頼「〜してください」"
        }
      },
      {
        "id": "ep05-t07",
        "order": 7,
        "role": "clerk",
        "speakerJa": "食堂のおばちゃん",
        "korean": "네, 바로 준비해 드릴게요!",
        "kana": "ネ、パロ チュンビヘ ドゥリルッケヨ！",
        "japanese": "はい、すぐご用意しますね！",
        "tipJa": "「드릴게요（差し上げますね）」は店員さんの親切な返答です。",
        "audioFemale": "/audio/roleplay-ko/travel-ep05-t07-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep05-t07-male.mp3"
      },
      {
        "id": "ep05-t08",
        "order": 8,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "저기요, 상추 좀 더 주세요!",
        "kana": "チョギヨ、サンチュ チョム ト ジュセヨ！",
        "japanese": "すみません、サンチュをもう少しください！",
        "tipJa": "おかわりは「〜 좀 더 주세요（〜もう少しください）」で何でも通じます！",
        "audioFemale": "/audio/roleplay-ko/travel-ep05-t08-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep05-t08-male.mp3",
        "bridge": {
          "courseCode": "COURSE 04 · 04課",
          "pattern": "~아/어 주세요",
          "labelJa": "依頼「もう少しください」"
        }
      }
    ],
    "mameList": [
      {
        "badge": "数詞の鉄則",
        "termKo": "일 인분 · 이 인분 · 삼 인분",
        "kana": "イル インブン · イ インブン · サム インブン",
        "descJa": "「〜人前（인분）」は漢数詞（일, 이, 삼）と組み合わせます。「두 인분」とは言わないので注意！"
      },
      {
        "badge": "おかわり無料",
        "termKo": "반찬 · 상추 리필",
        "kana": "パンチャン · サンチュ リピル",
        "descJa": "韓国食堂のおかず（반찬）やサンチュはおかわり無料。「〜 좀 더 주세요」で気軽に頼めます。"
      }
    ]
  },
  {
    "id": "ep06",
    "epCode": "EP 06",
    "dayLabel": "DAY 2 · 蚕室",
    "locationJa": "蚕室K-POPコンサート会場",
    "titleJa": "蚕室K-POPコンサート入場＆グッズ",
    "subtitleJa": "「〜している（状態）」でグッズ列・ペンライト在庫を確認！",
    "bridgeBadge": "~아/어 있어요",
    "clerkRoleJa": "会場スタッフ",
    "customerRoleJa": "旅行客（あなた）",
    "clerkGender": "male",
    "images": {
      "side": "/nb/roleplay/ep06-side.webp",
      "clerk": "/nb/roleplay/ep06-clerk.webp",
      "customer": "/nb/roleplay/ep06-customer.webp"
    },
    "turns": [
      {
        "id": "ep06-t01",
        "order": 1,
        "role": "clerk",
        "speakerJa": "会場スタッフ",
        "korean": "안녕하세요! 티켓 보여 주세요.",
        "kana": "アンニョンハセヨ！ ティケッ ポヨ ジュセヨ。",
        "japanese": "こんにちは！チケットを見せてください。",
        "tipJa": "「보여 주세요（見せてください）」は入場ゲートや本人確認でよく聞かれます。",
        "audioFemale": "/audio/roleplay-ko/travel-ep06-t01-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep06-t01-male.mp3"
      },
      {
        "id": "ep06-t02",
        "order": 2,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "네, 여기 있어요! 굿즈 어디예요?",
        "kana": "ネ、ヨギ イッソヨ！ クッチュ オディイェヨ？",
        "japanese": "はい、こちらです！グッズ売り場はどこですか？",
        "tipJa": "コンサートグッズは韓国でも「굿즈（クッチュ）」または「MD」と言います。",
        "audioFemale": "/audio/roleplay-ko/travel-ep06-t02-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep06-t02-male.mp3"
      },
      {
        "id": "ep06-t03",
        "order": 3,
        "role": "clerk",
        "speakerJa": "会場スタッフ",
        "korean": "저쪽 오른쪽 부스에 줄 서 있어요.",
        "kana": "チョッチョク オルンッチョク ブスエ チュル ソ イッソヨ。",
        "japanese": "あちらの右側のブースに列ができています。",
        "tipJa": "「줄 서 있어요（列に並んでいる状態だ）」は結果の継続を表す「〜아/어 있어요」！",
        "audioFemale": "/audio/roleplay-ko/travel-ep06-t03-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep06-t03-male.mp3",
        "bridge": {
          "courseCode": "COURSE 04 · 02課",
          "pattern": "~아/어 있어요",
          "labelJa": "状態継続「並んでいます」"
        }
      },
      {
        "id": "ep06-t04",
        "order": 4,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "응원봉 아직 남아 있어요?",
        "kana": "ウンウォンボン アジク ナマ イッソヨ？",
        "japanese": "ペンライトはまだ残っていますか？",
        "tipJa": "「남아 있어요?（残っていますか？）」は限定グッズやパンの在庫確認に超便利！",
        "audioFemale": "/audio/roleplay-ko/travel-ep06-t04-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep06-t04-male.mp3",
        "bridge": {
          "courseCode": "COURSE 04 · 02課",
          "pattern": "~아/어 있어요",
          "labelJa": "状態継続「残っていますか？」"
        }
      },
      {
        "id": "ep06-t05",
        "order": 5,
        "role": "clerk",
        "speakerJa": "会場スタッフ",
        "korean": "네, 아직 있어요! 배터리도 필요하세요?",
        "kana": "ネ、アジク イッソヨ！ ペトリド ピリョハセヨ？",
        "japanese": "はい、まだありますよ！電池も必要ですか？",
        "tipJa": "韓国のペンライトは電池別売りが多いので「배터리（電池）」も要チェック！",
        "audioFemale": "/audio/roleplay-ko/travel-ep06-t05-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep06-t05-male.mp3"
      },
      {
        "id": "ep06-t06",
        "order": 6,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "네, 응원봉 하나하고 배터리 주세요.",
        "kana": "ネ、ウンウォンボン ハナハゴ ペトリ ジュセヨ。",
        "japanese": "はい、ペンライト1つと電池をください。",
        "tipJa": "「A하고 B 주세요」でサクッとまとめて購入！",
        "audioFemale": "/audio/roleplay-ko/travel-ep06-t06-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep06-t06-male.mp3"
      },
      {
        "id": "ep06-t07",
        "order": 7,
        "role": "clerk",
        "speakerJa": "会場スタッフ",
        "korean": "오만 원입니다. 카드로 하시겠어요?",
        "kana": "オマン ウォニムニダ。カドゥロ ハシゲッソヨ？",
        "japanese": "5万ウォンです。カードでお支払いですか？",
        "tipJa": "韓国のお会計では「카드로 하시겠어요?（カードになさいますか？）」が自然で定番の聞き方です。",
        "audioFemale": "/audio/roleplay-ko/travel-ep06-t07-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep06-t07-male.mp3"
      },
      {
        "id": "ep06-t08",
        "order": 8,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "네, 여기 카드요! 감사합니다.",
        "kana": "ネ、ヨギ カドゥヨ！ カムサハムニダ。",
        "japanese": "はい、カードお願いします！ありがとうございます。",
        "tipJa": "韓国のコンサート会場のグッズブースはカード決済が基本です。",
        "audioFemale": "/audio/roleplay-ko/travel-ep06-t08-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep06-t08-male.mp3"
      }
    ],
    "mameList": [
      {
        "badge": "推し活必須",
        "termKo": "응원봉 (応援棒)",
        "kana": "ウンウォンボン",
        "descJa": "K-POPの公式ペンライトのこと。会場で座席番号とBluetooth連動（연동）させるのが韓国流です。"
      },
      {
        "badge": "会場用語",
        "termKo": "티켓 부스 · 굿즈(MD)",
        "kana": "ティケッ プス · クッチュ",
        "descJa": "チケット引換所は「티켓 부스」、公式グッズは「굿즈」または「MD」と表示されています。"
      }
    ]
  },
  {
    "id": "ep07",
    "epCode": "EP 07",
    "dayLabel": "DAY 3 · 北村韓屋村",
    "locationJa": "北村韓屋村 韓服レンタル店",
    "titleJa": "北村韓屋村で韓服レンタル",
    "subtitleJa": "「〜してみたいです」で憧れの韓服選び＆ヘアセットを伝える",
    "bridgeBadge": "~아/어 보고 싶어요",
    "clerkRoleJa": "韓服店スタッフ",
    "customerRoleJa": "旅行客（あなた）",
    "clerkGender": "female",
    "images": {
      "side": "/nb/roleplay/ep07-side.webp",
      "clerk": "/nb/roleplay/ep07-clerk.webp",
      "customer": "/nb/roleplay/ep07-customer.webp"
    },
    "turns": [
      {
        "id": "ep07-t01",
        "order": 1,
        "role": "clerk",
        "speakerJa": "韓服店スタッフ",
        "korean": "어서 오세요! 예약하셨어요?",
        "kana": "オソ オセヨ！ イェヤカショッソヨ？",
        "japanese": "いらっしゃいませ！ご予約されましたか？",
        "tipJa": "景福宮・北村エリアの韓服レンタルは事前予約が便利です。",
        "audioFemale": "/audio/roleplay-ko/travel-ep07-t01-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep07-t01-male.mp3"
      },
      {
        "id": "ep07-t02",
        "order": 2,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "네, 열한 시 예약했어요.",
        "kana": "ネ、ヨラン シ イェヤケッソヨ。",
        "japanese": "はい、11時に予約しました。",
        "tipJa": "11時は「열한 시（ヨラン シ）」。固有数詞で言います。",
        "audioFemale": "/audio/roleplay-ko/travel-ep07-t02-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep07-t02-male.mp3"
      },
      {
        "id": "ep07-t03",
        "order": 3,
        "role": "clerk",
        "speakerJa": "韓服店スタッフ",
        "korean": "어떤 색깔 좋아하세요?",
        "kana": "オットン セッカル チョアハセヨ？",
        "japanese": "どんな色がお好きですか？",
        "tipJa": "「어떤 색깔（どんな色）」は買い物やレンタルでよく聞かれます。",
        "audioFemale": "/audio/roleplay-ko/travel-ep07-t03-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep07-t03-male.mp3"
      },
      {
        "id": "ep07-t04",
        "order": 4,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "분홍색 한복 입어 보고 싶어요.",
        "kana": "プノンセク ハンボク イボ ボゴ シポヨ。",
        "japanese": "ピンク色の韓服を着てみたいです。",
        "tipJa": "「입어 보다（着てみる）」＋「〜고 싶어요（〜したい）」＝「着てみたいです」！",
        "audioFemale": "/audio/roleplay-ko/travel-ep07-t04-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep07-t04-male.mp3",
        "bridge": {
          "courseCode": "COURSE 04 · 05課",
          "pattern": "~아/어 보고 싶어요",
          "labelJa": "願望＋試行「〜してみたいです」"
        }
      },
      {
        "id": "ep07-t05",
        "order": 5,
        "role": "clerk",
        "speakerJa": "韓服店スタッフ",
        "korean": "이 치마 예뻐요! 머리도 같이 하실래요?",
        "kana": "イ チマ イェッポヨ！ モリド カチ ハシルレヨ？",
        "japanese": "このチマ可愛いですよ！ヘアセットも一緒になさいますか？",
        "tipJa": "「머리도 같이 하실래요?（髪も一緒になさいますか？）」＝韓服に合う編み込みヘアセットの案内です。",
        "audioFemale": "/audio/roleplay-ko/travel-ep07-t05-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep07-t05-male.mp3"
      },
      {
        "id": "ep07-t06",
        "order": 6,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "네, 예쁘게 묶어 주세요.",
        "kana": "ネ、イェップゲ ムッコ ジュセヨ。",
        "japanese": "はい、可愛く結んでください。",
        "tipJa": "「예쁘게（可愛く・綺麗に）」＋「묶어 주세요（結んでください）」。",
        "audioFemale": "/audio/roleplay-ko/travel-ep07-t06-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep07-t06-male.mp3"
      },
      {
        "id": "ep07-t07",
        "order": 7,
        "role": "clerk",
        "speakerJa": "韓服店スタッフ",
        "korean": "잘 어울려요! 대여 시간은 네 시간이에요.",
        "kana": "チャル オウルリョヨ！ テヨ シガヌン ネ シガニエヨ。",
        "japanese": "よくお似合いですよ！レンタル時間は4時間です。",
        "tipJa": "「잘 어울려요（よく似合います）」は褒め言葉の定番！時間は固有数詞「네 시간（4時間）」。",
        "audioFemale": "/audio/roleplay-ko/travel-ep07-t07-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep07-t07-male.mp3"
      },
      {
        "id": "ep07-t08",
        "order": 8,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "감사합니다! 경복궁에서 사진 찍어 보고 싶어요!",
        "kana": "カムサハムニダ！ キョンボックンエソ サジン ッチゴ ボゴ シポヨ！",
        "japanese": "ありがとうございます！景福宮で写真を撮ってみたいです！",
        "tipJa": "景福宮（경복궁）は韓服を着て行くと入場料が無料になります！",
        "audioFemale": "/audio/roleplay-ko/travel-ep07-t08-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep07-t08-male.mp3",
        "bridge": {
          "courseCode": "COURSE 04 · 05課",
          "pattern": "~아/어 보고 싶어요",
          "labelJa": "願望＋試行「〜してみたいです」"
        }
      }
    ],
    "mameList": [
      {
        "badge": "お得情報",
        "termKo": "한복 무료 입장",
        "kana": "ハンボク ムリョ イプチャン",
        "descJa": "韓服を着て景福宮・昌徳宮などの古宮へ行くと入場料が無料になります！"
      },
      {
        "badge": "色表現",
        "termKo": "분홍색 · 하늘색 · 흰색",
        "kana": "プノンセク · ハヌルセク · ヒンセク",
        "descJa": "ピンク（분홍색）、水色（하늘색）、白（흰색）を覚えておくと好みの色を選べます。"
      }
    ]
  },
  {
    "id": "ep08",
    "epCode": "EP 08",
    "dayLabel": "DAY 3 · 広蔵市場",
    "locationJa": "広蔵市場の屋台グルメ",
    "titleJa": "広蔵市場の屋台でグルメ食べ歩き",
    "subtitleJa": "「〜したことがありますか？」で市場の名物ピンデットッに挑戦！",
    "bridgeBadge": "~아/어 봤어요",
    "clerkRoleJa": "屋台のおばちゃん",
    "customerRoleJa": "旅行客（あなた）",
    "clerkGender": "female",
    "images": {
      "side": "/nb/roleplay/ep08-side.webp",
      "clerk": "/nb/roleplay/ep08-clerk.webp",
      "customer": "/nb/roleplay/ep08-customer.webp"
    },
    "turns": [
      {
        "id": "ep08-t01",
        "order": 1,
        "role": "clerk",
        "speakerJa": "屋台のおばちゃん",
        "korean": "어서 와요! 뭐 드릴까요?",
        "kana": "オソ ワヨ！ ムォ ドゥリルッカヨ？",
        "japanese": "いらっしゃい！何にしましょうか？",
        "tipJa": "市場の屋台では「뭐 드릴까요?（何をお出ししましょうか？）」が定番の掛け声です。",
        "audioFemale": "/audio/roleplay-ko/travel-ep08-t01-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep08-t01-male.mp3"
      },
      {
        "id": "ep08-t02",
        "order": 2,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "떡볶이 일 인분하고 빈대떡 하나 주세요.",
        "kana": "トッポッキ イル インブナゴ ピンデットク ハナ ジュセヨ。",
        "japanese": "トッポッキ1人前とピンデットッを1枚ください。",
        "tipJa": "ここでも「일 인분（1人前）」は漢数詞！広蔵市場の名物セットです。",
        "audioFemale": "/audio/roleplay-ko/travel-ep08-t02-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep08-t02-male.mp3"
      },
      {
        "id": "ep08-t03",
        "order": 3,
        "role": "clerk",
        "speakerJa": "屋台のおばちゃん",
        "korean": "빈대떡 먹어 봤어요?",
        "kana": "ピンデットク モゴ ブァッソヨ？",
        "japanese": "ピンデットッは食べたことありますか？",
        "tipJa": "「〜아/어 봤어요?（〜したことがありますか？）」は経験を聞く重要表現！",
        "audioFemale": "/audio/roleplay-ko/travel-ep08-t03-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep08-t03-male.mp3",
        "bridge": {
          "courseCode": "COURSE 04 · 03課",
          "pattern": "~아/어 봤어요",
          "labelJa": "経験「〜したことがありますか？」"
        }
      },
      {
        "id": "ep08-t04",
        "order": 4,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "아니요, 처음 먹어 봐요! 매워요?",
        "kana": "アニヨ、チョウム モゴ ブァヨ！ メウォヨ？",
        "japanese": "いいえ、初めて食べます！辛いですか？",
        "tipJa": "「처음（初めて）」＋「매워요?（辛いですか？）」はグルメ旅の必須コンビ！",
        "audioFemale": "/audio/roleplay-ko/travel-ep08-t04-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep08-t04-male.mp3"
      },
      {
        "id": "ep08-t05",
        "order": 5,
        "role": "clerk",
        "speakerJa": "屋台のおばちゃん",
        "korean": "안 매워요! 아주 바삭해요.",
        "kana": "アン メウォヨ！ アジュ パサケヨ。",
        "japanese": "辛くないですよ！すごくサクサクですよ。",
        "tipJa": "「바삭해요（サクサクです）」は揚げ物やチヂミの食感を言う人気単語。",
        "audioFemale": "/audio/roleplay-ko/travel-ep08-t05-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep08-t05-male.mp3"
      },
      {
        "id": "ep08-t06",
        "order": 6,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "우와, 진짜 맛있어요! 얼마예요?",
        "kana": "ウワ、チンチャ マシッソヨ！ オルマイェヨ？",
        "japanese": "うわあ、本当に美味しいです！いくらですか？",
        "tipJa": "「진짜 맛있어요!（本当に美味しい！）」と伝えると屋台のおばちゃんも大喜び！",
        "audioFemale": "/audio/roleplay-ko/travel-ep08-t06-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep08-t06-male.mp3"
      },
      {
        "id": "ep08-t07",
        "order": 7,
        "role": "clerk",
        "speakerJa": "屋台のおばちゃん",
        "korean": "다 해서 만 원이에요.",
        "kana": "タ ヘソ マン ウォニエヨ。",
        "japanese": "全部で1万ウォンですよ。",
        "tipJa": "「다 해서（全部で）」＋金額。市場では現金払いが多いので小額紙幣が便利です。",
        "audioFemale": "/audio/roleplay-ko/travel-ep08-t07-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep08-t07-male.mp3"
      },
      {
        "id": "ep08-t08",
        "order": 8,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "여기 현금이요! 잘 먹었어요.",
        "kana": "ヨギ ヒョングミヨ！ チャル モゴッソヨ。",
        "japanese": "はい現金です！ごちそうさまでした。",
        "tipJa": "食後の挨拶は「잘 먹었어요（ごちそうさまでした）」で気持ちよく締めましょう。",
        "audioFemale": "/audio/roleplay-ko/travel-ep08-t08-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep08-t08-male.mp3"
      }
    ],
    "mameList": [
      {
        "badge": "市場名物",
        "termKo": "빈대떡 (緑豆チヂミ)",
        "kana": "ピンデットク",
        "descJa": "広蔵市場の看板グルメ！挽きたての緑豆生地をたっぷり油で揚げ焼きにしたサクサクチヂミです。"
      },
      {
        "badge": "支払いコツ",
        "termKo": "시장 현금 결제",
        "kana": "シジャン ヒョングム キョルチェ",
        "descJa": "伝統市場の屋台では現金がスムーズ。1万ウォン札や千ウォン札を用意しておくと安心です。"
      }
    ]
  },
  {
    "id": "ep09",
    "epCode": "EP 09",
    "dayLabel": "DAY 3 · ソウル市内",
    "locationJa": "ソウル市内のタクシー車内",
    "titleJa": "ソウルでタクシー乗車＆目的地伝達",
    "subtitleJa": "「〜なので」で理由を聞き取り、降車場所までスムーズに伝える",
    "bridgeBadge": "~아/어서",
    "clerkRoleJa": "タクシー運転手",
    "customerRoleJa": "旅行客（あなた）",
    "clerkGender": "male",
    "images": {
      "side": "/nb/roleplay/ep09-side.webp",
      "clerk": "/nb/roleplay/ep09-clerk.webp",
      "customer": "/nb/roleplay/ep09-customer.webp"
    },
    "turns": [
      {
        "id": "ep09-t01",
        "order": 1,
        "role": "clerk",
        "speakerJa": "タクシー運転手",
        "korean": "안녕하세요! 어디로 가드릴까요?",
        "kana": "アンニョンハセヨ！ オディロ カドゥリルッカヨ？",
        "japanese": "こんにちは！どちらまで参りましょうか？",
        "tipJa": "韓国のタクシーに乗ると運転手さんが必ず聞く定番の第1声です。",
        "audioFemale": "/audio/roleplay-ko/travel-ep09-t01-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep09-t01-male.mp3"
      },
      {
        "id": "ep09-t02",
        "order": 2,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "명동역으로 가 주세요.",
        "kana": "ミョンドンヨグロ カ ジュセヨ。",
        "japanese": "明洞駅へ行ってください。",
        "tipJa": "「目的地＋(으)로 가 주세요（〜へ行ってください）」は最強の移動フレーズ！",
        "audioFemale": "/audio/roleplay-ko/travel-ep09-t02-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep09-t02-male.mp3"
      },
      {
        "id": "ep09-t03",
        "order": 3,
        "role": "clerk",
        "speakerJa": "タクシー運転手",
        "korean": "네! 오늘 길 안 막혀요.",
        "kana": "ネ！ オヌル キル アン マキョヨ。",
        "japanese": "はい！今日は道が混んでいませんね。",
        "tipJa": "「길이 막히다（道が渋滞する）」はタクシーでよく出てくる表現です。",
        "audioFemale": "/audio/roleplay-ko/travel-ep09-t03-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep09-t03-male.mp3"
      },
      {
        "id": "ep09-t04",
        "order": 4,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "얼마나 걸려요?",
        "kana": "オルマナ コルリョヨ？",
        "japanese": "どのくらいかかりますか？",
        "tipJa": "たった2語で所要時間を聞ける超便利フレーズ「얼마나 걸려요?」！",
        "audioFemale": "/audio/roleplay-ko/travel-ep09-t04-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep09-t04-male.mp3"
      },
      {
        "id": "ep09-t05",
        "order": 5,
        "role": "clerk",
        "speakerJa": "タクシー運転手",
        "korean": "가까워서 십 분이면 가요.",
        "kana": "カッカウォソ シップニミョン カヨ。",
        "japanese": "近いので10分で行けますよ。",
        "tipJa": "「가깝다（近い）」＋「〜아/어서（〜なので）」＝「가까워서（近いので）」！",
        "audioFemale": "/audio/roleplay-ko/travel-ep09-t05-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep09-t05-male.mp3",
        "bridge": {
          "courseCode": "COURSE 04 · 13課",
          "pattern": "~아/어서",
          "labelJa": "理由「〜なので」"
        }
      },
      {
        "id": "ep09-t06",
        "order": 6,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "다행이에요! 여기 앞에 세워 주세요.",
        "kana": "タヘンイエヨ！ ヨギ アペ セウォ ジュセヨ。",
        "japanese": "よかったです！ここの前に停めてください。",
        "tipJa": "降りたい場所に着いたら「여기 앞에 세워 주세요（ここの前に停めてください）」！",
        "audioFemale": "/audio/roleplay-ko/travel-ep09-t06-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep09-t06-male.mp3"
      },
      {
        "id": "ep09-t07",
        "order": 7,
        "role": "clerk",
        "speakerJa": "タクシー運転手",
        "korean": "네, 도착했어요! 팔천 원이에요.",
        "kana": "ネ、トチャケッソヨ！ パルチョン ウォニエヨ。",
        "japanese": "はい、到着しました！8千ウォンです。",
        "tipJa": "韓国のタクシーは初乗りが安く、カード決済もT-moneyもほぼ全車対応です。",
        "audioFemale": "/audio/roleplay-ko/travel-ep09-t07-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep09-t07-male.mp3"
      },
      {
        "id": "ep09-t08",
        "order": 8,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "네, 여기 카드요. 감사합니다.",
        "kana": "ネ、ヨギ カドゥヨ。カムサハムニダ。",
        "japanese": "はい、カードお願いします。ありがとうございます。",
        "tipJa": "降車時はシンプルに「여기 카드요. 감사합니다.」とカードを渡せば完璧です。",
        "audioFemale": "/audio/roleplay-ko/travel-ep09-t08-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep09-t08-male.mp3"
      }
    ],
    "mameList": [
      {
        "badge": "タクシー安全",
        "termKo": "카카오 T / 우버 (Uber)",
        "kana": "カカオ ティー / ウーバー",
        "descJa": "ソウルでは配車アプリで目的地を事前入力しておくと、言葉が不安でも確実に到着できます。"
      },
      {
        "badge": "降車フレーズ",
        "termKo": "여기 세워 주세요",
        "kana": "ヨギ セウォ ジュセヨ",
        "descJa": "韓国のタクシーは手動ドア！自分でドアを開けて降りるので、後ろのバイクに注意しましょう。"
      }
    ]
  },
  {
    "id": "ep10",
    "epCode": "EP 10",
    "dayLabel": "DAY 4 · 仁川空港",
    "locationJa": "仁川空港 お土産ショップ",
    "titleJa": "仁川空港でお土産購入＆帰国",
    "subtitleJa": "「〜しようと思います」で帰国前の買い物と次の韓国旅の約束を！",
    "bridgeBadge": "~(으)려고 해요",
    "clerkRoleJa": "免税ショップ店員",
    "customerRoleJa": "旅行客（あなた）",
    "clerkGender": "female",
    "images": {
      "side": "/nb/roleplay/ep10-side.webp",
      "clerk": "/nb/roleplay/ep10-clerk.webp",
      "customer": "/nb/roleplay/ep10-customer.webp"
    },
    "turns": [
      {
        "id": "ep10-t01",
        "order": 1,
        "role": "clerk",
        "speakerJa": "免税ショップ店員",
        "korean": "어서 오세요! 선물 찾으세요?",
        "kana": "オソ オセヨ！ ソンムル チャジュセヨ？",
        "japanese": "いらっしゃいませ！お土産をお探しですか？",
        "tipJa": "韓国ではお土産もプレゼントもまとめて「선물（ソンムル）」と言います。",
        "audioFemale": "/audio/roleplay-ko/travel-ep10-t01-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep10-t01-male.mp3"
      },
      {
        "id": "ep10-t02",
        "order": 2,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "네, 친구 선물 사려고 해요.",
        "kana": "ネ、チング ソンムル サリョゴ ヘヨ。",
        "japanese": "はい、友達へのお土産を買おうと思います。",
        "tipJa": "「〜(으)려고 해요（〜しようと思います）」で自分の予定・意図を自然に伝えられます！",
        "audioFemale": "/audio/roleplay-ko/travel-ep10-t02-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep10-t02-male.mp3",
        "bridge": {
          "courseCode": "COURSE 04 · 07課",
          "pattern": "~(으)려고 해요",
          "labelJa": "意図「〜しようと思います」"
        }
      },
      {
        "id": "ep10-t03",
        "order": 3,
        "role": "clerk",
        "speakerJa": "免税ショップ店員",
        "korean": "이 허니버터 아몬드 인기 많아요!",
        "kana": "イ ホニボト アモンドゥ インキ マナヨ！",
        "japanese": "このハニーバターアーモンドが大人気ですよ！",
        "tipJa": "韓国旅行土産の定番・ハニーバターアーモンド！空港でも買えます。",
        "audioFemale": "/audio/roleplay-ko/travel-ep10-t03-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep10-t03-male.mp3"
      },
      {
        "id": "ep10-t04",
        "order": 4,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "맛있어 보여요! 세 봉지 주세요.",
        "kana": "マシッソ ボヨヨ！ セ ポンジ ジュセヨ。",
        "japanese": "美味しそうですね！3袋ください。",
        "tipJa": "袋入りのお菓子は固有数詞＋「봉지（袋）」。3袋＝세 봉지。",
        "audioFemale": "/audio/roleplay-ko/travel-ep10-t04-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep10-t04-male.mp3"
      },
      {
        "id": "ep10-t05",
        "order": 5,
        "role": "clerk",
        "speakerJa": "免税ショップ店員",
        "korean": "봉투 필요하세요?",
        "kana": "ポントゥ ピリョハセヨ？",
        "japanese": "レジ袋は必要ですか？",
        "tipJa": "韓国のお店で必ず聞かれる「봉투 필요하세요?（袋いりますか？）」！",
        "audioFemale": "/audio/roleplay-ko/travel-ep10-t05-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep10-t05-male.mp3"
      },
      {
        "id": "ep10-t06",
        "order": 6,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "네, 하나 주세요. 얼마예요?",
        "kana": "ネ、ハナ ジュセヨ。オルマイェヨ？",
        "japanese": "はい、1枚ください。いくらですか？",
        "tipJa": "袋が不要なときは「아니요, 괜찮아요（いいえ、大丈夫です）」と言えばOK。",
        "audioFemale": "/audio/roleplay-ko/travel-ep10-t06-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep10-t06-male.mp3"
      },
      {
        "id": "ep10-t07",
        "order": 7,
        "role": "clerk",
        "speakerJa": "免税ショップ店員",
        "korean": "만 오천 원입니다. 영수증 드릴까요?",
        "kana": "マン オチョン ウォニムニダ。ヨンスジュン ドゥリルッカヨ？",
        "japanese": "1万5千ウォンです。レシートはお渡ししましょうか？",
        "tipJa": "韓国のお店で会計後に100%聞かれる「영수증 드릴까요?（レシートいりますか？）」。",
        "audioFemale": "/audio/roleplay-ko/travel-ep10-t07-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep10-t07-male.mp3"
      },
      {
        "id": "ep10-t08",
        "order": 8,
        "role": "customer",
        "speakerJa": "旅行客（あなた）",
        "korean": "아니요, 괜찮아요! 감사합니다.",
        "kana": "アニヨ、クェンチャナヨ！ カムサハムニダ。",
        "japanese": "いいえ、大丈夫です！ありがとうございます。",
        "tipJa": "レシート不要のときは「아니요, 괜찮아요!（いいえ、大丈夫です！）」と答えるのが定番です！",
        "audioFemale": "/audio/roleplay-ko/travel-ep10-t08-female.mp3",
        "audioMale": "/audio/roleplay-ko/travel-ep10-t08-male.mp3",
        "bridge": {
          "courseCode": "COURSE 04 · 07課",
          "pattern": "~(으)려고 해요",
          "labelJa": "意図「また来ようと思います」"
        }
      }
    ],
    "mameList": [
      {
        "badge": "空港ショッピング",
        "termKo": "봉투 필요하세요?",
        "kana": "ポントゥ ピリョハセヨ",
        "descJa": "コンビニ・免税店・マートすべてで聞かれます。「봉투（袋）」を聞き取れると一気に楽になります！"
      },
      {
        "badge": "帰国手続き",
        "termKo": "스마트패스 (Smart Pass)",
        "kana": "スマトゥペス",
        "descJa": "仁川空港の顔認証アプリを事前登録しておくと、出国審査の専用レーンをスピーディに通過できます。"
      }
    ]
  }
]
