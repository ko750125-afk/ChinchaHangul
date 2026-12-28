# -*- coding: utf-8 -*-
"""
Build bilingual (Japanese instructor + native Korean examples) grammar lecture MP3s
for COURSE 04 Core Grammar Speaking (Lessons 01 ~ 24).
Outputs: public/audio/step03-ko/g01-lecture.mp3 ~ g24-lecture.mp3
"""

from __future__ import annotations

import asyncio
import json
import os
import re
import subprocess
import tempfile
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
LESSONS_TS = ROOT / "src" / "nobinobi" / "modules" / "grammar-scene" / "grammar-lessons.ts"
OUT_DIR = ROOT / "public" / "audio" / "step03-ko"
OUT_DIR.mkdir(parents=True, exist_ok=True)

JA_VOICE = "ja-JP-NanamiNeural"
KO_VOICE = "ko-KR-SunHiNeural"

HANGUL_RUN_RE = re.compile(r"([가-힣][가-힣\s~～/·・?!.,()\-]*[가-힣]|[가-힣])")


def load_lessons() -> list[dict]:
    """Parse GRAMMAR_LESSONS from grammar-lessons.ts using Node for 100% fidelity."""
    node_code = (
        "const fs = require('fs');"
        f"const src = fs.readFileSync({json.dumps(str(LESSONS_TS))}, 'utf8');"
        "const m = src.match(/export const GRAMMAR_LESSONS:\\s*GrammarPatternSample\\[\\]\\s*=\\s*(\\[[\\s\\S]*\\]);?\\s*$/);"
        "if (!m) { console.error('Failed to match GRAMMAR_LESSONS'); process.exit(1); }"
        "const data = Function('return ' + m[1])();"
        "process.stdout.write(JSON.stringify(data));"
    )
    res = subprocess.run(
        ["node", "-e", node_code],
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return json.loads(res.stdout)


def clean_for_speech(text: str) -> str:
    text = text.replace("❌", "バツ、").replace("⭕", "マル、").replace("⚠️", "")
    text = text.replace("💡", "").replace("【", " ").replace("】", " ")
    text = text.replace("→", "は、").replace("＋", "プラス")
    text = re.sub(r"[~～]", "", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def split_bilingual_segments(text: str) -> list[tuple[str, str]]:
    """Split mixed JA/KO text into [('ja'|'ko', segment), ...] so Hangul is never skipped."""
    cleaned = clean_for_speech(text)
    if not cleaned:
        return []

    segments: list[tuple[str, str]] = []
    pos = 0
    for m in HANGUL_RUN_RE.finditer(cleaned):
        start, end = m.span()
        if start > pos:
            ja_part = cleaned[pos:start].strip(" ・·/:-")
            if ja_part and re.search(r"[ぁ-んァ-ヶ一-龥A-Za-z0-9]", ja_part):
                segments.append(("ja", ja_part))
        ko_part = m.group(0).strip(" ・·/:-")
        if ko_part and re.search(r"[가-힣]", ko_part):
            segments.append(("ko", ko_part))
        pos = end

    if pos < len(cleaned):
        tail = cleaned[pos:].strip(" ・·/:-")
        if tail and re.search(r"[ぁ-んァ-ヶ一-龥A-Za-z0-9]", tail):
            segments.append(("ja", tail))

    return segments


def build_lesson_script(lesson: dict) -> list[tuple[str, str, int]]:
    """
    Return list of (lang, text, pause_after_ms) for a crisp ~40-60s studio grammar lecture.
    """
    items: list[tuple[str, str, int]] = []
    lesson_no = int(lesson["id"])

    def add_mixed(txt: str, end_pause_ms: int = 380):
        segs = split_bilingual_segments(txt)
        for idx, (lang, seg) in enumerate(segs):
            pause = end_pause_ms if idx == len(segs) - 1 else 140
            items.append((lang, seg, pause))

    # 1. Intro + Summary
    add_mixed(f"第{lesson_no}課の文法解説です。今回のコア文型は、{lesson['grammarNameJa']}です。", 360)
    add_mixed(lesson["summaryJa"], 420)

    # 2. Connection Rule
    items.append(("ja", "接続ルールを確認しましょう。", 240))
    add_mixed(lesson["connectRuleJa"], 420)

    # 3. Top Nuance Point + Caution
    nuances = lesson.get("nuancePointsJa") or []
    if nuances:
        items.append(("ja", "ネイティブの使い分けポイントです。", 220))
        add_mixed(nuances[0], 380)

    cautions = lesson.get("cautionJa") or []
    if cautions:
        items.append(("ja", "間違いやすい注意点も押さえておきましょう。", 220))
        add_mixed(cautions[0], 420)

    # 4. Extra Examples (native Korean + Japanese meaning)
    examples = lesson.get("extraExamples") or []
    if examples:
        items.append(("ja", "最後に、実際の応用例文を聞いてみましょう。", 280))
        for ex in examples[:2]:
            items.append(("ko", ex["ko"].strip(), 260))
            items.append(("ja", ex["ja"].strip(), 380))

    items.append(("ja", "解説は以上です。それでは3カット場面スピーキングに挑戦してみましょう。", 200))
    return items


async def synth_segment(lang: str, text: str, out_mp3: Path, sem: asyncio.Semaphore) -> None:
    voice = KO_VOICE if lang == "ko" else JA_VOICE
    rate = "-4%" if lang == "ko" else "+2%"
    async with sem:
        for attempt in range(4):
            try:
                comm = edge_tts.Communicate(text, voice=voice, rate=rate)
                await comm.save(str(out_mp3))
                if out_mp3.exists() and out_mp3.stat().st_size > 400:
                    return
            except Exception:
                if attempt == 3:
                    raise
                await asyncio.sleep(1.0 * (attempt + 1))


def make_silence_wav(duration_ms: int, out_wav: Path) -> None:
    dur = max(0.05, duration_ms / 1000.0)
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-f",
            "lavfi",
            "-i",
            "anullsrc=r=24000:cl=mono",
            "-t",
            f"{dur:.3f}",
            "-acodec",
            "pcm_s16le",
            str(out_wav),
        ],
        check=True,
    )


async def build_one_lesson(lesson: dict, sem: asyncio.Semaphore) -> tuple[int, Path, float]:
    lesson_no = int(lesson["id"])
    out_mp3 = OUT_DIR / f"g{lesson_no:02d}-lecture.mp3"
    if out_mp3.exists() and out_mp3.stat().st_size > 20000:
        dur = probe_duration(out_mp3)
        if dur > 10.0:
            return lesson_no, out_mp3, dur

    script = build_lesson_script(lesson)
    with tempfile.TemporaryDirectory(prefix=f"g{lesson_no:02d}_lec_") as tmp:
        tmp_dir = Path(tmp)
        seg_tasks = []
        seg_files: list[tuple[Path, int]] = []
        for idx, (lang, text, pause_ms) in enumerate(script):
            seg_mp3 = tmp_dir / f"seg_{idx:03d}.mp3"
            seg_files.append((seg_mp3, pause_ms))
            seg_tasks.append(synth_segment(lang, text, seg_mp3, sem))

        await asyncio.gather(*seg_tasks)

        # Normalize all segments to 24kHz mono WAV and insert exact silence gaps
        concat_list = tmp_dir / "concat.txt"
        silence_cache: dict[int, Path] = {}
        lines: list[str] = []
        for idx, (seg_mp3, pause_ms) in enumerate(seg_files):
            seg_wav = tmp_dir / f"seg_{idx:03d}.wav"
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-loglevel",
                    "error",
                    "-i",
                    str(seg_mp3),
                    "-ar",
                    "24000",
                    "-ac",
                    "1",
                    "-acodec",
                    "pcm_s16le",
                    str(seg_wav),
                ],
                check=True,
            )
            lines.append(f"file '{seg_wav.as_posix()}'")
            if pause_ms > 0:
                if pause_ms not in silence_cache:
                    sil_wav = tmp_dir / f"sil_{pause_ms}.wav"
                    make_silence_wav(pause_ms, sil_wav)
                    silence_cache[pause_ms] = sil_wav
                lines.append(f"file '{silence_cache[pause_ms].as_posix()}'")

        concat_list.write_text("\n".join(lines), encoding="utf-8")
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-loglevel",
                "error",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                str(concat_list),
                "-c:a",
                "libmp3lame",
                "-b:a",
                "96k",
                "-ar",
                "24000",
                "-ac",
                "1",
                str(out_mp3),
            ],
            check=True,
        )

    return lesson_no, out_mp3, probe_duration(out_mp3)


def probe_duration(path: Path) -> float:
    res = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(res.stdout.strip() or 0.0)


async def main() -> None:
    lessons = load_lessons()
    print(f"Loaded {len(lessons)} grammar lessons. Generating bilingual audio lectures...")
    sem = asyncio.Semaphore(8)

    # Process in batches of 4 lessons for speed & stability
    results = []
    for i in range(0, len(lessons), 4):
        batch = lessons[i : i + 4]
        batch_res = await asyncio.gather(*(build_one_lesson(ls, sem) for ls in batch))
        for no, path, dur in batch_res:
            print(f"  [OK] Lesson {no:02d} -> {path.name} ({dur:.1f}s, {path.stat().st_size // 1024} KB)")
            results.append((no, path, dur))

    bad = [r for r in results if not r[1].exists() or r[1].stat().st_size < 20000 or r[2] < 10.0]
    print(f"DONE! {len(results)}/24 grammar lecture MP3s verified | bad={len(bad)}")
    if bad:
        raise SystemExit(1)


if __name__ == "__main__":
    asyncio.run(main())
