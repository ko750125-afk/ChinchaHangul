"""
Batch Korean native TTS generator for ChinchaHangul 4 samples:
1) Ani-Drama EP 01 ('하나의 서울살이: 성수동의 아침과 첫 출근' - Hana, Barista, Colleague)
2) Real-Voca ('과일' 10 words & 10 Korean-context sentences)
3) Travel Korean Roleplay ('성수동 K-드라마 촬영지 & 최애 생일카페' - 8 turns x Female & Male)
"""
import base64
import itertools
import json
import os
import subprocess
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path
import numpy as np

ROOT = Path(r"D:\000_New Projects\ChinchaHangul")
CACHE = ROOT / "output" / "tts-cache"
CACHE.mkdir(parents=True, exist_ok=True)

def load_api_key() -> str:
    if os.environ.get("GEMINI_API_KEY"):
        return os.environ["GEMINI_API_KEY"]
    env_path = Path(r"D:\000_New Projects\nobinobi_kr\.env.local")
    for line in env_path.read_text(encoding="utf-8-sig").splitlines():
        k, sep, v = line.partition("=")
        if sep and k.strip() == "GEMINI_API_KEY":
            return v.strip().strip('"').strip("'")
    raise RuntimeError("Missing GEMINI_API_KEY")

KEY = load_api_key()

def synth_batch(lines: list[str], voice: str, style: str, tag: str) -> Path:
    wav_path = CACHE / f"{tag}.wav"
    if wav_path.exists() and wav_path.stat().st_size > 8000:
        return wav_path

    # Prefer gemini-2.5-flash-preview-tts (standard generateContent AUDIO)
    models = ["gemini-2.5-flash-preview-tts"]
    last_err = None
    for model in models:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        prompt = (
            f"{style}\n"
            "Read ONLY the numbered Korean lines below in natural standard Seoul Korean. "
            "Do NOT read numbers or symbols. Leave a clear 1.3-second silent pause between each line:\n\n"
            + "\n\n".join(lines)
        )
        body = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {
                "responseModalities": ["AUDIO"],
                "speechConfig": {
                    "voiceConfig": {
                        "prebuiltVoiceConfig": {"voiceName": voice}
                    }
                },
            },
        }
        for attempt in range(3):
            req = urllib.request.Request(
                url,
                json.dumps(body, ensure_ascii=False).encode("utf-8"),
                {"Content-Type": "application/json", "x-goog-api-key": KEY},
            )
            try:
                with urllib.request.urlopen(req, timeout=180) as resp:
                    res = json.load(resp)
                parts = [
                    p["inlineData"]
                    for c in res.get("candidates", [])
                    for p in c.get("content", {}).get("parts", [])
                    if p.get("inlineData", {}).get("mimeType", "").lower().startswith("audio/")
                ]
                if not parts:
                    raise RuntimeError("No audio returned")
                pcm = b"".join(base64.b64decode(p["data"]) for p in parts)
                with wave.open(str(wav_path), "wb") as wf:
                    wf.setparams((1, 2, 24000, 0, "NONE", "not compressed"))
                    wf.writeframes(pcm)
                print(f"[OK] {tag} ({len(lines)} lines, {len(pcm)//48000:.1f}s)")
                time.sleep(1.5)
                return wav_path
            except Exception as e:
                last_err = e
                print(f"[RETRY {attempt+1}] {tag}: {e}")
                time.sleep(6 * (attempt + 1))
    raise RuntimeError(f"Failed {tag}: {last_err}")

def split_wav_clips(wav_path: Path, expected_count: int) -> list[np.ndarray]:
    with wave.open(str(wav_path), "rb") as wf:
        raw = np.frombuffer(wf.readframes(wf.getnframes()), dtype="<i2")
    if expected_count == 1:
        active = np.flatnonzero(np.abs(raw) > 180)
        a = max(0, active[0] - 1200) if len(active) else 0
        b = min(len(raw), active[-1] + 2400) if len(active) else len(raw)
        return [raw[a:b]]

    step = 240  # 10ms @ 24kHz
    frames = raw[: len(raw) // step * step].reshape(-1, step).astype(float)
    rms = np.sqrt((frames ** 2).mean(axis=1))
    thresh = max(65.0, min(260.0, float(np.percentile(rms, 88)) * 0.03))
    quiet = rms < thresh

    pauses = []
    for is_silent, run in itertools.groupby(enumerate(quiet), key=lambda p: p[1]):
        grp = list(run)
        if is_silent and grp[0][0] > 12 and grp[-1][0] < len(rms) - 12 and len(grp) >= 18:
            pauses.append((len(grp), (grp[0][0] + grp[-1][0]) // 2))

    if len(pauses) < expected_count - 1:
        # Relax threshold slightly
        quiet2 = rms < (thresh * 1.8)
        pauses = []
        for is_silent, run in itertools.groupby(enumerate(quiet2), key=lambda p: p[1]):
            grp = list(run)
            if is_silent and grp[0][0] > 10 and grp[-1][0] < len(rms) - 10 and len(grp) >= 14:
                pauses.append((len(grp), (grp[0][0] + grp[-1][0]) // 2))

    if len(pauses) < expected_count - 1:
        raise ValueError(f"{wav_path.name}: found {len(pauses)} pauses, need {expected_count - 1}")

    chosen = sorted(pos for _, pos in sorted(pauses, reverse=True)[: expected_count - 1])
    cuts = [0] + [p * step for p in chosen] + [len(raw)]
    clips = []
    for a, b in zip(cuts, cuts[1:]):
        seg = raw[a:b]
        seg_frames = seg[: len(seg) // step * step].reshape(-1, step).astype(float)
        seg_rms = np.sqrt((seg_frames ** 2).mean(axis=1))
        act = np.flatnonzero(seg_rms >= thresh)
        if len(act) < 8:
            raise ValueError(f"{wav_path.name}: empty segment detected")
        s = max(0, (act[0] - 5) * step)
        e = min(len(seg), (act[-1] + 9) * step)
        clips.append(seg[s:e])
    return clips

def save_wav(path: Path, samples: np.ndarray):
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as wf:
        wf.setparams((1, 2, 24000, 0, "NONE", "not compressed"))
        wf.writeframes(samples.astype("<i2").tobytes())

def save_mp3(path: Path, samples: np.ndarray):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp_wav = CACHE / "_tmp_enc.wav"
    save_wav(tmp_wav, samples)
    subprocess.run(
        [
            "ffmpeg", "-nostdin", "-v", "error", "-y",
            "-i", str(tmp_wav),
            "-af", "highpass=f=70,loudnorm=I=-17:TP=-1.5:LRA=8",
            "-ar", "24000", "-ac", "1", "-b:a", "96k",
            str(path),
        ],
        check=True,
    )

# ==============================================================================
# 1. ANI-DRAMA EP 01: 『ハナのソウル暮らし』 EP 01 「聖水洞の朝と初出勤」 (14 lines)
# ==============================================================================
ANI_LINES = [
    # Scene 1: Indoor Seongsu-dong Officetel
    (1, "hana", "드디어 오늘부터 서울 성수동 스튜디오 첫 출근!"),
    (2, "hana", "좋아, 늦지 않게 지금 바로 출발하자."),
    (3, "hana", "휴대폰, 지갑, 그리고 티머니 교통카드까지 챙겼어!"),
    (4, "hana", "잠깐만, 사원증을 가방에 넣었나?"),
    (5, "hana", "아, 다행이다! 앞주머니에 잘 있네. 다녀오겠습니다!"),
    # Scene 2: Outdoor Seongsu-dong Red-brick Street
    (6, "hana", "와, 성수동 아침 공기가 정말 상쾌하다."),
    (7, "hana", "출근 전에 저기 벽돌 카페에서 커피 한 잔 사 가야지."),
    # Scene 3: Outdoor/Semi-open Seongsu Cafe Window
    (8, "hana", "안녕하세요! 아이스 아메리카노 한 잔 테이크아웃이요."),
    (9, "barista", "네, 안녕하세요! 산미 없는 고소한 원두로 드릴까요?"),
    (10, "hana", "네, 고소한 맛으로 주세요!"),
    (11, "barista", "아이스 아메리카노 나왔습니다. 오늘도 좋은 하루 보내세요!"),
    (12, "hana", "감사합니다! 잘 마실게요."),
    # Scene 4: Seongsu Subway Station Concourse
    (13, "hana", "이제 성수역에서 지하철만 타면 금방 도착이야."),
    (14, "hana", "두근두근하지만, 서울 생활 첫날 힘내 보자!"),
]

# ==============================================================================
# 2. REAL-VOCA SAMPLE: 과일 (10 words + 10 natural Korean-context phrases)
# ==============================================================================
FRUITS_DATA = [
    ("01", "사과", "아침마다 아삭하고 달콤한 사과를 하나씩 먹어요."),
    ("02", "귤", "추운 겨울에는 따뜻한 방에서 귤을 까먹어요."),
    ("03", "딸기", "봄에 나오는 한국 딸기는 정말 달고 맛있어요."),
    ("04", "바나나", "출근하기 전에 바쁜 아침에는 바나나를 챙겨 먹어요."),
    ("05", "포도", "시원하게 냉장고에 넣어 둔 포도를 깨끗이 씻었어요."),
    ("06", "수박", "더운 여름날에는 시원한 수박이 최고예요."),
    ("07", "복숭아", "잘 익은 복숭아에서 달콤한 향기가 나요."),
    ("08", "배", "한국 배는 과즙이 많고 시원해서 선물로도 인기가 많아요."),
    ("09", "감", "가을이 되면 마트와 시장에 주황색 감이 많이 나와요."),
    ("10", "밤", "쌀쌀한 저녁에 따뜻한 군밤을 사서 나눠 먹었어요."),
]

# ==============================================================================
# 3. TRAVEL KOREAN ROLEPLAY SAMPLE: 성수동 K-드라마 촬영지 & 최애 생일카페 (8 turns)
# ==============================================================================
ROLEPLAY_TURNS = [
    ("01", "clerk", "어서 오세요! 주문 도와드릴까요? 오늘 아이돌 생일 컵홀더 이벤트도 진행 중이에요."),
    ("02", "customer", "안녕하세요! 아이스 바닐라라떼 한 잔 덜 달게 해 주시고, 생일 컵홀더 세트도 받을 수 있나요?"),
    ("03", "clerk", "네, 물론이죠! 음료 주문하시면 컵홀더랑 포토카드 특전을 같이 드려요. 매장에서 드시고 가시나요?"),
    ("04", "customer", "네, 먹고 갈게요! 혹시 드라마 주인공이 앉았던 창가 자리 지금 비어 있나요?"),
    ("05", "clerk", "마침 창가 쪽 두 자리 방금 비었어요! 포토존 옆이라 사진 찍기도 아주 좋으실 거예요."),
    ("06", "customer", "와, 정말 다행이네요! 디저트로 소금빵 하나도 같이 추가해 주세요."),
    ("07", "clerk", "바닐라라떼 덜 달게 한 잔, 소금빵 하나 맞으시죠? 결제는 카드로 도와드릴까요?"),
    ("08", "customer", "네, 여기 카드요! 진동벨 울리면 가지러 올게요. 감사합니다!"),
]

def main():
    # 1. Ani-Drama voices
    hana_items = [(n, txt) for n, spk, txt in ANI_LINES if spk == "hana"]
    barista_items = [(n, txt) for n, spk, txt in ANI_LINES if spk == "barista"]

    hana_wav = synth_batch(
        [t for _, t in hana_items],
        "Leda",
        "Bright, warm, natural 24-year-old woman speaking clean conversational Seoul Korean with cheerful everyday emotion.",
        "ani_ep01_hana_v1",
    )
    hana_clips = split_wav_clips(hana_wav, len(hana_items))
    ani_voice_dir = ROOT / "output" / "hana-ep01-voices"
    for (n, _), clip in zip(hana_items, hana_clips):
        save_wav(ani_voice_dir / f"voice-{n:02d}.wav", clip)

    barista_wav = synth_batch(
        [t for _, t in barista_items],
        "Puck",
        "Friendly, polite young Korean male barista in a trendy Seoul cafe speaking natural welcoming Seoul Korean.",
        "ani_ep01_barista_v1",
    )
    barista_clips = split_wav_clips(barista_wav, len(barista_items))
    for (n, _), clip in zip(barista_items, barista_clips):
        save_wav(ani_voice_dir / f"voice-{n:02d}.wav", clip)

    # 2. Real-Voca Fruits (10 words + 10 phrases)
    rv_words_wav = synth_batch(
        [w for _, w, _ in FRUITS_DATA],
        "Aoede",
        "Clear, warm standard Seoul Korean dictionary pronunciation by a female announcer.",
        "rv_fruits_words_ko_v1",
    )
    rv_word_clips = split_wav_clips(rv_words_wav, len(FRUITS_DATA))
    for (idx, _, _), clip in zip(FRUITS_DATA, rv_word_clips):
        save_mp3(ROOT / "public" / "audio" / "real-voca-ko" / f"fruits-{idx}-word.mp3", clip)

    rv_phrases_wav = synth_batch(
        [p for _, _, p in FRUITS_DATA],
        "Aoede",
        "Clear, natural everyday Seoul Korean example sentences spoken warmly at a comfortable learner pace.",
        "rv_fruits_phrases_ko_v1",
    )
    rv_phrase_clips = split_wav_clips(rv_phrases_wav, len(FRUITS_DATA))
    for (idx, _, _), clip in zip(FRUITS_DATA, rv_phrase_clips):
        save_mp3(ROOT / "public" / "audio" / "real-voca-ko" / f"fruits-{idx}-phrase.mp3", clip)

    # Keep sample takes separate from the Typecast recordings used in the app.
    (ROOT / "output" / "travel-samples" / "roleplay-ko").mkdir(parents=True, exist_ok=True)
    rp_female_wav = synth_batch(
        [t for _, _, t in ROLEPLAY_TURNS],
        "Leda",
        "Natural, lively conversational Seoul Korean in a trendy Seongsu-dong cafe. Expressive and clear.",
        "rp_seongsu_female_v1",
    )
    rp_female_clips = split_wav_clips(rp_female_wav, len(ROLEPLAY_TURNS))
    for (idx, _, _), clip in zip(ROLEPLAY_TURNS, rp_female_clips):
        save_mp3(ROOT / "output" / "travel-samples" / "roleplay-ko" / f"seongsu-ep01-t{idx}-female.mp3", clip)

    rp_male_wav = synth_batch(
        [t for _, _, t in ROLEPLAY_TURNS],
        "Puck",
        " Friendly, polite young Korean man speaking natural conversational Seoul Korean in a trendy cafe.",
        "rp_seongsu_male_v1",
    )
    rp_male_clips = split_wav_clips(rp_male_wav, len(ROLEPLAY_TURNS))
    for (idx, _, _), clip in zip(ROLEPLAY_TURNS, rp_male_clips):
        save_mp3(ROOT / "output" / "travel-samples" / "roleplay-ko" / f"seongsu-ep01-t{idx}-male.mp3", clip)

    print("ALL KOREAN AUDIO SAMPLES GENERATED SUCCESSFULLY!")

if __name__ == "__main__":
    main()
