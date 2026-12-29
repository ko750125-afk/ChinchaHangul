"""
Build 100% dynamic 1-line = 1-unique-action-cut videos for BOTH:
1) SPECIAL-02 Beginner Ani-Drama EP 01 (14 lines = 14 distinct 2D cel-anime action cuts, indoor/outdoor soundscape)
2) STEP 04 K-Drama Real Expressions EP 01 (10 lines = 10 distinct 35mm live-action moving K-drama cuts, NO static table sitting, outdoor dusk street -> alley walk -> coffee window -> Han River night promenade soundscape)

Also generates contact sheets for visual QA of all 14 + 10 frames.
"""
import base64
from concurrent.futures import ThreadPoolExecutor, as_completed
from io import BytesIO
import json
import math
import shutil
import subprocess as sp
import time
import urllib.request
import wave
from pathlib import Path
from tempfile import TemporaryDirectory
import numpy as np
from PIL import Image, ImageDraw, ImageOps

from build_sample_voices import KEY, synth_batch, split_wav_clips

ROOT = Path(r"D:\000_New Projects\ChinchaHangul")
HANA_DIR = ROOT / "public" / "ani-drama" / "hana-ep01"
HANA_VOICE_DIR = ROOT / "output" / "hana-ep01-voices"
KDRAMA_DIR = ROOT / "public" / "kdrama" / "ep01"
KDRAMA_VOICE_DIR = ROOT / "output" / "kdrama-ep01-voices"
KDRAMA_DIR.mkdir(parents=True, exist_ok=True)
KDRAMA_VOICE_DIR.mkdir(parents=True, exist_ok=True)
WORK_AMBIENCE = Path.home() / "Desktop" / "codex" / "2026-12-08" / "new-chat" / "work"

SR = 24000
FPS = 25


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


def generate_consistent_cut(dest: Path, prompt: str, ref_paths: list[Path] | None = None):
    if dest.exists() and dest.stat().st_size > 25000:
        print(f"[SKIP] {dest.name} exists")
        return dest

    parts = []
    if ref_paths:
        for rp in ref_paths:
            if rp.exists():
                parts.append(encode_ref_image(rp))
    parts.append({"text": prompt})

    models = ["gemini-2.5-flash-image", "gemini-3-pro-image-preview"]
    for model in models:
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
                    dest.parent.mkdir(parents=True, exist_ok=True)
                    fitted.save(dest, "PNG")
                    print(f"[OK] {dest.parent.name}/{dest.name} ({dest.stat().st_size // 1024} KB)")
                    return dest
            except Exception as e:
                print(f"[RETRY] {dest.name} ({model} #{attempt+1}): {e}")
                time.sleep(2.5 * (attempt + 1))
    raise RuntimeError(f"Failed generating {dest}")


def build_contact_sheet(cut_paths: list[Path], out_jpg: Path, cols: int = 4):
    thumb_w, thumb_h = 420, 236
    rows = math.ceil(len(cut_paths) / cols)
    canvas = Image.new("RGB", (cols * thumb_w, rows * (thumb_h + 26)), (248, 250, 252))
    draw = ImageDraw.Draw(canvas)
    for idx, p in enumerate(cut_paths):
        r, c = divmod(idx, cols)
        x, y = c * thumb_w, r * (thumb_h + 26)
        with Image.open(p) as im:
            th = ImageOps.fit(im.convert("RGB"), (thumb_w - 8, thumb_h - 8), method=Image.Resampling.LANCZOS)
        canvas.paste(th, (x + 4, y + 4))
        draw.text((x + 10, y + thumb_h - 2), f"Cut {idx+1:02d} ({p.name})", fill=(15, 23, 42))
    out_jpg.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out_jpg, "JPEG", quality=88)
    print(f"[CONTACT SHEET] {out_jpg}")


# ==============================================================================
# 1. SPECIAL-02 Beginner Ani-Drama: 14 Lines = 14 Unique 2D Anime Action Cuts
# ==============================================================================
ANIME_STYLE = (
    "16:9 widescreen modern 2D cel-shaded Japanese-Korean TV anime frame, clean anime lineart and warm Makoto Shinkai morning lighting. "
    "Keep the EXACT same female protagonist from the reference image (24-year-old woman with short chestnut-brown bob hair, cream short-sleeve collared blouse, dark navy slacks, brown leather shoulder tote bag). "
    "NO text, NO letters, NO speech bubbles, NO watermarks anywhere."
)

def build_hana_14_cuts():
    ref_room_hana = HANA_DIR / "scene-01.png"
    ref_street = HANA_DIR / "scene-02.png"
    ref_cafe = HANA_DIR / "scene-03.png"

    # Copy existing perfect cuts to their exact action slots:
    # Line 5 = touching digital doorlock ready to leave (scene-01.png)
    # Line 6 = walking happily down sunlit red-brick Seongsu street (scene-02.png)
    shutil.copyfile(ref_room_hana, HANA_DIR / "cut-05.png")
    shutil.copyfile(ref_street, HANA_DIR / "cut-06.png")

    jobs = [
        (
            HANA_DIR / "cut-01.png",
            [ref_room_hana],
            f"{ANIME_STYLE} Inside the exact same sunlit Seoul studio apartment near the large balcony window overlooking morning city rooftops. Medium shot of the protagonist standing by the sunlit window without her bag yet, clasping both hands near her chest with a sparkling excited smile on her first workday morning.",
        ),
        (
            HANA_DIR / "cut-02.png",
            [ref_room_hana],
            f"{ANIME_STYLE} Medium close-up inside the same sunlit studio apartment. The protagonist glances down at her wristwatch on her left wrist while picking up her brown leather tote bag from the wooden desk with her right hand, nodding with energetic determination.",
        ),
        (
            HANA_DIR / "cut-03.png",
            [ref_room_hana],
            f"{ANIME_STYLE} High-angle close-up insert shot of the protagonist's hands neatly placing a sleek smartphone, a small cream leather wallet, and a light-blue transit card into her open brown leather tote bag on the wooden table in warm morning sunlight.",
        ),
        (
            HANA_DIR / "cut-04.png",
            [ref_room_hana],
            f"{ANIME_STYLE} Tight chest-up close-up shot (camera zoomed in close on her face and hands, NOT full body) with soft blurred entryway background. Pure anime frame with zero subtitles and zero captions. The protagonist gasps lightly with wide surprised eyes, holding open the top of her brown leather tote bag right below her chin with both hands and peering down inside it.",
        ),
        (
            HANA_DIR / "cut-07.png",
            [ref_street],
            f"{ANIME_STYLE} Over-the-shoulder three-quarter shot on the sunlit tree-lined Seongsu-dong street. The protagonist slows down and looks ahead happily toward a charming red-brick roastery cafe storefront with big arched glass windows and warm pendant lights, reaching out toward the cafe entrance.",
        ),
        (
            HANA_DIR / "cut-08.png",
            [ref_room_hana, ref_cafe],
            f"{ANIME_STYLE} Inside the trendy red-brick Seongsu cafe, reverse counter angle facing the protagonist across the wooden espresso bar. She smiles brightly at the barista and raises one index finger politely to order one iced Americano takeout.",
        ),
        (
            HANA_DIR / "cut-09.png",
            [ref_cafe],
            f"{ANIME_STYLE} Inside the red-brick Seongsu cafe, medium close-up of the friendly young Korean male barista in a white shirt and dark apron standing behind the espresso machine, gesturing politely with an open hand toward two glass coffee bean hoppers on the counter with a warm welcoming smile.",
        ),
        (
            HANA_DIR / "cut-10.png",
            [ref_room_hana, ref_cafe],
            f"{ANIME_STYLE} Medium close-up at the wooden cafe counter. The protagonist smiles warmly and taps her card against a sleek countertop payment terminal while the aproned barista prepares iced coffee at the espresso machine behind.",
        ),
        (
            HANA_DIR / "cut-11.png",
            [ref_cafe],
            f"{ANIME_STYLE} Medium two-shot at the wooden cafe pickup counter. The smiling male barista in a dark apron hands a clear takeout cup filled with dark iced Americano and crystal-clear ice cubes (NO steam, cold iced drink) to the protagonist, who reaches out happily with both hands.",
        ),
        (
            HANA_DIR / "cut-12.png",
            [ref_room_hana, ref_street],
            f"{ANIME_STYLE} At the arched glass door of the red-brick Seongsu cafe opening onto the sunlit sidewalk. The protagonist pushes the door open while holding her clear iced Americano cup in one hand, turning her head slightly back with a grateful smile and slight bow.",
        ),
        (
            HANA_DIR / "cut-13.png",
            [ref_room_hana],
            f"{ANIME_STYLE} Full head-and-upper-body medium shot in a bright modern Seoul subway station concourse. Her whole smiling face is clearly framed in the upper half as she holds her iced Americano in her left hand and taps a transit card onto the glowing green sensor pad of the metallic subway turnstile gate.",
        ),
        (
            HANA_DIR / "cut-14.png",
            [ref_room_hana],
            f"{ANIME_STYLE} Bright elevated Seoul Subway Line 2 station platform with sunny Seoul skyline visible outside the glass windows. Medium shot of the protagonist holding her iced Americano cup in one hand and gently clenching her other fist in cheerful determination as a sleek green commuter train glides into the platform behind the glass screen doors.",
        ),
    ]

    with ThreadPoolExecutor(max_workers=3) as pool:
        futs = [pool.submit(generate_consistent_cut, dst, prm, refs) for dst, refs, prm in jobs]
        for f in as_completed(futs):
            f.result()

    all_cuts = [HANA_DIR / f"cut-{i:02d}.png" for i in range(1, 15)]
    build_contact_sheet(all_cuts, ROOT / "output" / "hana-ep01-14cuts-contact.jpg", cols=4)
    return all_cuts


# ==============================================================================
# 2. STEP 04 K-Drama Real Expressions: 10 Lines = 10 Moving Live-Action Cuts
# ==============================================================================
KDRAMA_SCRIPT = [
    (
        1, 1, "jimin",
        "어? 도윤아! 성수동에는 웬일이야?",
        "えっ？ドユン！聖水洞（ソンスドン）にどうしたの？",
        "オ？ トユナ！ ソンスドンエヌン ウェニリヤ？",
        "웬일이야?",
        [
            {"ko": "웬일이야?", "kana": "ウェニリヤ？", "ja": "どうしたの！？（偶然ばったり会った時の驚き）"},
            {"ko": "성수동", "kana": "ソンスドン", "ja": "聖水洞（ソウルの人気エリア）"},
        ],
        "街角で偶然ばったり会った瞬間にK-ドラマで必ず飛び出す「웬일이야?（どうしたの！？）」。驚きと嬉しさが同時に伝わる一言です。",
    ),
    (
        2, 1, "doyun",
        "지민아? 와, 진짜 오랜만이다! 지난달에 이 근처 회사로 옮겼거든.",
        "ジミン？わあ、本当に久しぶり！先月、この近くの会社に転職したんだよね。",
        "チミナ？ ワ、チンチャ オレンマニダ！ チナンダレ イ グンチョ フェサロ オムギョッコドゥン。",
        "〜거든",
        [
            {"ko": "오랜만이다", "kana": "オレンマニダ", "ja": "久しぶりだ"},
            {"ko": "옮기다", "kana": "オムギダ", "ja": "移る・転職する"},
            {"ko": "〜았/었거든", "kana": "〜アッコドゥン", "ja": "〜したんだよね（背景・理由の提示）"},
        ],
        "語尾「〜거든」は相手がまだ知らない近況や理由を「実は〜なんだよね」と自然に切り出すドラマ会話の必須表現です。",
    ),
    (
        3, 1, "jimin",
        "진짜? 너 원래 홍대 쪽에 살지 않았어?",
        "本当？もともと弘大（ホンデ）の方に住んでなかったっけ？",
        "チンチャ？ ノ ウォンレ ホンデ ッチョゲ サルジ アナッソ？",
        None,
        [
            {"ko": "원래", "kana": "ウォンレ", "ja": "もともと"},
            {"ko": "〜지 않았어?", "kana": "〜ジ アナッソ？", "ja": "〜じゃなかったっけ？（記憶の確認）"},
        ],
        "「살지 않았어?」の「않았어」は ㅎ が弱まり [아났어（アナッソ）] と滑らかに連音化します。",
    ),
    (
        4, 2, "doyun",
        "맞아. 출퇴근이 멀어서 집을 알아보는데, 어쩌다 보니 성수동까지 오게 됐네.",
        "そうだよ。通勤が遠くて家を探してたんだけど、なんだかんだで聖水洞まで来ることになっちゃった。",
        "マジャ。チュルトェグニ モロソ チブル アラボヌンデ、オッチョダ ボニ ソンスドンッカジ オゲ ドェンネ。",
        "★ 어쩌다 보니",
        [
            {"ko": "출퇴근", "kana": "チュルトェグン", "ja": "通勤（出退勤）"},
            {"ko": "어쩌다 보니", "kana": "オッチョダ ボニ", "ja": "なんだかんだで・成り行きで"},
            {"ko": "오게 됐네", "kana": "オゲ ドェンネ", "ja": "来ることになったね"},
        ],
        "【最重要K-ドラマ表現 #1】最初から狙っていたわけではなく「成り行きで気づいたら〜になった」と経緯を柔らかく話す時の鉄板パターンです。",
    ),
    (
        5, 2, "doyun",
        "그런데 너야말로 이 시간에 웬일이야? 아직 퇴근 안 한 거야?",
        "ところで君こそこの時間にどうしたの？まだ仕事終わりじゃないの？",
        "クロンデ ノヤマルロ イ シガネ ウェニリヤ？ アジク トェグン アナン ゴヤ？",
        "너야말로",
        [
            {"ko": "너야말로", "kana": "ノヤマルロ", "ja": "君こそ・あなたこそ"},
            {"ko": "퇴근", "kana": "トェグン", "ja": "退勤・仕事終わり"},
        ],
        "話題を相手に返す「너야말로（君こそ）」。歩きながら相手のスタッフパスに気づいて問いかける自然な切り返しです。",
    ),
    (
        6, 2, "jimin",
        "응, 근처 팝업 행사를 잠깐만 도우려고 했는데, 어쩌다 보니 내가 끝까지 맡게 됐어.",
        "うん、近くのポップアップイベントを少し手伝うつもりだったんだけど、成り行きで私が最後まで担当することになっちゃって。",
        "ウン、クンチョ パボプ ヘンサルル チャムッカンマン トウリョゴ ヘンヌンデ、オッチョダ ボニ ネガ ックッカジ マッケ ドェッソ。",
        "★ 어쩌다 보니",
        [
            {"ko": "도우려고 하다", "kana": "トウリョゴ ハダ", "ja": "手伝おうとする"},
            {"ko": "맡게 되다", "kana": "マッケ ドェダ", "ja": "担当することになる（맡게→[마께/맏께]）"},
        ],
        "【最重要K-ドラマ表現 #2】大きな役割を引き受けた時も「어쩌다 보니 맡게 됐어（成り行きで担当になって）」と言うと自慢にならず謙虚に響きます。",
    ),
    (
        7, 2, "doyun",
        "고생 많았네. 자, 따뜻한 커피 마시면서 조금만 걸을까?",
        "お疲れさま。はい、温かいコーヒーでも飲みながら少し歩こうか？",
        "コセン マナンネ。チャ、タットゥタン コピ マシミョンソ チョグムマン コルルッカ？",
        "고생 많았네",
        [
            {"ko": "고생 많았네", "kana": "コセン マナンネ", "ja": "大変だったね・お疲れさま"},
            {"ko": "〜(으)면서", "kana": "〜ミョンソ", "ja": "〜しながら"},
        ],
        "テイクアウトコーヒーを手渡しながら相手をねぎらう「고생 많았네（お疲れさま）」。K-ドラマの胸キュン定番セリフです！",
    ),
    (
        8, 3, "jimin",
        "고마워! 어? 이야기하면서 걷다 보니까 우리 벌써 한강까지 걸어왔네.",
        "ありがとう！えっ？話しながら歩いてたら、私たちもう漢江（ハンガン）まで歩いてきちゃったね。",
        "コマウォ！ オ？ イヤギハミョンソ コッタ ボニッカ ウリ ポルッソ ハンガンッカジ コロワンネ。",
        "걷다 보니까",
        [
            {"ko": "걷다 보니까", "kana": "コッタ ボニッカ", "ja": "歩いているうちに（ㄷ不規則：걸어왔네）"},
            {"ko": "벌써", "kana": "ポルッソ", "ja": "もう・すでに"},
        ],
        "「〜다 보니까（〜しているうちに）」は次の「어쩌다 보니」と並んで、夢中で時間が過ぎた場面でよく使われます。",
    ),
    (
        9, 3, "doyun",
        "그러게! 오랜만에 수다 떨다 보니까 어쩌다 보니 한 시간이나 지났어.",
        "ほんとだね！久しぶりにおしゃべりしてたら、いつの間にか1時間も経ってたよ。",
        "クロゲ！ オレンマネ スダ ットルダ ボニッカ オッチョダ ボニ ハン シガニナ チナッソ。",
        "★ 어쩌다 보니",
        [
            {"ko": "그러게!", "kana": "クロゲ！", "ja": "ほんとだね！（相手の言葉への強い共感）"},
            {"ko": "수다 떨다", "kana": "スダ ットルダ", "ja": "おしゃべりする"},
        ],
        "【最重要K-ドラマ表現 #3】楽しい時間があっという間に過ぎた時の「어쩌다 보니 한 시간이나 지났어（気づけば1時間も経ってた）」。",
    ),
    (
        10, 3, "jimin",
        "밤공기도 좋은데, 기왕 여기까지 온 김에 한강 라면까지 먹고 갈래?",
        "夜風も気持ちいいし、せっかくここまで来たついでに漢江ラーメンまで食べていかない？",
        "パムゴンギド チョウンデ、キワン ヨギッカジ オン ギメ ハンガン ラミョンッカジ モッコ ガルレ？",
        "★ 比較 · 온 김에",
        [
            {"ko": "밤공기", "kana": "パムゴンギ", "ja": "夜風・夜の空気"},
            {"ko": "기왕 〜(으)ㄴ 김에", "kana": "キワン 〜ウン ギメ", "ja": "せっかく〜したついでに"},
            {"ko": "한강 라면", "kana": "ハンガン ラミョン", "ja": "漢江公園のコンビニで作る即席ラーメン"},
        ],
        "【比較で完璧！】「어쩌다 보니」が偶然の成り行きを振り返るのに対し、「기왕 온 김에（せっかく来たついでに）」は今の機会を活かして次の行動に誘う表現です！",
    ),
]

LIVE_KDRAMA_STYLE = (
    "16:9 anamorphic 35mm live-action Korean TV drama film still photograph (Netflix / tvN romance cinematography, real human Korean actors, NOT anime, NOT illustration). "
    "Shallow depth of field, rich natural skin tones, soft cinematic bokeh lighting. "
    "Keep the EXACT same two Korean actors and outfits from the reference image: "
    "Female lead Jimin (late-20s Korean actress, long dark wavy hair, stylish beige trench coat over ivory knit sweater, black leather shoulder tote bag) and "
    "Male lead Doyun (late-20s Korean actor, neat dark comma-parted hair, charcoal wool overshirt jacket over a crisp white crewneck t-shirt). "
    "NO text, NO subtitles, NO garbled letters or signs anywhere."
)


def build_kdrama_10_cuts_and_voices():
    # Step A: Generate anchor Cut 01 first so both actors & outfits are locked!
    cut01_path = KDRAMA_DIR / "cut-01.png"
    anchor_prompt = (
        "16:9 anamorphic 35mm live-action Korean TV drama film still photograph (Netflix / tvN romance cinematography, real human Korean actors, NOT anime, NOT illustration). "
        "Shallow depth of field, blue-hour dusk in trendy Seongsu-dong, Seoul with warm glowing shop windows and blurred red-brick street bokeh, NO text or letters on signs. "
        "Dynamic street encounter shot: Female lead (late-20s Korean actress, long dark wavy hair, beige trench coat over ivory knit, black leather tote bag) stops mid-step on the sidewalk with a pleasantly surprised expression as she spots Male lead (late-20s Korean actor, neat dark hair, charcoal overshirt jacket over white tee, carrying a small kraft paper bag) walking toward her from a few steps away."
    )
    generate_consistent_cut(cut01_path, anchor_prompt, ref_paths=None)

    cut_jobs = [
        (
            KDRAMA_DIR / "cut-02.png",
            f"{LIVE_KDRAMA_STYLE} Tight reverse medium close-up on the male lead Doyun stopping mid-stride on the dusk Seongsu street under warm amber streetlamp bokeh. His eyes light up in happy surprise, breaking into a warm bright smile as he raises his right hand in a friendly wave while holding his kraft paper bag in his left hand.",
        ),
        (
            KDRAMA_DIR / "cut-03.png",
            f"{LIVE_KDRAMA_STYLE} Over-the-shoulder medium close-up focusing on the female lead Jimin stepping closer in front of a softly lit glass shopfront at dusk. She smiles in amazement and gestures animatedly with one hand pointing back down the street while looking at Doyun.",
        ),
        (
            KDRAMA_DIR / "cut-04.png",
            f"{LIVE_KDRAMA_STYLE} Tracking medium two-shot from slightly ahead as Jimin and Doyun begin walking side by side along a charming illuminated red-brick alley in Seongsu-dong at early evening. Doyun scratches the back of his neck sheepishly with a gentle laugh while Jimin listens beside him with a warm smile.",
        ),
        (
            KDRAMA_DIR / "cut-05.png",
            f"{LIVE_KDRAMA_STYLE} Dynamic side-profile close-up camera angle walking past a warmly lit glass bakery window at night (camera tracking from the right side). Doyun is in the foreground turning his head in profile toward Jimin with a curious caring expression, pointing lightly with one finger toward a blue event staff lanyard badge clipped to Jimin's black tote bag strap.",
        ),
        (
            KDRAMA_DIR / "cut-06.png",
            f"{LIVE_KDRAMA_STYLE} Close-up on the female lead Jimin walking under warm evening fairy lights. She holds up her smartphone showing a glowing lock-screen glow (no readable text) and smiles wryly and honestly toward Doyun, gently tucking a strand of wavy hair behind her ear.",
        ),
        (
            KDRAMA_DIR / "cut-07.png",
            f"{LIVE_KDRAMA_STYLE} Warm romantic medium two-shot in front of a cozy wooden walk-up street takeout coffee window at night. Doyun holds two warm paper takeout coffee cups and hands one cup gently to Jimin, who reaches out with both hands and a touched smile.",
        ),
        (
            KDRAMA_DIR / "cut-08.png",
            f"{LIVE_KDRAMA_STYLE} Sweeping wide anamorphic K-drama night shot arriving at Seoul Han River Park promenade! Sparkling city lights and an illuminated Han River bridge reflect across the dark water behind them. Jimin stops near the riverside path holding her takeout coffee cup, looking out at the glowing river view in delighted surprise next to Doyun.",
        ),
        (
            KDRAMA_DIR / "cut-09.png",
            f"{LIVE_KDRAMA_STYLE} Intimate medium close-up at the Han River promenade railing at night with golden bridge bokeh shimmering on the river behind. Doyun leans lightly against the metal railing holding his coffee cup, night breeze softly moving his hair as he looks sideways at Jimin with an affectionate smile.",
        ),
        (
            KDRAMA_DIR / "cut-10.png",
            f"{LIVE_KDRAMA_STYLE} Uplifting romantic two-shot along the Han River night walkway. Jimin laughs brightly and points over her shoulder toward the warm glowing windows of a riverside convenience store pavilion in the distance, while Doyun smiles happily walking beside her with their coffee cups.",
        ),
    ]

    with ThreadPoolExecutor(max_workers=3) as pool:
        futs = [pool.submit(generate_consistent_cut, dst, prm, [cut01_path]) for dst, prm in cut_jobs]
        for f in as_completed(futs):
            f.result()

    # Step B: Generate crisp male & female studio dialogue WAVs for the 10 lines
    female_rows = [(row[0], row[3]) for row in KDRAMA_SCRIPT if row[2] == "jimin"]
    male_rows = [(row[0], row[3]) for row in KDRAMA_SCRIPT if row[2] == "doyun"]

    f_wav = synth_batch(
        [txt for _, txt in female_rows],
        "Leda",
        "Expressive, natural late-20s Korean K-drama lead actress speaking warm conversational Seoul Korean to an old friend.",
        "kdrama_ep01_dynamic_female_v2",
    )
    def write_pcm_wav(path: Path, samples: np.ndarray):
        arr = np.asarray(samples, dtype="<i2")
        with wave.open(str(path), "wb") as wf:
            wf.setparams((1, 2, SR, 0, "NONE", "not compressed"))
            wf.writeframes(arr.tobytes())

    for (line_no, _), clip in zip(female_rows, split_wav_clips(f_wav, len(female_rows))):
        write_pcm_wav(KDRAMA_VOICE_DIR / f"voice-{line_no:02d}.wav", clip)

    m_wav = synth_batch(
        [txt for _, txt in male_rows],
        "Puck",
        "Warm, charming late-20s Korean K-drama lead actor speaking natural conversational Seoul Korean to an old friend.",
        "kdrama_ep01_dynamic_male_v2",
    )
    for (line_no, _), clip in zip(male_rows, split_wav_clips(m_wav, len(male_rows))):
        write_pcm_wav(KDRAMA_VOICE_DIR / f"voice-{line_no:02d}.wav", clip)

    all_cuts = [KDRAMA_DIR / f"cut-{i:02d}.png" for i in range(1, 11)]
    build_contact_sheet(all_cuts, ROOT / "output" / "kdrama-ep01-10cuts-contact.jpg", cols=5)
    return all_cuts


# ==============================================================================
# 3. Audio Ambience Helpers & Subpixel Smooth Camera Motion Video Renderer
# ==============================================================================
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
                "-af", f"highpass=f=115,lowpass=f={high_cut}",
                "-ar", SR, "-ac", 1, "-f", "f32le", "-",
            ),
            dtype="<f4",
        )
        put(layer, start, raw, db, fade=0.35)
    else:
        put(layer, start, make_air(rng, dur, 140, high_cut), db - 3, fade=0.35)


def add_beep(layer: np.ndarray, start: float, freqs: list[float], step_dur: float = 0.075, db: float = -34):
    for idx, f in enumerate(freqs):
        t = make_time(step_dur)
        tone = np.sin(2 * np.pi * f * t) * np.exp(-t * 14)
        put(layer, start + idx * (step_dur + 0.025), tone, db, fade=0.004)


def add_footsteps(layer: np.ndarray, rng: np.random.Generator, start: float, count: int, pace: float = 0.5, db: float = -39):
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


def duck_and_save_mix(speech_f: np.ndarray, layer: np.ndarray, mix_wav: Path):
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
    with wave.open(str(mix_wav), "wb") as wf:
        wf.setparams((1, 2, SR, 0, "NONE", "not compressed"))
        wf.writeframes(np.rint(mixed * 32767).astype("<i2").tobytes())


def render_animated_cuts_mp4(cut_specs: list[tuple[Path, int]], mix_wav: Path, out_mp4: Path):
    """
    Render each cut (1 unique image per dialogue line!) with silky-smooth 2x-supersampled subtle camera motion
    (push-in / pull-out / gentle pan alternating per shot) so every 3~4s shot feels like live camera footage
    AND switches cleanly on every single line!
    """
    total_frames = sum(nf for _, nf in cut_specs)
    total_dur = total_frames / FPS
    with TemporaryDirectory(prefix="dyn-cuts-") as tmpd:
        tmp = Path(tmpd)
        seg_files = []
        from drama_shots import reviewed_shot
        for idx, (_, n_frames) in enumerate(cut_specs):
            img_path, crop = reviewed_shot(cut_specs, idx)
            seg_mp4 = tmp / f"seg-{idx:02d}.mp4"
            # Supersample to 2560x1440 before zoompan to prevent 1px integer rounding jitter!
            mode = idx % 3
            if mode == 0:
                # Gentle cinema push-in (1.00 -> 1.045)
                zp = (
                    f"scale=2560:1440,zoompan=z='1+0.045*on/{max(1, n_frames)}':"
                    f"x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n_frames}:s=1280x720:fps={FPS}"
                )
            elif mode == 1:
                # Gentle lateral tracking drift left-to-right at 1.045x
                zp = (
                    f"scale=2560:1440,zoompan=z='1.045':"
                    f"x='(iw-iw/zoom)*(on/{max(1, n_frames)})':y='(ih-ih/zoom)/2':d={n_frames}:s=1280x720:fps={FPS}"
                )
            else:
                # Gentle pull-back reveal (1.045 -> 1.002)
                zp = (
                    f"scale=2560:1440,zoompan=z='1.045-0.043*on/{max(1, n_frames)}':"
                    f"x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n_frames}:s=1280x720:fps={FPS}"
                )
            sp.run(
                [
                    "ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y",
                    "-loop", "1", "-i", str(img_path),
                    "-vf", f"{crop}{zp},setsar=1",
                    "-frames:v", str(n_frames),
                    "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p",
                    str(seg_mp4),
                ],
                check=True,
            )
            seg_files.append(f"file '{seg_mp4.name}'")

        (tmp / "concat.txt").write_text("\n".join(seg_files), encoding="utf-8")
        sp.run(
            [
                "ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y",
                "-f", "concat", "-safe", "0", "-i", "concat.txt",
                "-i", str(mix_wav),
                "-map", "0:v", "-map", "1:a",
                "-c:v", "copy",
                *(["-c:a", "copy"] if mix_wav.suffix == ".mp4" else ["-c:a", "aac", "-b:a", "160k"]),
                "-t", f"{total_dur:.2f}",
                "-movflags", "+faststart",
                str(out_mp4),
            ],
            cwd=tmp,
            check=True,
        )
    print(f"[VIDEO READY] {out_mp4} ({len(cut_specs)} cuts, {total_dur:.2f}s, {out_mp4.stat().st_size // 1024} KB)")


def render_hana_dynamic():
    from render_hana_ep01 import SCRIPT_META
    rng = np.random.default_rng(20261224)
    lines_out = []
    cut_specs = []
    frames = 0
    speech_chunks = []
    scene_bounds = {}

    for no, sc, spk, ko, ja, reading, vocab, tip in SCRIPT_META:
        clip_path = HANA_VOICE_DIR / f"voice-{no:02d}.wav"
        with wave.open(str(clip_path), "rb") as wf:
            count = wf.getnframes()
            raw_i16 = np.frombuffer(wf.readframes(count), dtype="<i2")

        seg_frames = math.ceil(max(2.9, count / SR + 0.88) * FPS)
        total_samples = seg_frames * (SR // FPS)
        lead_samples = int(0.16 * SR)
        tail_samples = max(0, total_samples - lead_samples - count)
        speech_chunks.append(
            np.concatenate([
                np.zeros(lead_samples, dtype="<i2"),
                raw_i16,
                np.zeros(tail_samples, dtype="<i2"),
            ])
        )

        start_s = round(frames / FPS, 2)
        end_s = round((frames + seg_frames) / FPS, 2)
        scene_bounds.setdefault(sc, [start_s, end_s])[1] = end_s

        lines_out.append({
            "id": f"hana-ep01-l{no:02d}",
            "order": no,
            "scene": sc,
            "cut": no,
            "start": start_s,
            "end": end_s,
            "speaker": spk,
            "ko": ko,
            "ja": ja,
            "reading": reading,
            "vocab": vocab,
            "tip": tip,
        })
        cut_specs.append((HANA_DIR / f"cut-{no:02d}.png", seg_frames))
        frames += seg_frames

    speech_f = np.concatenate(speech_chunks).astype(np.float32) / 32768.0
    layer = np.zeros(len(speech_f), dtype=np.float64)

    s1_a, s1_b = scene_bounds[1]
    put(layer, s1_a, make_air(rng, s1_b - s1_a, 80, 380), -52, fade=0.35)
    put(layer, lines_out[2]["start"] + 0.25, make_air(rng, 0.55, 1600, 4600), -42, fade=0.08)
    put(layer, lines_out[3]["start"] + 0.2, make_air(rng, 0.48, 1500, 4400), -41, fade=0.08)
    add_beep(layer, lines_out[4]["end"] - 0.55, [1046.5, 1318.5, 1568.0], step_dur=0.065, db=-35)

    s2_a, s2_b = scene_bounds[2]
    add_bed(layer, rng, "street-ambience", s2_a, s2_b - s2_a, skip=2.5, db=-36, high_cut=4200)
    add_bed(layer, rng, "people-walking", s2_a, s2_b - s2_a, skip=1.0, db=-39, high_cut=3400)
    add_footsteps(layer, rng, s2_a + 0.25, count=7, pace=0.52, db=-39)

    s3_a, s3_b = scene_bounds[3]
    add_bed(layer, rng, "street-ambience", s3_a, s3_b - s3_a, skip=11.0, db=-38, high_cut=3600)
    add_bed(layer, rng, "people-walking", s3_a, s3_b - s3_a, skip=8.0, db=-41, high_cut=2900)
    add_ice_cup(layer, rng, lines_out[8]["start"] + 0.2, db=-37)
    put(layer, lines_out[10]["start"] - 0.15, make_air(rng, 0.85, 900, 4800), -40, fade=0.12)
    add_ice_cup(layer, rng, lines_out[10]["start"] + 0.35, db=-36)

    s4_a, s4_b = scene_bounds[4]
    add_bed(layer, rng, "station-ambience", s4_a, s4_b - s4_a, skip=3.0, db=-37, high_cut=2600)
    add_bed(layer, rng, "people-walking", s4_a, s4_b - s4_a, skip=14.0, db=-41, high_cut=3000)
    add_beep(layer, lines_out[12]["start"] + 0.12, [2093.0], step_dur=0.11, db=-33)
    add_footsteps(layer, rng, lines_out[13]["start"] + 0.3, count=5, pace=0.5, db=-40)

    mix_wav = ROOT / "output" / "hana-ep01-dynamic-mix.wav"
    duck_and_save_mix(speech_f, layer, mix_wav)

    with Image.open(HANA_DIR / "cut-06.png") as pim:
        pim.convert("RGB").save(HANA_DIR / "poster.jpg", "JPEG", quality=90)

    render_animated_cuts_mp4(cut_specs, mix_wav, HANA_DIR / "video.mp4")

    total_dur = round(frames / FPS, 2)
    episode_json = {
        "id": "hana-ep01",
        "number": 1,
        "partTitle": "PART 1 · ソウル新生活と聖水洞の朝",
        "title": "聖水洞の朝と初出勤（全14カット連続切替）",
        "titleKo": "성수동의 아침과 첫 출근",
        "locationBadge": "ソウル・聖水洞（1セリフ＝1専用カット演出）",
        "soundscapeNote": "全14セリフすべてで専用アニメカット＋カメラワークが切り替わり、室内（ドアロック・荷物音）と屋外（聖水洞通り・カフェ・聖水駅改札音）環境音が連動します。",
        "duration": total_dur,
        "videoPath": f"/ani-drama/hana-ep01/video.mp4?v={int(time.time())}",
        "posterPath": "/ani-drama/hana-ep01/poster.jpg",
        "speakerLabels": {
            "hana": "ハナ（主人公）",
            "barista": "聖水カフェ店員",
        },
        "lines": lines_out,
    }
    (HANA_DIR / "episode.json").write_text(
        json.dumps(episode_json, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )


def render_kdrama_dynamic():
    rng = np.random.default_rng(20261225)
    lines_out = []
    cut_specs = []
    frames = 0
    speech_chunks = []
    scene_bounds = {}

    for no, sc, spk, ko, ja, reading, key_expr, vocab, tip in KDRAMA_SCRIPT:
        clip_path = KDRAMA_VOICE_DIR / f"voice-{no:02d}.wav"
        with wave.open(str(clip_path), "rb") as wf:
            count = wf.getnframes()
            raw_i16 = np.frombuffer(wf.readframes(count), dtype="<i2")

        seg_frames = math.ceil(max(3.0, count / SR + 0.88) * FPS)
        total_samples = seg_frames * (SR // FPS)
        lead_samples = int(0.16 * SR)
        tail_samples = max(0, total_samples - lead_samples - count)
        speech_chunks.append(
            np.concatenate([
                np.zeros(lead_samples, dtype="<i2"),
                raw_i16,
                np.zeros(tail_samples, dtype="<i2"),
            ])
        )

        start_s = round(frames / FPS, 2)
        end_s = round((frames + seg_frames) / FPS, 2)
        scene_bounds.setdefault(sc, [start_s, end_s])[1] = end_s

        lines_out.append({
            "id": f"kdrama-ep01-l{no:02d}",
            "order": no,
            "scene": sc,
            "cut": no,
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
        cut_specs.append((KDRAMA_DIR / f"cut-{no:02d}.png", seg_frames))
        frames += seg_frames

    speech_f = np.concatenate(speech_chunks).astype(np.float32) / 32768.0
    layer = np.zeros(len(speech_f), dtype=np.float64)

    # Scene 1 (Cuts 1~3): Outdoor Seongsu dusk popup street encounter
    s1_a, s1_b = scene_bounds[1]
    add_bed(layer, rng, "street-ambience", s1_a, s1_b - s1_a, skip=3.0, db=-36, high_cut=3800)
    add_bed(layer, rng, "people-walking", s1_a, s1_b - s1_a, skip=2.0, db=-39, high_cut=3200)
    add_footsteps(layer, rng, s1_a + 0.15, count=4, pace=0.46, db=-39)

    # Scene 2 (Cuts 4~7): Walking together down illuminated red-brick alley + takeout coffee window
    s2_a, s2_b = scene_bounds[2]
    add_bed(layer, rng, "street-ambience", s2_a, s2_b - s2_a, skip=9.0, db=-37, high_cut=3500)
    add_bed(layer, rng, "people-walking", s2_a, s2_b - s2_a, skip=6.5, db=-40, high_cut=2900)
    add_footsteps(layer, rng, s2_a + 0.2, count=14, pace=0.55, db=-39)

    # Scene 3 (Cuts 8~10): Outdoor Han River night promenade breeze & footsteps
    s3_a, s3_b = scene_bounds[3]
    add_bed(layer, rng, "street-ambience", s3_a, s3_b - s3_a, skip=17.0, db=-38, high_cut=3000)
    add_bed(layer, rng, "people-walking", s3_a, s3_b - s3_a, skip=12.0, db=-40, high_cut=2800)
    put(layer, s3_a, make_air(rng, s3_b - s3_a, 110, 950), -46, fade=0.5)
    add_footsteps(layer, rng, s3_a + 0.3, count=10, pace=0.58, db=-40)

    mix_wav = ROOT / "output" / "kdrama-ep01-dynamic-mix.wav"
    duck_and_save_mix(speech_f, layer, mix_wav)

    with Image.open(KDRAMA_DIR / "cut-08.png") as pim:
        pim.convert("RGB").save(KDRAMA_DIR / "poster.jpg", "JPEG", quality=90)

    render_animated_cuts_mp4(cut_specs, mix_wav, KDRAMA_DIR / "video.mp4")

    total_dur = round(frames / FPS, 2)
    ep_json = {
        "id": "kdrama-ep01",
        "number": 1,
        "seriesTitle": "『ソウルの夜、私たちのリアル韓国語』",
        "targetExpression": "어쩌다 보니（なんだかんだで・成り行きで）",
        "title": "聖水洞の偶然の再会から夜の漢江散歩まで（全10カット連続切替）",
        "locationBadge": "35mm実写シネマ映像（1セリフ＝1専用カット連続演出）",
        "duration": total_dur,
        "videoPath": f"/kdrama/ep01/video.mp4?v={int(time.time())}",
        "posterPath": "/kdrama/ep01/poster.jpg",
        "speakerLabels": {
            "jimin": "ジミン",
            "doyun": "ドユン",
        },
        "lines": lines_out,
    }
    (KDRAMA_DIR / "episode.json").write_text(
        json.dumps(ep_json, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )


if __name__ == "__main__":
    print("=== [1/4] Generating 14 dynamic 2D anime cuts for SPECIAL-02 ===")
    build_hana_14_cuts()
    print("=== [2/4] Generating 10 dynamic 35mm live-action K-drama cuts + voices for STEP 04 ===")
    build_kdrama_10_cuts_and_voices()
    print("=== [3/4] Rendering SPECIAL-02 14-cut animated video ===")
    render_hana_dynamic()
    print("=== [4/4] Rendering STEP 04 10-cut live-action K-drama video ===")
    render_kdrama_dynamic()
    print("=== ALL DYNAMIC MULTI-CUT VIDEOS COMPLETED! ===")
