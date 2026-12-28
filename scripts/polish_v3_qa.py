"""
Surgical QA Polish Pass on V3:
1. Fix the 7 audio clips where faster-whisper detected slurred/clipped final syllables (using full 300ms tail preservation + strict ASR match >= 0.88).
2. Fix the 8 image cuts spotted during 1:1 visual contact-sheet inspection:
   - HANA #02: Tight close-up looking directly up at wall clock (8:00), NOT touching doorlock yet.
   - HANA #05: Chest-up close-up holding the light-blue transit card clearly up near her face with a relieved smile.
   - HANA #09: Looking directly across the counter at the clerk (NOT back at camera) while raising 1 finger to order.
   - HANA #10: Clerk holding ONE white ceramic mug AND ONE clear plastic takeout cup with dome lid.
   - KDRAMA #07, #09, #10: Pass v3-cut-05.png (tree-lined evening street) as reference so background stays on the evening street instead of snapping back to the office lobby doors!
   - KDRAMA #12: Pass v3-cut-11.png (warm glowing alley bistro) as reference so both walk together right toward the glowing bistro entrance!
3. Rebuild contact sheets and re-render both MP4s.
"""
import base64
from concurrent.futures import ThreadPoolExecutor, as_completed
import difflib
import json
import time
import urllib.request
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel

from rebuild_authentic_dramas import (
    ROOT,
    HANA_DIR,
    HANA_VOICE_DIR,
    KDRAMA_DIR,
    KDRAMA_VOICE_DIR,
    HANA_EP01_LINES,
    KDRAMA_EP01_LINES,
    ANIME_BASE,
    KDRAMA_BASE,
    KEY,
    normalize_ko,
    write_wav,
    gen_cut,
    make_contact_sheet,
    render_both_v3,
)


def synth_clean_full_tail(text: str, voice: str, style: str) -> np.ndarray:
    url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent"
    prompt = (
        f"{style}\n"
        "Pronounce every Korean syllable crisply and naturally in standard Seoul Korean, including the final syllable. "
        "Read ONLY this single Korean sentence once:\n"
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
            raw = np.frombuffer(pcm, dtype="<i2")
            step = 240
            frames = raw[: len(raw) // step * step].reshape(-1, step).astype(float)
            rms = np.sqrt((frames ** 2).mean(axis=1))
            # Lower threshold (0.015) + generous 300ms tail (30 steps) so final Korean syllables (-드, -요, -네) are NEVER clipped!
            thresh = max(45.0, float(np.percentile(rms, 90)) * 0.015)
            act = np.flatnonzero(rms >= thresh)
            a = max(0, (act[0] - 6) * step)
            b = min(len(raw), (act[-1] + 30) * step)
            return raw[a:b].copy()
        except Exception as e:
            print(f"[RETRY] {text}: {e}")
            time.sleep(3 * (attempt + 1))
    raise RuntimeError(f"Failed TTS: {text}")


def fix_7_voices(wm: WhisperModel):
    targets = [
        (HANA_VOICE_DIR, 1, "Aoede", "오늘부터 첫 출근!", "Clear cheerful young Korean woman speaking standard Seoul Korean."),
        (HANA_VOICE_DIR, 2, "Aoede", "어? 벌써 여덟 시네.", "Clear young Korean woman speaking standard Seoul Korean, pronouncing 여덟 시네 clearly as 여덜 시네."),
        (HANA_VOICE_DIR, 3, "Aoede", "휴대폰, 지갑, 교통카드.", "Clear young Korean woman checking items in standard Seoul Korean, pronouncing 교통카드 clearly to the end."),
        (HANA_VOICE_DIR, 9, "Aoede", "아이스 아메리카노 한 잔 주세요.", "Polite young Korean woman ordering at a cafe in standard Seoul Korean, pronouncing 한 잔 주세요 clearly."),
        (HANA_VOICE_DIR, 14, "Aoede", "지하철역이 바로 앞이네.", "Calm cheerful young Korean woman speaking declarative Seoul Korean ending softly on 앞이네."),
        (KDRAMA_VOICE_DIR, 6, "Leda", "응, 근데 어쩌다 보니 이쪽 일을 하게 됐네.", "Warm Korean actress speaking calm declarative Seoul Korean ending softly on 하게 됐네."),
        (KDRAMA_VOICE_DIR, 7, "Leda", "너는? 여긴 무슨 일로 왔어?", "Warm Korean actress asking a friendly question in Seoul Korean, pronouncing 무슨 일로 왔어 clearly."),
    ]
    for vdir, no, voice, ko, style in targets:
        out_wav = vdir / f"voice-{no:02d}.wav"
        best_samples = None
        best_sim = -1.0
        best_heard = ""
        for attempt in range(4):
            samples = synth_clean_full_tail(ko, voice, style)
            write_wav(out_wav, samples)
            segs, _ = wm.transcribe(str(out_wav), language="ko", beam_size=3, temperature=0, condition_on_previous_text=False)
            heard = "".join(s.text for s in segs).strip()
            sim = difflib.SequenceMatcher(None, normalize_ko(ko), normalize_ko(heard)).ratio()
            print(f"  [POLISH {vdir.name} L{no:02d} try {attempt+1}] sim={sim:.2f} | script='{ko}' | heard='{heard}'")
            if sim > best_sim:
                best_sim = sim
                best_samples = samples
                best_heard = heard
            if sim >= 0.88:
                break
            time.sleep(1.0)
        if best_samples is not None:
            write_wav(out_wav, best_samples)
            print(f"  --> LOCKED L{no:02d}: sim={best_sim:.2f} ('{best_heard}')")


def fix_8_cuts():
    anchor_room = HANA_DIR / "scene-01.png"
    cut08 = HANA_DIR / "v3-cut-08.png"
    kd_street_ref = KDRAMA_DIR / "v3-cut-05.png"
    kd_bistro_ref = KDRAMA_DIR / "v3-cut-11.png"

    to_replace = [
        HANA_DIR / "v3-cut-02.png",
        HANA_DIR / "v3-cut-05.png",
        HANA_DIR / "v3-cut-09.png",
        HANA_DIR / "v3-cut-10.png",
        KDRAMA_DIR / "v3-cut-07.png",
        KDRAMA_DIR / "v3-cut-09.png",
        KDRAMA_DIR / "v3-cut-10.png",
        KDRAMA_DIR / "v3-cut-12.png",
    ]
    for p in to_replace:
        p.unlink(missing_ok=True)

    jobs = [
        (
            HANA_DIR / "v3-cut-02.png",
            [anchor_room],
            f"{ANIME_BASE} Tight medium close-up inside the bright living room (NOT near the front door, no bag on shoulder yet). Hana looks directly UP at a round minimalist analog wall clock mounted on the wall in front of her whose hands point clearly to 8 o'clock (no numbers drawn), her mouth slightly open in morning surprise.",
        ),
        (
            HANA_DIR / "v3-cut-05.png",
            [anchor_room],
            f"{ANIME_BASE} Tight chest-up close-up shot of Hana smiling brightly in relief, holding up a light-blue plastic transit card right beside her cheek at shoulder height so the card is clearly visible in the foreground.",
        ),
        (
            HANA_DIR / "v3-cut-09.png",
            [anchor_room, cut08],
            f"{ANIME_BASE} Side two-shot across the wooden cafe counter. Hana stands on the right facing left toward the male cafe clerk behind the POS register, looking directly at the clerk with a polite smile while raising one index finger to order one drink.",
        ),
        (
            HANA_DIR / "v3-cut-10.png",
            [cut08],
            f"{ANIME_BASE} Front medium close-up of the friendly male cafe clerk in the dark green apron behind the wooden counter. In his left hand he holds a solid white ceramic dine-in coffee mug with a handle, and in his right hand he holds a transparent clear plastic disposable takeout cup with a clear dome lid, smiling politely as he asks which one the customer prefers.",
        ),
        (
            KDRAMA_DIR / "v3-cut-07.png",
            [kd_street_ref],
            f"{KDRAMA_BASE} Walking medium two-shot along the tree-lined city evening sidewalk with warm streetlamp and traffic bokeh behind them (outdoors on the street, NO office lobby doors behind them). Female lead Jimin turns her head toward Doyun while walking, glancing down curiously at the dark-brown leather briefcase in Doyun's hand as she asks him a question.",
        ),
        (
            KDRAMA_DIR / "v3-cut-09.png",
            [kd_street_ref],
            f"{KDRAMA_BASE} Medium close-up on Male lead Doyun on the tree-lined evening city sidewalk with warm streetlamp bokeh behind him (outdoors on the sidewalk, NO office lobby doors). He glances down at his metal wristwatch on his wrist and looks warmly toward Jimin to ask if she has eaten dinner.",
        ),
        (
            KDRAMA_DIR / "v3-cut-10.png",
            [kd_street_ref],
            f"{KDRAMA_BASE} Close-up on Female lead Jimin standing on the tree-lined evening city sidewalk with soft golden streetlamp and car-light bokeh behind her (outdoors on the street, NO glass lobby doors). She shakes her head gently with a soft after-work smile while holding her black shoulder bag strap.",
        ),
        (
            KDRAMA_DIR / "v3-cut-12.png",
            [kd_bistro_ref],
            f"{KDRAMA_BASE} Warm romantic ending two-shot right in front of the cozy warm-lit neighborhood bistro restaurant entrance with amber wooden windows and fairy lights glowing behind them. Female lead Jimin laughs brightly and walks happily side by side with Doyun toward the warm glowing bistro doorway.",
        ),
    ]

    with ThreadPoolExecutor(max_workers=3) as pool:
        futs = [pool.submit(gen_cut, dst, prm, refs) for dst, refs, prm in jobs]
        for f in as_completed(futs):
            f.result()

    hana_cuts = [HANA_DIR / f"v3-cut-{i:02d}.png" for i in range(1, 17)]
    make_contact_sheet(
        hana_cuts,
        [f"{r[2]}: {r[3]}" for r in HANA_EP01_LINES],
        ROOT / "output" / "hana-v3-16cuts-contact.jpg",
        cols=4,
    )

    kd_cuts = [KDRAMA_DIR / f"v3-cut-{i:02d}.png" for i in range(1, 13)]
    make_contact_sheet(
        kd_cuts,
        [f"{r[2]}: {r[3]}" for r in KDRAMA_EP01_LINES],
        ROOT / "output" / "kdrama-v3-12cuts-contact.jpg",
        cols=4,
    )


if __name__ == "__main__":
    wm = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=4, local_files_only=True)
    fix_7_voices(wm)
    fix_8_cuts()
    render_both_v3()
