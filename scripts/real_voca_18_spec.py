# -*- coding: utf-8 -*-
"""
Master 18 Natural-Scene Korean Real-Voca Dataset (180 words + 180 everyday spoken Korean sentences).
Zero Japanese-specific items, zero grid charts, zero number badges.
"""

REAL_VOCA_18_TOPICS = [
    {
        "id": "mart-fruits",
        "code": "図鑑 01",
        "group": "FOOD & HOTSPOT · 韓国グルメ・買い物",
        "tier": "初級",
        "titleJa": "果物屋・マートの果物コーナー",
        "subtitleJa": "韓国のマートや青果店に並ぶ定番フルーツ10種",
        "scenePrompt": (
            "Warm, bright, inviting 4:3 Korean lifestyle editorial digital illustration of a natural neighborhood Korean fruit shop and mart wooden display table in daylight. "
            "PURE UNLABELED NATURAL SCENE ILLUSTRATION — STRICTLY ZERO CALLOUT NUMBERS, ZERO CIRCLED DIGITS, ZERO NUMBER BADGES, ZERO TEXT, ZERO LETTERS, NO PRICE TAGS, NO LABELS anywhere. "
            "Naturally arranged in woven baskets and wooden crates across the tilted two-tier display stand with clear spacing between every fruit type: "
            "glossy red apples in a top-left basket, "
            "bright orange Jeju tangerines in a top-center basket, "
            "fresh red strawberries in a small basket at top-right, "
            "a yellow bunch of bananas on the middle-left wooden shelf, "
            "plump purple grapes in the middle-center basket, "
            "soft pink peaches on the middle-right crate, "
            "a large green striped watermelon with one red cut slice at bottom-left, "
            "bright yellow oval Korean chamoe melons with white stripes at bottom-center-left, "
            "large golden-brown round Korean pears at bottom-center-right, "
            "bright orange ripe persimmons in a basket at bottom-right. "
            "Clean, cheerful, appetizing colors, crisp object boundaries, natural market depth."
        ),
        "items": [
            ("사과", "サグァ", "りんご", "red apples in basket", "아침마다 아삭하고 달콤한 사과를 하나씩 먹어요.", "アチムマダ アサカゴ タルコマン サグァルル ハナッシク モゴヨ。", "毎朝シャキシャキして甘いりんごを一つずつ食べます。", "漢字語「沙果」由来。「謝罪（사과）」と同音異義語としても頻出です。"),
            ("귤", "キュル", "みかん", "orange tangerines in basket", "추운 겨울에는 따뜻한 방에서 귤을 까먹어요.", "チュウン キョウレヌン タットゥタン バンエソ キュルル ッカモゴヨ。", "寒い冬には暖かい部屋でみかんをむいて食べます。", "韓国の冬の定番フルーツといえば済州島（チェジュ島）の「귤」！"),
            ("딸기", "ッタルギ", "いちご", "red strawberries", "봄에 나오는 한국 딸기는 정말 달고 맛있어요.", "ポメ ナオヌン ハングク ッタルギヌン チョンマル タルゴ マシッソヨ。", "春に出る韓国のいちごは本当に甘くて美味しいです。", "語頭の「ㄸ」は息を出さず強く発音する濃音。韓国カフェの春メニューでも大人気。"),
            ("바나나", "パナナ", "バナナ", "yellow bananas bunch", "바쁜 아침에는 우유랑 바나나를 챙겨 먹어요.", "パップン アチメヌン ウユラン パナナルル チェンギョ モゴヨ。", "忙しい朝には牛乳とバナナを用意して食べます。", "外来語ですが語頭の「ㅂ」は柔らかく「パ」に近い音で始まります。"),
            ("포도", "ポド", "ぶどう", "purple grapes cluster", "냉장고에 넣어 둔 시원한 포도를 깨끗이 씻었어요.", "ネンジャンゴエ ノオ ドゥン シウォナン ポドルル ッケックシ ッシソッソヨ。", "冷蔵庫に入れておいた冷たいぶどうをきれいに洗いました。", "「ㅍ」は息をしっかり吐く激音。シャインマスカットは「샤인머스캣」。"),
            ("복숭아", "ポクスンア", "もも（桃）", "pink peaches", "잘 익은 복숭아에서 달콤한 향기가 나요.", "チャル イグン ポクスンアエソ タルコマン ヒャンギガ ナヨ。", "よく熟した桃から甘い香りがします。", "「숭」のパッチムㅇの後に「아」が続くため連音化せず［ポクスンア］と発音します。"),
            ("수박", "スバク", "すいか", "green striped watermelon with red slice", "더운 여름날에는 시원한 수박이 최고예요.", "トウン ヨルムナレヌン シウォナン スバギ チェゴイェヨ。", "暑い夏の日には冷たいスイカが最高です。", "韓国の夏カフェでは生スイカジュース「수박주스」が大定番です。"),
            ("참외", "チャメ", "チャメ（韓国まくわうり）", "yellow striped oval Korean chamoe melons", "여름이 되면 마트에 노란 참외가 많이 나와요.", "ヨルミ トェミョン マトゥエ ノラン チャメガ マニ ナワヨ。", "夏になるとマートに黄色いチャメがたくさん並びます。", "韓国の夏を代表する黄色いフルーツ！サクッとした食感で爽やかな甘さです。"),
            ("배", "ペ", "梨（韓国梨）", "large round golden-brown Korean pears", "한국 배는 과즙이 많고 시원해서 선물로도 인기예요.", "ハングク ペヌン クァジュビ マンコ シウォネソ ソンムルロド インキイェヨ。", "韓国の梨は果汁が多くて爽やかなので贈り物にも人気です。", "「お腹（배）」「船（배）」と同じ発音の最重要基礎単語です。"),
            ("감", "カム", "柿（かき）", "bright orange persimmons", "가을에는 달콤하게 잘 익은 감을 자주 먹어요.", "カウレヌン タルコマゲ チャル イグン カムル チャジュ モゴヨ。", "秋には甘くよく熟した柿をよく食べます。", "パッチム「ㅁ」はしっかり両唇を閉じて「ム」の口で止めます。"),
        ],
    },
    {
        "id": "mart-veggies",
        "code": "図鑑 02",
        "group": "FOOD & HOTSPOT · 韓国グルメ・買い物",
        "tier": "初級",
        "titleJa": "マートの野菜・食材コーナー",
        "subtitleJa": "韓国料理に欠かせない定番野菜とお豆腐10種",
        "scenePrompt": (
            "Warm, bright 4:3 Korean lifestyle editorial digital illustration of a natural Korean supermarket fresh vegetable counter with wooden crates and woven baskets. "
            "PURE UNLABELED NATURAL SCENE ILLUSTRATION — STRICTLY ZERO CALLOUT NUMBERS, ZERO CIRCLED DIGITS, ZERO NUMBER BADGES, ZERO TEXT, ZERO LETTERS, NO PRICE TAGS anywhere. "
            "Ten distinct vegetables and tofu naturally displayed with clear separation across two wooden tiers: "
            "golden-brown onions in a basket at top-left, "
            "white garlic bulbs in a shallow bowl at top-center-left, "
            "long green Korean scallions (daepa) bundled at top-center-right, "
            "bright red and green Korean chili peppers in a basket at top-right, "
            "a large leafy Napa cabbage (baechu) at middle-left, "
            "a plump white-and-green Korean radish (mu) at middle-center, "
            "tan potatoes in a crate at middle-right, "
            "bright orange carrots with green tops at bottom-left, "
            "plump brown-cap mushrooms in a basket at bottom-center, "
            "a clean white block of tofu sitting on a small wooden tray dish at bottom-right. "
            "Fresh, airy, appetizing illustration style."
        ),
        "items": [
            ("양파", "ヤンパ", "玉ねぎ", "golden brown onions", "볶음 요리를 할 때 양파를 넣으면 달콤해져요.", "ポックム ヨリルル ハル ッテ ヤンパルル ノウミョン タルコメジョヨ。", "炒め物をするとき玉ねぎを入れると甘くなります。", "韓国の焼肉店でも特製ソースにスライス玉ねぎ（양파）が添えられます。"),
            ("마늘", "マヌル", "にんにく", "white garlic bulbs", "한국 요리에는 다진 마늘이 거의 매일 들어가요.", "ハングク ヨリエヌン タジン マヌリ コイ メイル トゥロガヨ。", "韓国料理にはおろしにんにくがほぼ毎日入ります。", "サムギョプサルでそのまま焼いて食べるのも韓国流！"),
            ("대파", "テパ", "長ねぎ", "long green scallions bundle", "국에 송송 썬 대파를 넣으면 향이 훨씬 좋아져요.", "クゲ ソンソン ッソン テパルル ノウミョン ヒャンイ ホルッシン チョアジョヨ。", "スープに刻んだ長ねぎを入れると香りがぐっと良くなります。", "大きいネギが「대파」、細い万能ネギは「쪽파」と呼び分けます。"),
            ("고추", "コチュ", "唐辛子", "red and green chili peppers", "이 청양고추는 아주 매운 편이에요.", "イ チョンヤンゴチュヌン アジュ メウン ピョニエヨ。", "この青唐辛子はとても辛いほうです。", "激辛の青唐辛子は「청양고추（チョンヤンコチュ）」と言います。"),
            ("배추", "ペチュ", "白菜", "large leafy napa cabbage", "겨울이 오기 전에 싱싱한 배추로 김치를 담가요.", "キョウリ オギ ジョネ シンシンハン ペチュロ キムチルル タムガヨ。", "冬が来る前に新鮮な白菜でキムチを漬けます。", "定番の白菜キムチは「배추김치」と呼びます。"),
            ("무", "ム", "大根", "plump white and green Korean radish", "시원한 국물 맛을 내려고 무를 큼직하게 썰었어요.", "シウォナン クンムル マスル ネリョゴ ムルル クムジカゲ ッソロッソヨ。", "さっぱりしたスープの味を出そうと大根を大きく切りました。", "韓国の大根（무）は日本のものより太くて丸みがあり、カクテキ（깍두기）に使われます。"),
            ("감자", "カムジャ", "じゃがいも", "tan potatoes in crate", "감자를 삶아서 간식으로 맛있게 먹었어요.", "カムジャルル サルマソ カンシグロ マシッケ モゴッソヨ。", "じゃがいもを茹でておやつに美味しく食べました。", "韓国の「감자탕（カムジャタン）」にもゴロゴロ入っています。"),
            ("당근", "タングン", "にんじん", "bright orange carrots", "김밥 안에 가늘게 썬 당근이 들어가 있어요.", "キムパプ アネ カヌルゲ ッソン タングニ トゥロガ イッソヨ。", "キンパの中に細く切ったにんじんが入っています。", "韓国の人気フリマアプリ「당근（タングン）」の名前としても有名です。"),
            ("버섯", "ポソッ", "きのこ", "brown cap mushrooms", "불판 위에 고기랑 버섯을 같이 올려서 구워요.", "プルパン ウィエ コギラン ポソスル カチ オルリョソ クウォヨ。", "鉄板の上にお肉ときのこを一緒に乗せて焼きます。", "語末のパッチム「ㅅ」は舌先を歯茎につけて「ッ」と音を止めます。"),
            ("두부", "トゥブ", "豆腐", "white block of tofu on tray", "따뜻한 찌개에 부드러운 두부를 듬뿍 넣었어요.", "タットゥタン ッチゲエ プドゥロウン トゥブルル トゥムップク ノオッソヨ。", "温かいチゲに柔らかい豆腐をたっぷり入れました。", "純豆腐チゲは「순두부찌개（スンドゥブチゲ）」です。"),
        ],
    },
    {
        "id": "korean-cafe",
        "code": "図鑑 03",
        "group": "FOOD & HOTSPOT · 韓国グルメ・買い物",
        "tier": "初級",
        "titleJa": "韓国カフェの注文カウンター",
        "subtitleJa": "塩パン・振動ベル・アアまで韓国カフェ必須10語",
        "scenePrompt": (
            "Bright, airy 4:3 Korean lifestyle editorial digital illustration of a trendy sunlit Seoul cafe wooden counter. "
            "PURE UNLABELED NATURAL SCENE ILLUSTRATION — STRICTLY ZERO CALLOUT NUMBERS, ZERO CIRCLED DIGITS, ZERO NUMBER BADGES, ZERO TEXT, ZERO LETTERS on any menu or cup. "
            "Ten distinct objects naturally arranged across the clean wooden counter with clear visual space between them: "
            "a tall clear cup of iced Americano with ice cubes at front-left, "
            "a warm ceramic mug of cafe latte with heart latte art next to it, "
            "a slice of strawberry shortcake on a small white plate at center-left, "
            "a golden crescent-shaped Korean salt bread (sogeumbbang) on a wooden coaster at center, "
            "a sleek pastel reusable tumbler standing at back-left, "
            "a round black Korean cafe vibration pager puck (jindongbel) glowing softly on the counter at front-center-right, "
            "colorful drinking straws standing in a glass holder at back-center, "
            "white paper napkins in a wooden napkin holder next to the straws, "
            "a standing wooden tabletop menu frame (with abstract drink icons only, NO letters) at back-right, "
            "a sleek credit card payment terminal with a card slot at front-right. "
            "Fresh, modern Seoul cafe aesthetic."
        ),
        "items": [
            ("아이스 아메리카노", "アイス アメリカノ", "アイスアメリカーノ", "clear cup of iced Americano", "아이스 아메리카노 한 잔 테이크아웃으로 주세요.", "アイス アメリカノ ハン ジャン テイクアウスロ ジュセヨ。", "アイスアメリカーノを1杯テイクアウトでください。", "韓国では冬でも飲む定番で、略して「아아（アア）」とも呼ばれます。"),
            ("카페라떼", "カペラッテ", "カフェラテ", "ceramic mug of cafe latte with latte art", "오늘은 고소하고 따뜻한 카페라떼를 마시고 싶어요.", "オヌルン コソハゴ タットゥタン カペラッテルル マシゴ シポヨ。", "今日は香ばしくて温かいカフェラテが飲みたいです。", "「コーヒー」は「커피」、「カフェ」は「카페（ㅍ＝激音）」と発音します。"),
            ("케이크", "ケイク", "ケーキ", "slice of strawberry cake on plate", "커피랑 같이 먹을 딸기 케이크도 하나 주문했어요.", "コピラン カチ モグル ッタルギ ケイクド ハナ チュムネッソヨ。", "コーヒーと一緒に食べるいちごケーキも一つ注文しました。", "「一切れ（1ピース）」は「한 조각（ハン ジョガク）」と数えます。"),
            ("소금빵", "ソグムッパン", "塩パン", "golden Korean salt bread roll on wooden coaster", "갓 구운 따뜻한 소금빵이 겉은 바삭하고 속은 촉촉해요.", "カッ クウン タットゥタン ソグムッパンイ コトゥン パサカゴ ソグン チョクチョケヨ。", "焼きたての塩パンが外はサクサクで中はしっとりしています。", "聖水洞（ソンスドン）をはじめ韓国中のカフェで大人気の定番パンです。"),
            ("텀블러", "トムブルロ", "タンブラー", "pastel reusable tumbler", "개인 텀블러를 가져가면 카페에서 할인을 해 줘요.", "ケイン トムブルロルル カジョガミョン カペエソ ハリヌル ヘ ジョヨ。", "マイタンブラーを持っていくとカフェで割引してくれます。", "韓国カフェはタンブラー持参割引（텀블러 할인）がとても充実しています。"),
            ("진동벨", "チンドンベル", "振動ベル（呼び出しベル）", "round black cafe vibration pager puck", "음료가 나오면 이 진동벨이 울릴 거예요.", "ウムニョガ ナオミョン イ チンドンベリ ウルリル コイェヨ。", "ドリンクができたらこの振動ベルが鳴りますよ。", "韓国のカフェではほぼ全店で渡される丸い呼び出しベルです！"),
            ("빨대", "ッパルッテ", "ストロー", "drinking straws in glass holder", "진동벨 옆에 있는 빨대와 냅킨을 챙겨 왔어요.", "チンドンベル ヨペ インヌン ッパルッテワ ネプキヌル チェンギョ ワッソヨ。", "振動ベルの横にあるストローとナプキンを取ってきました。", "濃音「ㅃ」で始まるので、唇をしっかり閉じてから息を出さずに発音します。"),
            ("냅킨", "ネプキン", "紙ナプキン", "white paper napkins in wooden holder", "테이블에 흘린 물을 냅킨으로 깨끗하게 닦았어요.", "テイブレ フルリン ムルル ネプキヌロ ッケックタゲ タッカッソヨ。", "テーブルにこぼれた水を紙ナプキンできれいに拭きました。", "韓国カフェのセルフバーでは「냅킨」または「티슈」と書かれています。"),
            ("메뉴판", "メニュパン", "メニュー表", "standing tabletop menu board frame", "카운터 위에 있는 메뉴판을 보고 천천히 고르세요.", "カウント ウィエ インヌン メニュパヌル ポゴ チョンチョニ コルセヨ。", "カウンターの上にあるメニューを見てゆっくり選んでください。", "食堂で「メニュー見せてください」は「메뉴판 좀 주세요」と言います。"),
            ("카드 단말기", "カドゥ タンマルギ", "カード決済端末", "credit card payment terminal at front right", "카드를 단말기 앞쪽에 가볍게 대 주세요.", "カドゥルル タンマルギ アプッチョゲ カビョプケ テ ジュセヨ。", "カードを端末の手前に軽くタッチしてください。", "キャッシュレス大国の韓国ではIC差し込みまたはタッチ決済が主流です。"),
        ],
    },
    {
        "id": "samgyeopsal",
        "code": "図鑑 04",
        "group": "FOOD & HOTSPOT · 韓国グルメ・買い物",
        "tier": "初級",
        "titleJa": "サムギョプサル食堂のテーブル",
        "subtitleJa": "お肉・ハサミ・サンチュ・チゲまで韓国焼肉10語",
        "scenePrompt": (
            "Appetizing, warm 4:3 Korean lifestyle editorial digital illustration of a Korean BBQ samgyeopsal restaurant wooden table seen from an inviting high 3/4 overhead angle. "
            "PURE UNLABELED NATURAL SCENE ILLUSTRATION — STRICTLY ZERO CALLOUT NUMBERS, ZERO CIRCLED DIGITS, ZERO NUMBER BADGES, ZERO TEXT, ZERO LETTERS anywhere. "
            "Ten clearly separated items arranged around the table without blocking one another: "
            "a white plate of thick raw pork belly strips (samgyeopsal) at left, "
            "a round black grill pan (bulpan) in the upper-center with light sizzle, "
            "stainless steel BBQ tongs resting on a small tray at bottom-left, "
            "stainless steel kitchen scissors next to the tongs at bottom-center-left, "
            "a basket of crisp green lettuce leaves (sangchu) at top-left, "
            "a small dish of red cabbage kimchi at top-right, "
            "a small dish of peeled white garlic cloves at middle-right, "
            "a small earthenware dish of reddish-brown ssamjang dipping paste at center-right, "
            "a bubbling black stone pot of doenjang-jjigae stew at bottom-right, "
            "a stainless steel lidded bowl opened to show white steamed rice (gonggibap) at bottom-center-right. "
            "Bright, clean, mouthwatering Korean dining illustration."
        ),
        "items": [
            ("삼겹살", "サムギョプサル", "サムギョプサル（豚バラ肉）", "plate of thick pork belly strips", "불판이 달궈지면 삼겹살을 맛있게 구워 먹어요.", "プルパニ タルグォジミョン サムギョプサルル マシッケ クウォ モゴヨ。", "鉄板が温まったらサムギョプサルを美味しく焼いて食べます。", "「삼（3）＋겹（層）＋살（肉）」＝赤身と脂身が3層になった豚バラ肉です。"),
            ("불판", "プルパン", "焼肉の鉄板・グリル", "round black BBQ grill pan", "저기요, 여기 불판 좀 갈아 주세요!", "チョギヨ、ヨギ プルパン ジョム カラ ジュセヨ！", "すみません、ここの鉄板を交換してください！", "韓国焼肉で網や鉄板が焦げたときにそのまま使える超重要フレーズです。"),
            ("집게", "チプケ", "トング", "stainless steel BBQ tongs", "집게로 고기를 뒤집으면서 노릇노릇하게 구웠어요.", "チプケロ コギルル トゥイジブミョンソ ノルンノルタゲ クウォッソヨ。", "トングでお肉を裏返しながらこんがり焼きました。", "「집다（つまむ）」＋「-게（道具）」でトングを意味します。"),
            ("가위", "カウィ", "ハサミ（肉切り用）", "stainless steel kitchen scissors", "고기가 다 익으면 가위로 먹기 좋게 잘라요.", "コギガ タ イグミョン カウィロ モッキ チョッケ チャルラヨ。", "お肉が焼けたらハサミで食べやすく切ります。", "韓国の食堂ではお肉も冷麺もキムチも「가위（ハサミ）」で豪快に切ります！"),
            ("상추", "サンチュ", "サンチュ（包み菜）", "basket of green lettuce leaves", "여기 상추 조금만 더 리필해 주시겠어요?", "ヨギ サンチュ チョグムマン ト リピレ ジュシゲッソヨ？", "すみません、サンチュをもう少しおかわりいただけますか？", "韓国の焼肉店では野菜のおかわり（리필）が無料のお店が多いです。"),
            ("김치", "キムチ", "キムチ", "dish of red cabbage kimchi", "삼겹살 기름에 김치를 같이 구워 먹으면 진짜 맛있어요.", "サムギョプサル キルメ キムチルル カチ クウォ モグミョン チンチャ マシッソヨ。", "サムギョプサルの脂でキムチを一緒に焼いて食べると本当に美味しいです。", "「김」は唇を閉じるㅁパッチムなので［キムチ］と発音します。"),
            ("마늘", "マヌル", "にんにく", "small dish of peeled white garlic cloves", "상추 위에 고기랑 구운 마늘을 하나 올려서 싸 먹어요.", "サンチュ ウィエ コギラン クウン マヌルル ハナ オルリョソ ッサ モゴヨ。", "サンチュの上にお肉と焼きにんにくを一つ乗せて包んで食べます。", "焼くとホクホクして甘くなる韓国焼肉の名脇役です。"),
            ("쌈장", "ッサムジャン", "サムジャン（包み味噌）", "small dish of reddish-brown ssamjang paste", "고기에 고소한 쌈장을 살짝 찍어서 드셔 보세요.", "コギエ コソハン ッサムジャンル サルッチャク ッチゴソ トゥショ ボセヨ。", "お肉に香ばしいサムジャンを少しつけて召し上がってみてください。", "味噌とコチュジャンにごま油などを合わせた野菜包み専用ダレです。"),
            ("된장찌개", "トェンジャンッチゲ", "テンジャンチゲ（韓国味噌チゲ）", "bubbling black stone pot of doenjang stew", "고기 먹은 뒤에 구수한 된장찌개랑 밥을 먹었어요.", "コギ モグン トゥイエ クスハン トェンジャンッチゲラン パブル モゴッソヨ。", "お肉を食べた後に香ばしいテンジャンチゲとご飯を食べました。", "焼肉のシメ（후식）としてご飯と一緒に頼む定番チゲです。"),
            ("공깃밥", "コンギッパプ", "ご飯（茶碗1杯）", "stainless steel bowl of white steamed rice", "된장찌개 하나랑 공깃밥 두 개 추가해 주세요.", "トェンジャンッチゲ ハナラン コンギッパプ トゥ ゲ チュガヘ ジュセヨ。", "テンジャンチゲ1つとライス2つを追加してください。", "韓国の食堂メニューでは白ご飯1杯を「공깃밥（コンギッパプ）」と呼びます。"),
        ],
    },
    {
        "id": "bunsik",
        "code": "図鑑 05",
        "group": "FOOD & HOTSPOT · 韓国グルメ・買い物",
        "tier": "初級",
        "titleJa": "韓国粉食（ブンシク）店の食卓",
        "subtitleJa": "トッポッキ・キンパ・スンデ・韓国スジョまで10語",
        "scenePrompt": (
            "Cheerful, bright 4:3 Korean lifestyle editorial digital illustration of a Korean bunsik street-food restaurant wooden table seen from a 3/4 overhead view. "
            "PURE UNLABELED NATURAL SCENE ILLUSTRATION — STRICTLY ZERO CALLOUT NUMBERS, ZERO CIRCLED DIGITS, ZERO NUMBER BADGES, ZERO TEXT, ZERO LETTERS anywhere. "
            "Ten distinct dishes and utensils neatly placed on the table without overlapping: "
            "a bowl of glossy red tteokbokki rice cakes at center-left, "
            "sliced seaweed gimbap rolls on a long plate at top-left, "
            "a plate of sliced Korean blood sausage (sundae) at top-center, "
            "skewered folded Korean fish cakes (eomuk) in a warm broth bowl at top-right, "
            "golden crispy Korean tempura fritters (twigim) in a basket at middle-right, "
            "a small golden aluminum pot of curly Korean ramyeon noodles at center, "
            "steamed Korean dumplings (mandu) on a steamer plate at bottom-left, "
            "bright yellow pickled radish slices (danmuji) in a small dish at bottom-center, "
            "a long-handled Korean stainless steel spoon resting at bottom-right-left, "
            "flat Korean stainless steel chopsticks placed beside the spoon at bottom-right. "
            "Clean, vibrant, appetizing illustration."
        ),
        "items": [
            ("떡볶이", "ットクポッキ", "トッポッキ", "bowl of red tteokbokki rice cakes", "매콤달콤한 떡볶이 국물에 튀김을 찍어 먹어요.", "メコムタルコマン ットクポッキ クンムレ トゥイギムル ッチゴ モゴヨ。", "甘辛いトッポッキのソースに天ぷらをつけて食べます。", "「떡볶이」は濃音化して［ットクポッキ］、辛さ控えめは「덜 맵게 해 주세요」。"),
            ("김밥", "キムパプ", "キンパ（韓国海苔巻き）", "plate of sliced seaweed gimbap rolls", "소풍 갈 때 맛있는 참치김밥을 두 줄 샀어요.", "ソプン カル ッテ マシンヌン チャムチギムパブル トゥ ジュル サッソヨ。", "ピクニックに行くとき美味しいツナキンパを2本買いました。", "キンパは1本・2本を「한 줄・두 줄（ハン ジュル・トゥ ジュル）」と数えます！"),
            ("순대", "スンデ", "スンデ（韓国春雨ソーセージ）", "plate of sliced dark Korean sundae sausage", "따뜻한 순대를 소금에 살짝 찍어서 먹어 보세요.", "タットゥタン スンデルル ソグメ サルッチャク ッチゴソ モゴ ボセヨ。", "温かいスンデを塩に少しつけて食べてみてください。", "ソウルでは塩（소금）につけて食べるのが定番の人気粉食メニューです。"),
            ("어묵", "オムク", "韓国おでん（練り物串）", "skewered folded fish cakes in broth bowl", "추운 날에는 따끈한 어묵 국물이 정말 생각나요.", "チュウン ナレヌン タックナン オムク クンムリ チョンマル センガンナヨ。", "寒い日には熱々の韓国おでんのスープが本当に恋しくなります。", "会話では「오뎅（オデン）」ともよく呼ばれますが標準語は「어묵」です。"),
            ("튀김", "トゥイギム", "天ぷら・フライ", "basket of golden crispy tempura fritters", "바삭바삭한 오징어튀김이랑 김말이를 골랐어요.", "パサクパサカン オジンオトゥイギミラン キムマリルル コルラッソヨ。", "サクサクのイカ天と春雨海苔巻き天（キムマリ）を選びました。", "トッポッキ・キンパ・スンデ・天ぷらの頭文字を取って「떡튀순」とも呼びます。"),
            ("라면", "ラミョン", "韓国ラーメン", "golden aluminum pot of Korean ramyeon noodles", "양은 냄비에 끓인 라면이랑 김밥을 같이 먹어요.", "ヤンウン ネムビエ ックリン ラミョニラン キムパブル カチ モゴヨ。", "アルミ鍋で煮たラーメンとキンパを一緒に食べます。", "韓国では日本のラーメンと区別してインスタント麺料理を「라면」と呼びます。"),
            ("만두", "マンドゥ", "マンドゥ（韓国餃子）", "plate of steamed Korean dumplings", "속이 꽉 찬 따뜻한 고기만두를 한 접시 시켰어요.", "ソギ ックァク チャン タットゥタン コギマンドゥルル ハン ジョプシ シキョッソヨ。", "具がぎっしり詰まった温かい肉マンドゥを一皿頼みました。", "蒸し餃子は「찐만두」、焼き餃子は「군만두」と言います。"),
            ("단무지", "タンムジ", "たくあん", "small dish of bright yellow pickled radish slices", "단무지는 셀프 코너에서 먹을 만큼 가져오면 돼요.", "タンムジヌン セルプ コノエソ モグル マンクム カジョオミョン トェヨ。", "たくあんはセルフコーナーから食べる分だけ持ってくれば大丈夫です。", "粉食店や中華料理店で必ず出てくる黄色いたくあんです。"),
            ("숟가락", "スッカラッ", "スプーン", "long Korean stainless steel spoon", "국물을 먹을 때는 긴 숟가락을 사용해요.", "クンムルル モグル ッテヌン キン スッカラグル サヨンヘヨ。", "スープを飲むときは柄の長いスプーンを使います。", "韓国ではご飯もスープも「숟가락（スプーン）」で食べるのがマナーです。"),
            ("젓가락", "チョッカラッ", "お箸", "flat Korean stainless steel chopsticks", "테이블 서랍 안에 숟가락이랑 젓가락이 들어 있어요.", "テイブル ソラプ アネ スッカラギラン チョッカラギ トゥロ イッソヨ。", "テーブルの引き出しの中にスプーンとお箸が入っています。", "スプーンとお箸のセットを合わせて「수저（スジョ）」と呼びます！"),
        ],
    },
    {
        "id": "convenience",
        "code": "図鑑 06",
        "group": "FOOD & HOTSPOT · 韓国グルメ・買い物",
        "tier": "初級",
        "titleJa": "韓国コンビニの棚＆イートイン",
        "subtitleJa": "三角キンパ・バナナ牛乳・カップ麺までコンビニ10語",
        "scenePrompt": (
            "Warm, natural 3/4 perspective 4:3 Korean lifestyle editorial digital illustration of a sunlit Korean convenience store wooden eat-in counter and angled open chiller display (natural scene, NOT a flat grid chart). "
            "PURE UNLABELED NATURAL SCENE ILLUSTRATION — STRICTLY ZERO CALLOUT NUMBERS, ZERO CIRCLED DIGITS, ZERO NUMBER BADGES, ZERO TEXT, ZERO LETTERS, NO BRAND LOGOS anywhere. "
            "Ten iconic items arranged naturally with clear separation: "
            "a dark green triangular seaweed rice ball (samgak-gimbap) at top-left shelf, "
            "a multi-compartment Korean convenience store lunchbox (dosirak) at top-center shelf, "
            "a cup noodle container (cup-ramyeon) at top-right shelf, "
            "the iconic chubby jar-shaped yellow banana milk bottle with a green cap (NO text) at middle-left shelf, "
            "a clear plastic bottle of mineral water at middle-center-left, "
            "a fresh triangle club sandwich pack at middle-center-right, "
            "a pastel ice cream cone/bar in a small tabletop freezer display at middle-right, "
            "a clean white microwave oven on the counter at bottom-left, "
            "a silver hot-water dispenser for cup noodles at bottom-center, "
            "a blue plastic convenience store shopping basket at bottom-right. "
            "Crisp, refreshing colors."
        ),
        "items": [
            ("삼각김밥", "サムガッキムパプ", "三角キンパ（おにぎり）", "dark green triangular seaweed rice ball", "출근길에 편의점에서 삼각김밥 하나를 샀어요.", "チュルグンッキレ ピョニジョメソ サムガッキムパプ ハナルル サッソヨ。", "出勤途中にコンビニで三角キンパを一つ買いました。", "開け方の番号（1・2・3）に沿ってフィルムを引くと海苔がパリパリのまま食べられます。"),
            ("도시락", "トシラク", "お弁当", "multi-compartment lunchbox", "편의점 도시락을 전자레인지에 따뜻하게 데웠어요.", "ピョニジョム トシラグル チョンジャレインジエ タットゥタゲ テウォッソヨ。", "コンビニのお弁当を電子レンジで温めました。", "韓国コンビニのお弁当はおかずの種類が豊富なのが特徴です。"),
            ("컵라면", "コムナミョン", "カップラーメン", "cup noodle container", "한강이나 편의점에서는 컵라면이 정말 인기가 많아요.", "ハンガンイナ ピョニジョメソヌン コムナミョニ チョンマル インキガ マナヨ。", "漢江やコンビニではカップラーメンが本当に大人気です。", "「컵」のㅂと「라」のㄹが出会って鼻音化し、［コムナミョン］と発音されます！"),
            ("바나나우유", "パナナウユ", "バナナ牛乳", "chubby yellow banana milk bottle", "매운 컵라면을 먹고 달콤한 바나나우유를 마셨어요.", "メウン コムナミョヌル モッコ タルコマン パナナウユルル マショッソヨ。", "辛いカップラーメンを食べて甘いバナナ牛乳を飲みました。", "韓国旅行で誰もが一度は飲む、丸い壺型の国民的ドリンクです！"),
            ("생수", "センス", "ミネラルウォーター（お水）", "clear plastic bottle of mineral water", "목이 말라서 시원한 생수 한 병을 샀어요.", "モギ マルラソ シウォナン センス ハン ビョンウル サッソヨ。", "喉が渇いたので冷たいお水を1本買いました。", "ペットボトルのお水は「물」または「생수（生水）」と呼びます。"),
            ("샌드위치", "センドゥウィチ", "サンドイッチ", "triangle sandwich pack", "점심시간이 짧아서 샌드위치로 간단하게 먹었어요.", "チョムシムシガニ ッチャルバソ センドゥウィチロ カンダナゲ モゴッソヨ。", "昼休みが短かったのでサンドイッチで簡単に済ませました。", "韓国コンビニは「1+1」「2+1」のお得な割引イベントも名物です。"),
            ("아이스크림", "アイスクリム", "アイスクリーム", "pastel ice cream cone or bar", "식사 후에 디저트로 시원한 아이스크림을 골랐어요.", "シクサ フエ ティジョトゥロ シウォナン アイスクリムル コルラッソヨ。", "食後のデザートに冷たいアイスクリームを選びました。", "韓国には24時間無人のアイスクリーム割引店も街中にたくさんあります。"),
            ("전자레인지", "チョンジャレインジ", "電子レンジ", "white microwave oven", "전자레인지에 일 분 삼십 초만 돌려 주세요.", "チョンジャレインジエ イル ブン サムシプ チョマン トルリョ ジュセヨ。", "電子レンジで1分30秒だけ温めてください。", "「돌리다（回す）」を使って「レンジにかける」を表現します。"),
            ("온수기", "オンスギ", "お湯ディスペンサー（給湯器）", "silver hot water dispenser", "온수기에서 뜨거운 물을 선까지 부어 주세요.", "オンスギエソ ットゥゴウン ムルル ソンッカジ プオ ジュセヨ。", "給湯器から熱いお湯を線まで注いでください。", "韓国コンビニの店内にはカップ麺用の給湯器（온수기）と飲食席があります。"),
            ("장바구니", "チャンバグニ", "買い物かご", "blue plastic shopping basket", "살 게 많아서 입구에 있는 장바구니를 들었어요.", "サル ッケ マナソ イプクエ インヌン チャンバグニルル トゥロッソヨ。", "買うものが多いので入口にある買い物かごを持ちました。", "ネット通販の「カートに入れる」も韓国語では「장바구니 담기」と言います！"),
        ],
    },
    {
        "id": "bedroom",
        "code": "図鑑 07",
        "group": "HOME & DAILY · 住まい・ファッション・身体",
        "tier": "初級",
        "titleJa": "ワンルームの寝室とデスク",
        "subtitleJa": "ベッド・布団・ノートPC・鏡まで部屋の家具10語",
        "scenePrompt": (
            "Cozy, bright sunlit 4:3 Korean lifestyle editorial digital illustration of a clean Seoul studio bedroom interior. "
            "PURE UNLABELED NATURAL SCENE ILLUSTRATION — STRICTLY ZERO CALLOUT NUMBERS, ZERO CIRCLED DIGITS, ZERO NUMBER BADGES, ZERO TEXT, ZERO LETTERS anywhere. "
            "Ten distinct room items arranged cleanly with clear spatial separation: "
            "a wooden single bed frame at lower-left, "
            "a fluffy white pillow at the head of the bed, "
            "a soft sky-blue quilt blanket neatly folded on the lower half of the bed, "
            "a light-wood study desk at center-right, "
            "an ergonomic desk chair pulled slightly out beside the desk at bottom-center-right, "
            "an open silver laptop on the left side of the desk, "
            "a warm desk lamp on the right corner of the desk, "
            "soft cream window curtains framing a sunny window at top-center, "
            "a tall two-door wooden wardrobe closet at back-left, "
            "a standing full-length arched mirror at far right. "
            "Fresh, airy, tidy studio atmosphere."
        ),
        "items": [
            ("침대", "チムデ", "ベッド", "wooden bed frame", "피곤해서 집에 오자마자 침대에 바로 누웠어요.", "ピゴネソ チベ オジャマジャ チムデエ パロ ヌウォッソヨ。", "疲れて家に帰るなりベッドにすぐ横になりました。", "ホテルの予約でシングルは「싱글 침대」、ダブルは「더블 침대」です。"),
            ("베개", "ペゲ", "枕（まくら）", "fluffy white pillow at head of bed", "높이가 적당하고 푹신한 베개로 새로 바꿨어요.", "ノピガ チョクタンハゴ プクシナン ペゲロ セロ パックォッソヨ。", "高さがちょうどよくてふかふかの枕に新しく替えました。", "つづりは「ㅐ（베）＋ㅐ（개）」なので注意して覚えましょう。"),
            ("이불", "イブル", "布団・掛け布団", "folded sky-blue quilt blanket on bed", "밤에는 쌀쌀하니까 따뜻한 이불을 꼭 덮고 자요.", "パメヌン ッサルッサラニッカ タットゥタン イブルル ッコク トプコ チャヨ。", "夜は肌寒いので暖かい布団を必ずかけて寝ます。", "広蔵市場（クァンジャンシジャン）の韓国イブル（이불）はお土産にも大人気！"),
            ("책상", "チェクサン", "机・デスク", "light wood study desk", "매일 저녁 이 책상에 앉아서 한국어를 공부해요.", "メイル チョニョク イ チェクサンエ アンジャソ ハングゴルル コンブヘヨ。", "毎晩この机に座って韓国語を勉強します。", "「책（本）＋상（台）」＝勉強や仕事をするデスクです。"),
            ("의자", "ウィジャ", "椅子", "desk chair", "오래 앉아 있어도 허리가 편한 의자를 샀어요.", "オレ アンジャ イッソド ホリガ ピョナン ウィジャルル サッソヨ。", "長く座っていても腰が楽な椅子を買いました。", "語頭の「의」は「ウ」と「イ」を素早くつなげて［ウィ］と発音します。"),
            ("노트북", "ノトゥブク", "ノートパソコン", "open silver laptop on desk", "노트북을 켜고 한국 드라마를 한 편 봤어요.", "ノトゥブグル キョゴ ハングク トゥラマルル ハン ピョン ブァッソヨ。", "ノートパソコンをつけて韓国ドラマを1話見ました。", "英語のNotebook由来ですが、韓国では「紙のノート」ではなく「ノートPC」の意味です！"),
            ("스탠드", "ステンドゥ", "デスクライト・電気スタンド", "desk lamp on right side of desk", "자기 전에 방 불을 끄고 스탠드만 켜 놓았어요.", "チャギ ジョネ パン ブルル ックゴ ステンドゥマン キョ ノアッソヨ。", "寝る前に部屋の電気を消してスタンドだけつけておきました。", "照明器具のスタンドライトを韓国では「스탠드」と呼びます。"),
            ("커튼", "コトゥン", "カーテン", "cream window curtains at top center", "아침에 일어나서 커튼을 열고 햇살을 맞았어요.", "アチメ イロナソ コトゥヌル ヨルゴ ヘッサルル マジャッソヨ。", "朝起きてカーテンを開け、日差しを浴びました。", "遮光カーテンは「암막 커튼（アンマク コトゥン）」と言います。"),
            ("옷장", "オッチャン", "クローゼット・たんす", "tall two-door wooden wardrobe closet", "세탁한 옷을 깔끔하게 개서 옷장에 넣었어요.", "セタカン オスル ッカルックマゲ ケソ オッチャンエ ノオッソヨ。", "洗濯した服をきれいに畳んでクローゼットに入れました。", "パッチム「ㅅ」の後ろで「장」が濃音化し、［オッチャン］と発音します。"),
            ("거울", "コウル", "鏡（全身鏡）", "standing full-length arched mirror at far right", "외출하기 전에 전신거울을 보면서 옷차림을 확인해요.", "ウェチュラギ ジョネ チョンシンゴウルル ポミョンソ オッチャリムル ファギネヨ。", "外出前に全身鏡を見ながら服装をチェックします。", "手鏡は「손거울」、全身鏡は「전신거울」と言います。"),
        ],
    },
    {
        "id": "living-room",
        "code": "図鑑 08",
        "group": "HOME & DAILY · 住まい・ファッション・身体",
        "tier": "初級",
        "titleJa": "リビングと生活家電",
        "subtitleJa": "ソファ・テレビ・エアコン・掃除機までリビング10語",
        "scenePrompt": (
            "Bright, airy 4:3 Korean lifestyle editorial digital illustration of a clean modern Korean apartment living room in daylight. "
            "PURE UNLABELED NATURAL SCENE ILLUSTRATION — STRICTLY ZERO CALLOUT NUMBERS, ZERO CIRCLED DIGITS, ZERO NUMBER BADGES, ZERO TEXT, ZERO LETTERS on the clock or appliances (clock has simple tick marks only, NO digits). "
            "Ten distinct objects arranged naturally with clear separation: "
            "a comfortable fabric sofa on the left, "
            "a colorful throw cushion resting on the sofa, "
            "a low wooden coffee table in the lower-center foreground, "
            "a black TV remote control sitting clearly on the coffee table, "
            "a large flat-screen television on a TV stand at center-right, "
            "a white wall-mounted air conditioner high on the upper-left wall, "
            "a sleek cylindrical white air purifier standing on the floor between the sofa and TV, "
            "a round minimalist wall clock (hands and tick marks only, NO numbers) on the upper-center wall, "
            "a green leafy potted houseplant standing near the right window, "
            "a cordless upright stick vacuum cleaner parked neatly at far bottom-right. "
            "Refreshing sky-and-warm-wood color palette."
        ),
        "items": [
            ("소파", "ソパ", "ソファ", "comfortable fabric sofa", "주말에는 거실 소파에 앉아서 편하게 쉬어요.", "チュマレヌン コシル ソパエ アンジャソ ピョナゲ シウォヨ。", "週末はリビングのソファに座ってゆっくり休みます。", "英語の f 音は韓国語では激音「ㅍ（pʰ）」で表すため「소파」になります。"),
            ("쿠션", "クション", "クッション", "throw cushion on sofa", "소파 위에 부드러운 쿠션을 두 개 올려놓았어요.", "ソパ ウィエ プドゥロウン クショヌル トゥ ゲ オルリョノアッソヨ。", "ソファの上に柔らかいクッションを2つ置いておきました。", "ファンデーションの「クッションファンデ（쿠션팩트）」でも使う外来語です。"),
            ("테이블", "テイブル", "テーブル", "low wooden coffee table", "거실 테이블 위에 차와 과자를 차려 놓았어요.", "コシル テイブル ウィエ チャワ クァジャルル チャリョ ノアッソヨ。", "リビングのテーブルの上にお茶とお菓子を用意しておきました。", "食卓は「식탁（シクタク）」、カフェやリビングの卓は「테이블」と呼びます。"),
            ("리모컨", "リモコン", "リモコン", "TV remote control on coffee table", "테이블 위에 있는 텔레비전 리모컨 좀 건네주세요.", "テイブル ウィエ インヌン テルレビジョン リモコン ジョム コンネジュセヨ。", "テーブルの上にあるテレビのリモコンをちょっと取ってください。", "日本語の「リモコン」とほぼ同じ感覚でそのまま通じる便利な単語です！"),
            ("텔레비전", "テルレビジョン", "テレビ", "flat-screen television on stand", "저녁을 먹으면서 가족들과 텔레비전을 봐요.", "チョニョグル モグミョンソ カジョクトゥルグァ テルレビジョヌル ブァヨ。", "夕食を食べながら家族とテレビを見ます。", "日常会話では短く「티비（TV・ティビ）」と言う人がとても多いです。"),
            ("에어컨", "エオコン", "エアコン", "white wall-mounted air conditioner", "날씨가 더워서 거실 에어컨을 시원하게 켰어요.", "ナルッシガ トウォソ コシル エオコヌル シウォナゲ キョッソヨ。", "暑かったのでリビングのエアコンをつけて涼しくしました。", "家電の電源を「つける／消す」は「켜다／끄다（キョダ／ックダ）」を使います。"),
            ("공기청정기", "コンギチョンジョンギ", "空気清浄機", "white cylindrical air purifier", "봄에는 미세먼지가 있어서 공기청정기를 꼭 켜요.", "ポメヌン ミセモンジガ イッソソ コンギチョンジョンギルル ッコク キョヨ。", "春は空気中の微粒子が気になるので空気清浄機を必ずつけます。", "韓国の家庭やカフェでほぼ必ず置かれている生活必須家電です。"),
            ("시계", "シゲ", "時計", "round wall clock on upper wall", "벽에 걸린 시계를 보니까 벌써 아홉 시네요.", "ピョゲ コルリン シゲルル ポニッカ ポルッソ アホプ シネヨ。", "壁にかかった時計を見たらもう9時ですね。", "腕時計は「손목시계」、壁掛け時計は「벽시계」と言います。"),
            ("화분", "ファブン", "植木鉢・観葉植物", "green leafy potted houseplant", "창가 쪽에 초록색 화분을 두니까 집이 산뜻해졌어요.", "チャンッカ ッチョゲ チョロクセク ファブヌル トゥニッカ チビ サントゥテジョッソヨ。", "窓際に緑の観葉植物を置いたら部屋が爽やかになりました。", "引っ越しや開店祝いの定番プレゼントでもあります。"),
            ("청소기", "チョンソギ", "掃除機", "cordless upright stick vacuum cleaner", "주말 아침마다 청소기로 방과 거실을 깨끗이 밀어요.", "チュマル アチムマダ チョンソギロ パングァ コシルル ッケックシ ミロヨ。", "週末の朝ごとに掃除機で部屋とリビングをきれいに掃除します。", "掃除機をかけることは「청소기를 돌리다」または「밀다」と言います。"),
        ],
    },
    {
        "id": "kitchen",
        "code": "図鑑 09",
        "group": "HOME & DAILY · 住まい・ファッション・身体",
        "tier": "初級",
        "titleJa": "キッチンと調理器具",
        "subtitleJa": "冷蔵庫・炊飯器・鍋・フライパンまで台所10語",
        "scenePrompt": (
            "Bright, clean 4:3 Korean lifestyle editorial digital illustration of a sunlit Korean apartment kitchen counter and stove area. "
            "PURE UNLABELED NATURAL SCENE ILLUSTRATION — STRICTLY ZERO CALLOUT NUMBERS, ZERO CIRCLED DIGITS, ZERO NUMBER BADGES, ZERO TEXT, ZERO LETTERS anywhere. "
            "Ten distinct kitchen appliances and utensils clearly separated across the scene: "
            "a modern two-door silver refrigerator standing on the far left, "
            "a rounded white-and-silver Korean electric rice cooker on the left counter, "
            "a two-handled cooking pot sitting on the left burner of the stove, "
            "a black frying pan with a long handle on the right burner of the stove, "
            "a wooden cutting board lying flat on the front-center counter, "
            "a stainless chef's kitchen knife resting beside the cutting board, "
            "a kitchen sink with a curved silver faucet at back-right, "
            "a yellow dish sponge and soap bottle next to the sink at middle-right, "
            "a clean white ceramic dinner plate at front-right-left, "
            "a sky-blue ceramic mug cup at front-right. "
            "Crisp, fresh studio illustration."
        ),
        "items": [
            ("냉장고", "ネンジャンゴ", "冷蔵庫", "tall silver refrigerator on left", "마트에서 사 온 우유와 채소를 냉장고에 넣었어요.", "マトゥエソ サ オン ウユワ チェソルル ネンジャンゴエ ノオッソヨ。", "マートで買ってきた牛乳と野菜を冷蔵庫に入れました。", "韓国の家庭には普通の冷蔵庫のほかに「김치냉장고（キムチ冷蔵庫）」もあります！"),
            ("전기밥솥", "チョンギパプソッ", "炊飯器", "electric rice cooker on counter", "전기밥솥으로 갓 지은 따뜻한 밥이 완성됐어요.", "チョンギパプソトゥロ カッ チウン タットゥタン パビ ワンソンドェッソヨ。", "炊飯器で炊きたての温かいご飯が炊き上がりました。", "韓国の圧力IH炊飯器（쿠쿠など）は日本でもおなじみの高性能家電です。"),
            ("냄비", "ネムビ", "鍋（なべ）", "two-handled cooking pot on stove", "냄비에 물을 붓고 보글보글 찌개를 끓이고 있어요.", "ネムビエ ムルル プッコ ポグルボグル ッチゲルル ックリゴ イッソヨ。", "鍋に水を注いでグツグツとチゲを煮ています。", "スープやラーメンを煮るときに毎日使う基本単語です。"),
            ("프라이팬", "プライペン", "フライパン", "black frying pan with handle", "프라이팬에 기름을 살짝 두르고 계란프라이를 했어요.", "プライペネ キルムル サルッチャク トゥルゴ ケランプライルル ヘッソヨ。", "フライパンに油を少しひいて目玉焼きを作りました。", "日常会話では短く「후라이팬（フライペン）」とも発音されます。"),
            ("도마", "トマ", "まな板", "wooden cutting board", "나무 도마 위에서 당근과 양파를 먹기 좋게 썰어요.", "ナム トマ ウィエソ タングングァ ヤンパルル モッキ チョッケ ッソロヨ。", "木のまな板の上でにんじんと玉ねぎを食べやすく切ります。", "短くて覚えやすい2文字の基礎生活単語です。"),
            ("칼", "カル", "包丁・ナイフ", "kitchen knife beside cutting board", "칼을 사용할 때는 손을 다치지 않게 조심하세요.", "カルル サヨンハル ッテヌン ソヌル タチジ アンケ チョシムハセヨ。", "包丁を使うときは手を怪我しないように気をつけてください。", "名物麺料理「칼국수（カルグクス）」は「包丁（칼）で切った麺」という意味です！"),
            ("싱크대", "シンクデ", "シンク・流し台", "kitchen sink with silver faucet", "식사가 끝난 뒤에 그릇을 싱크대에 가져다 놓았어요.", "シクサガ ックンナン トゥイエ クルスル シンクデエ カジョダ ノアッソヨ。", "食事が終わった後にお皿をシンクに持っていきました。", "英語のSink＋「대（台）」が合わさった韓国式の生活用語です。"),
            ("수세미", "スセミ", "食器洗いスポンジ・たわし", "yellow dish sponge and soap bottle by sink", "부드러운 수세미에 세제를 묻혀서 설거지를 해요.", "プドゥロウン スセミエ セジェルル ムチョソ ソルゴジルル ヘヨ。", "柔らかいスポンジに洗剤をつけて皿洗いをします。", "「皿洗いをする」は「설거지를 하다（ソルゴジルル ハダ）」と言います。"),
            ("접시", "チョプシ", "お皿（平皿）", "white ceramic dinner plate", "예쁜 하얀 접시에 과일을 담아서 식탁에 내놓았어요.", "イェップン ハヤン チョプシエ クァイルル タマソ シクタゲ ネノアッソヨ。", "きれいな白いお皿に果物を盛って食卓に出しました。", "深さのある器全般は「그릇」、平たいお皿は「접시」と呼び分けます。"),
            ("머그컵", "モグコプ", "マグカップ", "sky-blue ceramic mug cup", "아침에 좋아하는 머그컵에 따뜻한 커피를 따라 마셔요.", "アチメ チョアハヌン モグコベ タットゥタン コピルル ッタラ マショヨ。", "朝お気に入りのマグカップに温かいコーヒーを注いで飲みます。", "紙コップは「종이컵」、ガラスのコップは「유리컵」です。"),
        ],
    },
    {
        "id": "bathroom",
        "code": "図鑑 10",
        "group": "HOME & DAILY · 住まい・ファッション・身体",
        "tier": "初級",
        "titleJa": "浴室と洗面台",
        "subtitleJa": "タオル・歯ブラシ・シャンプーまで洗面・バス10語",
        "scenePrompt": (
            "Bright, sparkling clean 4:3 Korean lifestyle editorial digital illustration of a modern Korean apartment bathroom and vanity area. "
            "PURE UNLABELED NATURAL SCENE ILLUSTRATION — STRICTLY ZERO CALLOUT NUMBERS, ZERO CIRCLED DIGITS, ZERO NUMBER BADGES, ZERO TEXT, ZERO LETTERS on bottles or boxes. "
            "Ten distinct bathroom items clearly separated across the scene: "
            "a white ceramic washbasin sink with faucet at center-left, "
            "a rounded wall mirror mounted above the washbasin at top-left, "
            "a folded sky-blue bath towel hanging on a wall towel bar at middle-left, "
            "two colorful toothbrushes standing in a small cup on the left edge of the vanity shelf, "
            "a squeeze tube of toothpaste next to the cup, "
            "a cream bar of soap in a soap dish on the right side of the washbasin, "
            "pump bottles of shampoo on a shower shelf at middle-right, "
            "a silver wall-mounted shower head with hose at top-right, "
            "a clean white lidded toilet at bottom-right, "
            "a white roll of toilet paper on a wall holder beside the toilet at bottom-center-right. "
            "Fresh, airy white-and-sky bathroom palette."
        ),
        "items": [
            ("세면대", "セミョンデ", "洗面台", "white ceramic washbasin sink", "아침에 일어나자마자 세면대에서 시원하게 세수했어요.", "アチメ イロナジャマジャ セミョンデエソ シウォナゲ セスヘッソヨ。", "朝起きるなり洗面台でさっぱり顔を洗いました。", "「顔を洗う」は「세수하다（セスハダ）」と言います。"),
            ("거울", "コウル", "鏡（洗面鏡）", "wall mirror above washbasin", "욕실 거울에 김이 서려서 수건으로 살짝 닦았어요.", "ヨクシル コウレ キミ ソリョソ スゴヌロ サルッチャク タッカッソヨ。", "浴室の鏡が曇ったのでタオルでさっと拭きました。", "洗面台の上にある鏡は「욕실 거울 / 세면대 거울」です。"),
            ("수건", "スゴン", "タオル", "folded sky-blue towel on bar", "호텔 프런트에 깨끗한 수건을 두 장 더 부탁했어요.", "ホテル プロントゥエ ッケックタン スゴヌル トゥ ジャン ト プタケッソヨ。", "ホテルのフロントに清潔なタオルをもう2枚お願いしました。", "韓国旅行のホテルでそのまま使える実践フレーズです！"),
            ("칫솔", "チッソル", "歯ブラシ", "toothbrushes standing in cup", "여행 갈 때 파우치에 칫솔과 치약을 꼭 챙겨요.", "ヨヘン カル ッテ パウチエ チッソルグァ チヤグル ッコク チェンギョヨ。", "旅行に行くときポーチに歯ブラシと歯磨き粉を必ず入れます。", "韓国のホテルは環境規制で歯ブラシが有料のところが多いので必携の単語です！"),
            ("치약", "チヤク", "歯磨き粉", "tube of toothpaste", "칫솔에 치약을 짜서 하루 세 번 깨끗이 양치해요.", "チッソレ チヤグル ッチャソ ハル セ ボン ッケックシ ヤンチヘヨ。", "歯ブラシに歯磨き粉をつけて1日3回きれいに歯を磨きます。", "「歯を磨く」は「양치하다」または「이를 닦다」と言います。"),
            ("비누", "ピヌ", "石けん", "bar of soap in soap dish", "집에 돌아오면 비누로 손을 삼십 초 동안 씻어요.", "チベ トラオミョン ピヌロ ソヌル サムシプ チョ トンアン ッシソヨ。", "家に帰ったら石けんで手を30秒間洗います。", "液体ハンドソープは「핸드워시」や「물비누」と呼びます。"),
            ("샴푸", "シャムプ", "シャンプー", "pump bottle of shampoo on shower shelf", "미용실에서 향기 좋은 샴푸로 머리를 감았어요.", "ミヨンシレソ ヒャンギ チョウン シャムプロ モリルル カマッソヨ。", "美容室でいい香りのシャンプーで髪を洗いました。", "「髪を洗う」は「머리를 감다（モリルル カムタ）」という専用動詞を使います！"),
            ("샤워기", "シャウォギ", "シャワー（シャワーヘッド）", "silver wall-mounted shower head", "샤워기에서 따뜻한 물이 잘 나오는지 확인해 보세요.", "シャウォギエソ タットゥタン ムリ チャル ナオヌンジ ファギネ ボセヨ。", "シャワーから温かいお湯がちゃんと出るか確認してみてください。", "「シャワーを浴びる」は「샤워하다（シャウォハダ）」です。"),
            ("변기", "ピョンギ", "便器・トイレ", "clean white toilet", "변기가 막히지 않게 벽에 붙은 안내문을 확인했어요.", "ピョンギガ マキジ アンケ ピョゲ ブトゥン アンネムヌル ファギネッソヨ。", "トイレが詰まらないよう壁に貼られた案内を確認しました。", "トイレの部屋自体は「화장실（ファジャンシル）」、便器は「변기」です。"),
            ("휴지", "ヒュジ", "トイレットペーパー・ティッシュ", "white roll of toilet paper on holder", "화장실에 휴지가 다 떨어져서 새 걸로 걸어 놓았어요.", "ファジャンシレ ヒュジガ タ ットロジョソ セ ゴルロ コロ ノアッソヨ。", "トイレのペーパーがなくなったので新しいものを掛けておきました。", "韓国ではトイレットペーパーもティッシュも広く「휴지」と呼びます。"),
        ],
    },
    {
        "id": "fashion",
        "code": "図鑑 11",
        "group": "HOME & DAILY · 住まい・ファッション・身体",
        "tier": "初級",
        "titleJa": "クローゼットと毎日のファッション",
        "subtitleJa": "Tシャツ・ニット・コート・ジーンズまで衣類10語",
        "scenePrompt": (
            "Bright, stylish 4:3 Korean lifestyle editorial digital illustration of an open light-wood boutique wardrobe and display rack in a sunlit Korean dressing room. "
            "PURE UNLABELED NATURAL SCENE ILLUSTRATION — STRICTLY ZERO CALLOUT NUMBERS, ZERO CIRCLED DIGITS, ZERO NUMBER BADGES, ZERO TEXT, ZERO LETTERS, NO BRAND LOGOS anywhere. "
            "Ten distinct clothing items clearly displayed without hiding one another: "
            "a crisp white short-sleeve crew-neck t-shirt on a hanger at top-left, "
            "a light sky-blue button-up collar shirt hanging next to it at top-center-left, "
            "a cozy cream cable-knit sweater folded on an upper center shelf, "
            "a tailored navy blazer jacket on a hanger at top-center-right, "
            "a warm beige long trench/wool coat hanging on the right rack, "
            "blue denim jeans neatly hung on a lower-left pants bar, "
            "a pleated pastel skirt hanging at lower-center-left, "
            "a lovely floral one-piece dress on a mannequin stand at middle-right, "
            "neatly paired cotton socks in an open wooden cubby at bottom-center, "
            "a stylish baseball cap resting on a wooden shelf stand at bottom-right. "
            "Clean, fashionable Seoul boutique mood."
        ),
        "items": [
            ("티셔츠", "ティショチュ", "Tシャツ", "white short-sleeve crew-neck t-shirt", "여름에는 시원한 면 티셔츠를 자주 입어요.", "ヨルメヌン シウォナン ミョン ティショチュルル チャジュ イボヨ。", "夏には涼しい綿のTシャツをよく着ます。", "服・ズボン・スカートを着る・履くはすべて動詞「입다（イプタ）」を使います！"),
            ("셔츠", "ショチュ", "シャツ（襟付き）", "sky-blue button-up collar shirt", "출근할 때 깔끔한 하늘색 셔츠를 다려서 입었어요.", "チュルグナル ッテ ッカルックマン ハヌルセク ショチュルル タリョソ イボッソヨ。", "出勤するとき清潔感のある水色のシャツにアイロンをかけて着ました。", "ワイシャツは「와이셔츠」またはシンプルに「셔츠」と呼びます。"),
            ("니트", "ニトゥ", "ニット・セーター", "folded cream knit sweater on shelf", "가을이 되니까 포근한 크림색 니트가 잘 어울려요.", "カウリ トェニッカ ポグナン クリムセク ニトゥガ チャル オウルリョヨ。", "秋になったのでふんわりしたクリーム色のニットがよく似合います。", "韓国のファッション通販や店舗では「스웨터」より「니트」が圧倒的に主流です！"),
            ("자켓", "チャケッ", "ジャケット", "tailored navy blazer jacket", "아침저녁으로 쌀쌀해서 가벼운 자켓을 챙겨 입었어요.", "アチムジョニョグロ ッサルッサレソ カビョウン チャケスル チェンギョ イボッソヨ。", "朝晩は肌寒いので軽いジャケットを羽織りました。", "標準表記は「재킷」ですが、実際のお店では「자켓」という表記・発音が一般的です。"),
            ("코트", "コトゥ", "コート", "long beige coat on right rack", "겨울에 서울 여행을 갈 때는 두꺼운 코트가 필수예요.", "キョウレ ソウル ヨヘンウル カル ッテヌン トゥッコウン コトゥガ ピルスイェヨ。", "冬にソウル旅行へ行くときは厚手のコートが必須です。", "ロングダウンコートは韓国語で「롱패딩（ロンペディン）」と呼びます。"),
            ("청바지", "チョンバジ", "ジーンズ（デニムパンツ）", "blue denim jeans", "흰 티셔츠에 청바지만 입어도 깔끔하고 편해요.", "フィン ティショチュエ チョンバジマン イボド ッカルックマゴ ピョネヨ。", "白Tシャツにジーンズを履くだけでもすっきりして楽です。", "「청（青）＋바지（ズボン）」＝ジーンズ。ズボン全般は「바지」です。"),
            ("치마", "チマ", "スカート", "pleated pastel skirt", "봄바람에 살랑거리는 예쁜 치마를 새로 샀어요.", "ポムッパラメ サルランゴリヌン イェップン チマルル セロ サッソヨ。", "春風に揺れるきれいなスカートを新しく買いました。", "韓服（チマチョゴリ）の「치마」がこの「スカート」という意味の韓国語です！"),
            ("원피스", "ウォンピス", "ワンピース", "one-piece dress on mannequin stand", "주말 약속에 입고 갈 화사한 원피스를 골랐어요.", "チュマル ヤクソゲ イプコ カル ファサハン ウォンピスルル コルラッソヨ。", "週末の約束に着ていく華やかなワンピースを選びました。", "日本語と同じく1枚仕立てのドレスを「원피스」と呼びます。"),
            ("양말", "ヤンマル", "靴下", "paired cotton socks in cubby", "운동화를 신기 전에 발목까지 오는 양말을 신었어요.", "ウンドンファルル シンギ ジョネ パルモクッカジ オヌン ヤンマルル シノッソヨ。", "スニーカーを履く前にくるぶしまでの靴下を履きました。", "靴や靴下を「履く」は「입다」ではなく「신다（シンタ）」を使います！"),
            ("모자", "モジャ", "帽子・キャップ", "baseball cap on shelf stand", "햇볕이 강한 날에는 외출할 때 모자를 꼭 써요.", "ヘッピョチ カンハン ナレヌン ウェチュラル ッテ モジャルル ッコク ッソヨ。", "日差しが強い日には外出するとき帽子を必ずかぶります。", "帽子・眼鏡・マスクを「かぶる／かける」は動詞「쓰다（ッスダ）」です！"),
        ],
    },
    {
        "id": "entryway-items",
        "code": "図鑑 12",
        "group": "HOME & DAILY · 住まい・ファッション・身体",
        "tier": "初級",
        "titleJa": "玄関と外出の持ち物",
        "subtitleJa": "スニーカー・財布・スマホ・傘までお出かけ必須10語",
        "scenePrompt": (
            "Bright, tidy 4:3 Korean lifestyle editorial digital illustration of a sunlit Korean entryway bench, shoe shelf, and wooden catch-all console table. "
            "PURE UNLABELED NATURAL SCENE ILLUSTRATION — STRICTLY ZERO CALLOUT NUMBERS, ZERO CIRCLED DIGITS, ZERO NUMBER BADGES, ZERO TEXT, ZERO LETTERS, NO LOGOS anywhere. "
            "Ten distinct everyday carry and footwear items arranged cleanly without overlapping: "
            "white casual sneakers on the bottom-left shoe mat, "
            "brown leather dress shoes/loafers on the bottom-center shoe shelf, "
            "cozy indoor house slippers at bottom-right floor, "
            "a stylish leather shoulder tote bag resting on the left side of the entryway bench, "
            "a compact leather wallet on the upper-center console table, "
            "a modern smartphone lying beside the wallet at upper-center-right, "
            "a small white wireless earbuds case opened slightly next to the smartphone, "
            "a long folded umbrella standing in an umbrella stand at far left, "
            "dark sunglasses resting on a small tray at middle-right, "
            "a silver key with a cute charm keyring on a dish at far right. "
            "Fresh, crisp editorial illustration."
        ),
        "items": [
            ("운동화", "ウンドンファ", "スニーカー・運動靴", "white casual sneakers", "많이 걷는 여행 날에는 편한 운동화를 신어요.", "マニ コンヌン ヨヘン ナレヌン ピョナン ウンドンファルル シノヨ。", "たくさん歩く旅行の日には楽なスニーカーを履きます。", "坂道の多いソウル散策には「운동화（スニーカー）」が大活躍します。"),
            ("구두", "クドゥ", "革靴・パンプス", "brown leather dress shoes", "중요한 면접이 있어서 반짝반짝하게 닦은 구두를 신었어요.", "チュンヨハン ミョンジョビ イッソソ パンッチャクパンッチャカゲ タックン クドゥルル シノッソヨ。", "大切な面接があったのでピカピカに磨いた革靴を履きました。", "日本語の「靴（くつ）」に由来して韓国語に定着したと言われる単語です。"),
            ("슬리퍼", "スルリポ", "スリッパ", "cozy indoor house slippers", "집 안에 들어오면 신발을 벗고 실내 슬리퍼로 갈아신어요.", "チプ アネ トゥロオミョン シンバルル ポッコ シルレ スルリポロ カラシノヨ。", "家の中に入ったら靴を脱いで室内スリッパに履き替えます。", "韓国も日本と同じく玄関で靴を脱ぐ文化です。"),
            ("가방", "カバン", "かばん・バッグ", "leather shoulder tote bag on bench", "집을 나서기 전에 가방 안에 지갑이 있는지 확인했어요.", "チブル ナソギ ジョネ カバン アネ チガビ インヌンジ ファギネッソヨ。", "家を出る前にかばんの中に財布があるか確認しました。", "日本語の「鞄（かばん）」と発音がそっくりなので一発で覚えられます！"),
            ("지갑", "チガプ", "財布", "compact leather wallet", "지갑에서 신분증과 신용카드를 꺼냈어요.", "チガベソ シンブンッチュングァ シニョンカドゥルル ッコネッソヨ。", "財布から身分証とクレジットカードを取り出しました。", "語末のパッチム「ㅂ」は唇を閉じて音を止めます。"),
            ("휴대폰", "ヒュデポン", "スマートフォン・携帯電話", "modern smartphone on table", "휴대폰 지도 앱으로 카페 가는 길을 찾아봤어요.", "ヒュデポン チド エブロ カペ カヌン キルル チャジャブァッソヨ。", "スマホの地図アプリでカフェへ行く道を探してみました。", "日常会話では「핸드폰（ヘンドゥポン）」や短く「폰（ポン）」ともよく言います。"),
            ("이어폰", "イオポン", "イヤホン", "white wireless earbuds case", "지하철에서 이어폰을 끼고 한국어 음성을 들어요.", "チハチョレソ イオポヌル ッキゴ ハングゴ ウムソンウル トゥロヨ。", "地下鉄でイヤホンをつけて韓国語の音声を聞きます。", "ワイヤレスイヤホンは「무선 이어폰（ムソン イオポン）」です。"),
            ("우산", "ウサン", "傘", "umbrella standing in umbrella stand", "오후에 비가 온다고 해서 우산을 챙겨 나왔어요.", "オフエ ピガ オンダゴ ヘソ ウサヌル チェンギョ ナワッソヨ。", "午後に雨が降るそうなので傘を持って出てきました。", "「傘をさす」は帽子と同じく「우산을 쓰다（ウサヌル ッスダ）」と言います！"),
            ("선글라스", "ソングラス", "サングラス", "dark sunglasses on tray", "햇살이 눈부셔서 선글라스를 쓰고 산책했어요.", "ヘッッサリ ヌンブショソ ソングラスルル ッスゴ サンチェケッソヨ。", "日差しが眩しかったのでサングラスをかけて散歩しました。", "眼鏡は「안경（アンギョン）」、サングラスは「선글라스」です。"),
            ("열쇠", "ヨルスェ", "鍵（かぎ）", "silver key with charm keyring", "현관 옆 작은 트레이 위에 항상 열쇠를 올려놓아요.", "ヒョングァン ヨプ チャグン トゥレイ ウィエ ハンサン ヨルスェルル オルリョノアヨ。", "玄関横の小さなトレイの上にいつも鍵を置いています。", "パッチム「ㄹ」の後ろで「쇠」が濃音化して［ヨルスェ（ヨルッセ）］と響きます。"),
        ],
    },
    {
        "id": "body-parts",
        "code": "図鑑 13",
        "group": "HOME & DAILY · 住まい・ファッション・身体",
        "tier": "初級",
        "titleJa": "顔と身体のパーツ",
        "subtitleJa": "病院・美容室・日常会話で毎日使う身体の基本10語",
        "scenePrompt": (
            "Friendly, bright 4:3 Korean lifestyle editorial digital illustration showing TWO clean views side by side in a sunlit pastel wellness studio: "
            "On the LEFT half, a clear close-up portrait of a cheerful young Korean woman's face showing her hair/head, eyes, nose, mouth, ear, and neck clearly; "
            "On the RIGHT half, a full-body standing figure of a cheerful young Korean man in a clean short-sleeve shirt and shorts showing his shoulders, arms, open hands, and legs clearly. "
            "PURE UNLABELED NATURAL SCENE ILLUSTRATION — STRICTLY ZERO CALLOUT NUMBERS, ZERO CIRCLED DIGITS, ZERO NUMBER BADGES, ZERO TEXT, ZERO LETTERS, NO ARROWS OR CALLOUT LINES anywhere. "
            "Warm, clean, friendly textbook-free modern editorial illustration."
        ),
        "items": [
            ("머리", "モリ", "頭・髪の毛", "hair and top of head on left portrait", "미용실에 가서 길어진 머리를 깔끔하게 잘랐어요.", "ミヨンシレ カソ キロジン モリルル ッカルックマゲ チャルラッソヨ。", "美容室に行って伸びた髪をすっきり切りました。", "韓国語の「머리」は「頭」と「髪の毛」の両方の意味で使われます！"),
            ("눈", "ヌン", "目", "eyes on left face portrait", "피곤할 때는 눈을 감고 잠깐 쉬는 게 좋아요.", "ピゴナル ッテヌン ヌヌル カムコ チャムッカン シウィヌン ゲ チョアヨ。", "疲れたときは目を閉じて少し休むといいですよ。", "空から降る「雪（눈）」とまったく同じつづり・発音です。"),
            ("코", "コ", "鼻", "nose on left face portrait", "감기에 걸려서 아침부터 자꾸 코가 막혀요.", "カムギエ コルリョソ アチムブト チャック コガ マキョヨ。", "風邪をひいて朝からずっと鼻が詰まります。", "薬局で「鼻づまりの薬」は「코감기약（コカムギヤク）」と言います。"),
            ("입", "イプ", "口", "mouth and lips on left face portrait", "하품을 할 때는 손으로 입을 가리고 해요.", "ハプムル ハル ッテヌン ソヌロ イブル カリゴ ヘヨ。", "あくびをするときは手で口を覆ってします。", "唇は「입술（イプスル）」、口の中は「입안」と言います。"),
            ("귀", "クィ", "耳", "ear on left face portrait", "한국어 드라마를 매일 들으니까 이제 귀가 트였어요.", "ハングゴ トゥラマルル メイル トゥルニッカ イジェ クィガ トゥヨッソヨ。", "韓国語ドラマを毎日聞いていたら、もう耳が慣れました。", "「귀가 트이다（耳が開く＝聞き取れるようになる）」は語学学習の定番表現！"),
            ("목", "モク", "首・のど", "neck and throat on left portrait", "오늘 말을 많이 했더니 목이 조금 칼칼해요.", "オヌル マルル マニ ヘットニ モギ チョグム カルカレヨ。", "今日たくさん話したらのどが少しイガイガします。", "韓国語の「목」も日本語の首と喉の両方を表し、「목이 마르다」で「喉が渇く」になります。"),
            ("어깨", "オッケ", "肩", "shoulders on right standing figure", "컴퓨터를 오래 했더니 양쪽 어깨가 뻐근해요.", "コムピュトルル オレ ヘットニ ヤンッチョク オッケガ ッポグネヨ。", "パソコンを長く使っていたら両肩が凝りました。", "濃音「ㄲ」をしっかり発音するのがポイントです。"),
            ("팔", "パル", "腕", "arm on right standing figure", "반팔 티셔츠를 입으니까 양팔이 시원하고 편해요.", "パンパル ティショチュルル イブニッカ ヤンパリ シウォナゴ ピョネヨ。", "半袖Tシャツを着たら両腕が涼しくて楽です。", "半袖は「반팔（半腕）」、長袖は「긴팔（長い腕）」と表現します！"),
            ("손", "ソン", "手", "open hand on right standing figure", "식사하기 전에 깨끗하게 손을 씻고 오세요.", "シクサハギ ジョネ ッケックタゲ ソヌル ッシッコ オセヨ。", "食事をする前にきれいに手を洗ってきてください。", "指は「손가락」、手のひらは「손바닥」と言います。"),
            ("다리", "タリ", "脚・足", "legs on right standing figure", "오늘 하루 종일 걸어 다녔더니 다리가 좀 아파요.", "オヌル ハル ジョンイル コロ タニョットニ タリガ チョム アパヨ。", "今日一日中歩き回ったら脚が少し痛いです。", "足首から下の「足」は「발（パル）」、太もも〜ふくらはぎの「脚」は「다리」です。"),
        ],
    },
    {
        "id": "seoul-subway",
        "code": "図鑑 14",
        "group": "SEOUL LIFE & TRAVEL · 交通・街・サービス",
        "tier": "中級",
        "titleJa": "ソウル地下鉄駅の改札・構内",
        "subtitleJa": "交通カード・チャージ機・改札まで韓国地下鉄10語",
        "scenePrompt": (
            "Bright, airy 4:3 Korean lifestyle editorial digital illustration of a modern clean Seoul subway station concourse with a visible glass-door platform in the upper background. "
            "PURE UNLABELED NATURAL SCENE ILLUSTRATION — STRICTLY ZERO CALLOUT NUMBERS, ZERO CIRCLED DIGITS, ZERO NUMBER BADGES, ZERO TEXT, ZERO LETTERS anywhere (use only simple color lines on the route map and simple arrow icons on signs). "
            "Ten distinct subway station elements clearly separated across the scene: "
            "a sleek silver-and-blue subway train visible behind platform glass doors at top-left, "
            "metallic automatic turnstile fare gates at center, "
            "a hand holding/tapping a pastel transit card right above the leftmost turnstile reader pad at lower-center-left, "
            "a colorful touchscreen transit card top-up kiosk machine against the left wall, "
            "an upward escalator on the right side, "
            "a glass-door station elevator next to the escalator at top-right, "
            "clean stone steps / stairs beside the escalator at middle-right, "
            "a colorful subway line map board mounted on the upper-center wall (colored lines only, NO text), "
            "a bank of metal coin storage lockers at bottom-left, "
            "a neat row of waiting benches at bottom-right. "
            "Bright, refreshing architectural illustration."
        ),
        "items": [
            ("지하철", "チハチョル", "地下鉄", "subway train at top left", "서울에서는 지하철을 타면 어디든 빠르고 편하게 갈 수 있어요.", "ソウレソヌン チハチョルル タミョン オディドゥン ッパルゴ ピョナゲ カル ス イッソヨ。", "ソウルでは地下鉄に乗ればどこへでも速くて便利に行けます。", "「何号線」は漢字語数詞で「일호선（1号線）・이호선（2号線）」と言います。"),
            ("개찰구", "ケチャルグ", "改札口", "automatic subway turnstile fare gates at center", "개찰구에 교통카드를 대고 안으로 들어가세요.", "ケチャルグエ キョトンカドゥルル テゴ アヌロ トゥロガセヨ。", "改札口に交通カードをタッチして中に入ってください。", "待ち合わせで「改札の前で会いましょう」は「개찰구 앞에서 만나요」です。"),
            ("교통카드", "キョトンカドゥ", "交通カード（T-moneyなど）", "pastel transit card tapped near reader", "버스에서 내릴 때도 교통카드를 꼭 한 번 더 찍어야 해요.", "ポスエソ ネリル ッテド キョトンカドゥルル ッコク ハン ボン ト ッチゴヤ ヘヨ。", "バスを降りるときも交通カードを必ずもう一度タッチしなければなりません。", "韓国の乗り換え割引（환승 할인）を受けるための必須ルールです！"),
            ("충전기", "チュンジョンギ", "チャージ機（券売・入金機）", "touchscreen transit card top-up kiosk machine on left wall", "역 안에 있는 충전기에서 현금으로 이만 원을 충전했어요.", "ヨク アネ インヌン チュンジョンギエソ ヒョングムロ イマン ウォヌル チュンジョネッソヨ。", "駅の中にあるチャージ機で現金2万ウォンをチャージしました。", "韓国地下鉄のチャージ機は日本語ボタンも選べるので安心です。"),
            ("에스컬레이터", "エスコルレイト", "エスカレーター", "escalator on right", "무거운 짐이 있을 때는 계단 대신 에스컬레이터를 타요.", "ムゴウン チミ イッスル ッテヌン ケダン テシン エスコルレイトルル タヨ。", "重い荷物があるときは階段の代わりにエスカレーターに乗ります。", "さらにスーツケースがあるときはエレベーター（엘리베이터）が安全です。"),
            ("엘리베이터", "エルリベイト", "エレベーター", "glass door station elevator at top right", "캐리어가 무거워서 엘리베이터가 있는 출구로 나갔어요.", "ケリオガ ムゴウォソ エルリベイトガ インヌン チュルグロ ナガッソヨ。", "スーツケースが重かったのでエレベーターのある出口から出ました。", "日常会話では略して「엘베（エルベ）」ともよく言います。"),
            ("계단", "ケダン", "階段", "stairs beside escalator", "운동 삼아 지하철 계단을 걸어서 올라갔어요.", "ウンドン サマ チハチョル ケダヌル コロソ オルラガッソヨ。", "運動がてら地下鉄の階段を歩いて上がりました。", "エスカレーターの横にある階段です。"),
            ("노선도", "ノソンド", "路線図", "colorful subway line map board on upper wall", "벽에 붙은 지하철 노선도를 보고 갈아탈 역을 확인했어요.", "ピョゲ プトゥン チハチョル ノソンドルル ポゴ カラタル ヨグル ファギネッソヨ。", "壁に貼られた地下鉄路線図を見て乗り換える駅を確認しました。", "語頭の「路（로）」が頭音法則で「노」になり「노선도」となります。"),
            ("물품보관함", "ムルプムポグァナム", "コインロッカー", "metal coin storage lockers at bottom left", "쇼핑하기 전에 지하철역 물품보관함에 가방을 맡겼어요.", "ショピンハギ ジョネ チハチョルリョク ムルプムポグァナメ カバンウル マッキョッソヨ。", "買い物をする前に地下鉄駅のコインロッカーに荷物を預けました。", "ソウルの主要駅にはアプリや交通カードで使えるロッカーが完備されています。"),
            ("벤치", "ベンチ", "ベンチ", "waiting benches at bottom right", "친구가 올 때까지 역 안 벤치에 앉아서 기다렸어요.", "チングガ オル ッテッカジ ヨク アン ベンチエ アンジャソ キダリョッソヨ。", "友達が来るまで駅構内のベンチに座って待ちました。", "公演会場や駅のベンチ・椅子もそのまま「벤치 / 의자」で通じます。"),
        ],
    },
    {
        "id": "seoul-street",
        "code": "図鑑 15",
        "group": "SEOUL LIFE & TRAVEL · 交通・街・サービス",
        "tier": "中級",
        "titleJa": "ソウルの街角とバス停",
        "subtitleJa": "市内バス・タクシー・横断歩道・配達バイクまで街角10語",
        "scenePrompt": (
            "Sunny, refreshing 4:3 Korean lifestyle editorial digital illustration of a clean modern Seoul avenue intersection and sidewalk. "
            "PURE UNLABELED NATURAL SCENE ILLUSTRATION — STRICTLY ZERO CALLOUT NUMBERS, ZERO CIRCLED DIGITS, ZERO NUMBER BADGES, ZERO TEXT, ZERO LETTERS on buses, taxis, or signs anywhere. "
            "Ten distinct urban street elements clearly visible and separated: "
            "a bright blue Seoul city bus pulling near the curb at upper-left, "
            "a modern glass-roofed bus stop shelter on the upper-center sidewalk, "
            "an orange-coral Seoul taxi driving in the middle-right lane, "
            "white zebra crosswalk stripes painted across the foreground street at bottom-center, "
            "a vertical pedestrian and traffic light pole glowing green at center-right curb, "
            "lush green street trees lining the upper-right sidewalk, "
            "a tall classic streetlamp post near the left sidewalk corner, "
            "a parked pastel city bicycle by a bike rack at middle-left sidewalk, "
            "a delivery scooter with a neat square delivery box on the back at bottom-left road, "
            "a clean public recycling/trash bin on the bottom-right sidewalk. "
            "Crisp sky-blue and daylight palette."
        ),
        "items": [
            ("버스", "ポス", "バス（市内バス）", "bright blue city bus at upper left", "파란색 간선버스를 타면 시내 중심가까지 한 번에 가요.", "パランセク カンソンボスルル タミョン シネ チュンシムガッカジ ハン ボネ カヨ。", "青い幹線バスに乗れば市内中心部まで一度で行けます。", "ソウルのバスは青（幹線）・緑（支線）・赤（広域）に色分けされています。"),
            ("버스 정류장", "ポス チョンリュジャン", "バス停", "glass-roofed bus stop shelter on sidewalk", "버스 정류장 전광판에서 다음 버스 도착 시간을 봐요.", "ポス チョンリュジャン チョングァンパネソ タウム ポス トチャク シガヌル ブァヨ。", "バス停の電光掲示板で次のバスの到着時間を見ます。", "ソウルのバス停には冬の暖かい温熱ベンチ（온열 의자）も設置されています！"),
            ("택시", "テクシ", "タクシー", "orange-coral taxi in middle right lane", "짐이 많을 때는 앱으로 택시를 부르면 정말 편해요.", "チミ マヌル ッテヌン エブロ テクシルル プルミョン チョンマル ピョネヨ。", "荷物が多いときはアプリでタクシーを呼ぶと本当に便利です。", "カカオTなどでタクシーを呼ぶことは「택시를 부르다 / 잡다」と言います。"),
            ("횡단보도", "フェンダンボド", "横断歩道", "white zebra crosswalk stripes across street", "초록불이 켜지면 횡단보도를 안전하게 건너가세요.", "チョロクプリ キョジミョン フェンダンボドルル アンジョナゲ コンノガセヨ。", "青信号がついたら横断歩道を安全に渡ってください。", "道案内で「横断歩道を渡ってください」は「횡단보도를 건너세요」です。"),
            ("신호등", "シノドゥン", "信号機", "traffic light pole at center right curb", "저기 보이는 신호등 앞에서 오른쪽으로 꺾으세요.", "チョギ ポイヌン シノドゥン アペソ オルンッチョグロ ッコックセヨ。", "あそこに見える信号機の前で右に曲がってください。", "「신호」のㅎが弱まって［シノドゥン］と滑らかに発音されます。"),
            ("가로수", "カロス", "街路樹", "green street trees on upper right sidewalk", "봄에는 가로수마다 예쁜 꽃이 피어서 걷기 좋아요.", "ポメヌン カロスマダ イェップン ッコチ ピオソ コッキ チョアヨ。", "春には街路樹ごとにきれいな花が咲いて歩きやすいです。", "新沙洞（シンサドン）の有名な「カロスキル（가로수길＝並木道）」の語源です！"),
            ("가로등", "カロドゥン", "街灯", "tall streetlamp post on left sidewalk", "저녁이 되면 거리의 가로등이 환하게 켜져요.", "チョニョギ トェミョン コリエ カロドゥンイ ファナゲ キョジョヨ。", "夕方になると通りの街灯が明るく灯ります。", "「가로（街路）＋등（灯）」で街灯を意味します。"),
            ("자전거", "チャジョンゴ", "自転車", "parked pastel bicycle on middle left sidewalk", "날씨가 좋은 주말에는 한강에서 자전거를 빌려 타요.", "ナルッシガ チョウン チュマレヌン ハンガンエソ チャジョンゴルル ピルリョ タヨ。", "天気のいい週末には漢江で自転車を借りて乗ります。", "ソウルの公共レンタサイクル「따릉이（タルンイ）」は旅行者も利用できます。"),
            ("오토바이", "オトバイ", "バイク（配達バイク）", "delivery scooter with rear delivery box at bottom left", "한국에서는 배달 오토바이가 음식을 집 앞까지 빠르게 가져다줘요.", "ハングゲソヌン ペダル オトバイガ ウムシグル チプ アプッカジ ッパルゲ カジョダジョヨ。", "韓国では配達バイクが料理を家の前まで素早く届けてくれます。", "日本語の「オートバイ」がそのまま韓国でも定着している単語です。"),
            ("쓰레기통", "ッスレギトン", "ゴミ箱", "public trash bin on bottom right sidewalk", "다 마신 테이크아웃 컵을 쓰레기통에 분리수거했어요.", "タ マシン テイクアウッ コブル ッスレギトンエ プルリスゴヘッソヨ。", "飲み終わったテイクアウトカップをゴミ箱に分別して捨てました。", "「ゴミ」は濃音で始まる「쓰레기（ッスレギ）」です。"),
        ],
    },
    {
        "id": "k-beauty",
        "code": "図鑑 16",
        "group": "SEOUL LIFE & TRAVEL · 交通・街・サービス",
        "tier": "中級",
        "titleJa": "K-ビューティー店舗のコスメ棚",
        "subtitleJa": "シートマスク・ティント・クッションまでオリヤン必須10語",
        "scenePrompt": (
            "Warm, natural 3/4 overhead perspective 4:3 Korean lifestyle editorial digital illustration of a sunlit Seoul K-beauty store wooden tester vanity table with a soft mirror backdrop (natural tabletop scene, NOT a flat grid shelf). "
            "PURE UNLABELED NATURAL SCENE ILLUSTRATION — STRICTLY ZERO CALLOUT NUMBERS, ZERO CIRCLED DIGITS, ZERO NUMBER BADGES, ZERO TEXT, ZERO LETTERS, NO BRAND LOGOS on any bottle or pouch. "
            "Ten distinct beauty items neatly spaced naturally arranged across the angled wooden tester table: "
            "colorful sheet mask pouches standing in a holder tray at top-left, "
            "a yellow-and-white sunscreen squeeze tube standing at top-center-left, "
            "a glossy coral lip tint wand bottle at top-center, "
            "an open round pastel cushion compact foundation showing its mirror and puff at top-center-right, "
            "a clear minimalist toner bottle at top-right, "
            "a round frosted glass moisture cream jar at bottom-left, "
            "a small pastel hand cream tube beside it at bottom-center-left, "
            "an elegant glass perfume bottle with spray nozzle at bottom-center, "
            "a clear stack box of soft white cotton pads at bottom-center-right, "
            "a mint-green handheld cosmetics shopping basket at bottom-right. "
            "Fresh, modern K-beauty studio aesthetic."
        ),
        "items": [
            ("마스크팩", "マスクペク", "シートマスク（パック）", "sheet mask pouches in tray at top left", "한국 여행 선물로 수분 마스크팩을 열 장 샀어요.", "ハングク ヨヘン ソンムルロ スブン マスクペグル ヨル ジャン サッソヨ。", "韓国旅行のお土産に保湿シートマスクを10枚買いました。", "「1枚・2枚」は紙やタオルと同じく「한 장・두 장（ハン ジャン）」と数えます。"),
            ("선크림", "ソンクリム", "日焼け止め", "yellow and white sunscreen squeeze tube", "외출하기 삼십 분 전에 얼굴에 선크림을 꼼꼼히 발라요.", "ウェチュラギ サムシプ ブン ジョネ オルグレ ソンクリムル ッコムッコミ パルラヨ。", "外出する30分前に顔に日焼け止めを丁寧に塗ります。", "化粧品や薬を「塗る」は「바르다 → 발라요（パルラヨ）」を使います！"),
            ("립틴트", "リプティントゥ", "リップティント", "glossy coral lip tint bottle", "발색이 예쁜 코랄색 립틴트를 손등에 테스트해 봤어요.", "パルセギ イェップン コラルセク リプティントゥルル ソントゥンエ テストゥヘ ブァッソヨ。", "発色のきれいなコーラル色のリップティントを手の甲で試してみました。", "リップバームは「립밤」、口紅は「립스틱」と呼びます。"),
            ("쿠션팩트", "クションペクトゥ", "クッションファンデ", "open round cushion compact with mirror and puff", "가방에 쿠션팩트를 가지고 다니면서 수정 화장을 해요.", "カバンエ クションペクトゥルル カジゴ タニミョンソ スジョン ファジャンウル ヘヨ。", "バッグにクッションファンデを持ち歩いて化粧直しをします。", "韓国発祥のベースメイク定番アイテムで、短く「쿠션」とも呼びます。"),
            ("토너", "トノ", "化粧水（トナー）", "clear minimalist toner bottle", "세수한 뒤에 촉촉한 토너로 피부 결을 정돈해요.", "セスハン トゥイエ チョクチョカン トノロ ピブ キョルル チョンドネヨ。", "洗顔した後にしっとりした化粧水で肌のキメを整えます。", "韓国では「스킨（スキン）」または「토너（トナー）」と呼びます。"),
            ("수분크림", "スブンクリム", "保湿クリーム（水分クリーム）", "round frosted moisture cream jar", "겨울에는 건조해서 수분크림을 듬뿍 바르고 자요.", "キョウレヌン コンジョヘソ スブンクリムル トゥムップク パルゴ チャヨ。", "冬は乾燥するので保湿クリームをたっぷり塗って寝ます。", "店員さんに「保湿クリームはどこですか？」は「수분크림 어디에 있어요?」です。"),
            ("핸드크림", "ヘンドゥクリム", "ハンドクリーム", "small pastel hand cream tube", "손을 씻은 다음에 향기 좋은 핸드크림을 발랐어요.", "ソヌル ッシスンダウメ ヒャンギ チョウン ヘンドゥクリムル パルラッソヨ。", "手を洗った後にいい香りのハンドクリームを塗りました。", "サイズが手頃で韓国コスメショップのレジ横でも大人気です。"),
            ("향수", "ヒャンス", "香水", "elegant glass perfume bottle with spray nozzle", "성수동 편집숍에서 은은한 비누 향이 나는 향수를 시향했어요.", "ソンスドン ピョンジプショベソ ウヌナン ピヌ ヒャンイ ナヌン ヒャンスルル シヒャンヘッソヨ。", "聖水洞のセレクトショップでほのかな石けんの香りの香水を試香しました。", "「香水を振る（つける）」は「향수를 뿌리다（ップリダ）」と言います。"),
            ("화장솜", "ファジャンソム", "化粧コットン", "clear box of white cotton pads", "화장솜에 토너를 충분히 적셔서 얼굴을 부드럽게 닦아요.", "ファジャンソメ トノルル チュンブニ チョクショソ オルグルル プドゥロプケ タッカヨ。", "コットンに化粧水をたっぷり含ませて顔を優しく拭きます。", "「화장（化粧）＋솜（綿）」で化粧用コットンを意味します。"),
            ("쇼핑바구니", "ショピンバグニ", "買い物バスケット", "mint-green cosmetics shopping basket", "세일 상품들을 골라서 매장 쇼핑바구니에 담았어요.", "セイル サンプムドゥルル コルラソ メジャン ショピンバグニエ タマッソヨ。", "セール商品を選んで店内の買い物バスケットに入れました。", "オリーブヤングなどの店舗入口に積まれている手提げバスケットです。"),
        ],
    },
    {
        "id": "pharmacy",
        "code": "図鑑 17",
        "group": "SEOUL LIFE & TRAVEL · 交通・街・サービス",
        "tier": "中級",
        "titleJa": "韓国の薬局と常備薬",
        "subtitleJa": "湿布・風邪薬・目薬・絆創膏まで旅行中も安心の薬局10語",
        "scenePrompt": (
            "Friendly, bright 4:3 Korean lifestyle editorial digital illustration of a clean neighborhood Korean pharmacy counter. "
            "PURE UNLABELED NATURAL SCENE ILLUSTRATION — STRICTLY ZERO CALLOUT NUMBERS, ZERO CIRCLED DIGITS, ZERO NUMBER BADGES, ZERO TEXT, ZERO LETTERS on any medicine box or bottle (use simple medical cross, leaf, or droplet icons only). "
            "Ten distinct objects/figure cleanly separated across the scene: "
            "a friendly smiling Korean pharmacist in a clean white coat standing behind the upper-center counter, "
            "a clean white box of face masks with one mask visible on the upper-left shelf, "
            "a digital ear/forehead thermometer standing in a holder at middle-left counter, "
            "a silver blister pack of colorful capsule/tablet pills on the front-left counter, "
            "a small amber bottle of liquid cold syrup with a measuring cap at front-center-left, "
            "a flat mint-colored muscle relief patch pack (pas) showing a patch icon at front-center, "
            "adhesive bandages (band-aids) beside a small box at front-center-right, "
            "a small blue eye-drop bottle (artificial tears) standing at middle-right counter, "
            "a white squeeze tube of soothing skin ointment at bottom-right-left, "
            "a neat white paper pharmacy medicine bag folded at far bottom-right. "
            "Clean, reassuring sky-and-mint palette."
        ),
        "items": [
            ("약사", "ヤクサ", "薬剤師", "smiling pharmacist in white coat behind counter", "약사님께 증상을 말씀드리고 알맞은 감기약을 샀어요.", "ヤクサニムッケ チュンサンウル マルスムドゥリゴ アルマジュン カムギヤグル サッソヨ。", "薬剤師さんに症状をお伝えして合う風邪薬を買いました。", "薬局で声をかけるときは「약사님（薬剤師さん）」または「안녕하세요」でOK！"),
            ("마스크", "マスク", "マスク", "box of face masks at upper left", "목이 건조하고 기침이 나서 약국에서 마스크를 샀어요.", "モギ コンジョハゴ キチミ ナソ ヤックゲソ マスクルル サッソヨ。", "喉が乾燥して咳が出るので薬局でマスクを買いました。", "韓国の高機能立体マスクは「KF94 마스크」として有名です。"),
            ("체온계", "チェオンゲ", "体温計", "thermometer on middle left counter", "몸이 으슬으슬 추워서 체온계로 열을 재 봤어요.", "モミ ウスルスル チュウォソ チェオンゲロ ヨルル チェ ブァッソヨ。", "体がゾクゾク寒かったので体温計で熱を測ってみました。", "「熱が出る」は「열이 나다（ヨリ ナダ）」と言います。"),
            ("알약", "アルリャク", "錠剤・カプセル薬", "blister pack of tablet and capsule pills", "식사하시고 삼십 분 뒤에 이 알약을 물과 함께 드세요.", "シクサハシゴ サムシプ プン トゥイエ イ アルリャグル ムルグァ ハムッケ トゥセヨ。", "食後30分後にこの錠剤を水と一緒に飲んでください。", "韓国語では「薬を飲む」を「약을 먹다 / 드시다（食べる・召し上がる）」と表現します！"),
            ("시럽", "シロプ", "シロップ薬（水薬）", "small amber bottle of liquid medicine syrup", "알약을 삼키기 힘들면 짜 먹는 감기 시럽도 있어요.", "アルリャグル サムキギ ヒムドゥルミョン ッチャ モンヌン カムギ シロプト イッソヨ。", "錠剤を飲み込みにくければスティックタイプの風邪シロップもあります。", "水薬全般は「물약（ムルリャク）」とも呼びます。"),
            ("파스", "パス", "湿布（シップ）", "flat mint muscle relief patch pack", "여행 중에 많이 걸어서 다리에 시원한 파스를 붙였어요.", "ヨヘン ジュンエ マニ コロソ タリエ シウォナン パスルル プチョッソヨ。", "旅行中にたくさん歩いたので脚に冷たい湿布を貼りました。", "韓国薬局の湿布（파스）は効き目が良く日本へのお土産にも大人気！"),
            ("반창고", "パンチャンゴ", "絆創膏（バンドエイド）", "adhesive bandages at front center right", "종이에 손가락을 살짝 베어서 방수 반창고를 붙였어요.", "チョンイエ ソンッカラグル サルッチャク ペオソ パンス パンチャンゴルル プチョッソヨ。", "紙で指を少し切ったので防水の絆創膏を貼りました。", "ニキビパッチや傷パワーパッド系は「밴드（ベンドゥ）」とも呼ばれます。"),
            ("인공눈물", "インゴンヌンムル", "目薬・人工涙液", "small blue eye-drop bottle", "눈이 뻑뻑하고 건조할 때마다 인공눈물을 한 방울씩 넣어요.", "ヌニ ッポクッポカゴ コンジョハル ッテマダ インゴンヌンムルル ハン バンウルッシク ノオヨ。", "目がしょぼしょぼして乾燥するたびに目薬（人工涙液）を一滴ずつさします。", "韓国の薬局では防腐剤なしの使い切り目薬「인공눈물」がよく買われます。"),
            ("연고", "ヨンゴ", "軟膏（塗り薬）", "squeeze tube of skin ointment", "상처가 빨리 아물도록 하루 두 번 연고를 얇게 발라 주세요.", "サンチョガ ッパルリ アムルドロク ハル トゥ ボン ヨンゴルル ヤルケ パルラ ジュセヨ。", "傷が早く治るように1日2回軟膏を薄く塗ってください。", "韓国薬局の定番傷跡ケア軟膏などもすべて「연고」で通じます。"),
            ("약봉투", "ヤクポントゥ", "薬袋", "white paper pharmacy medicine bag", "약봉투 겉면에 아침·점심·저녁 복용 방법이 적혀 있어요.", "ヤクポントゥ コンミョネ アチム・チョムシム・チョニョク ポギョン パンボビ チョキョ イッソヨ。", "薬袋の表面に朝・昼・晩の服用方法が書かれています。", "「약（薬）＋봉투（袋）」＝薬局で薬を入れてくれる紙袋です。"),
        ],
    },
    {
        "id": "airport",
        "code": "図鑑 18",
        "group": "SEOUL LIFE & TRAVEL · 交通・街・サービス",
        "tier": "中級",
        "titleJa": "空港の出発ロビーと旅行荷物",
        "subtitleJa": "パスポート・搭乗券・スーツケース・免税袋まで空港10語",
        "scenePrompt": (
            "Bright, sunlit 4:3 Korean lifestyle editorial digital illustration of a spacious Incheon Airport departure lounge beside panoramic glass windows. "
            "PURE UNLABELED NATURAL SCENE ILLUSTRATION — STRICTLY ZERO CALLOUT NUMBERS, ZERO CIRCLED DIGITS, ZERO NUMBER BADGES, ZERO TEXT, ZERO LETTERS anywhere (flight display board shows clean airplane icons and colored bars only, NO letters/digits). "
            "Ten distinct travel and airport items cleanly separated across the scene: "
            "a dark navy passport resting on a small side table in the lower-left foreground, "
            "a paper boarding pass ticket with a barcode pattern lying clearly next to the passport (NO letters), "
            "a rolling hardshell pastel suitcase upright at middle-left, "
            "a canvas travel backpack resting on a luggage cart at center-left, "
            "a U-shaped plush travel neck pillow hooked at middle-center, "
            "a silver airport luggage push-cart at lower-center, "
            "crisp white duty-free paper shopping bags with ribbon handles standing at bottom-right-left, "
            "a suspended digital flight departure information board at upper-left (icons and color rows only, NO text), "
            "modern airport gate waiting lounge seats at middle-right, "
            "a white passenger airplane clearly visible outside the large panoramic window at upper-right. "
            "Fresh, exciting travel mood."
        ),
        "items": [
            ("여권", "ヨックォン", "パスポート", "dark navy passport on foreground table", "면세점에서 쇼핑할 때는 여권과 탑승권을 보여 주세요.", "ミョンセジョメソ ショピンハル ッテヌン ヨックォングァ タプスンックォヌル ポヨ ジュセヨ。", "免税店で買い物するときはパスポートと搭乗券を見せてください。", "韓国市内の即時タックスリファンド（즉시 환급）でも必ず必要になる最重要単語！"),
            ("탑승권", "タプスンックォン", "搭乗券（ボーディングパス）", "paper boarding pass ticket next to passport", "모바일 탑승권을 미리 발급받아서 바로 출국장으로 들어갔어요.", "モバイル タプスンックォヌル ミリ パルグッパダソ パロ チュルグクチャンウロ トゥロガッソヨ。", "モバイル搭乗券を事前発券してすぐに出国ロビーへ入りました。", "搭乗ゲート番号は「탑승구（タプスング）」と書かれています。"),
            ("캐리어", "ケリオ", "スーツケース", "rolling hardshell pastel suitcase", "선물을 많이 사서 캐리어가 무거워졌어요.", "ソンムルル マニ サソ ケリオガ ムゴウォジョッソヨ。", "お土産をたくさん買ったのでスーツケースが重くなりました。", "英語ではSuitcaseですが、韓国では「캐리어（キャリア）」と呼ぶのが一般的です！"),
            ("백팩", "ペクペク", "バックパック・リュック", "canvas travel backpack", "기내에 들고 탈 소지품은 가벼운 백팩에 따로 넣었어요.", "キネエ トゥルゴ タル ソジプムン カビョウン ペクペゲ ッタロ ノオッソヨ。", "機内に持ち込む荷物は軽いバックパックに別に入れました。", "「배낭（ペナン）」または「백팩（ペクペク）」の両方がよく使われます。"),
            ("목베개", "モクペゲ", "ネックピロー（首枕）", "U-shaped travel neck pillow", "비행기 안에서 편하게 자려고 폭신한 목베개를 챙겼어요.", "ピヘンギ アネソ ピョナゲ チャリョゴ ポクシナン モクペゲルル チェンギョッソヨ。", "飛行機の中で楽に眠ろうとふかふかのネックピローを持ってきました。", "先ほど学んだ「목（首）＋베개（枕）」がそのまま合体した分かりやすい単語です！"),
            ("카트", "カトゥ", "手荷物カート", "silver airport luggage push-cart", "짐이 많아서 공항 카트에 캐리어와 쇼핑백을 실었어요.", "チミ マナソ コンハン カトゥエ ケリオワ ショピンベグル シロッソヨ。", "荷物が多いので空港カートにスーツケースと紙袋を載せました。", "マートのショッピングカートも同じく「카트」と呼びます。"),
            ("면세 쇼핑백", "ミョンセ ショピンベク", "免税ショッピングバッグ", "white duty-free paper shopping bags", "인도장에서 미리 주문한 화장품 면세 쇼핑백을 찾았어요.", "インドジャンエソ ミリ チュムナン ファジャンプム ミョンセ ショピンベグル チャジャッソヨ。", "引渡場で事前注文していた化粧品の免税バッグを受け取りました。", "「免税店」は「면세점（ミョンセジョム）」、受取所は「면세품 인도장」です。"),
            ("전광판", "チョングァンパン", "出発案内ボード（電光掲示板）", "digital flight departure board at upper left", "출발 전광판에서 우리 비행기 탑승구 번호를 확인했어요.", "チュルバル チョングァンパネソ ウリ ピヘンギ タプスング ボノルル ファギネッソヨ。", "出発電光掲示板で私たちの飛行機の搭乗口番号を確認しました。", "空港・駅・バス停すべての案内表示ボードに使える便利な言葉です。"),
            ("대기 의자", "テギ ウィジャ", "待合ロビーの椅子", "airport gate waiting lounge seats at middle right", "탑승 시간이 될 때까지 게이트 앞 대기 의자에서 쉬었어요.", "タプスン シガニ トェル ッテッカジ ケイトゥ アプ テギ ウィジャエソ シウォッソヨ。", "搭乗時間になるまでゲート前の待合椅子で休みました。", "「대기（待機）＋의자（椅子）」です。"),
            ("비행기", "ピヘンギ", "飛行機", "white passenger airplane outside window at upper right", "창밖으로 우리가 타고 갈 비행기가 보여서 설레요!", "チャンバックロ ウリガ タゴ カル ピヘンギガ ポヨソ ソルレヨ！", "窓の外に私たちが乗っていく飛行機が見えてワクワクします！", "「飛行機に乗る」は地下鉄・バスと同じく「비행기를 타다」と言います。"),
        ],
    },
]

if __name__ == "__main__":
    print(f"Loaded {len(REAL_VOCA_18_TOPICS)} topics, {sum(len(t['items']) for t in REAL_VOCA_18_TOPICS)} items.")
    for t in REAL_VOCA_18_TOPICS:
        assert len(t["items"]) == 10, f"Topic {t['id']} does not have 10 items!"
    print("Spec validation OK!")
