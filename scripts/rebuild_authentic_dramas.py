"""
Complete, zero-shortcut rebuild of:
1) SPECIAL-02 Beginner Ani-Drama EP 01 (16 short, 100% authentic everyday Korean lines = 16 dedicated 2D anime cuts)
2) STEP 04 Live-Action K-Drama Expressions EP 01 (12 natural everyday Korean lines = 12 dedicated 35mm live-action cuts)
3) Updated STEP-linked Preview Voca single-word MP3s

STRICT QUALITY GATES ENFORCED:
- Gate A: ZERO batch pause-splitting! Every single line is synthesized in its own isolated 1-line TTS API call.
- Gate B: Every generated WAV clip is immediately transcribed with faster-whisper (Korean) and verified against the script line.
- Gate C: Every cut uses anchor character reference locking + strict speaker/prop continuity + zero quoted text in image prompts.
"""
import base64
from concurrent.futures import ThreadPoolExecutor, as_completed
import difflib
from io import BytesIO
import json
import math
import re
import subprocess as sp
import time
import urllib.request
import wave
from pathlib import Path
from tempfile import TemporaryDirectory
import numpy as np
from PIL import Image, ImageDraw, ImageOps
from faster_whisper import WhisperModel

from build_sample_voices import KEY, save_mp3

ROOT = Path(r"D:\000_New Projects\ChinchaHangul")
HANA_DIR = ROOT / "public" / "ani-drama" / "hana-ep01"
HANA_VOICE_DIR = ROOT / "output" / "hana-ep01-v3-voices"
KDRAMA_DIR = ROOT / "public" / "kdrama" / "ep01"
KDRAMA_VOICE_DIR = ROOT / "output" / "kdrama-ep01-v3-voices"
STEP_VOCA_DIR = ROOT / "public" / "audio" / "step-voca-ko"

for d in (HANA_DIR, HANA_VOICE_DIR, KDRAMA_DIR, KDRAMA_VOICE_DIR, STEP_VOCA_DIR):
    d.mkdir(parents=True, exist_ok=True)

WORK_AMBIENCE = Path.home() / "Desktop" / "codex" / "2026-12-08" / "new-chat" / "work"
SR = 24000
FPS = 25


# ==============================================================================
# 1. AUTHENTIC KOREAN-FIRST SCRIPTS (2~5 words, 100% real Korean everyday clichés)
# ==============================================================================
HANA_EP01_LINES = [
    (
        1, 1, "hana",
        "오늘부터 첫 출근!",
        "今日から初出勤！",
        "オヌルブト チョッチュルグン！",
        [
            {"ko": "오늘부터", "kana": "オヌルブト", "ja": "今日から"},
            {"ko": "첫 출근", "kana": "チョッチュルグン", "ja": "初出勤"},
        ],
        "そのまま丸暗記できる短い定番表現！「첫 출근」は [첟출근→チョッチュルグン] と詰まるリズムで発音します。",
    ),
    (
        2, 1, "hana",
        "어? 벌써 여덟 시네.",
        "あれ？もう8時だ。",
        "オ？ ポルッソ ヨドル シネ。",
        [
            {"ko": "벌써", "kana": "ポルッソ", "ja": "もう・すでに"},
            {"ko": "여덟 시", "kana": "ヨドル シ", "ja": "8時（二重パッチムㄼは[여덜]と発音）"},
        ],
        "朝の支度で毎日使う「벌써 〜시네（もう〜時だ）」。時刻には固有数詞（여덟 시＝8時）を使います。",
    ),
    (
        3, 1, "hana",
        "휴대폰, 지갑, 교통카드.",
        "スマホ、財布、交通カード。",
        "ヒュデポン、チガプ、キョトンカドゥ。",
        [
            {"ko": "휴대폰", "kana": "ヒュデポン", "ja": "スマホ・携帯電話"},
            {"ko": "지갑", "kana": "チガプ", "ja": "財布"},
            {"ko": "교통카드", "kana": "キョトンカドゥ", "ja": "交通カード"},
        ],
        "外出前の持ち物チェック3点セット！韓国で一番よく使う基本名詞3つをリズムよく声に出しましょう。",
    ),
    (
        4, 1, "hana",
        "어? 카드가 없네!",
        "あれ？カードがない！",
        "オ？ カドゥガ オムネ！",
        [
            {"ko": "카드", "kana": "カドゥ", "ja": "カード"},
            {"ko": "없네", "kana": "オムネ", "ja": "ないね！（ㅄパッチム＋ㄴ鼻音化で[엄네]）"},
        ],
        "探し物が見当たらない時に韓国人が100%口にする「어? 〜가/이 없네!（あれ？〜がない！）」。「없네」は [엄네（オムネ）] と発音します。",
    ),
    (
        5, 1, "hana",
        "아, 여기 있다!",
        "あ、ここにあった！",
        "ア、ヨギ イッタ！",
        [
            {"ko": "여기", "kana": "ヨギ", "ja": "ここ"},
            {"ko": "여기 있다!", "kana": "ヨギ イッタ！", "ja": "ここにあった！（見つかった時の定番句）"},
        ],
        "探し物が見つかった瞬間の「아, 여기 있다!（あ、ここにあった！）」。日本語では過去形でも韓国語は現在形「있다」と言うのが自然な習慣です。",
    ),
    (
        6, 1, "hana",
        "휴, 다행이다. 가자!",
        "ふう、よかった。行こう！",
        "ヒュ、タヘンイダ。カジャ！",
        [
            {"ko": "다행이다", "kana": "タヘンイダ", "ja": "よかった・安心した"},
            {"ko": "가자!", "kana": "カジャ！", "ja": "行こう！"},
        ],
        "一人暮らしの家を出る時は「다녀오겠습니다」ではなく「가자!（行こう！）」と声をかけて出発するのが韓国のリアルな日常です。",
    ),
    (
        7, 2, "hana",
        "안녕하세요!",
        "おはようございます！（こんにちは！）",
        "アンニョンハセヨ！",
        [
            {"ko": "안녕하세요", "kana": "アンニョンハセヨ", "ja": "おはようございます・こんにちは・こんばんは"},
        ],
        "朝・昼・晩いつでもお店に入る時に使える万能の基本挨拶です。",
    ),
    (
        8, 2, "clerk",
        "안녕하세요! 주문하시겠어요?",
        "いらっしゃいませ！ご注文なさいますか？",
        "アンニョンハセヨ！ チュムナシゲッソヨ？",
        [
            {"ko": "주문하다", "kana": "チュムナダ", "ja": "注文する"},
            {"ko": "주문하시겠어요?", "kana": "チュムナシゲッソヨ？", "ja": "ご注文なさいますか？"},
        ],
        "韓国中のカフェ・食堂のレジで毎日必ず聞かれるフレーズ第1位！「주문하시겠어요?」を耳で丸ごと覚えましょう。",
    ),
    (
        9, 2, "hana",
        "아이스 아메리카노 한 잔 주세요.",
        "アイスアメリカーノを一杯ください。",
        "アイス アメリカーノ ハン ジャン ジュセヨ。",
        [
            {"ko": "한 잔", "kana": "ハン ジャン", "ja": "一杯"},
            {"ko": "〜 주세요", "kana": "〜 ジュセヨ", "ja": "〜をください"},
        ],
        "「メニュー名 ＋ 한 잔 주세요（一杯ください）」だけで韓国のどのカフェでも完璧に注文できます！",
    ),
    (
        10, 2, "clerk",
        "드시고 가세요, 가져가세요?",
        "店内で飲まれますか、お持ち帰りですか？",
        "トゥシゴ ガセヨ、カジョガセヨ？",
        [
            {"ko": "드시고 가세요?", "kana": "トゥシゴ ガセヨ？", "ja": "召し上がっていかれますか？（店内利用）"},
            {"ko": "가져가세요?", "kana": "カジョガセヨ？", "ja": "持っていかれますか？（持ち帰り）"},
        ],
        "韓国のカフェ店員さんが100%聞く定番の二択！「드시고 가세요（店内）, 가져가세요（持ち帰り）?」は超重要リスニング表現です。",
    ),
    (
        11, 2, "hana",
        "가져갈게요.",
        "持ち帰ります。",
        "カジョガルッケヨ。",
        [
            {"ko": "가져갈게요", "kana": "カジョガルッケヨ", "ja": "持っていきます（テイクアウトします）"},
        ],
        "テイクアウトする時の一番自然で簡単な返事「가져갈게요（持っていきます）」。店内の場合は「먹고 갈게요」と答えます。",
    ),
    (
        12, 2, "clerk",
        "아이스 아메리카노 나왔습니다!",
        "アイスアメリカーノお待たせしました！",
        "アイス アメリカーノ ナワッスムニダ！",
        [
            {"ko": "나왔습니다", "kana": "ナワッスムニダ", "ja": "出来上がりました・お待たせしました（注文品が出てきた時の定番句）"},
        ],
        "韓国のカフェや食堂の受取カウンターで店員さんが100%毎日呼びかけるリアル表現「〜 나왔습니다!（〜出ました／お待たせしました！）」です。",
    ),
    (
        13, 2, "hana",
        "감사합니다!",
        "ありがとうございます！",
        "カムサハムニダ！",
        [
            {"ko": "감사합니다", "kana": "カムサハムニダ", "ja": "ありがとうございます（お店を出る時の定番お礼）"},
        ],
        "韓国のカフェやお店を出る時は「안녕히 계세요」などは言わず、シンプルに「감사합니다!（ありがとうございます！）」または「고맙습니다!」とだけ言って出るのが一番リアルな韓国スタイルです！",
    ),
    (
        14, 3, "hana",
        "지하철역이 바로 앞이네.",
        "地下鉄の駅がすぐ前だね。",
        "チハチョルリョギ パロ アピネ。",
        [
            {"ko": "지하철역", "kana": "チハチョルリョク", "ja": "地下鉄の駅"},
            {"ko": "바로 앞", "kana": "パロ アプ", "ja": "すぐ前（앞이네→連音化[아피네]）"},
        ],
        "場所がすぐ近くにある時の定番口癖「바로 앞이네（すぐ前だね）」。",
    ),
    (
        15, 3, "hana",
        "어, 열차 온다!",
        "あ、電車が来る！",
        "オ、ヨルチャ オンダ！",
        [
            {"ko": "열차", "kana": "ヨルチャ", "ja": "列車・電車"},
            {"ko": "온다!", "kana": "オンダ！", "ja": "来る！"},
        ],
        "ホームで電車が入ってくる時に韓国人がそのまま使う短い一言「어, 열차 온다!（あ、電車来る！）」。",
    ),
    (
        16, 3, "hana",
        "오늘 하루 잘해 보자. 화이팅!",
        "今日一日うまくやろう。ファイティン！",
        "オヌル ハル チャレ ボジャ。ファイティン！",
        [
            {"ko": "오늘 하루", "kana": "オヌル ハル", "ja": "今日一日"},
            {"ko": "잘해 보자", "kana": "チャレ ボジャ", "ja": "うまくやってみよう"},
            {"ko": "화이팅!", "kana": "ファイティン！", "ja": "ファイト！・頑張ろう！"},
        ],
        "韓国人が自分を応援する時に一番よく使う自然な組み合わせ「잘해 보자. 화이팅!」です。",
    ),
]


KDRAMA_EP01_LINES = [
    (
        1, 1, "doyun",
        "어? 지민아! 여기서 뭐 해?",
        "えっ？ジミン！ここで何してるの？",
        "オ？ チミナ！ ヨギソ ムォ ヘ？",
        "여기서 뭐 해?",
        [
            {"ko": "여기서 뭐 해?", "kana": "ヨギソ ムォ ヘ？", "ja": "ここで何してるの？（偶然会った時の定番第一声）"},
        ],
        "外で友達にばったり会った時、韓国人が真っ先に言う100%リアルな第一声「어? 여기서 뭐 해?」です。",
    ),
    (
        2, 1, "jimin",
        "헐, 도윤아! 진짜 오랜만이다.",
        "えっ、ドユン！本当に久しぶり。",
        "ホル、トユナ！ チンチャ オレンマニダ。",
        "진짜 오랜만이다",
        [
            {"ko": "헐", "kana": "ホル", "ja": "えっ！・うそ！（親しい間の驚きの感嘆詞）"},
            {"ko": "진짜 오랜만이다", "kana": "チンチャ オレンマニダ", "ja": "本当に久しぶりだ"},
        ],
        "親しい友達同士で驚いた時の「헐!」と「진짜 오랜만이다（ほんと久しぶり）」は日常・K-ドラマの鉄板セットです。",
    ),
    (
        3, 1, "doyun",
        "너 이 건물에서 일해?",
        "このビルで働いてるの？",
        "ノ イ ゴンムレソ イレ？",
        None,
        [
            {"ko": "이 건물", "kana": "イ ゴンムル", "ja": "このビル・建物"},
            {"ko": "일해?", "kana": "イレ？", "ja": "働いてるの？"},
        ],
        "首から下げた社員証を見て尋ねる短い自然な疑問文。「건물에서」は連音化で [건무레서] と発音します。",
    ),
    (
        4, 1, "jimin",
        "응. 지난달에 이직했거든.",
        "うん。先月、転職したんだよね。",
        "ウン。チナンダレ イジケッコドゥン。",
        "〜았/었거든",
        [
            {"ko": "지난달", "kana": "チナンダル", "ja": "先月"},
            {"ko": "이직하다", "kana": "イジカダ", "ja": "転職する（이직했거든→[이지캤꺼든]）"},
        ],
        "相手がまだ知らない近況や理由を「〜したんだよね」と教える口語語尾「〜거든」の最も自然な使い方です。",
    ),
    (
        5, 2, "doyun",
        "원래 다른 일 하지 않았어?",
        "もともと別の仕事してなかったっけ？",
        "ウォンレ タルン イル ハジ アナッソ？",
        "〜지 않았어?",
        [
            {"ko": "원래", "kana": "ウォンレ", "ja": "もともと"},
            {"ko": "다른 일", "kana": "タルン イル", "ja": "別の仕事"},
        ],
        "記憶を確かめる「원래 〜하지 않았어?（もともと〜してなかったっけ？）」。日常会話で毎日使われます。",
    ),
    (
        6, 2, "jimin",
        "응, 근데 어쩌다 보니 이쪽 일을 하게 됐네.",
        "うん、でも成り行きでこっちの仕事をすることになってね。",
        "ウン、クンデ オッチョダ ボニ イッチョク イルル ハゲ ドェンネ。",
        "★ 어쩌다 보니",
        [
            {"ko": "어쩌다 보니", "kana": "オッチョダ ボニ", "ja": "なんだかんだで・成り行きで"},
            {"ko": "이쪽 일", "kana": "イッチョク イル", "ja": "こっち（この分野）の仕事"},
        ],
        "【最重要表現 #1】転職や今の状況を語る時、韓国人が最もよく使う「어쩌다 보니 〜하게 됐네（成り行きで〜することになった）」。",
    ),
    (
        7, 2, "jimin",
        "너는? 여긴 무슨 일로 왔어?",
        "そっちは？ここには何の用で来たの？",
        "ノヌン？ ヨギン ムスン イルロ ワッソ？",
        "무슨 일로 왔어?",
        [
            {"ko": "너는?", "kana": "ノヌン？", "ja": "君は？・そっちは？"},
            {"ko": "무슨 일로", "kana": "ムスン イルロ", "ja": "何の用事で"},
        ],
        "相手に質問を返す定番フレーズ「여긴 무슨 일로 왔어?（ここには何の用で来たの？）」。",
    ),
    (
        8, 2, "doyun",
        "근처에 미팅이 있어서 잠깐 왔지.",
        "近くで打ち合わせがあって、ちょっと来たんだ。",
        "クンチョエ ミティンイ イッソソ チャムッカン ワッチ。",
        None,
        [
            {"ko": "미팅", "kana": "ミティン", "ja": "打ち合わせ・ミーティング（ビジネス頻出語）"},
            {"ko": "잠깐 왔지", "kana": "チャムッカン ワッチ", "ja": "ちょっと来たんだ"},
        ],
        "韓国の会社員は取引先との打ち合わせを日常的に「미팅（ミーティング）」と呼びます。",
    ),
    (
        9, 2, "doyun",
        "너 지금 퇴근하는 길이지? 저녁 먹었어?",
        "今、帰り道だよね？夕ご飯もう食べた？",
        "ノ チグム トェグナヌン ギリジ？ チョニョク モゴッソ？",
        "퇴근하는 길",
        [
            {"ko": "퇴근하는 길", "kana": "トェグナヌン ギル", "ja": "退勤する途中・仕事帰りの道"},
            {"ko": "저녁 먹었어?", "kana": "チョニョク モゴッソ？", "ja": "夕ご飯食べた？"},
        ],
        "夕方に出会った韓国人が挨拶代わりに必ず聞く「퇴근하는 길이지? 저녁 먹었어?（帰り道だよね？ご飯食べた？）」。",
    ),
    (
        10, 2, "jimin",
        "아니, 아직. 야근하느라 어쩌다 보니 지금 나왔어.",
        "ううん、まだ。残業してたら気づけばこんな時間になっちゃって。",
        "アニ、アジク。ヤグナヌラ オッチョダ ボニ チグム ナワッソ。",
        "★ 어쩌다 보니",
        [
            {"ko": "야근하느라", "kana": "ヤグナヌラ", "ja": "残業していて（〜하느라＝〜するのに忙しくて）"},
            {"ko": "지금 나왔어", "kana": "チグム ナワッソ", "ja": "今出てきたところ"},
        ],
        "【最重要表現 #2】予定より遅くなった時に「어쩌다 보니 지금 나왔어（気づいたら今出てきた）」と自然に添えます。",
    ),
    (
        11, 3, "doyun",
        "잘됐다! 기왕 만난 김에 저녁 같이 먹고 갈래?",
        "ちょうどよかった！せっかく会ったついでに、夕ご飯一緒に食べていかない？",
        "チャルドェッタ！ キワン マンナン ギメ チョニョク カチ モッコ ガルレ？",
        "★ 기왕 만난 김에",
        [
            {"ko": "잘됐다!", "kana": "チャルドェッタ！", "ja": "ちょうどよかった！・うまくいった！"},
            {"ko": "기왕 만난 김에", "kana": "キワン マンナン ギメ", "ja": "せっかく会ったついでに"},
        ],
        "【セットで丸暗記！】相手の「まだ食べてない」を受けて「잘됐다! 기왕 만난 김에 〜할래?（ちょうどよかった！せっかく会ったついでに〜しない？）」と誘う完璧な流れです。",
    ),
    (
        12, 3, "jimin",
        "좋지! 내가 맛있는 데 알아. 가자!",
        "いいよ！美味しいお店知ってるんだ。行こう！",
        "チョッチ！ ネガ マシンヌン デ アラ。カジャ！",
        "맛있는 데 알아",
        [
            {"ko": "좋지!", "kana": "チョッチ！", "ja": "いいよ！・もちろん！（快諾の相づち）"},
            {"ko": "맛있는 데", "kana": "マシンヌン デ", "ja": "美味しいところ（お店）"},
        ],
        "誘いに気持ちよく乗る時の「좋지! 내가 맛있는 데 알아.（いいよ！美味しいとこ知ってるんだ）」。「데」は「場所・店」を表す口語です。",
    ),
]


# ==============================================================================
# 2. GATE A & B: 1-LINE-PER-CALL TTS + FASTER-WHISPER ASR VERIFICATION
# ==============================================================================
def normalize_ko(s: str) -> str:
    return re.sub(r"[^가-힣0-9]", "", s)


def synth_one_line_raw(text: str, voice: str, style: str) -> np.ndarray:
    url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent"
    prompt = (
        f"{style}\n"
        "Read ONLY the exact single Korean line below once, naturally and clearly in standard Seoul Korean. "
        "Do NOT add any extra words before or after:\n"
        f"{text}"
    )
    body = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}
            },
        },
    }
    for attempt in range(4):
        req = urllib.request.Request(
            url,
            json.dumps(body, ensure_ascii=False).encode("utf-8"),
            {"Content-Type": "application/json", "x-goog-api-key": KEY},
        )
        try:
            with urllib.request.urlopen(req, timeout=90) as resp:
                res = json.load(resp)
            pcm = b"".join(
                base64.b64decode(p["inlineData"]["data"])
                for c in res.get("candidates", [])
                for p in c.get("content", {}).get("parts", [])
                if p.get("inlineData", {}).get("mimeType", "").lower().startswith("audio/")
            )
            if not pcm:
                raise RuntimeError("Empty audio")
            raw = np.frombuffer(pcm, dtype="<i2")
            # Trim outer silence cleanly around the single utterance
            step = 240
            frames = raw[: len(raw) // step * step].reshape(-1, step).astype(float)
            rms = np.sqrt((frames ** 2).mean(axis=1))
            thresh = max(70.0, float(np.percentile(rms, 90)) * 0.035)
            act = np.flatnonzero(rms >= thresh)
            if len(act) < 6:
                raise RuntimeError("Too short speech")
            a = max(0, (act[0] - 4) * step)
            b = min(len(raw), (act[-1] + 8) * step)
            return raw[a:b].copy()
        except Exception as e:
            print(f"[TTS RETRY {attempt+1}] '{text}': {e}")
            time.sleep(3 * (attempt + 1))
    raise RuntimeError(f"Failed TTS for: {text}")


def write_wav(path: Path, samples: np.ndarray):
    arr = np.asarray(samples, dtype="<i2")
    with wave.open(str(path), "wb") as wf:
        wf.setparams((1, 2, SR, 0, "NONE", "not compressed"))
        wf.writeframes(arr.tobytes())


def build_and_verify_voices(whisper_model: WhisperModel):
    print("=== Synthesizing SPECIAL-02 (16 standalone clips) ===")
    for no, _, spk, ko, *_ in HANA_EP01_LINES:
        out_wav = HANA_VOICE_DIR / f"voice-{no:02d}.wav"
        voice = "Aoede" if spk == "hana" else "Puck"
        style = (
            "Bright, natural mid-20s woman speaking everyday Seoul Korean."
            if spk == "hana"
            else "Friendly, polite Korean cafe clerk speaking natural everyday Seoul Korean."
        )
        for tries in range(3):
            if not out_wav.exists() or tries > 0:
                samples = synth_one_line_raw(ko, voice, style)
                write_wav(out_wav, samples)
                time.sleep(0.5)
            segs, _ = whisper_model.transcribe(
                str(out_wav), language="ko", beam_size=3, temperature=0, condition_on_previous_text=False
            )
            heard = "".join(s.text for s in segs).strip()
            sim = difflib.SequenceMatcher(None, normalize_ko(ko), normalize_ko(heard)).ratio()
            dur = out_wav.stat().st_size / 48000.0
            print(f"  [HANA L{no:02d}] ({dur:.2f}s, sim={sim:.2f}) script='{ko}' | heard='{heard}'")
            # Short exclamations like '안녕하세요!' or '가져갈게요.' can vary slightly in Whisper spelling, >=0.65 & sane duration is clean
            if sim >= 0.65 and 0.6 <= dur <= 6.2:
                break
            print(f"  [RE-RECORDING HANA L{no:02d}] similarity/duration out of bounds!")
            out_wav.unlink(missing_ok=True)

    print("=== Synthesizing STEP 04 K-Drama (12 standalone clips) ===")
    for no, _, spk, ko, *_ in KDRAMA_EP01_LINES:
        out_wav = KDRAMA_VOICE_DIR / f"voice-{no:02d}.wav"
        voice = "Puck" if spk == "doyun" else "Leda"
        style = (
            "Natural, warm late-20s Korean male actor speaking everyday conversational Seoul Korean to a close friend."
            if spk == "doyun"
            else "Natural, expressive late-20s Korean female actress speaking everyday conversational Seoul Korean to a close friend."
        )
        for tries in range(3):
            if not out_wav.exists() or tries > 0:
                samples = synth_one_line_raw(ko, voice, style)
                write_wav(out_wav, samples)
                time.sleep(0.5)
            segs, _ = whisper_model.transcribe(
                str(out_wav), language="ko", beam_size=3, temperature=0, condition_on_previous_text=False
            )
            heard = "".join(s.text for s in segs).strip()
            sim = difflib.SequenceMatcher(None, normalize_ko(ko), normalize_ko(heard)).ratio()
            dur = out_wav.stat().st_size / 48000.0
            print(f"  [KDRAMA L{no:02d}] ({dur:.2f}s, sim={sim:.2f}) script='{ko}' | heard='{heard}'")
            if sim >= 0.65 and 0.8 <= dur <= 6.5:
                break
            print(f"  [RE-RECORDING KDRAMA L{no:02d}] similarity/duration out of bounds!")
            out_wav.unlink(missing_ok=True)

    print("=== Synthesizing updated STEP-linked Preview Voca single-word MP3s ===")
    preview_updates = [
        ("ani-01", "첫 출근"),
        ("ani-02", "교통카드"),
        ("ani-03", "주문하시겠어요"),
        ("ani-04", "드시고 가세요"),
        ("ani-05", "가져갈게요"),
        ("kd-01", "오랜만이다"),
        ("kd-02", "이직하다"),
        ("kd-03", "어쩌다 보니"),
        ("kd-04", "퇴근하는 길"),
        ("kd-05", "기왕 만난 김에"),
    ]
    for slug, word in preview_updates:
        mp3_dest = STEP_VOCA_DIR / f"{slug}.mp3"
        samples = synth_one_line_raw(
            word,
            "Aoede",
            "Clear Seoul Korean dictionary voice reading one vocabulary item cleanly.",
        )
        save_mp3(mp3_dest, samples)
        time.sleep(0.35)
    print("  [OK] Updated 10 preview voca MP3s (1-item-per-call)!")


# ==============================================================================
# 3. GATE C: STRICT 1:1 SPEAKER/PROP/ACTION IMAGE GENERATION
# ==============================================================================
def encode_ref_image(path: Path) -> dict:
    with Image.open(path) as im:
        fitted = ImageOps.fit(im.convert("RGB"), (1024, 576), method=Image.Resampling.LANCZOS)
        buf = BytesIO()
        fitted.save(buf, "JPEG", quality=86)
    return {
        "inlineData": {
            "mimeType": "image/jpeg",
            "data": base64.b64encode(buf.getvalue()).decode("ascii"),
        }
    }


def gen_cut(dest: Path, prompt: str, refs: list[Path] | None = None):
    if dest.exists() and dest.stat().st_size > 25000:
        print(f"[SKIP] {dest.parent.name}/{dest.name}")
        return dest

    parts = [encode_ref_image(rp) for rp in (refs or []) if rp.exists()]
    parts.append({"text": prompt})

    for model in ("gemini-2.5-flash-image", "gemini-3-pro-image-preview"):
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        body = {
            "contents": [{"parts": parts}],
            "generationConfig": {"responseModalities": ["IMAGE", "TEXT"]},
        }
        for attempt in range(3):
            req = urllib.request.Request(
                url,
                json.dumps(body).encode("utf-8"),
                {"Content-Type": "application/json", "x-goog-api-key": KEY},
            )
            try:
                with urllib.request.urlopen(req, timeout=130) as resp:
                    res = json.load(resp)
                raw_bytes = None
                for cand in res.get("candidates", []):
                    for part in cand.get("content", {}).get("parts", []):
                        inl = part.get("inlineData", {})
                        if inl.get("mimeType", "").startswith("image/"):
                            raw_bytes = base64.b64decode(inl["data"])
                            break
                if raw_bytes:
                    im = Image.open(BytesIO(raw_bytes))
                    fitted = ImageOps.fit(im.convert("RGB"), (1280, 720), method=Image.Resampling.LANCZOS)
                    fitted.save(dest, "PNG")
                    print(f"[IMG OK] {dest.parent.name}/{dest.name} ({dest.stat().st_size // 1024} KB)")
                    return dest
            except Exception as e:
                print(f"[IMG RETRY] {dest.name} ({model} #{attempt+1}): {e}")
                time.sleep(2.5 * (attempt + 1))
    raise RuntimeError(f"Image failed: {dest}")


def make_contact_sheet(paths: list[Path], labels: list[str], out_jpg: Path, cols: int = 4):
    tw, th = 420, 236
    rows = math.ceil(len(paths) / cols)
    canvas = Image.new("RGB", (cols * tw, rows * (th + 30)), (248, 250, 252))
    draw = ImageDraw.Draw(canvas)
    for idx, (p, lbl) in enumerate(zip(paths, labels)):
        r, c = divmod(idx, cols)
        x, y = c * tw, r * (th + 30)
        with Image.open(p) as im:
            thumb = ImageOps.fit(im.convert("RGB"), (tw - 8, th - 8), method=Image.Resampling.LANCZOS)
        canvas.paste(thumb, (x + 4, y + 4))
        draw.text((x + 8, y + th), f"#{idx+1:02d} {lbl[:36]}", fill=(15, 23, 42))
    canvas.save(out_jpg, "JPEG", quality=90)
    print(f"[CONTACT] {out_jpg}")


ANIME_BASE = (
    "16:9 widescreen modern 2D cel-shaded anime illustration, clean anime lineart, warm bright morning sunlight. "
    "Keep the EXACT same female protagonist Hana from the reference image: 24-year-old woman with short chestnut-brown bob hair, cream short-sleeve collared blouse, dark navy slacks, brown leather shoulder tote bag. "
    "Pure visual illustration with ZERO text, ZERO subtitles, ZERO letters or numbers anywhere."
)


def build_hana_16_cuts():
    anchor_room = HANA_DIR / "scene-01.png"
    anchor_cafe = HANA_DIR / "scene-03.png"

    # Generate cafe clerk anchor first so cuts 8, 10, 12 share the exact same clerk & counter!
    cut08 = HANA_DIR / "v3-cut-08.png"
    gen_cut(
        cut08,
        f"{ANIME_BASE} Inside a bright neighborhood Korean cafe counter in morning light. Front medium shot of a friendly young Korean male cafe clerk in a white shirt and dark green apron standing behind a modern touchscreen POS counter, smiling warmly and welcoming a customer with open posture.",
        [anchor_cafe],
    )

    jobs = [
        (
            HANA_DIR / "v3-cut-01.png",
            [anchor_room],
            f"{ANIME_BASE} Inside the sunlit Seoul studio apartment by the large balcony window. Medium standing shot of Hana smiling brightly with both hands clasped happily near her chest, excited for her first day of work.",
        ),
        (
            HANA_DIR / "v3-cut-02.png",
            [anchor_room],
            f"{ANIME_BASE} Medium close-up inside the sunlit apartment. Hana turns her head up toward a round minimalist wall clock on the cream wall whose hour hand points clearly to 8 and minute hand to 12 (no digits/numbers drawn), her eyes widening slightly in morning surprise.",
        ),
        (
            HANA_DIR / "v3-cut-03.png",
            [anchor_room],
            f"{ANIME_BASE} Close-up high-angle shot of Hana's hands standing beside a wooden table, picking up a sleek black smartphone and a compact cream leather wallet from the tabletop to place into her brown leather tote bag.",
        ),
        (
            HANA_DIR / "v3-cut-04.png",
            [anchor_room],
            f"{ANIME_BASE} Tight chest-up close-up shot of Hana standing near the apartment entryway, holding open her brown leather tote bag with both hands and looking inside with a flustered surprised expression because her transit card is missing.",
        ),
        (
            HANA_DIR / "v3-cut-05.png",
            [anchor_room],
            f"{ANIME_BASE} Medium close-up of Hana standing by the entryway shoe cabinet, pulling a light-blue plastic transit card out of her navy slacks side pocket and holding it up with a bright relieved smile.",
        ),
        (
            HANA_DIR / "v3-cut-06.png",
            [anchor_room],
            f"{ANIME_BASE} Medium wide shot at the apartment front door. Hana has her brown leather tote bag on her shoulder, pulling open the apartment door and stepping briskly forward to head out with an energetic smile.",
        ),
        (
            HANA_DIR / "v3-cut-07.png",
            [anchor_room, cut08],
            f"{ANIME_BASE} At the glass entrance door of a cozy bright Korean neighborhood cafe in morning sunlight. Hana pushes open the glass door to enter, waving lightly and smiling brightly in greeting.",
        ),
        (
            HANA_DIR / "v3-cut-09.png",
            [anchor_room, cut08],
            f"{ANIME_BASE} Reverse over-the-counter medium close-up facing Hana standing at the wooden cafe counter. Hana smiles politely and raises one index finger to order one iced Americano.",
        ),
        (
            HANA_DIR / "v3-cut-10.png",
            [cut08],
            f"{ANIME_BASE} Medium close-up of the friendly male cafe clerk in the dark green apron behind the wooden counter. With a polite questioning smile, he holds an empty white ceramic dine-in mug in his left hand and an empty clear plastic takeout cup in his right hand to ask dine-in or takeout.",
        ),
        (
            HANA_DIR / "v3-cut-11.png",
            [anchor_room, cut08],
            f"{ANIME_BASE} Medium close-up of Hana at the cafe counter smiling and gesturing lightly toward the takeout cup while tapping her payment card on the sleek card reader terminal.",
        ),
        (
            HANA_DIR / "v3-cut-12.png",
            [cut08, anchor_room],
            f"{ANIME_BASE} Medium two-shot across the wooden cafe pickup counter. The smiling male clerk in the dark green apron hands a crystal-clear plastic takeout cup filled with dark cold iced Americano, visible ice cubes, and a straw (ABSOLUTELY NO steam, NO smoke, cold iced drink only) to Hana.",
        ),
        (
            HANA_DIR / "v3-cut-13.png",
            [anchor_room, cut08],
            f"{ANIME_BASE} Medium shot at the cafe glass exit door opening onto the sunny morning sidewalk. Hana holds her clear iced Americano takeout cup in one hand while bowing her head slightly with a warm thankful smile toward the counter as she leaves.",
        ),
        (
            HANA_DIR / "v3-cut-14.png",
            [anchor_room],
            f"{ANIME_BASE} Wide sunlit Seoul morning sidewalk shot. Hana walks happily holding her iced Americano cup, looking straight ahead at a modern glass-canopy Seoul subway station entrance right in front of her across the plaza.",
        ),
        (
            HANA_DIR / "v3-cut-15.png",
            [anchor_room],
            f"{ANIME_BASE} Dynamic medium-wide shot on a bright elevated Seoul Subway Line 2 platform. Hana stands safely behind the glass platform screen doors holding her iced Americano, looking eagerly toward a sleek green subway train gliding into the station.",
        ),
        (
            HANA_DIR / "v3-cut-16.png",
            [anchor_room],
            f"{ANIME_BASE} Uplifting medium close-up of Hana on the sunlit subway platform holding her iced Americano in her left hand and raising her right hand in a cheerful small fist pump with a confident radiant smile.",
        ),
    ]

    with ThreadPoolExecutor(max_workers=3) as pool:
        futs = [pool.submit(gen_cut, dst, prm, refs) for dst, refs, prm in jobs]
        for f in as_completed(futs):
            f.result()

    cuts = [HANA_DIR / f"v3-cut-{i:02d}.png" for i in range(1, 17)]
    labels = [f"{row[2]}: {row[3]}" for row in HANA_EP01_LINES]
    make_contact_sheet(cuts, labels, ROOT / "output" / "hana-v3-16cuts-contact.jpg", cols=4)
    return cuts


KDRAMA_BASE = (
    "16:9 anamorphic 35mm live-action Korean TV drama film still photograph (Netflix / tvN realistic modern Seoul cinematography, real human Korean actors, NOT anime, NOT illustration). "
    "Shallow depth of field, natural skin tones, soft evening bokeh. "
    "STRICT ACTOR & PROP CONTINUITY from the reference image: "
    "Female lead Jimin (late-20s Korean actress, long dark wavy hair, beige trench coat over ivory knit, ALWAYS wearing a blue office employee ID card on a lanyard around her neck, black leather shoulder bag). "
    "Male lead Doyun (late-20s Korean actor, neat dark hair, charcoal wool overshirt jacket over white crewneck tee, ALWAYS carrying a slim dark-brown leather briefcase in his hand, NO lanyard around his neck). "
    "Pure live-action photograph with ZERO text, ZERO subtitles, ZERO letters or readable signs anywhere."
)


def build_kdrama_12_cuts():
    cut01 = KDRAMA_DIR / "v3-cut-01.png"
    gen_cut(
        cut01,
        "16:9 anamorphic 35mm live-action Korean TV drama film still photograph (Netflix / tvN realistic modern Seoul cinematography, real human Korean actors, NOT anime). "
        "Early evening blue-hour outside a sleek glass Seoul office building lobby entrance with warm lobby lights glowing behind, ZERO text or letters anywhere. "
        "Dynamic encounter two-shot: Male lead Doyun (late-20s Korean actor, neat dark hair, charcoal wool overshirt jacket over white tee, holding a slim dark-brown leather briefcase, NO lanyard) stops on the walkway with his mouth slightly open calling out in pleasant surprise as Female lead Jimin (late-20s Korean actress, long dark wavy hair, beige trench coat over ivory knit, wearing a blue office employee ID card on a neck lanyard, black shoulder bag) walks out of the glass lobby doors.",
        None,
    )

    jobs = [
        (
            KDRAMA_DIR / "v3-cut-02.png",
            f"{KDRAMA_BASE} Tight close-up reaction shot on Female lead Jimin outside the glowing glass office lobby. She turns toward Doyun with wide surprised eyes breaking into a delighted, radiant smile, her blue neck lanyard visible over her ivory knit.",
        ),
        (
            KDRAMA_DIR / "v3-cut-03.png",
            f"{KDRAMA_BASE} Over-the-shoulder medium close-up focusing on Male lead Doyun (speaking, holding his dark leather briefcase in his left hand, NO lanyard on him). With a curious surprised smile, Doyun points gently with his right index finger toward the blue employee ID lanyard hanging around Jimin's neck, looking up at the office building lobby behind her.",
        ),
        (
            KDRAMA_DIR / "v3-cut-04.png",
            f"{KDRAMA_BASE} Tight medium close-up on Female lead Jimin (speaking). She gently lifts her own blue office ID card lanyard on her chest with one hand, smiling warmly and proudly as she explains she changed jobs last month.",
        ),
        (
            KDRAMA_DIR / "v3-cut-05.png",
            f"{KDRAMA_BASE} Tracking medium two-shot as Doyun (holding his dark leather briefcase) and Jimin (wearing her beige trench coat and blue lanyard tucked lightly) begin walking side by side along a tree-lined Seoul office-district sidewalk at dusk. Doyun turns his head toward Jimin, speaking with a curious questioning expression while Jimin listens.",
        ),
        (
            KDRAMA_DIR / "v3-cut-06.png",
            f"{KDRAMA_BASE} Medium close-up on Female lead Jimin walking along the evening sidewalk under warm streetlamp bokeh. She speaks with a gentle, candid smile and gives a light natural shrug with one palm slightly open.",
        ),
        (
            KDRAMA_DIR / "v3-cut-07.png",
            f"{KDRAMA_BASE} Side-angle walking two-shot at dusk. Female lead Jimin (speaking) turns toward Doyun and glances down curiously at the dark-brown leather briefcase in Doyun's hand, asking what brought him here.",
        ),
        (
            KDRAMA_DIR / "v3-cut-08.png",
            f"{KDRAMA_BASE} Medium close-up on Male lead Doyun (speaking) holding his dark leather briefcase in one hand while gesturing casually with his other hand toward an illuminated modern glass office tower across the street.",
        ),
        (
            KDRAMA_DIR / "v3-cut-09.png",
            f"{KDRAMA_BASE} Intimate medium close-up on Male lead Doyun under warm evening lights. He glances briefly at his metal wristwatch on his wrist and looks warmly at Jimin, asking if she has had dinner yet.",
        ),
        (
            KDRAMA_DIR / "v3-cut-10.png",
            f"{KDRAMA_BASE} Close-up on Female lead Jimin under soft evening bokeh lights. She shakes her head lightly with a wry, honest after-work smile while adjusting her black leather shoulder bag strap.",
        ),
        (
            KDRAMA_DIR / "v3-cut-11.png",
            f"{KDRAMA_BASE} Warm romantic medium two-shot on a charming evening Seoul alley sidewalk. Male lead Doyun (speaking, smiling brightly) points with an inviting hand toward a cozy warm-lit neighborhood bistro restaurant entrance with amber window glow right ahead of them.",
        ),
        (
            KDRAMA_DIR / "v3-cut-12.png",
            f"{KDRAMA_BASE} Uplifting cinematic ending two-shot. Female lead Jimin laughs brightly and steps half a step ahead, gesturing happily for Doyun to follow as the two walk side by side toward the warm glowing bistro doorway in the evening light.",
        ),
    ]

    with ThreadPoolExecutor(max_workers=3) as pool:
        futs = [pool.submit(gen_cut, dst, prm, [cut01]) for dst, prm in jobs]
        for f in as_completed(futs):
            f.result()

    cuts = [KDRAMA_DIR / f"v3-cut-{i:02d}.png" for i in range(1, 13)]
    labels = [f"{row[2]}: {row[3]}" for row in KDRAMA_EP01_LINES]
    make_contact_sheet(cuts, labels, ROOT / "output" / "kdrama-v3-12cuts-contact.jpg", cols=4)
    return cuts


# ==============================================================================
# 4. EXACT FRAME-LOCKED VIDEO & SOUNDSCAPE RENDERER
# ==============================================================================
from reviewed_dialogue import use_reviewed_line
from build_dynamic_drama_cuts import (
    make_air,
    put,
    add_bed,
    add_beep,
    add_footsteps,
    add_ice_cup,
    duck_and_save_mix,
    render_animated_cuts_mp4,
)


def render_both_v3():
    # --- Render SPECIAL-02 (16 cuts) ---
    rng1 = np.random.default_rng(20261230)
    hana_lines_out = []
    hana_cut_specs = []
    frames = 0
    chunks = []
    sc_bounds = {}

    for no, sc, spk, ko, ja, reading, vocab, tip in HANA_EP01_LINES:
        wp = HANA_VOICE_DIR / f"voice-{no:02d}.wav"
        use_reviewed_line(f"ep-hana-{no:02d}", ko, wp)
        with wave.open(str(wp), "rb") as wf:
            cnt = wf.getnframes()
            raw = np.frombuffer(wf.readframes(cnt), dtype="<i2")

        seg_frames = math.ceil(max(2.6, cnt / SR + 0.82) * FPS)
        tot_samples = seg_frames * (SR // FPS)
        lead = int(0.16 * SR)
        tail = max(0, tot_samples - lead - cnt)
        chunks.append(
            np.concatenate([np.zeros(lead, dtype="<i2"), raw, np.zeros(tail, dtype="<i2")])
        )

        st = round(frames / FPS, 2)
        en = round((frames + seg_frames) / FPS, 2)
        sc_bounds.setdefault(sc, [st, en])[1] = en

        hana_lines_out.append({
            "id": f"hana-ep01-l{no:02d}",
            "order": no,
            "scene": sc,
            "cut": no,
            "start": st,
            "end": en,
            "speaker": spk,
            "ko": ko,
            "ja": ja,
            "reading": reading,
            "vocab": vocab,
            "tip": tip,
        })
        hana_cut_specs.append((HANA_DIR / f"v3-cut-{no:02d}.png", seg_frames))
        frames += seg_frames

    sp_f = np.concatenate(chunks).astype(np.float32) / 32768.0
    lay = np.zeros(len(sp_f), dtype=np.float64)

    # Scene 1 (Room 1~6): quiet indoor room tone + bag rustle + door open latch
    a, b = sc_bounds[1]
    put(lay, a, make_air(rng1, b - a, 80, 380), -52, fade=0.3)
    put(lay, hana_lines_out[2]["start"] + 0.2, make_air(rng1, 0.45, 1600, 4400), -42, fade=0.06)
    put(lay, hana_lines_out[3]["start"] + 0.15, make_air(rng1, 0.45, 1500, 4300), -42, fade=0.06)
    add_beep(lay, hana_lines_out[5]["end"] - 0.5, [1046.5, 1318.5, 1568.0], step_dur=0.06, db=-35)

    # Scene 2 (Neighborhood Cafe 7~13): cafe/street ambience + iced cup clink
    a, b = sc_bounds[2]
    add_bed(lay, rng1, "street-ambience", a, b - a, skip=8.0, db=-39, high_cut=3400)
    add_bed(lay, rng1, "people-walking", a, b - a, skip=5.0, db=-42, high_cut=2800)
    add_beep(lay, hana_lines_out[10]["end"] - 0.45, [1760.0], step_dur=0.08, db=-35)
    add_ice_cup(lay, rng1, hana_lines_out[11]["start"] + 0.25, db=-36)

    # Scene 3 (Subway Entrance & Platform 14~16): outdoor street -> station ambience
    a, b = sc_bounds[3]
    add_bed(lay, rng1, "station-ambience", a, b - a, skip=2.0, db=-37, high_cut=2800)
    add_bed(lay, rng1, "people-walking", a, b - a, skip=12.0, db=-41, high_cut=3000)
    add_footsteps(lay, rng1, hana_lines_out[13]["start"] + 0.2, count=5, pace=0.5, db=-40)

    hana_mix = ROOT / "output" / "hana-ep01-v3-mix.wav"
    duck_and_save_mix(sp_f, lay, hana_mix)
    with Image.open(HANA_DIR / "v3-cut-07.png") as pim:
        pim.convert("RGB").save(HANA_DIR / "poster.jpg", "JPEG", quality=90)
    render_animated_cuts_mp4(hana_cut_specs, hana_mix, HANA_DIR / "video.mp4")

    hana_json = {
        "id": "hana-ep01",
        "number": 1,
        "partTitle": "PART 1 · はじめてのソウル生活・基本挨拶と注文",
        "title": "初出勤の朝とカフェ注文（丸ごと覚える基本16フレーズ）",
        "titleKo": "첫 출근 아침과 카페 주문",
        "locationBadge": "韓国人が毎日そのまま使う超基本会話（全16カット）",
        "soundscapeNote": "室内（部屋・ドアロック音）＋ カフェ店内（カード決済・氷カップ音）＋ 地下鉄駅ホーム環境音ミキシング",
        "duration": round(frames / FPS, 2),
        "videoPath": f"/ani-drama/hana-ep01/video.mp4?v={int(time.time())}",
        "posterPath": "/ani-drama/hana-ep01/poster.jpg",
        "speakerLabels": {
            "hana": "ハナ",
            "clerk": "カフェ店員",
        },
        "lines": hana_lines_out,
    }
    (HANA_DIR / "episode.json").write_text(
        json.dumps(hana_json, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    # --- Render STEP 04 K-Drama (12 cuts) ---
    rng2 = np.random.default_rng(20261231)
    kd_lines_out = []
    kd_cut_specs = []
    frames2 = 0
    chunks2 = []
    sc_bounds2 = {}

    for no, sc, spk, ko, ja, reading, key_expr, vocab, tip in KDRAMA_EP01_LINES:
        wp = KDRAMA_VOICE_DIR / f"voice-{no:02d}.wav"
        use_reviewed_line(f"ep-kdrama-{no:02d}", ko, wp)
        with wave.open(str(wp), "rb") as wf:
            cnt = wf.getnframes()
            raw = np.frombuffer(wf.readframes(cnt), dtype="<i2")

        seg_frames = math.ceil(max(2.7, cnt / SR + 0.84) * FPS)
        tot_samples = seg_frames * (SR // FPS)
        lead = int(0.16 * SR)
        tail = max(0, tot_samples - lead - cnt)
        chunks2.append(
            np.concatenate([np.zeros(lead, dtype="<i2"), raw, np.zeros(tail, dtype="<i2")])
        )

        st = round(frames2 / FPS, 2)
        en = round((frames2 + seg_frames) / FPS, 2)
        sc_bounds2.setdefault(sc, [st, en])[1] = en

        kd_lines_out.append({
            "id": f"kdrama-ep01-l{no:02d}",
            "order": no,
            "scene": sc,
            "cut": no,
            "start": st,
            "end": en,
            "speaker": spk,
            "ko": ko,
            "ja": ja,
            "reading": reading,
            "keyExpr": key_expr,
            "vocab": vocab,
            "tip": tip,
        })
        kd_cut_specs.append((KDRAMA_DIR / f"v3-cut-{no:02d}.png", seg_frames))
        frames2 += seg_frames

    sp_f2 = np.concatenate(chunks2).astype(np.float32) / 32768.0
    lay2 = np.zeros(len(sp_f2), dtype=np.float64)

    # All 3 scenes take place outdoors from office lobby entrance -> evening sidewalk -> glowing alley bistro
    tot_d2 = frames2 / FPS
    add_bed(lay2, rng2, "street-ambience", 0.0, tot_d2, skip=4.0, db=-37, high_cut=3600)
    add_bed(lay2, rng2, "people-walking", 0.0, tot_d2, skip=2.0, db=-40, high_cut=3000)
    a2, _ = sc_bounds2[2]
    add_footsteps(lay2, rng2, a2 + 0.2, count=12, pace=0.55, db=-39)

    kd_mix = ROOT / "output" / "kdrama-ep01-v3-mix.wav"
    duck_and_save_mix(sp_f2, lay2, kd_mix)
    with Image.open(KDRAMA_DIR / "v3-cut-11.png") as pim:
        pim.convert("RGB").save(KDRAMA_DIR / "poster.jpg", "JPEG", quality=90)
    render_animated_cuts_mp4(kd_cut_specs, kd_mix, KDRAMA_DIR / "video.mp4")

    kd_json = {
        "id": "kdrama-ep01",
        "number": 1,
        "seriesTitle": "『退勤後のソウル、リアル韓国語』",
        "targetExpression": "어쩌다 보니 ／ 기왕 만난 김에",
        "title": "退勤ビルの偶然の再会と夕ご飯の誘い（全12カット連続）",
        "locationBadge": "35mm実写K-ドラマ映像（韓国人が毎日使う自然口語100%）",
        "duration": round(frames2 / FPS, 2),
        "videoPath": f"/kdrama/ep01/video.mp4?v={int(time.time())}",
        "posterPath": "/kdrama/ep01/poster.jpg",
        "speakerLabels": {
            "doyun": "ドユン",
            "jimin": "ジミン",
        },
        "lines": kd_lines_out,
    }
    (KDRAMA_DIR / "episode.json").write_text(
        json.dumps(kd_json, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print("=== V3 RENDERING COMPLETE ===")


if __name__ == "__main__":
    wm = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=4, local_files_only=True)
    build_and_verify_voices(wm)
    build_hana_16_cuts()
    build_kdrama_12_cuts()
    render_both_v3()
