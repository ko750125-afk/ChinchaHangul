# -*- coding: utf-8 -*-
"""
Unified High-Speed Builder for COURSE 05: 実写K-ドラマ・日常リアル表現 (EP 02 ~ EP 12)
- Visuals: 12 distinct 35mm photorealistic live-action K-drama cuts per episode (132 cuts total)
  via Gemini Image API (cut-01 used as subtle cast continuity anchor for cuts 02..12).
- Audio: Free, unlimited `edge-tts` (12 dialogue WAVs per episode + indoor/outdoor ambient ducking)
  + 16 preview voca MP3s + 12 line MP3s per episode under `public/audio/step-voca-ko/kd-epXX-*`.
- Outputs:
  - `public/kdrama/ep02/` .. `ep12/`: `cut-01.jpg`..`cut-12.jpg`, `poster.jpg`, `video.mp4`, `episode.json`
  - `src/nobinobi/modules/kdrama-nuance/kdrama-ep02-12-voca.ts` (`KDRAMA_EP02_12_VOCA_SETS`: 11 sets x 16 words = 176 words)
"""
import argparse
import asyncio
import base64
from concurrent.futures import ThreadPoolExecutor, as_completed
from io import BytesIO
import json
import math
import re
import subprocess
import sys
import time
import urllib.request
import wave
from pathlib import Path
import numpy as np
from PIL import Image, ImageOps
import edge_tts

ROOT = Path(r"D:\000_New Projects\ChinchaHangul")
sys.path.insert(0, str(ROOT / "scripts"))

from build_today_all_voices import KEY
from reviewed_dialogue import use_reviewed_line
from build_dynamic_drama_cuts import (
    make_air,
    put,
    add_bed,
    add_footsteps,
    add_ice_cup,
    duck_and_save_mix,
    render_animated_cuts_mp4,
)
from kdrama_ep02_12_spec import KDRAMA_EPISODES_02_12

SR = 24000
FPS = 25
VOCA_AUDIO_DIR = ROOT / "public" / "audio" / "step-voca-ko"
VOCA_AUDIO_DIR.mkdir(parents=True, exist_ok=True)

KDRAMA_BASE = (
    "16:9 widescreen 35mm live-action photorealistic Korean TV drama film still, "
    "shot on ARRI Alexa with cinematic 50mm anamorphic lens, natural soft film grain, "
    "shallow depth of field, warm realistic modern Seoul lighting and authentic Korean actors. "
    "NOT anime, NOT cartoon, NOT illustration. "
    "Pure cinematic film frame with ZERO text, ZERO letters, ZERO subtitles, ZERO watermarks, ZERO Korean or English signs anywhere."
)

SPEAKER_VOICE_MAP = {
    "jimin": ("ko-KR-SunHiNeural", "+0%", "+0Hz"),
    "sujin": ("ko-KR-SunHiNeural", "+3%", "+4Hz"),
    "doyun": ("ko-KR-InJoonNeural", "+0%", "+0Hz"),
    "hyunwoo": ("ko-KR-InJoonNeural", "-3%", "-4Hz"),
}

IMAGE_MODELS = [
    "gemini-3.1-flash-image",
    "gemini-2.5-flash-image",
    "gemini-3-pro-image-preview",
]


async def _edge_tts_mp3(text: str, voice: str, rate: str, pitch: str, dst: Path):
    comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
    await comm.save(str(dst))


def synth_wav(text: str, speaker: str, dst_wav: Path):
    if dst_wav.exists() and dst_wav.stat().st_size > 10_000:
        return
    voice, rate, pitch = SPEAKER_VOICE_MAP.get(speaker, ("ko-KR-SunHiNeural", "+0%", "+0Hz"))
    tmp_mp3 = dst_wav.with_suffix(".tmp.mp3")
    for attempt in range(4):
        try:
            asyncio.run(_edge_tts_mp3(text, voice, rate, pitch, tmp_mp3))
            pcm = subprocess.check_output(
                [
                    "ffmpeg", "-y", "-nostdin", "-v", "error",
                    "-i", str(tmp_mp3),
                    "-ac", "1", "-ar", str(SR), "-f", "s16le", "pipe:1",
                ]
            )
            samples = np.frombuffer(pcm, dtype="<i2")
            step = SR // 100
            frames = samples[: len(samples) // step * step].reshape(-1, step).astype(float)
            rms = np.sqrt((frames ** 2).mean(axis=1))
            p90 = float(np.percentile(rms, 90))
            thresh = max(35.0, p90 * 0.015)
            act = np.flatnonzero(rms >= thresh)
            if len(act) < 4:
                raise RuntimeError("Empty TTS output")
            a = max(0, (act[0] - 5) * step)
            b = min(len(samples), (act[-1] + 28) * step)
            clipped = samples[a:b].copy()
            dst_wav.parent.mkdir(parents=True, exist_ok=True)
            with wave.open(str(dst_wav), "wb") as wf:
                wf.setparams((1, 2, SR, 0, "NONE", "not compressed"))
                wf.writeframes(clipped.tobytes())
            tmp_mp3.unlink(missing_ok=True)
            return
        except Exception as e:
            print(f"[WAV RETRY {attempt+1}] {dst_wav.name}: {e}")
            time.sleep(1.2 * (attempt + 1))
    raise RuntimeError(f"Failed WAV for {dst_wav.name}: {text}")


def synth_mp3(text: str, speaker: str, dst_mp3: Path):
    if dst_mp3.exists() and dst_mp3.stat().st_size > 1500:
        return
    clean = re.sub(r"[〜~…★]+", " ", text).strip() or text
    voice, rate, pitch = SPEAKER_VOICE_MAP.get(speaker, ("ko-KR-SunHiNeural", "+0%", "+0Hz"))
    for attempt in range(4):
        try:
            asyncio.run(_edge_tts_mp3(clean, voice, rate, pitch, dst_mp3))
            if dst_mp3.exists() and dst_mp3.stat().st_size > 1500:
                return
        except Exception as e:
            print(f"[MP3 RETRY {attempt+1}] {dst_mp3.name}: {e}")
            time.sleep(1.2 * (attempt + 1))
    raise RuntimeError(f"Failed MP3 for {dst_mp3.name}: {text}")


def encode_ref(path: Path) -> dict:
    with Image.open(path) as im:
        fitted = ImageOps.fit(im.convert("RGB"), (960, 540), method=Image.Resampling.LANCZOS)
        buf = BytesIO()
        fitted.save(buf, "JPEG", quality=84)
    return {
        "inlineData": {
            "mimeType": "image/jpeg",
            "data": base64.b64encode(buf.getvalue()).decode("ascii"),
        }
    }


def gen_kdrama_cut(dest: Path, cast_prompt: str, cut_prompt: str, ref_path: Path | None):
    if dest.exists() and dest.stat().st_size > 20_000:
        print(f"[SKIP IMG] {dest.parent.name}/{dest.name}")
        return dest

    parts = []
    if ref_path and ref_path.exists():
        parts.append(encode_ref(ref_path))
        prompt_text = (
            f"{KDRAMA_BASE} Maintain consistent Korean actor faces and outfits from the reference frame. "
            f"{cast_prompt} {cut_prompt}"
        )
    else:
        prompt_text = f"{KDRAMA_BASE} {cast_prompt} {cut_prompt}"
    parts.append({"text": prompt_text})

    for model in IMAGE_MODELS:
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
                raw = None
                for cand in res.get("candidates", []):
                    for part in cand.get("content", {}).get("parts", []):
                        inl = part.get("inlineData", {})
                        if inl.get("mimeType", "").startswith("image/"):
                            raw = base64.b64decode(inl["data"])
                            break
                if raw:
                    im = Image.open(BytesIO(raw))
                    fitted = ImageOps.fit(im.convert("RGB"), (1280, 720), method=Image.Resampling.LANCZOS)
                    dest.parent.mkdir(parents=True, exist_ok=True)
                    fitted.save(dest, "JPEG", quality=90)
                    print(f"[OK IMG] {dest.parent.name}/{dest.name} via {model} ({dest.stat().st_size // 1024} KB)")
                    return dest
            except Exception as e:
                print(f"[IMG RETRY] {dest.parent.name}/{dest.name} ({model} #{attempt+1}): {e}")
                time.sleep(2.5 * (attempt + 1))
    raise RuntimeError(f"Failed generating {dest}")


def build_episode(spec: dict):
    ep_no = spec["number"]
    ep_id = spec["id"]
    dir_name = spec["dirName"]
    ep_dir = ROOT / "public" / "kdrama" / dir_name
    voice_dir = ROOT / "output" / f"{ep_id}-voices"
    ep_dir.mkdir(parents=True, exist_ok=True)
    voice_dir.mkdir(parents=True, exist_ok=True)

    print(f"\n================ BUILDING K-DRAMA EP {ep_no:02d}: {spec['targetExpression']} ================")

    # 1) Synthesize all 12 dialogue WAVs
    for row in spec["lines"]:
        no, _sc, spk, ko, *_ = row
        wav = voice_dir / f"voice-{no:02d}.wav"
        if not use_reviewed_line(f"kd-ep{ep_no:02d}-l{no:02d}", ko, wav):
            synth_wav(ko, spk, wav)
    print(f"[OK AUDIO] EP {ep_no:02d}: 12 WAVs ready")

    # 2) Generate anchor cut (posterCut, usually a two-shot with both actors!) first
    anchor_no = spec.get("posterCut", 1)
    anchor_row = next(r for r in spec["lines"] if r[0] == anchor_no)
    anchor_path = ep_dir / f"cut-{anchor_no:02d}.jpg"
    gen_kdrama_cut(anchor_path, spec["castPrompt"], anchor_row[9], None)

    # 3) Generate remaining 11 cuts in parallel (4 workers) referencing anchor_path for cast continuity
    jobs = []
    for row in spec["lines"]:
        no = row[0]
        if no == anchor_no:
            continue
        jobs.append((ep_dir / f"cut-{no:02d}.jpg", spec["castPrompt"], row[9], anchor_path))

    with ThreadPoolExecutor(max_workers=4) as pool:
        futs = [pool.submit(gen_kdrama_cut, d, c, p, r) for d, c, p, r in jobs]
        for f in as_completed(futs):
            f.result()

    # 4) Mix audio with ambient ducking + render 16:9 moving MP4
    rng = np.random.default_rng(20261280 + ep_no)
    lines_out = []
    cut_specs = []
    frames = 0
    chunks = []
    sc_bounds: dict[int, list[float]] = {}

    for row in spec["lines"]:
        no, sc, spk, ko, ja, reading, key_expr, vocab, tip, _img_prompt = row
        wp = voice_dir / f"voice-{no:02d}.wav"
        with wave.open(str(wp), "rb") as wf:
            cnt = wf.getnframes()
            raw = np.frombuffer(wf.readframes(cnt), dtype="<i2")

        seg_frames = math.ceil(max(2.5, cnt / SR + 0.72) * FPS)
        tot_samples = seg_frames * (SR // FPS)
        lead = int(0.14 * SR)
        tail = max(0, tot_samples - lead - cnt)
        chunks.append(np.concatenate([np.zeros(lead, dtype="<i2"), raw, np.zeros(tail, dtype="<i2")]))
        st = round(frames / FPS, 2)
        en = round((frames + seg_frames) / FPS, 2)
        sc_bounds.setdefault(sc, [st, en])[1] = en

        lines_out.append({
            "id": f"{ep_id}-l{no:02d}",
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
        cut_specs.append((ep_dir / f"cut-{no:02d}.jpg", seg_frames))
        frames += seg_frames

    sp_f = np.concatenate(chunks).astype(np.float32) / 32768.0
    lay = np.zeros(len(sp_f), dtype=np.float64)
    total_sec = frames / FPS
    amb = spec.get("ambience", "cafe")

    if amb == "rain":
        put(lay, 0.0, make_air(rng, total_sec, 900, 4800), -38, fade=0.4)
        add_bed(lay, rng, "street-ambience", 0.0, total_sec, skip=3.0, db=-40, high_cut=3000)
    elif amb == "rooftop" or amb == "hanriver":
        put(lay, 0.0, make_air(rng, total_sec, 140, 820), -43, fade=0.4)
        add_bed(lay, rng, "street-ambience", 0.0, total_sec, skip=4.0, db=-39, high_cut=2800)
        if amb == "hanriver" and len(lines_out) >= 11:
            add_ice_cup(lay, rng, lines_out[10]["start"] + 0.2, db=-34)
    elif amb == "restaurant":
        add_bed(lay, rng, "people-walking", 0.0, total_sec, skip=2.0, db=-40, high_cut=2500)
        put(lay, 0.0, make_air(rng, total_sec, 180, 1100), -46, fade=0.4)
    elif amb == "street":
        add_bed(lay, rng, "street-ambience", 0.0, total_sec, skip=5.0, db=-38, high_cut=3200)
        add_footsteps(lay, rng, 0.3, count=8, pace=0.52, db=-41)
    else:  # cafe / shop / indoor
        put(lay, 0.0, make_air(rng, total_sec, 110, 620), -47, fade=0.4)
        add_bed(lay, rng, "people-walking", 0.0, total_sec, skip=1.0, db=-43, high_cut=2200)

    mix_wav = ROOT / "output" / f"{ep_id}-mix.wav"
    duck_and_save_mix(sp_f, lay, mix_wav)

    with Image.open(anchor_path) as pim:
        pim.convert("RGB").save(ep_dir / "poster.jpg", "JPEG", quality=90)

    render_animated_cuts_mp4(cut_specs, mix_wav, ep_dir / "video.mp4")

    ep_json = {
        "id": ep_id,
        "number": ep_no,
        "seriesTitle": spec["seriesTitle"],
        "targetExpression": spec["targetExpression"],
        "title": spec["title"],
        "locationBadge": spec["locationBadge"],
        "duration": round(frames / FPS, 2),
        "videoPath": f"/kdrama/{dir_name}/video.mp4?v={int(time.time())}",
        "posterPath": f"/kdrama/{dir_name}/poster.jpg",
        "speakerLabels": spec["speakerLabels"],
        "sceneBadges": spec["sceneBadges"],
        "lines": lines_out,
    }
    (ep_dir / "episode.json").write_text(
        json.dumps(ep_json, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"[DONE K-DRAMA EP {ep_no:02d}] {ep_dir / 'video.mp4'} ({ep_json['duration']}s)")


def build_voca_module():
    voca_sets = []
    mp3_jobs: dict[Path, tuple[str, str, Path]] = {}

    for spec in KDRAMA_EPISODES_02_12:
        ep_no = spec["number"]
        dir_name = spec["dirName"]
        ep_tag = f"ep{ep_no:02d}"
        words_out = []
        seen: set[str] = set()
        v_idx = 0

        for row in spec["lines"]:
            no, _sc, spk, ko, ja, _reading, _key_expr, vocab_list, tip, _prompt = row
            line_mp3_name = f"kd-{ep_tag}-l{no:02d}.mp3"
            line_mp3_path = VOCA_AUDIO_DIR / line_mp3_name
            mp3_jobs[line_mp3_path] = (ko, spk, line_mp3_path)

            for v in vocab_list:
                v_ko = v["ko"].strip()
                k = v_ko.replace(" ", "")
                if k in seen:
                    continue
                seen.add(k)
                v_idx += 1
                if v_idx > 16:
                    break
                word_mp3_name = f"kd-{ep_tag}-v{v_idx:02d}.mp3"
                word_mp3_path = VOCA_AUDIO_DIR / word_mp3_name
                mp3_jobs[word_mp3_path] = (v_ko, "jimin", word_mp3_path)

                short_tip = tip.split("。")[0] + "。" if "。" in tip else tip
                words_out.append({
                    "id": f"kd-{ep_tag}-v{v_idx:02d}",
                    "korean": v_ko,
                    "kana": v["kana"],
                    "meaningJa": v["ja"],
                    "posAndRule": f"EP {ep_no:02d} リアル口語 · {short_tip}",
                    "audioSrc": f"/audio/step-voca-ko/{word_mp3_name}",
                    "episodeLineKo": ko,
                    "episodeLineJa": ja,
                    "episodeAudioSrc": f"/audio/step-voca-ko/{line_mp3_name}",
                })

        voca_sets.append({
            "stepBadge": f"COURSE 05 連動 · {len(words_out)}語",
            "courseTitle": "実写K-ドラマ・日常リアル表現",
            "episodeTitle": f"EP {ep_no:02d} · {spec['targetExpression']}（全12カット）",
            "thumbSrc": f"/kdrama/{dir_name}/poster.jpg",
            "summaryJa": f"EP {ep_no:02d}『{spec['targetExpression']}』の本編12カットに登場するネイティブ口語・リアル表現{len(words_out)}語です。",
            "words": words_out,
        })

    print(f"Synthesizing {len(mp3_jobs)} K-Drama preview voca MP3s via edge-tts...")
    with ThreadPoolExecutor(max_workers=6) as pool:
        futs = [pool.submit(synth_mp3, t, s, d) for t, s, d in mp3_jobs.values()]
        for f in as_completed(futs):
            f.result()

    ts_lines = [
        "import type { LinkedStepKey, StepLinkedSet } from '../real-voca/RealVocaWorkspace'",
        "",
        "/**",
        " * Preview vocabulary sets for COURSE 05 Live-Action K-Drama EP 02 ~ EP 12.",
        " * Exported cleanly for integration into step-linked-voca-data.ts.",
        " */",
        "export const KDRAMA_EP02_12_VOCA_SETS: StepLinkedSet[] = [",
    ]
    for s in voca_sets:
        ts_lines.append("  {")
        ts_lines.append("    stepKey: 'kdrama-nuance' as LinkedStepKey,")
        ts_lines.append(f"    stepBadge: {json.dumps(s['stepBadge'], ensure_ascii=False)},")
        ts_lines.append(f"    courseTitle: {json.dumps(s['courseTitle'], ensure_ascii=False)},")
        ts_lines.append(f"    episodeTitle: {json.dumps(s['episodeTitle'], ensure_ascii=False)},")
        ts_lines.append(f"    thumbSrc: {json.dumps(s['thumbSrc'], ensure_ascii=False)},")
        ts_lines.append(f"    summaryJa: {json.dumps(s['summaryJa'], ensure_ascii=False)},")
        ts_lines.append("    words: [")
        for w in s["words"]:
            ts_lines.append("      {")
            for k in ("id", "korean", "kana", "meaningJa", "posAndRule", "audioSrc", "episodeLineKo", "episodeLineJa", "episodeAudioSrc"):
                ts_lines.append(f"        {k}: {json.dumps(w[k], ensure_ascii=False)},")
            ts_lines.append("      },")
        ts_lines.append("    ],")
        ts_lines.append("  },")
    ts_lines.append("]")
    ts_lines.append("")

    out_ts = ROOT / "src" / "nobinobi" / "modules" / "kdrama-nuance" / "kdrama-ep02-12-voca.ts"
    out_ts.write_text("\n".join(ts_lines), encoding="utf-8")
    print(f"[TS] Wrote {out_ts} ({len(voca_sets)} sets, {sum(len(s['words']) for s in voca_sets)} words)")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--eps", nargs="+", type=int, help="Specific episode numbers (e.g. 2 3 4)")
    parser.add_argument("--voca-only", action="store_true")
    args = parser.parse_args()

    if not args.voca_only:
        targets = [ep for ep in KDRAMA_EPISODES_02_12 if not args.eps or ep["number"] in args.eps]
        for ep in targets:
            build_episode(ep)

    build_voca_module()


if __name__ == "__main__":
    main()
