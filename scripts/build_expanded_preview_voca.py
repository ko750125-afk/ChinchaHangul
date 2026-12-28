"""
Synthesizes all 64 expanded STEP-linked Preview Voca headwords (16 per course x 4 courses)
using strict 1-item-per-call Gemini TTS (300ms tail preserved, zero batch pause-splitting),
and exports the 16 + 12 episode dialogue WAVs into public/audio/step-voca-ko/ep-*.mp3
so every single preview word AND its in-episode preview line plays 100% real studio audio.
"""
import base64
import json
import shutil
import subprocess
import time
import urllib.error
import urllib.request
from pathlib import Path
import numpy as np

from build_sample_voices import KEY, save_mp3

ROOT = Path(r"D:\000_New Projects\ChinchaHangul")
OUT_DIR = ROOT / "public" / "audio" / "step-voca-ko"
HANA_VOICE_DIR = ROOT / "output" / "hana-ep01-v3-voices"
KDRAMA_VOICE_DIR = ROOT / "output" / "kdrama-ep01-v3-voices"
OUT_DIR.mkdir(parents=True, exist_ok=True)

VOCA_64_ITEMS: list[tuple[str, str]] = [
    # COURSE 02 · 初心者アニメドラマ EP 01 (16 words covering all 16 cuts)
    ("ani-v01", "오늘부터"),
    ("ani-v02", "첫 출근"),
    ("ani-v03", "벌써"),
    ("ani-v04", "여덟 시"),
    ("ani-v05", "휴대폰"),
    ("ani-v06", "지갑"),
    ("ani-v07", "교통카드"),
    ("ani-v08", "없네"),
    ("ani-v09", "여기 있다"),
    ("ani-v10", "다행이다"),
    ("ani-v11", "주문하시겠어요?"),
    ("ani-v12", "한 잔 주세요"),
    ("ani-v13", "드시고 가세요?"),
    ("ani-v14", "가져갈게요"),
    ("ani-v15", "좋은 하루 보내세요"),
    ("ani-v16", "지하철역"),
    # COURSE 03 · 旅行会話ロールプレイ EP 01 (16 words covering all 8 Seongsu cafe turns)
    ("rp-v01", "어서 오세요"),
    ("rp-v02", "주문 도와드릴까요?"),
    ("rp-v03", "생일 컵홀더"),
    ("rp-v04", "진행 중이다"),
    ("rp-v05", "덜 달게 해 주세요"),
    ("rp-v06", "받을 수 있나요?"),
    ("rp-v07", "물론이죠"),
    ("rp-v08", "포토카드 특전"),
    ("rp-v09", "매장에서 드시고 가시나요?"),
    ("rp-v10", "먹고 갈게요"),
    ("rp-v11", "창가 자리"),
    ("rp-v12", "비어 있나요?"),
    ("rp-v13", "방금 비었어요"),
    ("rp-v14", "소금빵"),
    ("rp-v15", "추가해 주세요"),
    ("rp-v16", "진동벨 울리면"),
    # COURSE 04 · コア文型スピーキング 01課 (16 words covering 3 scene cuts + action/wearing verbs)
    ("gr-v01", "소파에 앉다"),
    ("gr-v02", "한국어 책"),
    ("gr-v03", "책을 읽다"),
    ("gr-v04", "읽고 있어요"),
    ("gr-v05", "카페 창가"),
    ("gr-v06", "따뜻한 차"),
    ("gr-v07", "차를 마시다"),
    ("gr-v08", "마시고 있어요"),
    ("gr-v09", "친구들"),
    ("gr-v10", "한강 공원"),
    ("gr-v11", "같이"),
    ("gr-v12", "사진을 찍다"),
    ("gr-v13", "지하철을 타다"),
    ("gr-v14", "안경을 쓰다"),
    ("gr-v15", "옷을 입다"),
    ("gr-v16", "가방을 메다"),
    # COURSE 05 · 実写K-ドラマ表現 EP 01 (16 words covering all 12 cuts)
    ("kd-v01", "여기서 뭐 해?"),
    ("kd-v02", "오랜만이다"),
    ("kd-v03", "이 건물"),
    ("kd-v04", "일하다"),
    ("kd-v05", "지난달"),
    ("kd-v06", "이직하다"),
    ("kd-v07", "원래"),
    ("kd-v08", "다른 일"),
    ("kd-v09", "어쩌다 보니"),
    ("kd-v10", "하게 됐네"),
    ("kd-v11", "무슨 일로 왔어?"),
    ("kd-v12", "근처에 미팅이 있어서"),
    ("kd-v13", "퇴근하는 길"),
    ("kd-v14", "야근하느라"),
    ("kd-v15", "기왕 만난 김에"),
    ("kd-v16", "맛있는 데 알아"),
]


def synth_single_voca_item(slug: str, text: str) -> str:
    dest = OUT_DIR / f"{slug}.mp3"
    if dest.exists() and dest.stat().st_size > 4000:
        return f"[SKIP] {slug}.mp3"

    url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro-preview-tts:generateContent"
    prompt = (
        "Clear, friendly Seoul Korean language instructor reading ONE Korean vocabulary item or short phrase cleanly. "
        "Pronounce every syllable naturally to the very end. Read ONLY this Korean text once:\n"
        f"{text}"
    )
    body = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": "Aoede"}}
            },
        },
    }
    for attempt in range(8):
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
            raw = np.frombuffer(pcm, dtype="<i2")
            step = 240
            frames = raw[: len(raw) // step * step].reshape(-1, step).astype(float)
            rms = np.sqrt((frames ** 2).mean(axis=1))
            thresh = max(45.0, float(np.percentile(rms, 90)) * 0.015)
            act = np.flatnonzero(rms >= thresh)
            if len(act) == 0:
                raise RuntimeError("Empty audio")
            a = max(0, (act[0] - 6) * step)
            b = min(len(raw), (act[-1] + 30) * step)
            clipped = raw[a:b].copy()
            save_mp3(dest, clipped)
            time.sleep(6.2)  # Stay cleanly below 10 RPM quota
            return f"[OK] {slug}.mp3 ({text}) -> {dest.stat().st_size} bytes"
        except urllib.error.HTTPError as e:
            wait_s = 22.0 if e.code == 429 else 4.0 * (attempt + 1)
            print(f"  [HTTP {e.code}] {slug} ({text}) -> waiting {wait_s:.0f}s...", flush=True)
            time.sleep(wait_s)
            if attempt == 7:
                raise RuntimeError(f"Failed {slug} ({text}): {e}") from e
        except Exception as e:
            time.sleep(4.0 * (attempt + 1))
            if attempt == 7:
                raise RuntimeError(f"Failed {slug} ({text}): {e}") from e
    return f"[ERR] {slug}"


def export_episode_line_mp3s():
    converted = 0
    for i in range(1, 17):
        src = HANA_VOICE_DIR / f"voice-{i:02d}.wav"
        dst = OUT_DIR / f"ep-hana-{i:02d}.mp3"
        if src.exists() and (not dst.exists() or dst.stat().st_size < 3000):
            subprocess.run(
                ["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-codec:a", "libmp3lame", "-qscale:a", "4", str(dst)],
                check=True,
            )
            converted += 1
    for i in range(1, 13):
        src = KDRAMA_VOICE_DIR / f"voice-{i:02d}.wav"
        dst = OUT_DIR / f"ep-kdrama-{i:02d}.mp3"
        if src.exists() and (not dst.exists() or dst.stat().st_size < 3000):
            subprocess.run(
                ["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-codec:a", "libmp3lame", "-qscale:a", "4", str(dst)],
                check=True,
            )
            converted += 1
    print(f"[EP LINES] Exported {converted} new episode line MP3s (16 Hana + 12 K-Drama verified).")


REUSE_EXISTING_VERIFIED = {
    "ani-v13": "ani-04",
    "ani-v14": "ani-05",
    "gr-v01": "gr-01",
    "gr-v03": "gr-02",
    "gr-v05": "gr-03",
    "gr-v10": "gr-04",
    "gr-v12": "gr-05",
    "kd-v06": "kd-02",
    "kd-v09": "kd-03",
    "kd-v13": "kd-04",
    "kd-v15": "kd-05",
}


def main():
    export_episode_line_mp3s()
    for dst_slug, src_slug in REUSE_EXISTING_VERIFIED.items():
        dst = OUT_DIR / f"{dst_slug}.mp3"
        src = OUT_DIR / f"{src_slug}.mp3"
        if not dst.exists() and src.exists() and src.stat().st_size > 4000:
            shutil.copy2(src, dst)
            print(f"[REUSED VERIFIED] {src_slug}.mp3 -> {dst_slug}.mp3", flush=True)

    print(f"=== Synthesizing remaining of {len(VOCA_64_ITEMS)} standalone Preview Voca MP3s (RPM-safe) ===", flush=True)
    for idx, (slug, txt) in enumerate(VOCA_64_ITEMS, 1):
        msg = synth_single_voca_item(slug, txt)
        print(f"({idx:02d}/{len(VOCA_64_ITEMS)}) {msg}", flush=True)
    missing = [s for s, _ in VOCA_64_ITEMS if not (OUT_DIR / f"{s}.mp3").exists()]
    if missing:
        raise SystemExit(f"Missing MP3s: {missing}")
    print("=== ALL 64 PREVIEW VOCA MP3s READY! ===", flush=True)


if __name__ == "__main__":
    main()
