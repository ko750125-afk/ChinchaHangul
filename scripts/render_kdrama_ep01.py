"""
Render minimal verification sample for STEP 04 (K-Drama Real Expressions in Ani-Drama Video Player format)
+ Native Korean word audio for STEP-linked Preview Voca (4 sets x 6 words).
Uses photorealistic 35mm live-action K-drama stills (completely distinct from SPECIAL-02 2D cel anime)
and mixes indoor roastery cafe + outdoor night street + outdoor Han River promenade ambient noise with RMS ducking.
"""
import json
import math
import subprocess as sp
import wave
from pathlib import Path
from tempfile import TemporaryDirectory
import numpy as np
from PIL import Image, ImageOps

from build_sample_voices import synth_batch, split_wav_clips, save_mp3

ROOT = Path(r"D:\000_New Projects\ChinchaHangul")
S4_AUDIO_DIR = ROOT / "public" / "audio" / "step04-ko"
S4_IMG_DIR = ROOT / "public" / "nb" / "kdrama"
OUT_DIR = ROOT / "public" / "kdrama" / "ep01"
OUT_DIR.mkdir(parents=True, exist_ok=True)
WORK_AMBIENCE = Path.home() / "Desktop" / "codex" / "2026-12-08" / "new-chat" / "work"

SR = 24000
FPS = 25

# 12 lines across 3 cinematic K-drama scenes (reusing studio MP3s s1-t1..s3-t4)
KDRAMA_LINES = [
    (
        1, 1, "s1-t1.mp3", "jimin",
        "어? 성수동에는 웬일이야? 요즘 이 근처 살아?",
        "えっ？聖水洞にどうしたの？最近この近くに住んでるの？",
        "オ？ ソンスドンエヌン ウェニリヤ？ ヨジュム イ グンチョ サラ？",
        "웬일이야?",
        [
            {"ko": "웬일이야?", "kana": "ウェニリヤ？", "ja": "どうしたの？・なんの用？（偶然会った時の驚き）"},
            {"ko": "이 근처", "kana": "イ グンチョ", "ja": "この近く"},
        ],
        "偶然ばったり会った時にK-ドラマで100%出る一言「웬일이야?（どうしたの！？）」。親しい間柄の驚き・嬉しさを表します。",
    ),
    (
        2, 1, "s1-t2.mp3", "doyun",
        "응! 지난달에 이 근처 디자인 회사로 옮겼거든.",
        "うん！先月、この近くのデザイン会社に転職したんだよね。",
        "ウン！ チナンダレ イ グンチョ ティジャイン フェサロ オムギョッコドゥン。",
        "〜거든",
        [
            {"ko": "지난달", "kana": "チナンダル", "ja": "先月"},
            {"ko": "옮기다", "kana": "オムギダ", "ja": "移る・転職する"},
            {"ko": "〜았/었거든", "kana": "〜アッコドゥン", "ja": "〜したんだよね（理由・背景の提示）"},
        ],
        "語尾「〜거든(요)」は相手が知らない事情を「実は〜なんだよね」と自然に切り出すドラマ会話の必須パーツです。",
    ),
    (
        3, 1, "s1-t3.mp3", "jimin",
        "진짜? 원래 홍대 쪽에 살지 않았어?",
        "本当？もともと弘大（ホンデ）の方に住んでなかったっけ？",
        "チンチャ？ ウォンレ ホンデ ッチョゲ サルジ アナッソ？",
        None,
        [
            {"ko": "원래", "kana": "ウォンレ", "ja": "もともと（ㄹ+ㄹ流音化で[월래]）"},
            {"ko": "〜지 않았어?", "kana": "〜ジ アナッソ？", "ja": "〜じゃなかったっけ？（記憶の確認）"},
        ],
        "「원래」は [월래（ウォンレ／ウォルレ）]、「않았어」は ㅎ が弱まり [아났어（アナッソ）] と滑らかに発音されます。",
    ),
    (
        4, 1, "s1-t4.mp3", "doyun",
        "맞아. 출퇴근이 멀어서 집을 알아보는데, 어쩌다 보니 성수동까지 오게 됐네.",
        "そうだよ。通勤が遠くて家を探してたんだけど、なんだかんだで聖水洞まで来ることになっちゃった。",
        "マジャ。チュルトェグニ モロソ チブル アラボヌンデ、オッチョダ ボニ ソンスドンッカジ オゲ ドェンネ。",
        "★ 어쩌다 보니",
        [
            {"ko": "출퇴근", "kana": "チュルトェグン", "ja": "通勤（出退勤）"},
            {"ko": "알아보다", "kana": "アラボダ", "ja": "調べる・探してみる"},
            {"ko": "어쩌다 보니", "kana": "オッチョダ ボニ", "ja": "なんだかんだで・成り行きで"},
        ],
        "【最重要K-ドラマ表現】最初から計画していたわけではなく「成り行きで気づいたら〜になった」と柔らかく経緯を語る時に「어쩌다 보니 ＋ 〜게 됐네」のセットで使います。",
    ),
    (
        5, 2, "s2-t1.mp3", "hyunwoo",
        "수진 씨, 아직 퇴근 안 했어요? 벌써 아홉 시가 넘었는데요.",
        "スジンさん、まだ退勤してなかったんですか？もう9時を過ぎていますよ。",
        "スジン ッシ、アジク トェグン アネッソヨ？ ポルッソ アホプ シガ ノモンヌンデヨ。",
        None,
        [
            {"ko": "퇴근", "kana": "トェグン", "ja": "退勤・仕事終わり"},
            {"ko": "넘었는데요", "kana": "ノモンヌンデヨ", "ja": "過ぎていますが（気遣いの語尾）"},
        ],
        "韓国のオフィスドラマ定番の声かけ「아직 퇴근 안 했어요?（まだ帰ってないんですか？）」。",
    ),
    (
        6, 2, "s2-t2.mp3", "sujin",
        "그러게요. 일이 좀 남아서 하다 보니까 어쩌다 보니 이 시간이 됐네요.",
        "ほんとですね。仕事が少し残っていて片付けていたら、気づけばこんな時間になっていました。",
        "クロゲヨ。イリ チョム ナマソ ハダ ボニッカ オッチョダ ボニ イ シガニ ドェンネヨ。",
        "★ 그러게요 / 어쩌다 보니",
        [
            {"ko": "그러게요", "kana": "クロゲヨ", "ja": "ほんとですね・まったくだ（深い共感）"},
            {"ko": "하다 보니까", "kana": "ハダ ボニッカ", "ja": "やっているうちに"},
        ],
        "相手の言葉に「ほんと、そうですよね」と共感する「그러게요」に続けて、「하다 보니까 어쩌다 보니（やっているうちに気づけば）」と重ねると一気にネイティブらしい響きになります。",
    ),
    (
        7, 2, "s2-t3.mp3", "hyunwoo",
        "이번 팝업 행사 준비 때문에 고생이 많죠?",
        "今回のポップアップイベントの準備で大変でしょう？",
        "イボン パボプ ヘンサ チュンビ ッテムネ コセンイ マンチョ？",
        "고생이 많죠?",
        [
            {"ko": "팝업 행사", "kana": "パボプ ヘンサ", "ja": "ポップアップイベント"},
            {"ko": "고생이 많다", "kana": "コセンイ マンタ", "ja": "苦労が多い・お疲れさまだ"},
        ],
        "同僚や後輩をねぎらう温かい一言「고생이 많죠?（大変でしょう／お疲れさまです）」。「많죠」は激音化して [만쵸] と発音します。",
    ),
    (
        8, 2, "s2-t4.mp3", "sujin",
        "처음엔 잠깐만 도우려고 했는데, 어쩌다 보니 제가 끝까지 맡게 됐어요.",
        "最初は少しだけ手伝うつもりだったんですが、成り行きで私が最後まで担当することになりました。",
        "チョウメン チャムッカンマン トウリョゴ ヘンヌンデ、オッチョダ ボニ チェガ ックッカジ マッケ ドェッソヨ。",
        "★ 어쩌다 보니",
        [
            {"ko": "도우려고 하다", "kana": "トウリョゴ ハダ", "ja": "手伝おうとする（ㅂ不規則：돕다→도우려고）"},
            {"ko": "맡게 되다", "kana": "マッケ ドェダ", "ja": "引き受けることになる・担当になる"},
        ],
        "謙遜しつつ役割を引き受けた経緯を伝える大人の表現。「맡게」は ㅌパッチム＋ㄱ で [맏께→マッケ] と濃音化します。",
    ),
    (
        9, 3, "s3-t1.mp3", "harin",
        "잠깐 커피만 마시기로 해 놓고, 우리 벌써 한강까지 걸어왔네.",
        "ちょっとコーヒーだけ飲むことにしておいて、私たちもう漢江まで歩いてきちゃったね。",
        "チャムッカン コピマン マシギロ ヘ ノコ、ウリ ポルッソ ハンガンッカジ コロワンネ。",
        "〜해 놓고",
        [
            {"ko": "〜기로 해 놓고", "kana": "〜ギロ ヘ ノコ", "ja": "〜することにしておいて（実際は違う展開）"},
            {"ko": "걸어왔네", "kana": "コロワンネ", "ja": "歩いてきちゃったね"},
        ],
        "「놓고」は ㅎ＋ㄱ の激音化で [노코（ノコ）] と発音！予定より話が弾んだデートシーンの定番フレーズです。",
    ),
    (
        10, 3, "s3-t2.mp3", "taeo",
        "그러게! 이야기하다 보니까 어쩌다 보니 두 시간이나 지났어.",
        "ほんとだね！おしゃべりしていたら、いつの間にか2時間も経ってたよ。",
        "クロゲ！ イヤギハダ ボニッカ オッチョダ ボニ トゥ シガニナ チナッソ。",
        "★ 어쩌다 보니",
        [
            {"ko": "그러게!", "kana": "クロゲ！", "ja": "ほんとだね！（タメ口の共感）"},
            {"ko": "두 시간이나", "kana": "トゥ シガニナ", "ja": "2時間も（「〜(이)나」＝予想以上）"},
        ],
        "楽しい時間があっという間に過ぎた時の「어쩌다 보니 두 시간이나 지났어（気づけば2時間も経ってた）」。",
    ),
    (
        11, 3, "s3-t3.mp3", "harin",
        "나도. 날씨가 좋아서 어쩌다 보니 계속 걷고 싶어졌어.",
        "私も。天気がいいから、なんだかこのまま歩き続けたくなっちゃった。",
        "ナド。ナルッシガ チョアソ オッチョダ ボニ ケソク コッコ シポジョッソ。",
        "★ 어쩌다 보니",
        [
            {"ko": "계속", "kana": "ケソク", "ja": "ずっと・続けて"},
            {"ko": "걷고 싶어지다", "kana": "コッコ シポジダ", "ja": "歩きたくなる（気持ちの変化）"},
        ],
        "自分の気持ちの変化を照れ隠しで柔らかく伝える時にも「어쩌다 보니（なんだか自然と）」が使えます。",
    ),
    (
        12, 3, "s3-t4.mp3", "taeo",
        "그럼 기왕 여기까지 온 김에 노을 다 보고 저녁까지 먹고 갈래?",
        "じゃあ、せっかくここまで来たついでに夕焼けを全部見て、夕ご飯まで食べていかない？",
        "クロム キワン ヨギッカジ オン ギメ ノウル タ ボゴ チョニョクッカジ モッコ ガルレ？",
        "★ 비교 · 온 김에",
        [
            {"ko": "기왕 〜(으)ㄴ 김에", "kana": "キワン 〜ウン ギメ", "ja": "せっかく〜したついでに"},
            {"ko": "노을", "kana": "ノウル", "ja": "夕焼け"},
        ],
        "【ニュアンス比較】「어쩌다 보니」が偶然の成り行きを振り返るのに対し、「기왕 온 김에（せっかく来たついでに）」は今の機会を活かして次の行動を提案する時に使います！",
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


def put(layer: np.ndarray, start: float, x: np.ndarray, db: float, fade: float = 0.01):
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
                "-af", f"highpass=f=110,lowpass=f={high_cut}",
                "-ar", SR, "-ac", 1, "-f", "f32le", "-"
            ),
            dtype="<f4",
        )
        put(layer, start, raw, db, fade=0.45)
    else:
        put(layer, start, make_air(rng, dur, 140, high_cut), db - 3, fade=0.45)


def add_ice_cup(layer: np.ndarray, rng: np.random.Generator, start: float, db: float = -37):
    for k, f in enumerate([1380, 1980, 1620]):
        t = make_time(0.09)
        clink = (np.sin(2 * np.pi * f * t) + 0.45 * np.sin(2 * np.pi * f * 2.35 * t)) * np.exp(-t * 36)
        put(layer, start + k * 0.14, clink + 0.35 * make_air(rng, 0.09, 900, 4000) * np.exp(-t * 45), db - k * 2, fade=0.002)


def add_footsteps(layer: np.ndarray, rng: np.random.Generator, start: float, count: int, pace: float = 0.56, db: float = -40):
    for i in range(count):
        s = start + i * pace
        t = make_time(0.11)
        thud = np.sin(2 * np.pi * (96 * rng.uniform(0.94, 1.06)) * t) * np.exp(-t / 0.028)
        scuff = make_air(rng, 0.11, 240, 1750) * np.exp(-t / 0.035)
        put(layer, s, thud + scuff * 1.5, db + rng.uniform(-1.5, 1.5), fade=0.002)


def render_kdrama_video():
    rng = np.random.default_rng(20261223)
    lines_out = []
    playlist = []
    frames = 0
    speech_chunks = []
    scene_boundaries = {}

    for no, sc, mp3_name, spk, ko, ja, reading, key_expr, vocab, tip in KDRAMA_LINES:
        mp3_path = S4_AUDIO_DIR / mp3_name
        pcm_bytes = ff("-i", mp3_path, "-ar", SR, "-ac", 1, "-f", "s16le", "-")
        raw_i16 = np.frombuffer(pcm_bytes, dtype="<i2")
        count = len(raw_i16)

        seg_frames = math.ceil(max(3.0, count / SR + 0.92) * FPS)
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
            "id": f"kdrama-ep01-l{no:02d}",
            "order": no,
            "scene": sc,
            "start": start_s,
            "end": end_s,
            "speaker": spk,
            "ko": ko,
            "ja": ja,
            "reading": reading,
            "keyExpr": key_expr,
            "vocab": vocab,
            "tip": tip,
        })
        playlist.extend([f"file 'scene-{sc:02d}.png'", f"duration {seg_frames / FPS:.2f}"])
        frames += seg_frames

    playlist.append(f"file 'scene-{KDRAMA_LINES[-1][1]:02d}.png'")
    total_dur = frames / FPS

    speech_i16 = np.concatenate(speech_chunks)
    speech_f = speech_i16.astype(np.float32) / 32768.0

    layer = np.zeros(len(speech_f), dtype=np.float64)

    # Scene 1: Indoor Seongsu Roastery Cafe (warm room ambience + iced glass clink)
    s1_a, s1_b = scene_boundaries[1]
    put(layer, s1_a, make_air(rng, s1_b - s1_a, 95, 520), -49, fade=0.4)
    add_ice_cup(layer, rng, s1_a + 0.35, db=-37)
    add_ice_cup(layer, rng, lines_out[2]["start"] + 0.25, db=-39)

    # Scene 2: Outdoor Seoul Night Terrace after work (night street ambience + passing footsteps)
    s2_a, s2_b = scene_boundaries[2]
    add_bed(layer, rng, "street-ambience", s2_a, s2_b - s2_a, skip=6.0, db=-36, high_cut=3600)
    add_bed(layer, rng, "people-walking", s2_a, s2_b - s2_a, skip=4.0, db=-40, high_cut=2800)

    # Scene 3: Outdoor Han River Sunset Promenade (breeze + outdoor walking ambience + footsteps)
    s3_a, s3_b = scene_boundaries[3]
    add_bed(layer, rng, "street-ambience", s3_a, s3_b - s3_a, skip=15.0, db=-38, high_cut=3200)
    add_bed(layer, rng, "people-walking", s3_a, s3_b - s3_a, skip=10.0, db=-39, high_cut=3100)
    add_footsteps(layer, rng, s3_a + 0.3, count=8, pace=0.58, db=-40)

    # Smooth RMS dialogue ducking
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
    out_dir_cache = ROOT / "output"
    out_dir_cache.mkdir(parents=True, exist_ok=True)
    mix_wav = out_dir_cache / "kdrama-ep01-mix.wav"
    with wave.open(str(mix_wav), "wb") as wf:
        wf.setparams((1, 2, SR, 0, "NONE", "not compressed"))
        wf.writeframes(np.rint(mixed * 32767).astype("<i2").tobytes())

    # Save poster from scene 2 (night terrace cinematic K-drama frame)
    with Image.open(S4_IMG_DIR / "eojjeoda-scene2.webp") as poster_im:
        ImageOps.fit(poster_im.convert("RGB"), (1280, 720), method=Image.Resampling.LANCZOS).save(
            OUT_DIR / "poster.jpg", quality=90
        )

    out_mp4 = OUT_DIR / "video.mp4"
    with TemporaryDirectory(prefix="kdrama-ep01-") as tmpd:
        tmp = Path(tmpd)
        for sc in (1, 2, 3):
            with Image.open(S4_IMG_DIR / f"eojjeoda-scene{sc}.webp") as im:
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

    ep_json = {
        "id": "kdrama-ep01",
        "number": 1,
        "seriesTitle": "『ソウルの夜、私たちのリアル韓国語』",
        "targetExpression": "어쩌다 보니（なんだかんだで・成り行きで）",
        "title": "聖水カフェの再会・夜テラス・漢江の夕暮れ",
        "locationBadge": "実写シネマティックK-ドラマ映像（3シーン連続収録）",
        "duration": round(total_dur, 2),
        "videoPath": "/kdrama/ep01/video.mp4",
        "posterPath": "/kdrama/ep01/poster.jpg",
        "speakerLabels": {
            "jimin": "ジミン",
            "doyun": "ドユン",
            "hyunwoo": "ヒョヌ先輩",
            "sujin": "スジン",
            "harin": "ハリン",
            "taeo": "テオ",
        },
        "lines": lines_out,
    }
    (OUT_DIR / "episode.json").write_text(
        json.dumps(ep_json, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"RENDERED KDRAMA {out_mp4} ({total_dur:.2f}s, {out_mp4.stat().st_size // 1024} KB)")


def build_step_preview_word_voices():
    """Generate native Korean audio for the minimal STEP-linked preview voca sample (4 sets x 5 words = 20 words)."""
    preview_words = [
        # Set 1: SPECIAL-02 Ani-Drama EP01 preview
        ("ani-01", "첫 출근"),
        ("ani-02", "챙기다"),
        ("ani-03", "교통카드"),
        ("ani-04", "테이크아웃"),
        ("ani-05", "고소한 원두"),
        # Set 2: STEP 02 Travel Roleplay EP01 preview
        ("rp-01", "대표 메뉴"),
        ("rp-02", "컵홀더"),
        ("rp-03", "먹고 가다"),
        ("rp-04", "진동벨"),
        ("rp-05", "영수증"),
        # Set 3: STEP 03 Core Grammar 01 preview
        ("gr-01", "소파에 앉다"),
        ("gr-02", "책을 읽다"),
        ("gr-03", "카페 창가"),
        ("gr-04", "한강 공원"),
        ("gr-05", "사진을 찍다"),
        # Set 4: STEP 04 K-Drama EP01 preview
        ("kd-01", "웬일이야"),
        ("kd-02", "출퇴근"),
        ("kd-03", "어쩌다 보니"),
        ("kd-04", "퇴근하다"),
        ("kd-05", "기왕 온 김에"),
    ]
    out_voca_dir = ROOT / "public" / "audio" / "step-voca-ko"
    out_voca_dir.mkdir(parents=True, exist_ok=True)

    # Split into 2 crisp batches of 10 words so pause detection is 100% exact
    for b_idx, chunk in enumerate([preview_words[:10], preview_words[10:]], start=1):
        wav = synth_batch(
            [w for _, w in chunk],
            "Aoede",
            "Clear, natural Seoul Korean female dictionary narrator pronouncing each vocabulary item cleanly.",
            f"step_linked_voca_batch_{b_idx}_v1",
        )
        clips = split_wav_clips(wav, len(chunk))
        for (slug, _), clip in zip(chunk, clips):
            save_mp3(out_voca_dir / f"{slug}.mp3", clip)
    print("GENERATED 20 STEP-LINKED PREVIEW VOCA MP3s!")


if __name__ == "__main__":
    render_kdrama_video()
    build_step_preview_word_voices()
