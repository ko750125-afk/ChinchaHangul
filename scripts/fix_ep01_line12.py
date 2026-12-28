# -*- coding: utf-8 -*-
"""
Re-synthesize ONLY EP01 Line 12 ("아이스 아메리카노 나왔습니다!") with male clerk voice (Puck),
verify with faster-whisper, update step-linked voca MP3s (ani-v15.mp3 = "나왔습니다", ep-hana-12.mp3),
and re-render public/ani-drama/hana-ep01/video.mp4 + episode.json with frame-locked timings & pronunciation rubies.
"""
import base64
import difflib
import io
import json
import math
import re
import subprocess
import time
import urllib.request
import wave
from pathlib import Path
import numpy as np
from PIL import Image
from faster_whisper import WhisperModel

from build_today_all_voices import KEY, FAST_TTS_MODELS, decode_bytes_to_pcm24k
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
from rebuild_authentic_dramas import HANA_EP01_LINES

ROOT = Path(r"D:\000_New Projects\ChinchaHangul")
HANA_DIR = ROOT / "public" / "ani-drama" / "hana-ep01"
HANA_VOICE_DIR = ROOT / "output" / "hana-ep01-v3-voices"
STEP_VOCA_DIR = ROOT / "public" / "audio" / "step-voca-ko"
SR = 24000
FPS = 25


def normalize_ko(s: str) -> str:
    return re.sub(r"[^가-힣0-9]", "", s)


def synth_clean_clip(text: str, voice_name: str) -> np.ndarray:
    for model in FAST_TTS_MODELS:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        prompt = (
            f"다음 한국어만 자연스럽고 또렷한 표준 서울 발음으로 한 번 읽어 주세요:\n{text}"
            if "2.5-pro" in model
            else text
        )
        body = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {
                "responseModalities": ["AUDIO"],
                "speechConfig": {
                    "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice_name}}
                },
            },
        }
        req = urllib.request.Request(
            url,
            json.dumps(body).encode("utf-8"),
            {"Content-Type": "application/json", "x-goog-api-key": KEY},
        )
        try:
            with urllib.request.urlopen(req, timeout=35) as resp:
                data = json.load(resp)
            part = data["candidates"][0]["content"]["parts"][0]["inlineData"]
            raw_bytes = base64.b64decode(part["data"])
            mime = part.get("mimeType", "audio/l16; rate=24000")
            samples, sr = decode_bytes_to_pcm24k(raw_bytes, mime)
            if sr != SR:
                # resample cleanly to 24000 via linear interp
                target_len = int(round(len(samples) * SR / sr))
                samples = np.interp(
                    np.linspace(0, len(samples) - 1, target_len),
                    np.arange(len(samples)),
                    samples.astype(np.float64),
                ).astype("<i2")

            step = SR // 100
            frames = samples[: len(samples) // step * step].reshape(-1, step).astype(float)
            rms = np.sqrt((frames ** 2).mean(axis=1))
            p90 = float(np.percentile(rms, 90))
            thresh = max(35.0, p90 * 0.015)
            act = np.flatnonzero(rms >= thresh)
            if len(act) < 6:
                continue
            a = max(0, (act[0] - 6) * step)
            b = min(len(samples), (act[-1] + 30) * step)
            return samples[a:b].copy()
        except Exception as e:
            print(f"[WARN] {model} failed for '{text}': {e}")
            time.sleep(1.0)
    raise RuntimeError(f"All TTS models failed for: {text}")


def save_wav(path: Path, samples: np.ndarray):
    with wave.open(str(path), "wb") as wf:
        wf.setparams((1, 2, SR, 0, "NONE", "not compressed"))
        wf.writeframes(samples.astype("<i2").tobytes())


def save_loudnorm_mp3(path: Path, wav_src: Path):
    subprocess.run(
        [
            "ffmpeg", "-y", "-nostdin", "-v", "error",
            "-i", str(wav_src),
            "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
            "-ar", "24000", "-ac", "1", "-b:a", "64k",
            str(path),
        ],
        check=True,
    )


def main():
    wm = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=4, local_files_only=True)

    # 1) Synthesize & verify Line 12 ("아이스 아메리카노 나왔습니다!") with male clerk voice Puck
    target_l12 = "아이스 아메리카노 나왔습니다!"
    wav_l12 = HANA_VOICE_DIR / "voice-12.wav"
    for attempt in range(4):
        samples = synth_clean_clip(target_l12, "Puck")
        save_wav(wav_l12, samples)
        segs, _ = wm.transcribe(str(wav_l12), language="ko", beam_size=3, temperature=0)
        heard = "".join(s.text for s in segs).strip()
        sim = difflib.SequenceMatcher(None, normalize_ko(target_l12), normalize_ko(heard)).ratio()
        dur = len(samples) / SR
        print(f"[LINE 12 TRY {attempt+1}] dur={dur:.2f}s sim={sim:.2f} heard='{heard}'")
        if sim >= 0.80 and 1.1 <= dur <= 4.5:
            break
    else:
        raise RuntimeError("Whisper verification failed for Line 12!")

    # Also update ep-hana-12.mp3 & ani-v15.mp3 ("나왔습니다")
    save_loudnorm_mp3(STEP_VOCA_DIR / "ep-hana-12.mp3", wav_l12)

    tmp_v15 = HANA_VOICE_DIR / "_tmp_ani_v15.wav"
    for attempt in range(3):
        s_v15 = synth_clean_clip("나왔습니다", "Aoede")
        save_wav(tmp_v15, s_v15)
        segs, _ = wm.transcribe(str(tmp_v15), language="ko", beam_size=3, temperature=0)
        heard = "".join(s.text for s in segs).strip()
        sim = difflib.SequenceMatcher(None, "나왔습니다", normalize_ko(heard)).ratio()
        print(f"[ANI-V15 TRY {attempt+1}] sim={sim:.2f} heard='{heard}'")
        if sim >= 0.75:
            break
    save_loudnorm_mp3(STEP_VOCA_DIR / "ani-v15.mp3", tmp_v15)
    tmp_v15.unlink(missing_ok=True)

    # 2) Re-render hana-ep01/video.mp4 & episode.json (including pronunciation rubies `readings`)
    rng1 = np.random.default_rng(20261230)
    hana_lines_out = []
    hana_cut_specs = []
    frames = 0
    chunks = []
    sc_bounds = {}

    for no, sc, spk, ko, ja, reading, vocab, tip in HANA_EP01_LINES:
        wp = HANA_VOICE_DIR / f"voice-{no:02d}.wav"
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

    a, b = sc_bounds[1]
    put(lay, a, make_air(rng1, b - a, 80, 380), -52, fade=0.3)
    put(lay, hana_lines_out[2]["start"] + 0.2, make_air(rng1, 0.45, 1600, 4400), -42, fade=0.06)
    put(lay, hana_lines_out[3]["start"] + 0.15, make_air(rng1, 0.45, 1500, 4300), -42, fade=0.06)
    add_beep(lay, hana_lines_out[5]["end"] - 0.5, [1046.5, 1318.5, 1568.0], step_dur=0.06, db=-35)

    a, b = sc_bounds[2]
    add_bed(lay, rng1, "street-ambience", a, b - a, skip=8.0, db=-39, high_cut=3400)
    add_bed(lay, rng1, "people-walking", a, b - a, skip=5.0, db=-42, high_cut=2800)
    add_beep(lay, hana_lines_out[10]["end"] - 0.45, [1760.0], step_dur=0.08, db=-35)
    add_ice_cup(lay, rng1, hana_lines_out[11]["start"] + 0.25, db=-36)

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
        "partTitle": "PART A · 一日の挨拶と注文",
        "title": "初出勤の朝とカフェ注文",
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
        "readings": {
            "첫 출근": "첟출근",
            "여덟": "여덜",
            "없네": "엄네",
            "있다": "읻따",
            "주문하시겠어요": "주무나시게써요",
            "가져갈게요": "가져갈께요",
            "나왔습니다": "나왇씀니다",
            "감사합니다": "감사함니다",
            "지하철역이": "지하철려기",
            "앞이네": "아피네",
            "잘해": "자래",
        },
        "lines": hana_lines_out,
    }
    (HANA_DIR / "episode.json").write_text(
        json.dumps(hana_json, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"=== EP01 LINE 12 FIXED & RE-RENDERED ({hana_json['duration']}s) ===")


if __name__ == "__main__":
    main()
