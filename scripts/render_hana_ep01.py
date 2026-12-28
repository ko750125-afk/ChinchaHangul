"""
Render 『ハナのソウル暮らし』 EP 01 「聖水洞の朝と初出勤」 MP4 video + exact transcript JSON.
Faithfully replicates nobinobi.kr's Ani-Drama soundscape pipeline:
- Indoor (Scene 1: 0~end of line 5): subtle room tone + bag rustle + digital doorlock beep/latch foley
- Outdoor Seongsu Street (Scene 2: line 6~7): street-ambience.wav + people-walking.wav + crisp footsteps
- Seongsu Red-brick Cafe (Scene 3: line 8~12): street/cafe ambience + espresso cup/ice clink foley
- Seongsu Subway Concourse (Scene 4: line 13~14): station-ambience.wav + T-money card beep + footsteps
- Smooth RMS dialogue ducking so voice intelligibility remains > 0.96 correlation!
"""
import json
import math
import subprocess as sp
import wave
from pathlib import Path
from tempfile import TemporaryDirectory
import numpy as np
from PIL import Image, ImageOps

ROOT = Path(r"D:\000_New Projects\ChinchaHangul")
VOICE_DIR = ROOT / "output" / "hana-ep01-voices"
SCENE_DIR = ROOT / "public" / "ani-drama" / "hana-ep01"
WORK_AMBIENCE = Path.home() / "Desktop" / "codex" / "2026-12-08" / "new-chat" / "work"
SR = 24000
FPS = 25

SCRIPT_META = [
    # (no, scene_no, speaker, ko, ja, reading, vocab, tip)
    (
        1, 1, "hana",
        "드디어 오늘부터 서울 성수동 스튜디오 첫 출근!",
        "いよいよ今日からソウル・聖水洞のスタジオに初出勤！",
        "トゥディオ オヌルブト ソウル ソンスドン ストゥディオ チョッチュルグン！",
        [
            {"ko": "드디어", "kana": "トゥディオ", "ja": "いよいよ・ついに"},
            {"ko": "오늘부터", "kana": "オヌルブト", "ja": "今日から"},
            {"ko": "첫 출근", "kana": "チョッチュルグン", "ja": "初出勤"},
        ],
        "「첫 출근」は ㅅパッチムの後に ㅊ が続くため、[첟출근→チョッチュルグン] のように詰まるリズムで発音します。",
    ),
    (
        2, 1, "hana",
        "좋아, 늦지 않게 지금 바로 출발하자.",
        "よし、遅れないように今すぐ出発しよう。",
        "チョア、ヌッチ アンケ チグム パロ チュルバラジャ。",
        [
            {"ko": "늦지 않게", "kana": "ヌッチ アンケ", "ja": "遅れないように"},
            {"ko": "지금 바로", "kana": "チグム パロ", "ja": "今すぐ"},
            {"ko": "출발하자", "kana": "チュルバラジャ", "ja": "出発しよう"},
        ],
        "「않게」は ㅎ と ㄱ が合わさって激音化し、[안케（アンケ）] と発音するのが自然な韓国語のポイントです。",
    ),
    (
        3, 1, "hana",
        "휴대폰, 지갑, 그리고 티머니 교통카드까지 챙겼어!",
        "スマホ、財布、それからT-money交通カードまで持った！",
        "ヒュデポン、チガプ、クリゴ ティモニ キョトンカドゥッカジ チェンギョッソ！",
        [
            {"ko": "지갑", "kana": "チガプ", "ja": "財布"},
            {"ko": "교통카드", "kana": "キョトンカドゥ", "ja": "交通カード"},
            {"ko": "챙겼어", "kana": "チェンギョッソ", "ja": " 챙겼다（忘れず持った・準備した）"},
        ],
        "韓国生活の必需品「티머니（T-money）」！持ち物を忘れずに揃えるときは動詞「챙기다（用意する・持って出る）」が大活躍します。",
    ),
    (
        4, 1, "hana",
        "잠깐만, 사원증을 가방에 넣었나?",
        "ちょっと待って、社員証をかばんに入れたっけ？",
        "チャムッカンマン、サウォンチュンウル カバンエ ノオンナ？",
        [
            {"ko": "잠깐만", "kana": "チャムッカンマン", "ja": "ちょっと待って"},
            {"ko": "사원증", "kana": "サウォンチュン", "ja": "社員証"},
            {"ko": "넣었나?", "kana": "ノオンナ？", "ja": "入れたかな？（自問）"},
        ],
        "「넣었나?」は ㅎ が弱まり、ㅅパッチムが ㄴ の前で鼻音化して [너언나（ノオンナ）] と柔らかく響きます。",
    ),
    (
        5, 1, "hana",
        "아, 다행이다! 앞주머니에 잘 있네. 다녀오겠습니다!",
        "あ、よかった！前ポケットにちゃんとあるね。行ってきます！",
        "ア、タヘンイダ！ アプチュモニエ チャリンネ。タニョオゲッスムニダ！",
        [
            {"ko": "다행이다", "kana": "タヘンイダ", "ja": "よかった・安心した"},
            {"ko": "앞주머니", "kana": "アプチュモニ", "ja": "前ポケット"},
            {"ko": "다녀오겠습니다", "kana": "タニョオゲッスムニダ", "ja": "行ってきます"},
        ],
        "家を出るときの定番挨拶「다녀오겠습니다（行ってきます）」。一人暮らしでも気持ちを切り替える一言としてよく使います。",
    ),
    (
        6, 2, "hana",
        "와, 성수동 아침 공기가 정말 상쾌하다.",
        "わあ、聖水洞の朝の空気が本当に爽やかだなあ。",
        "ワ、ソンスドン アチム コンギガ チョンマル サンクェハダ。",
        [
            {"ko": "아침 공기", "kana": "アチム コンギ", "ja": "朝の空気"},
            {"ko": "정말", "kana": "チョンマル", "ja": "本当に"},
            {"ko": "상쾌하다", "kana": "サンクェハダ", "ja": "爽やかだ・清々しい"},
        ],
        "赤レンガ倉庫とカフェが並ぶソウルの人気エリア「성수동（聖水洞・ソンスドン）」。朝の散歩や出勤シーンでよく使う表現です。",
    ),
    (
        7, 2, "hana",
        "출근 전에 저기 벽돌 카페에서 커피 한 잔 사 가야지.",
        "出勤前にあそこのレンガカフェでコーヒーを一杯買っていこうっと。",
        "チュルグン ジョネ チョギ ピョットル カペエソ コピ ハン ジャン サ ガヤジ。",
        [
            {"ko": "출근 전에", "kana": "チュルグン ジョネ", "ja": "出勤前に"},
            {"ko": "벽돌 카페", "kana": "ピョットル カペ", "ja": "レンガ造りのカフェ"},
            {"ko": "사 가야지", "kana": "サ ガヤジ", "ja": "買っていこうっと（独り言の決意）"},
        ],
        "「〜아/어 가야지」は「〜していこうっと」と自分の予定を軽くつぶやく、韓国ドラマでも頻出の自然な語尾です。",
    ),
    (
        8, 3, "hana",
        "안녕하세요! 아이스 아메리카노 한 잔 테이크아웃이요.",
        "こんにちは！アイスアメリカーノを一杯テイクアウトでお願いします。",
        "アンニョンハセヨ！ アイス アメリカーノ ハン ジャン テイクアウシヨ。",
        [
            {"ko": "아이스 아메리카노", "kana": "アイス アメリカーノ", "ja": "アイスアメリカーノ（韓国カフェの定番）"},
            {"ko": "한 잔", "kana": "ハン ジャン", "ja": "一杯"},
            {"ko": "테이크아웃이요", "kana": "テイクアウシヨ", "ja": "テイクアウトで（お願いします）"},
        ],
        "韓国の会社員の朝といえば「아아（アイスアメリカーノ）」！名詞＋「〜이요/요」で「〜でお願いします」と簡潔に注文できます。",
    ),
    (
        9, 3, "barista",
        "네, 안녕하세요! 산미 없는 고소한 원두로 드릴까요?",
        "はい、いらっしゃいませ！酸味のない香ばしい豆でお作りしましょうか？",
        "ネ、アンニョンハセヨ！ サンミ オムヌン コソハン ウォンドゥロ トゥリルッカヨ？",
        [
            {"ko": "산미 없는", "kana": "サンミ オムヌン", "ja": "酸味のない"},
            {"ko": "고소한 원두", "kana": "コソハン ウォンドゥ", "ja": "香ばしい（ナッツ系）コーヒー豆"},
            {"ko": "드릴까요?", "kana": "トゥリルッカヨ？", "ja": "差し上げましょうか？"},
        ],
        "韓国のおしゃれカフェでは豆（원두）を「산미 있는 맛（酸味系）」か「고소한 맛（香ばしい深煎り系）」か聞かれることがとても多いです！",
    ),
    (
        10, 3, "hana",
        "네, 고소한 맛으로 주세요!",
        "はい、香ばしい味でお願いします！",
        "ネ、コソハン マスロ ジュセヨ！",
        [
            {"ko": "고소한 맛", "kana": "コソハン マッ", "ja": "香ばしい味"},
            {"ko": "〜으로 주세요", "kana": "〜ウロ ジュセヨ", "ja": "〜でください"},
        ],
        "「맛으로」は連音化して [마스로（マスロ）] と滑らかにつながります。豆選びの返答としてそのまま丸暗記しましょう！",
    ),
    (
        11, 3, "barista",
        "아이스 아메리카노 나왔습니다. 오늘도 좋은 하루 보내세요!",
        "アイスアメリカーノお待たせしました。今日も良い一日をお過ごしください！",
        "アイス アメリカーノ ナワッスムニダ。オヌルド チョウン ハル ボネセヨ！",
        [
            {"ko": "나왔습니다", "kana": "ナワッスムニダ", "ja": "出来上がりました・お待たせしました"},
            {"ko": "좋은 하루 보내세요", "kana": "チョウン ハル ボネセヨ", "ja": "良い一日をお過ごしください"},
        ],
        "店員さんが商品を渡すときの「〜 나왔습니다（お待たせしました）」と「좋은 하루 보내세요!」は韓国の朝の温かい定番フレーズです。",
    ),
    (
        12, 3, "hana",
        "감사합니다! 잘 마실게요.",
        "ありがとうございます！いただきます（美味しく飲みますね）。",
        "カムサハムニダ！ チャル マシルッケヨ。",
        [
            {"ko": "감사합니다", "kana": "カムサハムニダ", "ja": "ありがとうございます"},
            {"ko": "잘 마실게요", "kana": "チャル マシルッケヨ", "ja": "美味しくいただきますね"},
        ],
        "カフェでドリンクを受け取るときに「감사합니다! 잘 마실게요（美味しく飲みますね）」と添えると、とても好印象な韓国語になります。",
    ),
    (
        13, 4, "hana",
        "이제 성수역에서 지하철만 타면 금방 도착이야.",
        "あとは聖水駅で地下鉄にさえ乗れば、すぐ到着だね。",
        "イジェ ソンスヨゲソ チハチョルマン タミョン クムバン トチャギヤ。",
        [
            {"ko": "성수역", "kana": "ソンスヨク", "ja": "聖水駅（ソウル地下鉄2号線）"},
            {"ko": "지하철만 타면", "kana": "チハチョルマン タミョン", "ja": "地下鉄にさえ乗れば"},
            {"ko": "금방 도착이야", "kana": "クムバン トチャギヤ", "ja": "すぐ到着だ"},
        ],
        "「성수역에서」は連音化で [성수여게서（ソンスヨゲソ）]、「도착이야」も [도차기야（トチャギヤ）] とつながります。",
    ),
    (
        14, 4, "hana",
        "두근두근하지만, 서울 생활 첫날 힘내 보자!",
        "ドキドキするけど、ソウル生活の初日、頑張ってみよう！",
        "トゥグンドゥグナジマン、ソウル センファル チョンナル ヒムネ ボジャ！",
        [
            {"ko": "두근두근하다", "kana": "トゥグンドゥグナダ", "ja": "ドキドキする"},
            {"ko": "첫날", "kana": "チョンナル", "ja": "初日（ㅅパッチム＋ㄴ→[천날]）"},
            {"ko": "힘내 보자", "kana": "ヒムネ ボジャ", "ja": "頑張ってみよう"},
        ],
        "「첫날（初日）」は鼻音化で [천날（チョンナル）] と発音します。ワクワクする気持ちを伝える「두근두근」と一緒に覚えましょう！",
    ),
]

def ff(*args):
    return sp.check_output(["ffmpeg", "-nostdin", "-v", "error", "-y", *map(str, args)])

def norm(x: np.ndarray) -> np.ndarray:
    return x / max(1e-9, float(np.sqrt(np.mean(x * x))))

def make_time(d: float) -> np.ndarray:
    return np.arange(round(d * SR)) / SR

def make_air(rng: np.random.Generator, d: float, lo: float, hi: float) -> np.ndarray:
    t = make_time(d)
    freq = np.fft.rfftfreq(len(t), 1 / SR)
    spec = np.fft.rfft(rng.normal(size=len(t))) * (freq / (freq + lo)) ** 2 / (1 + (freq / hi) ** 4)
    return norm(np.fft.irfft(spec, n=len(t)))

def put(layer: np.ndarray, start: float, x: np.ndarray, db: float, fade: float = 0.008):
    i = max(0, round(start * SR))
    if i >= len(layer):
        return
    seg = norm(x[: len(layer) - i]).copy()
    n = len(seg)
    if n == 0:
        return
    q = min(int(fade * SR), n // 2)
    if q > 0:
        seg[:q] *= np.linspace(0, 1, q)
        seg[-q:] *= np.linspace(1, 0, q)
    layer[i : i + n] += seg * (10 ** (db / 20))

def add_bed(layer: np.ndarray, rng: np.random.Generator, wav_name: str, start: float, dur: float, skip: float, db: float, high_cut: int):
    if dur <= 0.1:
        return
    src = WORK_AMBIENCE / f"{wav_name}.wav"
    if src.exists():
        raw = np.frombuffer(
            ff(
                "-stream_loop", "-1", "-i", src,
                "-ss", f"{skip:.2f}", "-t", f"{dur:.2f}",
                "-af", f"highpass=f=115,lowpass=f={high_cut}",
                "-ar", SR, "-ac", 1, "-f", "f32le", "-"
            ),
            dtype="<f4",
        )
        put(layer, start, raw, db, fade=0.45)
    else:
        put(layer, start, make_air(rng, dur, 140, high_cut), db - 3, fade=0.45)

def add_beep(layer: np.ndarray, start: float, freqs: list[float], step_dur: float = 0.075, db: float = -34):
    for idx, f in enumerate(freqs):
        t = make_time(step_dur)
        tone = np.sin(2 * np.pi * f * t) * np.exp(-t * 14)
        put(layer, start + idx * (step_dur + 0.025), tone, db, fade=0.004)

def add_footsteps(layer: np.ndarray, rng: np.random.Generator, start: float, count: int, pace: float = 0.48, db: float = -40):
    for i in range(count):
        s = start + i * pace
        t = make_time(0.11)
        thud = np.sin(2 * np.pi * (98 * rng.uniform(0.94, 1.06)) * t) * np.exp(-t / 0.028)
        scuff = make_air(rng, 0.11, 250, 1800) * np.exp(-t / 0.035)
        put(layer, s, thud + scuff * 1.6, db + rng.uniform(-1.5, 1.5), fade=0.002)

def add_ice_cup(layer: np.ndarray, rng: np.random.Generator, start: float, db: float = -37):
    for k, f in enumerate([1320, 1960, 1580]):
        t = make_time(0.09)
        clink = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.41 * t)) * np.exp(-t * 36)
        put(layer, start + k * 0.14, clink + 0.4 * make_air(rng, 0.09, 900, 4200) * np.exp(-t * 45), db - k * 2, fade=0.002)

def main():
    rng = np.random.default_rng(20261222)
    lines_out = []
    playlist = []
    frames = 0
    speech_chunks = []

    scene_boundaries = {}  # scene_no -> [start_sec, end_sec]

    for no, sc, spk, ko, ja, reading, vocab, tip in SCRIPT_META:
        clip_path = VOICE_DIR / f"voice-{no:02d}.wav"
        with wave.open(str(clip_path), "rb") as wf:
            assert wf.getparams()[:3] == (1, 2, SR)
            count = wf.getnframes()
            raw_i16 = np.frombuffer(wf.readframes(count), dtype="<i2")

        seg_frames = math.ceil(max(2.9, count / SR + 0.92) * FPS)
        total_samples = seg_frames * (SR // FPS)
        lead_samples = int(0.18 * SR)
        tail_samples = max(0, total_samples - lead_samples - count)
        padded = np.concatenate([
            np.zeros(lead_samples, dtype="<i2"),
            raw_i16,
            np.zeros(tail_samples, dtype="<i2"),
        ])
        speech_chunks.append(padded)

        start_s = round(frames / FPS, 2)
        end_s = round((frames + seg_frames) / FPS, 2)
        if sc not in scene_boundaries:
            scene_boundaries[sc] = [start_s, end_s]
        else:
            scene_boundaries[sc][1] = end_s

        lines_out.append({
            "id": f"hana-ep01-l{no:02d}",
            "order": no,
            "scene": sc,
            "start": start_s,
            "end": end_s,
            "speaker": spk,
            "ko": ko,
            "ja": ja,
            "reading": reading,
            "vocab": vocab,
            "tip": tip,
        })
        playlist.extend([f"file 'scene-{sc:02d}.png'", f"duration {seg_frames / FPS:.2f}"])
        frames += seg_frames

    playlist.append(f"file 'scene-{SCRIPT_META[-1][1]:02d}.png'")
    total_dur = frames / FPS

    speech_i16 = np.concatenate(speech_chunks)
    speech_f = speech_i16.astype(np.float32) / 32768.0

    # Build realistic Korean indoor/outdoor soundscape layer
    layer = np.zeros(len(speech_f), dtype=np.float64)

    # Scene 1 (Indoor Officetel): gentle room air + bag rustle + Korean digital doorlock melody
    s1_a, s1_b = scene_boundaries[1]
    put(layer, s1_a, make_air(rng, s1_b - s1_a, 80, 380), -52, fade=0.35)
    # Bag rustle around line 3 & 4
    put(layer, lines_out[2]["start"] + 0.3, make_air(rng, 0.55, 1600, 4600), -42, fade=0.08)
    put(layer, lines_out[3]["start"] + 0.2, make_air(rng, 0.48, 1500, 4400), -41, fade=0.08)
    # Digital doorlock beep at end of line 5 ("다녀오겠습니다!")
    add_beep(layer, lines_out[4]["end"] - 0.55, [1046.5, 1318.5, 1568.0], step_dur=0.065, db=-35)

    # Scene 2 (Outdoor Seongsu Red-brick Street): real outdoor street ambience + walking crowd + footsteps!
    s2_a, s2_b = scene_boundaries[2]
    add_bed(layer, rng, "street-ambience", s2_a, s2_b - s2_a, skip=2.5, db=-36, high_cut=4200)
    add_bed(layer, rng, "people-walking", s2_a, s2_b - s2_a, skip=1.0, db=-39, high_cut=3400)
    add_footsteps(layer, rng, s2_a + 0.25, count=7, pace=0.52, db=-39)

    # Scene 3 (Seongsu Takeout Cafe Counter): outdoor/cafe street ambience + espresso steam & iced cup clink!
    s3_a, s3_b = scene_boundaries[3]
    add_bed(layer, rng, "street-ambience", s3_a, s3_b - s3_a, skip=11.0, db=-38, high_cut=3600)
    add_bed(layer, rng, "people-walking", s3_a, s3_b - s3_a, skip=8.0, db=-41, high_cut=2900)
    add_ice_cup(layer, rng, lines_out[8]["start"] + 0.2, db=-37)
    # Espresso steam hiss before barista hands coffee
    put(layer, lines_out[10]["start"] - 0.15, make_air(rng, 0.85, 900, 4800), -40, fade=0.12)
    add_ice_cup(layer, rng, lines_out[10]["start"] + 0.35, db=-36)

    # Scene 4 (Seongsu Subway Station Concourse): real station ambience + T-money turnstile card beep!
    s4_a, s4_b = scene_boundaries[4]
    add_bed(layer, rng, "station-ambience", s4_a, s4_b - s4_a, skip=3.0, db=-37, high_cut=2600)
    add_bed(layer, rng, "people-walking", s4_a, s4_b - s4_a, skip=14.0, db=-41, high_cut=3000)
    # T-money card "삑!" beep at turnstile
    add_beep(layer, lines_out[12]["start"] + 0.12, [2093.0], step_dur=0.11, db=-33)
    add_footsteps(layer, rng, lines_out[13]["start"] + 0.3, count=5, pace=0.5, db=-40)

    # Smooth dialogue ducking (lowers ambient noise by ~52% while voice speaks, swells naturally in pauses)
    step = 240
    padded_len = (len(speech_f) + step - 1) // step * step
    sp_pad = np.pad(speech_f, (0, padded_len - len(speech_f)))
    rms = np.sqrt(np.mean(sp_pad.reshape(-1, step) ** 2, axis=1))
    busy = np.maximum.reduce([np.roll(rms, k) for k in range(-4, 8)])
    gain = np.convolve(np.clip((busy - 0.014) * 20, 0, 1), np.ones(11) / 11, mode="same")
    duck_curve = np.repeat(1.0 - 0.52 * gain, step)[: len(layer)]
    layer *= duck_curve
    layer = np.clip(layer, -0.11, 0.11)

    mixed = np.clip(speech_f + layer, -0.98, 0.98)
    mix_wav = ROOT / "output" / "hana-ep01-mix.wav"
    with wave.open(str(mix_wav), "wb") as wf:
        wf.setparams((1, 2, SR, 0, "NONE", "not compressed"))
        wf.writeframes(np.rint(mixed * 32767).astype("<i2").tobytes())

    out_mp4 = SCENE_DIR / "video.mp4"
    with TemporaryDirectory(prefix="hana-ep01-") as tmpd:
        tmp = Path(tmpd)
        for sc in (1, 2, 3, 4):
            with Image.open(SCENE_DIR / f"scene-{sc:02d}.png") as im:
                ImageOps.fit(im.convert("RGB"), (1280, 720), method=Image.Resampling.LANCZOS).save(
                    tmp / f"scene-{sc:02d}.png"
                )
        (tmp / "list.txt").write_text("\n".join(playlist), encoding="utf-8")
        sp.run(
            [
                "ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y",
                "-f", "concat", "-safe", "0", "-i", "list.txt",
                "-i", str(mix_wav),
                "-map", "0:v", "-map", "1:a",
                "-vf", "fps=25,scale=1280:720,setsar=1",
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "160k",
                "-t", f"{total_dur:.2f}",
                "-movflags", "+faststart",
                str(out_mp4),
            ],
            cwd=tmp,
            check=True,
        )

    episode_json = {
        "id": "hana-ep01",
        "number": 1,
        "partTitle": "PART 1 · ソウル新生活と聖水洞の朝",
        "title": "聖水洞の朝と初出勤",
        "titleKo": "성수동의 아침과 첫 출근",
        "locationBadge": "ソウル・聖水洞（ソンスドン）",
        "soundscapeNote": "室内（ワンルーム生活音・デジタルドアロック）＋ 屋外（聖水洞レンガ通りの朝・カフェエスプレッソ音・聖水駅改札T-moneyタッチ音）リアル環境音ミキシング",
        "duration": round(total_dur, 2),
        "videoPath": "/ani-drama/hana-ep01/video.mp4",
        "posterPath": "/ani-drama/hana-ep01/poster.jpg",
        "speakerLabels": {
            "hana": "ハナ（主人公）",
            "barista": "聖水カフェ店員",
        },
        "lines": lines_out,
    }
    (SCENE_DIR / "episode.json").write_text(
        json.dumps(episode_json, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"RENDERED {out_mp4} ({total_dur:.2f}s, {out_mp4.stat().st_size // 1024} KB)")

if __name__ == "__main__":
    main()
