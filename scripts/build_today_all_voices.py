# -*- coding: utf-8 -*-
"""
Bulletproof 8-Model Gemini Korean Audio Synthesizer for Real-Voca (360 clips) + Beginner Lab (133 clips = 493 total):
- Reuses exact verified Korean clips from scripts/lesson-voices.json (public/voice/*.mp3) if available.
- Rotates across:
  1) Gemini Omni Interactions API (/v1beta/interactions, Aoede ko-KR):
     - gemini-omni-1.2-flash
     - gemini-omni-1.1-flash
     - gemini-omni-flash-preview
  2) Gemini Dedicated TTS API (/v1beta/models/*:generateContent, Aoede):
     - gemini-3.1-flash-tts-preview
     - gemini-3.8-flash-tts
     - gemini-3.8-flash-lite-tts
     - gemini-2.5-pro-preview-tts
     - gemini-2.5-flash-preview-tts
- If all 8 models hit temporary/daily 429 quota simultaneously, waits cleanly in 90s intervals until quota unlocks
  (per user instruction: wait until quota unlocks and resume automatically to 100% completion).
"""
import base64
import concurrent.futures
import io
import json
import re
import shutil
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path
import numpy as np

from real_voca_18_spec import REAL_VOCA_18_TOPICS

ROOT = Path(r"D:\000_New Projects\ChinchaHangul")
RV_OUT = ROOT / "public" / "audio" / "real-voca-ko"
BEG_OUT = ROOT / "public" / "audio" / "beginner-ko"
TMP_DIR = ROOT / "output" / "tts-cache"
RV_OUT.mkdir(parents=True, exist_ok=True)
BEG_OUT.mkdir(parents=True, exist_ok=True)
TMP_DIR.mkdir(parents=True, exist_ok=True)


def load_api_key() -> str:
    env_path = Path(r"D:\000_New Projects\nobinobi_kr\.env.local")
    for line in env_path.read_text(encoding="utf-8-sig").splitlines():
        k, sep, v = line.partition("=")
        if sep and k.strip() == "GEMINI_API_KEY":
            return v.strip().strip('"').strip("'")
    raise RuntimeError("Missing GEMINI_API_KEY")


KEY = load_api_key()

OMNI_MODELS = [
    "gemini-omni-1.2-flash",
    "gemini-omni-1.1-flash",
    "gemini-omni-flash-preview",
]

FAST_TTS_MODELS = [
    "gemini-3.8-flash-tts",
    "gemini-3.1-flash-tts-preview",
    "gemini-3.8-flash-lite-tts",
    "gemini-2.5-pro-preview-tts",
]

# Fast 1.8s dedicated 3.x TTS models first (350 fresh RPD), Omni (40 RPD) as reserve fallback
ALL_BACKENDS = [("tts", m) for m in FAST_TTS_MODELS] + [("omni", m) for m in OMNI_MODELS]


def pick_available_backends() -> list[tuple[str, str]]:
    global _rr_idx
    now = time.time()
    with _cooldown_lock:
        fast_avail = [("tts", m) for m in FAST_TTS_MODELS if _cooldown_until.get(m, 0.0) <= now]
        if fast_avail:
            start = _rr_idx % len(fast_avail)
            _rr_idx += 1
            return fast_avail[start:] + fast_avail[:start]
        omni_avail = [("omni", m) for m in OMNI_MODELS if _cooldown_until.get(m, 0.0) <= now]
        if omni_avail:
            start = _rr_idx % len(omni_avail)
            _rr_idx += 1
            return omni_avail[start:] + omni_avail[:start]
        return []


_cooldown_lock = threading.Lock()
_cooldown_until: dict[str, float] = {}
_rr_idx = 0


def mark_cooldown(model: str, err_body: str):
    delay_s = 65.0
    m = re.search(r'"retryDelay":\s*"(\d+)s"', err_body)
    if m:
        # Cap single sleep check at 180s so we re-probe promptly around quota reset
        delay_s = min(float(m.group(1)) + 3.0, 300.0)
    elif "per_day" in err_body or "PerDay" in err_body:
        delay_s = 300.0
    with _cooldown_lock:
        _cooldown_until[model] = time.time() + delay_s


def decode_bytes_to_pcm24k(raw_bytes: bytes, mime: str) -> tuple[np.ndarray, int]:
    ml = mime.lower()
    if "mp4" in ml or "webm" in ml or "mpeg" in ml or "ogg" in ml:
        out = subprocess.check_output(
            [
                "ffmpeg", "-nostdin", "-v", "error",
                "-i", "pipe:0",
                "-vn", "-ac", "1", "-ar", "24000", "-f", "s16le", "pipe:1",
            ],
            input=raw_bytes,
        )
        return np.frombuffer(out, dtype="<i2"), 24000

    if raw_bytes[:4] == b"RIFF" or "wav" in ml:
        with wave.open(io.BytesIO(raw_bytes), "rb") as wf:
            sr = wf.getframerate()
            ch = wf.getnchannels()
            sw = wf.getsampwidth()
            frames = wf.readframes(wf.getnframes())
        samples = np.frombuffer(frames, dtype="<i2") if sw == 2 else (np.frombuffer(frames, dtype="<i4") >> 16).astype("<i2")
        if ch > 1:
            samples = samples.reshape(-1, ch)[:, 0]
        return samples, sr

    sr = 24000
    m = re.search(r"rate=(\d+)", mime)
    if m:
        sr = int(m.group(1))
    return np.frombuffer(raw_bytes, dtype="<i2"), sr


def trim_and_encode_mp3(samples: np.ndarray, sr: int, dest: Path):
    step = max(1, sr // 100)
    n_frames = len(samples) // step
    if n_frames < 4:
        raise ValueError("Audio too short")
    frames = samples[: n_frames * step].reshape(-1, step).astype(float)
    rms = np.sqrt((frames ** 2).mean(axis=1))
    p90 = float(np.percentile(rms, 90))
    if p90 < 40.0:
        raise ValueError("Silent audio")
    thresh = max(35.0, p90 * 0.015)
    act = np.flatnonzero(rms >= thresh)
    if len(act) == 0:
        raise ValueError("No active voice")
    a = max(0, (act[0] - 6) * step)
    b = min(len(samples), (act[-1] + 30) * step)
    clipped = samples[a:b].copy()

    tmp_wav = TMP_DIR / f"_enc_{threading.get_ident()}_{dest.stem}.wav"
    with wave.open(str(tmp_wav), "wb") as wf:
        wf.setparams((1, 2, sr, 0, "NONE", "not compressed"))
        wf.writeframes(clipped.astype("<i2").tobytes())

    dest.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg", "-nostdin", "-v", "error", "-y",
            "-i", str(tmp_wav),
            "-af", "highpass=f=65,loudnorm=I=-17:TP=-1.5:LRA=8",
            "-ar", "24000", "-ac", "1", "-b:a", "96k",
            str(dest),
        ],
        check=True,
    )
    try:
        tmp_wav.unlink()
    except OSError:
        pass


def call_omni_audio(model: str, clean_ko: str) -> tuple[bytes, str]:
    url = "https://generativelanguage.googleapis.com/v1beta/interactions"
    payload = {
        "model": model,
        "response_modalities": ["audio"],
        "generation_config": {
            "speech_config": [{"language": "ko-KR", "voice": "Aoede"}]
        },
        "input": (
            "Read aloud in Korean voice audio ONLY the exact Korean text in quotes below, "
            f"once, with zero extra words:\n\"{clean_ko}\""
        ),
    }
    req = urllib.request.Request(
        url,
        json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        {"Content-Type": "application/json", "x-goog-api-key": KEY},
    )
    with urllib.request.urlopen(req, timeout=90) as resp:
        res = json.load(resp)
    for st in res.get("steps", []):
        for c in st.get("content", []):
            if isinstance(c, dict) and "data" in c:
                return base64.b64decode(c["data"]), c.get("mime_type", "video/mp4")
    for out in res.get("outputs", []):
        if isinstance(out, dict) and "data" in out:
            return base64.b64decode(out["data"]), out.get("mime_type", "audio/wav")
    raise ValueError("No audio data in Omni interaction response")


def call_tts_audio(model: str, clean_ko: str) -> tuple[bytes, str]:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    text_payload = (
        f"다음 한국어만 자연스럽고 또렷한 표준 서울 발음으로 한 번 읽어 주세요:\n{clean_ko}"
        if "2.5-" in model
        else clean_ko
    )
    body = {
        "contents": [{"parts": [{"text": text_payload}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": "Aoede"}}
            },
        },
    }
    req = urllib.request.Request(
        url,
        json.dumps(body, ensure_ascii=False).encode("utf-8"),
        {"Content-Type": "application/json", "x-goog-api-key": KEY},
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        res = json.load(resp)
    parts = [
        p["inlineData"]
        for c in res.get("candidates", [])
        for p in c.get("content", {}).get("parts", [])
        if p.get("inlineData", {}).get("mimeType", "").lower().startswith("audio/")
    ]
    if not parts:
        raise ValueError("No audio inlineData")
    return b"".join(base64.b64decode(p["data"]) for p in parts), parts[0]["mimeType"]


def synth_one(dest: Path, korean_text: str) -> str:
    if dest.exists() and dest.stat().st_size > 2800:
        return f"[SKIP] {dest.name}"

    clean_ko = korean_text.replace(" / ", ", ").strip()
    if len(clean_ko) == 1:
        clean_ko = f"{clean_ko}."

    while True:
        backends = pick_available_backends()
        if not backends:
            print(f"  [QUOTA WAIT] All 8 Gemini audio models cooling down; waiting 90s to resume {dest.name}...", flush=True)
            time.sleep(90.0)
            continue

        for kind, model in backends:
            try:
                if kind == "omni":
                    raw, mime = call_omni_audio(model, clean_ko)
                else:
                    raw, mime = call_tts_audio(model, clean_ko)
                if len(raw) < 1200:
                    continue
                samples, sr = decode_bytes_to_pcm24k(raw, mime)
                trim_and_encode_mp3(samples, sr, dest)
                time.sleep(1.0)
                return f"[OK] {dest.name} ({clean_ko}) via {model}"
            except urllib.error.HTTPError as e:
                err_body = ""
                try:
                    err_body = e.read().decode("utf-8", errors="ignore")
                except Exception:
                    pass
                if e.code == 429:
                    mark_cooldown(model, err_body)
                    continue
                time.sleep(1.5)
            except Exception as e:
                print(f"  [WARN] {model} on {dest.name}: {e}", flush=True)
                time.sleep(1.5)

        time.sleep(15.0)


def extract_beginner_jobs() -> list[tuple[Path, str]]:
    ts_path = ROOT / "src" / "nobinobi" / "modules" / "beginner-lab" / "beginner-curriculum.ts"
    ts_txt = ts_path.read_text(encoding="utf-8")
    jobs_map: dict[str, str] = {}
    for m in re.finditer(r"\{\s*ko:\s*'([^']+)'[^\n}]*audioSrc:\s*'(/audio/beginner-ko/[^']+)'", ts_txt):
        jobs_map.setdefault(m.group(2), m.group(1))
    for m in re.finditer(r"audioSrc:\s*'(/audio/beginner-ko/[^']+)',\s*spokenKo:\s*'([^']+)'", ts_txt):
        jobs_map.setdefault(m.group(1), m.group(2))
    for m in re.finditer(r"\{\s*glyph:\s*'([^']+)'[^\n}]*audioSrc:\s*'(/audio/beginner-ko/[^']+)'", ts_txt):
        jobs_map.setdefault(m.group(2), m.group(1))
    return [(BEG_OUT / src.split("/")[-1], ko) for src, ko in sorted(jobs_map.items())]


def main():
    lv_path = ROOT / "scripts" / "lesson-voices.json"
    lv_map = json.loads(lv_path.read_text(encoding="utf-8")) if lv_path.exists() else {}

    jobs: list[tuple[Path, str]] = []
    jobs.extend(extract_beginner_jobs())
    for topic in REAL_VOCA_18_TOPICS:
        tid = topic["id"]
        for idx, it in enumerate(topic["items"], 1):
            jobs.append((RV_OUT / f"{tid}-{idx:02d}-word.mp3", it[0]))
            jobs.append((RV_OUT / f"{tid}-{idx:02d}-phrase.mp3", it[4]))

    # Reuse exact verified Korean recordings from public/voice/ where available
    reused = 0
    for dest, ko in jobs:
        if dest.exists() and dest.stat().st_size > 2800:
            continue
        if ko in lv_map:
            for k in lv_map[ko].get("keys", []):
                cand = ROOT / "public" / "voice" / f"{k}.mp3"
                if cand.exists() and cand.stat().st_size > 3000:
                    shutil.copy2(cand, dest)
                    reused += 1
                    break
    if reused:
        print(f"[REUSED] Copied {reused} exact verified Korean MP3s from public/voice/", flush=True)

    todo = [(d, t) for d, t in jobs if not (d.exists() and d.stat().st_size > 2800)]
    print(f"Total audio targets: {len(jobs)} | Already ready: {len(jobs) - len(todo)} | Remaining: {len(todo)}", flush=True)

    done_count = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        futs = {pool.submit(synth_one, d, t): (d, t) for d, t in todo}
        for fut in concurrent.futures.as_completed(futs):
            msg = fut.result()
            done_count += 1
            if done_count % 5 == 0 or done_count == len(todo) or done_count <= 3:
                print(f"({done_count}/{len(todo)}) {msg}", flush=True)

    missing = [str(d) for d, _ in jobs if not (d.exists() and d.stat().st_size > 2800)]
    if missing:
        raise SystemExit(f"Missing {len(missing)} MP3s")
    print(f"=== ALL {len(jobs)} KOREAN STUDIO MP3s 100% READY! ===", flush=True)


if __name__ == "__main__":
    main()
