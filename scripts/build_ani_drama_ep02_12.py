# -*- coding: utf-8 -*-
"""
Unified High-Speed Builder for 02 Beginner Ani-Drama (EP 02 ~ EP 12):
- Audio: Free, unlimited Microsoft Neural Korean TTS via `edge-tts` (1 line = 1 isolated WAV clip,
  300ms tail preserved) so full-course production runs at 0s quota wait AND stays 100% ready for
  1-click Gemini API voice mastering swap after final script review.
- Visuals: 1 line = 1 dedicated 16:9 2D cel-shaded anime cut with strict Hana solo anchor locking
  (public/ani-drama/hana-ep01/v3-cut-01.png) and per-episode secondary character locking.
- Video & Soundscape: 2x-supersampled camera motion MP4 + indoor/outdoor ambient bed ducking +
  frame-locked `episode.json` + contact sheet JPG for visual QA.
"""
import argparse
import asyncio
import base64
from concurrent.futures import ThreadPoolExecutor, as_completed
from io import BytesIO
import json
import math
import subprocess
import sys
import time
import urllib.request
import wave
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageOps
import edge_tts

from build_today_all_voices import KEY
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

ROOT = Path(r"D:\000_New Projects\ChinchaHangul")
HANA_SOLO_ANCHOR = ROOT / "public" / "ani-drama" / "hana-ep01" / "v3-cut-01.png"
SR = 24000
FPS = 25

ANIME_BASE = (
    "16:9 widescreen modern 2D cel-shaded Japanese-Korean TV anime frame, clean expressive anime lineart, "
    "warm Makoto Shinkai cinematic lighting, rich realistic modern Seoul background details. "
    "STRICT CHARACTER CONTINUITY for protagonist Hana from the reference image: "
    "mid-20s Japanese woman living in Seoul, warm light-brown chin-length bob hair, bright expressive eyes, "
    "cream button-up blouse, navy pleated midi skirt, carrying a brown leather shoulder bag. "
    "Pure anime illustration with ZERO text, ZERO letters, ZERO Korean or English signs, ZERO subtitles, ZERO speech bubbles anywhere."
)

# Voice cast mapping for edge-tts (distinct genders & subtle mature pitch shift for elders/staff)
SPEAKER_VOICE_MAP = {
    "hana": ("ko-KR-SunHiNeural", "+0%", "+0Hz"),
    "minsu": ("ko-KR-InJoonNeural", "+0%", "+0Hz"),
    "clerk": ("ko-KR-InJoonNeural", "+2%", "+2Hz"),
    "driver": ("ko-KR-InJoonNeural", "-4%", "-6Hz"),
    "delivery": ("ko-KR-InJoonNeural", "+3%", "+0Hz"),
    "reception": ("ko-KR-SunHiNeural", "-2%", "-5Hz"),
    "auntie": ("ko-KR-SunHiNeural", "-5%", "-12Hz"),
    "staff_f": ("ko-KR-SunHiNeural", "-2%", "-6Hz"),
    "pharmacist": ("ko-KR-SunHiNeural", "-4%", "-9Hz"),
    "friend_f": ("ko-KR-SunHiNeural", "+4%", "+5Hz"),
}

IMAGE_MODELS = [
    "gemini-3.1-flash-image",
    "gemini-2.5-flash-image",
    "gemini-3-pro-image-preview",
]


def load_all_specs() -> dict[int, dict]:
    specs: dict[int, dict] = {}
    for mod_name, attr_name in [
        ("ani_drama_part_a_spec", "PART_A_EPISODES"),
        ("ani_drama_part_b_spec", "PART_B_EPISODES"),
        ("ani_drama_part_c_spec", "PART_C_EPISODES"),
    ]:
        try:
            mod = __import__(mod_name)
            for ep in getattr(mod, attr_name):
                specs[ep["number"]] = ep
        except ModuleNotFoundError:
            pass
    return specs


async def _edge_tts_to_mp3(text: str, voice: str, rate: str, pitch: str, dst_mp3: Path):
    comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
    await comm.save(str(dst_mp3))


def synth_edge_tts_wav(text: str, speaker: str, dst_wav: Path):
    if dst_wav.exists() and dst_wav.stat().st_size > 12000:
        return
    voice, rate, pitch = SPEAKER_VOICE_MAP.get(speaker, ("ko-KR-SunHiNeural", "+0%", "+0Hz"))
    tmp_mp3 = dst_wav.with_suffix(".tmp.mp3")
    for attempt in range(4):
        try:
            asyncio.run(_edge_tts_to_mp3(text, voice, rate, pitch, tmp_mp3))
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
            print(f"[EDGE-TTS RETRY {attempt+1}] {dst_wav.name}: {e}")
            time.sleep(1.5)
    raise RuntimeError(f"Failed edge-tts for {text}")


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


def gen_anime_cut(dest: Path, prompt: str, refs: list[Path]):
    if dest.exists() and dest.stat().st_size > 25000:
        print(f"[SKIP IMG] {dest.parent.name}/{dest.name}")
        return dest

    parts = [encode_ref_image(rp) for rp in refs if rp.exists()]
    parts.append({"text": f"{ANIME_BASE} {prompt}"})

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
                    print(f"[OK IMG] {dest.parent.name}/{dest.name} via {model} ({dest.stat().st_size // 1024} KB)")
                    return dest
            except Exception as e:
                print(f"[IMG RETRY] {dest.parent.name}/{dest.name} ({model} #{attempt+1}): {e}")
                time.sleep(2.5 * (attempt + 1))
    raise RuntimeError(f"Failed generating {dest}")


def make_contact_sheet(cuts: list[Path], out_jpg: Path, cols: int = 4):
    tw, th = 420, 236
    rows = math.ceil(len(cuts) / cols)
    canvas = Image.new("RGB", (cols * tw, rows * (th + 24)), (245, 247, 251))
    draw = ImageDraw.Draw(canvas)
    for idx, cp in enumerate(cuts):
        r, c = divmod(idx, cols)
        x, y = c * tw, r * (th + 24)
        with Image.open(cp) as im:
            thumb = ImageOps.fit(im.convert("RGB"), (tw - 8, th - 8), method=Image.Resampling.LANCZOS)
        canvas.paste(thumb, (x + 4, y + 4))
        draw.text((x + 10, y + th - 2), f"Cut {idx+1:02d}", fill=(15, 23, 42))
    out_jpg.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out_jpg, "JPEG", quality=86)
    print(f"[QA SHEET] {out_jpg}")


def build_episode(spec: dict):
    ep_no = spec["number"]
    ep_id = spec["id"]
    ep_dir = ROOT / "public" / "ani-drama" / ep_id
    voice_dir = ROOT / "output" / f"{ep_id}-voices"
    ep_dir.mkdir(parents=True, exist_ok=True)
    voice_dir.mkdir(parents=True, exist_ok=True)

    print(f"\n================ BUILDING EP {ep_no:02d}: {spec['titleKo']} ================")

    # 1) Synthesize all lines via free edge-tts (super fast, ~4s per episode)
    for row in spec["lines"]:
        no, sc, spk, _, ko, *_ = row
        synth_edge_tts_wav(ko, spk, voice_dir / f"voice-{no:02d}.wav")
    print(f"[OK AUDIO] EP {ep_no:02d}: {len(spec['lines'])} clips ready")

    # 2) Generate secondary character anchor cuts first (sequentially if specified)
    sec1 = spec.get("secondaryAnchorCut")
    sec2 = spec.get("secondaryAnchor2Cut")
    anchor_paths: dict[int, Path] = {}
    for anchor_no in (sec1, sec2):
        if anchor_no:
            row = next(r for r in spec["lines"] if r[0] == anchor_no)
            dst = ep_dir / f"v3-cut-{anchor_no:02d}.png"
            # If anchor is a 2-person shot with Hana, include Hana solo anchor
            refs = [HANA_SOLO_ANCHOR] if row[2] == "hana" or "Hana" in row[7] else []
            gen_anime_cut(dst, row[7], refs)
            anchor_paths[anchor_no] = dst

    # 3) Generate remaining cuts in parallel (3 workers)
    jobs = []
    for row in spec["lines"]:
        no, sc, spk, has_secondary, ko, ja, reading, img_prompt, vocab, tip = row
        if no in anchor_paths:
            continue
        dst = ep_dir / f"v3-cut-{no:02d}.png"
        refs: list[Path] = []
        if not has_secondary:
            # Strict rule: solo Hana cut uses ONLY solo Hana anchor!
            refs = [HANA_SOLO_ANCHOR]
        else:
            if "Hana" in img_prompt or spk == "hana":
                refs.append(HANA_SOLO_ANCHOR)
            # Pick appropriate secondary anchor cut
            if sec2 and no >= sec2 and sec2 in anchor_paths:
                refs.append(anchor_paths[sec2])
            elif sec1 and sec1 in anchor_paths:
                refs.append(anchor_paths[sec1])
        jobs.append((dst, img_prompt, refs))

    with ThreadPoolExecutor(max_workers=3) as pool:
        futs = [pool.submit(gen_anime_cut, d, p, r) for d, p, r in jobs]
        for f in as_completed(futs):
            f.result()

    cut_paths = [ep_dir / f"v3-cut-{r[0]:02d}.png" for r in spec["lines"]]
    make_contact_sheet(cut_paths, ROOT / "output" / f"{ep_id}-qa-contact.jpg", cols=4)

    # 4) Frame-locked audio mix + indoor/outdoor ambient ducking + MP4 render
    rng = np.random.default_rng(20261240 + ep_no)
    lines_out = []
    cut_specs = []
    frames = 0
    chunks = []
    sc_bounds: dict[int, list[float]] = {}

    for row in spec["lines"]:
        no, sc, spk, _, ko, ja, reading, _, vocab, tip = row
        wp = voice_dir / f"voice-{no:02d}.wav"
        with wave.open(str(wp), "rb") as wf:
            cnt = wf.getnframes()
            raw = np.frombuffer(wf.readframes(cnt), dtype="<i2")

        seg_frames = math.ceil(max(2.4, cnt / SR + 0.78) * FPS)
        tot_samples = seg_frames * (SR // FPS)
        lead = int(0.15 * SR)
        tail = max(0, tot_samples - lead - cnt)
        chunks.append(
            np.concatenate([np.zeros(lead, dtype="<i2"), raw, np.zeros(tail, dtype="<i2")])
        )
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
            "vocab": vocab,
            "tip": tip,
        })
        cut_specs.append((ep_dir / f"v3-cut-{no:02d}.png", seg_frames))
        frames += seg_frames

    sp_f = np.concatenate(chunks).astype(np.float32) / 32768.0
    lay = np.zeros(len(sp_f), dtype=np.float64)
    total_sec = frames / FPS
    amb = spec.get("ambience", "office")

    if amb == "office":
        if 1 in sc_bounds:
            a, b = sc_bounds[1]
            add_bed(lay, rng, "street-ambience", a, b - a, skip=3.0, db=-38, high_cut=3200)
            add_footsteps(lay, rng, a + 0.3, count=5, pace=0.5, db=-40)
        if 2 in sc_bounds:
            a, b = sc_bounds[2]
            put(lay, a, make_air(rng, b - a, 90, 420), -49, fade=0.3)
        if 3 in sc_bounds:
            a, b = sc_bounds[3]
            put(lay, a, make_air(rng, b - a, 120, 620), -48, fade=0.3)
    elif amb == "restaurant":
        if 1 in sc_bounds:
            a, b = sc_bounds[1]
            put(lay, a, make_air(rng, b - a, 110, 520), -49, fade=0.3)
        if 2 in sc_bounds:
            a, b = sc_bounds[2]
            add_bed(lay, rng, "street-ambience", a, b - a, skip=5.0, db=-37, high_cut=3400)
            add_footsteps(lay, rng, a + 0.2, count=6, pace=0.48, db=-40)
        if 3 in sc_bounds:
            a, b = sc_bounds[3]
            add_bed(lay, rng, "people-walking", a, b - a, skip=2.0, db=-38, high_cut=2600)
            put(lay, a, make_air(rng, b - a, 240, 1400), -44, fade=0.4)
    elif amb == "convenience":
        if 1 in sc_bounds:
            a, b = sc_bounds[1]
            add_bed(lay, rng, "street-ambience", a, b - a, skip=7.0, db=-38, high_cut=3200)
        if 2 in sc_bounds:
            a, b = sc_bounds[2]
            put(lay, a, make_air(rng, b - a, 110, 500), -49, fade=0.3)
            add_beep(lay, a + 0.08, [659.25, 523.25], step_dur=0.14, db=-33)  # store door chime
            if len(lines_out) >= 4:
                add_beep(lay, lines_out[3]["end"] - 0.4, [2400.0], step_dur=0.07, db=-35)  # barcode beep
            if len(lines_out) >= 11:
                add_beep(lay, lines_out[10]["start"] + 0.15, [1568.0, 2093.0], step_dur=0.07, db=-35)  # card charge ok
    elif amb == "subway":
        if 1 in sc_bounds:
            a, b = sc_bounds[1]
            put(lay, a, make_air(rng, b - a, 110, 520), -49, fade=0.3)
        if 2 in sc_bounds:
            a, b = sc_bounds[2]
            add_bed(lay, rng, "station-ambience", a, b - a, skip=1.5, db=-36, high_cut=2900)
            add_beep(lay, a + 0.4, [1760.0], step_dur=0.08, db=-34)
        if 3 in sc_bounds:
            a, b = sc_bounds[3]
            add_bed(lay, rng, "station-ambience", a, b - a, skip=6.0, db=-35, high_cut=2400)
            put(lay, a, make_air(rng, b - a, 70, 320), -42, fade=0.4)
    elif amb == "rain_taxi":
        if 1 in sc_bounds:
            a, b = sc_bounds[1]
            put(lay, a, make_air(rng, b - a, 900, 5200), -35, fade=0.4)  # rain on street
            add_bed(lay, rng, "street-ambience", a, b - a, skip=2.0, db=-38, high_cut=3000)
        if 2 in sc_bounds:
            a, b = sc_bounds[2]
            put(lay, a, make_air(rng, b - a, 80, 420), -41, fade=0.4)  # cabin hum
            put(lay, a, make_air(rng, b - a, 1000, 3600), -43, fade=0.4)  # muted rain on windshield
    elif amb == "home_delivery":
        put(lay, 0.0, make_air(rng, total_sec, 70, 340), -51, fade=0.3)
        if len(lines_out) >= 3:
            add_beep(lay, lines_out[2]["start"] + 0.05, [783.99, 659.25], step_dur=0.18, db=-31)  # doorbell ding-dong
    else:
        add_bed(lay, rng, "street-ambience", 0.0, total_sec, skip=4.0, db=-40, high_cut=3000)
        add_bed(lay, rng, "people-walking", 0.0, total_sec, skip=1.0, db=-42, high_cut=2600)
        if amb == "samgyeopsal":
            put(lay, 0.0, make_air(rng, total_sec, 1800, 6200), -40, fade=0.5)  # meat sizzle
            if len(lines_out) >= 13:
                add_ice_cup(lay, rng, lines_out[-1]["start"] + 0.25, db=-34)

    mix_wav = ROOT / "output" / f"{ep_id}-mix.wav"
    duck_and_save_mix(sp_f, lay, mix_wav)

    poster_cut = spec.get("posterCut", 1)
    with Image.open(ep_dir / f"v3-cut-{poster_cut:02d}.png") as pim:
        pim.convert("RGB").save(ep_dir / "poster.jpg", "JPEG", quality=90)

    render_animated_cuts_mp4(cut_specs, mix_wav, ep_dir / "video.mp4")

    ep_json = {
        "id": ep_id,
        "number": ep_no,
        "partTitle": spec["partTitle"],
        "title": spec["title"],
        "titleKo": spec["titleKo"],
        "locationBadge": spec["locationBadge"],
        "soundscapeNote": spec["soundscapeNote"],
        "duration": round(frames / FPS, 2),
        "videoPath": f"/ani-drama/{ep_id}/video.mp4?v={int(time.time())}",
        "posterPath": f"/ani-drama/{ep_id}/poster.jpg",
        "speakerLabels": spec["speakerLabels"],
        "readings": spec.get("readings", {}),
        "lines": lines_out,
    }
    (ep_dir / "episode.json").write_text(
        json.dumps(ep_json, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"[DONE EP {ep_no:02d}] {ep_dir / 'video.mp4'} ({ep_json['duration']}s)")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--eps", nargs="+", type=int, help="Episode numbers to build (e.g. 2 3 4)")
    args = parser.parse_args()
    specs = load_all_specs()
    targets = args.eps if args.eps else sorted(specs.keys())
    for ep_no in targets:
        if ep_no not in specs:
            print(f"[WARN] EP {ep_no} spec not found")
            continue
        build_episode(specs[ep_no])


if __name__ == "__main__":
    main()
