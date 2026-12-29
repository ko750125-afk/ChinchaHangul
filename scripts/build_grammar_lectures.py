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

    # Spoken explanations avoid reading symbols, isolated consonants and wrong examples.
    spoken = [
        "進行中の動作には、動詞の語幹に 고 있어요 をつけます。服や眼鏡を身につけている状態にも使います。座ったままの状態なら 앉아 있어요 と言います。",
        "動作の結果が続いているときは、아 있어요 または 어 있어요 を使います。窓が開いているなら 창문이 열려 있어요 と言います。",
        "何かを試した経験には、아 봤어요 または 어 봤어요 を使います。食べてみたなら 먹어 봤어요 です。",
        "相手に何かを頼むときは、아 주세요 または 어 주세요 を使います。少し柔らかく頼むなら 사진 좀 찍어 주세요 と言えます。",
        "自分の希望を述べたり相手の希望を尋ねたりするときは 고 싶어요、第三者の希望を外から説明するときは 고 싶어해요 を使います。",
        "相手に約束するときは 제가 갈게요、一緒に行こうと誘うときは 같이 갈까요 と言えます。語尾の違いを聞いてみましょう。",
        "これからの計画には 려고 해요 または 으려고 해요 を使います。作ろうと思っています、は 만들려고 해요 です。",
        "決めたことや約束には 기로 했어요 を使います。내일 만나기로 해요 は、明日会うことにしましょう。내일 만나기로 했어요 は、明日会うことにしました、という意味です。",
        "能力や状況による可能と不可能を表します。行けます、は 갈 수 있어요、行けません、は 갈 수 없어요 です。",
        "義務や必要を表すとき、例えば行かなければなりません、は 가야 돼요 または 가야 해요 と言います。",
        "許可を求めるなら 찍어도 돼요、撮ってはいけないと伝えるなら 찍으면 안 돼요 と言います。",
        "推測をやわらかく伝える表現です。食べる前の、おいしそう、は 맛있을 것 같아요、食べてみて、おいしいと思う、は 맛있는 것 같아요 です。",
        "아서 と 어서 は理由や動作の順序を示します。親切にしてもらったお礼には 도와주셔서 감사합니다 と言えます。",
        "命令や提案の理由を伝えるときには 니까 または 으니까 が便利です。살다 は最後のパッチムが落ちて 사니까 になります。",
        "条件には 면 または 으면 を使います。行けば、は 가면、食べれば、は 먹으면、住めば、は 살면 です。",
        "はっきり対比するときは 지만、話の背景を伝えるときは 는데 などを使います。形容詞では 예쁜데、存在を表す場合は 있는데 となります。",
        "動作の前は 기 전에、動作の後は、例えば食べた後なら 먹은 후에、作った後なら 만든 후에 と言います。",
        "タイミングと同時進行の違いに注目しましょう。音楽を聴くときは 음악을 들을 때、音楽を聴きながらは 음악을 들으면서 です。",
        "動詞で名詞を修飾します。昨日見た映画は 어제 본 영화、今見る映画は 지금 보는 영화、明日見る映画は 내일 볼 영화 です。",
        "身につけた技能や方法を知っているかを表します。作り方を知っているなら 만들 줄 알아요、知らないなら 만들 줄 몰라요 です。",
        "状態の変化と状況の変化を区別しましょう。暖かくなったなら 따뜻해졌어요、住むことになったなら 살게 됐어요 と言います。",
        "直接感じた驚きには 네요、初めて知ったことへの納得には 군요 が便利です。遠いですね、は 머네요、そうなんですね、は 그렇군요 です。",
        "相手と共有している事実を確認するなら 잖아요、相手が知らない背景を説明するなら 거든요 を使います。",
        "聞いた内容を伝えます。行くそうです、は 간다고 해요、おいしいそうです、は 맛있다고 해요、来るように言いました、は 오라고 했어요 です。",
    ]
    add_mixed(f"第{lesson_no}課。{spoken[lesson_no - 1]}", 420)
    add_mixed(lesson["sentences"][0]["koreanAnswer"], 320)
    add_mixed(lesson["sentences"][0]["japanesePrompt"], 420)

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
    if lang == "ja":
        for kanji, reading in {"辛い":"からい", "市場":"いちば", "江南駅":"カンナム駅", "漢江を":"ハンガン沿いを", "聖水洞":"ソンスドン", "妹（弟）":"妹か弟", "済州島":"チェジュ島"}.items():
            text = text.replace(kanji, reading)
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
