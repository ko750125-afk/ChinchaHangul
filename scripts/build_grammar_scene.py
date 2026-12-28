# -*- coding: utf-8 -*-
"""
Unified High-Speed Builder for COURSE 04: コア文型スピーキング (02課 ~ 24課)
- Images: 69 warm 16:9 Korean daily-life illustrations (public/nb/grammar/g02-cut1.webp ~ g24-cut3.webp)
  via Gemini Image API (zero text/letters inside images).
- Audio: 115 natural Korean MP3s (public/audio/step03-ko/g02-s1..s3.mp3, g02-ex1..ex2.mp3 ~ g24-*)
  + 64 Chapter preview voca MP3s (public/audio/step-voca-ko/grm-ch1-v01.mp3 ~ grm-ch4-v16.mp3)
  via free, unlimited edge-tts.
- TypeScript modules:
  - src/nobinobi/modules/grammar-scene/grammar-lessons.ts (01~24課 complete data)
  - src/nobinobi/modules/grammar-scene/grammar-voca.ts (4 Chapter preview voca sets x 16 words = 64 words)
"""
import argparse
import asyncio
import base64
from concurrent.futures import ThreadPoolExecutor, as_completed
from io import BytesIO
import json
import re
import sys
import time
import urllib.request
from pathlib import Path
from PIL import Image, ImageOps
import edge_tts

ROOT = Path(r"D:\000_New Projects\ChinchaHangul")
sys.path.insert(0, str(ROOT / "scripts"))

from build_today_all_voices import KEY
from grammar_scene_spec import CHAPTER_META, GRAMMAR_LESSONS_02_24

IMG_DIR = ROOT / "public" / "nb" / "grammar"
AUDIO_DIR = ROOT / "public" / "audio" / "step03-ko"
VOCA_AUDIO_DIR = ROOT / "public" / "audio" / "step-voca-ko"

IMG_DIR.mkdir(parents=True, exist_ok=True)
AUDIO_DIR.mkdir(parents=True, exist_ok=True)
VOCA_AUDIO_DIR.mkdir(parents=True, exist_ok=True)

IMAGE_MODELS = [
    "gemini-3.1-flash-image",
    "gemini-2.5-flash-image",
    "gemini-3-pro-image-preview",
]

STYLE_BASE = (
    "16:9 widescreen warm modern Korean lifestyle anime illustration, clean delicate lineart, "
    "soft pastel cinematic daylight, cozy realistic Seoul everyday scenery, Studio Ghibli meets modern Korean webtoon warmth. "
    "Pure illustration with ZERO text, ZERO letters, ZERO Korean or English signs, ZERO numbers, ZERO watermarks, ZERO speech bubbles anywhere."
)

# Existing Lesson 01 preserved verbatim
LESSON_01 = {
    "id": 1,
    "chapterId": 1,
    "levelLabel": "TOPIK I〜II（初中級）",
    "chapterLabel": "Chapter 01 · 動作・状態・試み",
    "tabTitle": "01. 〜고 있어요（動作の進行・着用状態の持続）",
    "cleanPattern": "動詞語幹 + 고 있어요",
    "grammarNameJa": "現在進行中の動作・身につけている状態の持続（〜ています）",
    "connectRuleJa": "パッチムの有無に関係なく【動詞の語幹 ＋ 고 있어요 / 고 있습니다】をそのまま接続！（例：읽다 → 읽고 있어요 / 마시다 → 마시고 있어요）",
    "summaryJa": "今まさに目の前で行われている動作（〜しているところです）や、服・眼鏡・帽子などを身につけた状態が続いているときに使う韓国語会話の最重要コア文型です。",
    "nuancePointsJa": [
        "パッチムがあってもなくても語幹にそのまま「-고 있어요」をつけるだけなので、活用の例外がほとんどありません（「ㄹ」語幹の 살다 → 살고 있어요 もそのまま接続）。",
        "さらに丁寧な尊敬表現にしたいときは「〜고 계세요（〜ていらっしゃいます）」を使います。",
        "日本語の「座っています」「立っています」のような姿勢の維持は「앉아 있어요 / 서 있어요（〜아/어 있어요）」を使う点だけ区別しましょう！",
    ],
    "cautionJa": [
        "❌ 誤用例：「소파에 앉고 있어요」は「今まさに腰を下ろしている最中（スローモーション）」に聞こえます。座った状態で本を読んでいるときは「앉아서 읽고 있어요」と言います。",
        "⭕ 着用動詞（입다 着る・쓰다 かぶる/かける・신다 履く・메다 背負う）は日本語と同じく「안경을 쓰고 있어요（眼鏡をかけています）」と「-고 있어요」で表します。",
    ],
    "extraExamples": [
        {
            "ko": "지금 지하철을 타고 가고 있어요.",
            "kana": "チグム チハチョルル タゴ カゴ イッソヨ。",
            "ja": "今、地下鉄に乗って向かっています。",
            "audioSrc": "/audio/step03-ko/g01-ex1.mp3",
        },
        {
            "ko": "동생은 귀여운 안경을 쓰고 있어요.",
            "kana": "トンセンウン クィヨウン アンギョンウル ッスゴ イッソヨ。",
            "ja": "妹（弟）は可愛い眼鏡をかけています。",
            "audioSrc": "/audio/step03-ko/g01-ex2.mp3",
        },
    ],
    "sentences": [
        {
            "id": 1,
            "image": "/nb/grammar/g01-cut1.webp",
            "audioSrc": "/audio/step03-ko/g01-s1.mp3",
            "japanesePrompt": "ミンスさんがソファに座って韓国語の本を読んでいます。",
            "koreanAnswer": "민수 씨가 소파에 앉아서 한국어 책을 읽고 있어요.",
            "kanaReading": "ミンス ッシガ ソパエ アンジャソ ハングゴ チェグル イルッコ イッソヨ。",
            "words": [
                {"ko": "소파에 앉아서", "kana": "ソパエ アンジャソ", "ja": "ソファに座って"},
                {"ko": "한국어 책", "kana": "ハングゴ チェク", "ja": "韓国語の本"},
                {"ko": "읽고 있어요", "kana": "イルッコ イッソヨ", "ja": "読んでいます（읽다＋고 있어요）"},
            ],
        },
        {
            "id": 2,
            "image": "/nb/grammar/g01-cut2.webp",
            "audioSrc": "/audio/step03-ko/g01-s2.mp3",
            "japanesePrompt": "ユナさんがカフェの窓際で温かいお茶を飲んでいます。",
            "koreanAnswer": "유나 씨가 카페 창가에서 따뜻한 차를 마시고 있어요.",
            "kanaReading": "ユナ ッシガ カペ チャンッカエソ タットゥタン チャルル マシゴ イッソヨ。",
            "words": [
                {"ko": "창가에서", "kana": "チャンッカエソ", "ja": "窓際で"},
                {"ko": "따뜻한 차", "kana": "タットゥタン チャ", "ja": "温かいお茶"},
                {"ko": "마시고 있어요", "kana": "マシゴ イッソヨ", "ja": "飲んでいます（마시다＋고 있어요）"},
            ],
        },
        {
            "id": 3,
            "image": "/nb/grammar/g01-cut3.webp",
            "audioSrc": "/audio/step03-ko/g01-s3.mp3",
            "japanesePrompt": "友だち同士が漢江（ハンガン）公園で一緒に写真を撮っています。",
            "koreanAnswer": "친구들이 한강 공원에서 같이 사진을 찍고 있어요.",
            "kanaReading": "チングドゥリ ハンガン コンウォネソ カチ サジヌル ッチッコ イッソヨ。",
            "words": [
                {"ko": "한강 공원", "kana": "ハンガン コンウォン", "ja": "漢江公園"},
                {"ko": "같이", "kana": "カチ", "ja": "一緒に（口蓋音化で[カチ]）"},
                {"ko": "사진을 찍고 있어요", "kana": "サジヌル ッチッコ イッソヨ", "ja": "写真を撮っています"},
            ],
        },
    ],
}


async def _edge_tts_mp3(text: str, dst: Path):
    comm = edge_tts.Communicate(text=text, voice="ko-KR-SunHiNeural", rate="+0%", pitch="+0Hz")
    await comm.save(str(dst))


def synth_mp3(text: str, dst: Path):
    if dst.exists() and dst.stat().st_size > 1500:
        return
    clean = re.sub(r"[〜~…]+", " ", text).strip() or text
    for attempt in range(4):
        try:
            asyncio.run(_edge_tts_mp3(clean, dst))
            if dst.exists() and dst.stat().st_size > 1500:
                return
        except Exception as e:
            print(f"[MP3 RETRY {attempt+1}] {dst.name}: {e}")
            time.sleep(1.2 * (attempt + 1))
    raise RuntimeError(f"Failed MP3 for {dst.name}: {text}")


def gen_webp(dest: Path, prompt: str):
    if dest.exists() and dest.stat().st_size > 10_000:
        print(f"[SKIP IMG] {dest.name}")
        return dest
    full_prompt = f"{STYLE_BASE} {prompt}"
    for model in IMAGE_MODELS:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        body = {
            "contents": [{"parts": [{"text": full_prompt}]}],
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
                    fitted.save(dest, "WEBP", quality=86, method=4)
                    print(f"[OK IMG] {dest.name} via {model} ({dest.stat().st_size // 1024} KB)")
                    return dest
            except Exception as e:
                print(f"[IMG RETRY] {dest.name} ({model} #{attempt+1}): {e}")
                time.sleep(2.5 * (attempt + 1))
    raise RuntimeError(f"Failed generating {dest}")


def build_ts_modules():
    all_lessons = [LESSON_01]
    for ls in GRAMMAR_LESSONS_02_24:
        code = f"g{ls['id']:02d}"
        out_ls = {
            "id": ls["id"],
            "chapterId": ls["chapterId"],
            "levelLabel": ls["levelLabel"],
            "chapterLabel": ls["chapterLabel"],
            "tabTitle": ls["tabTitle"],
            "cleanPattern": ls["cleanPattern"],
            "grammarNameJa": ls["grammarNameJa"],
            "connectRuleJa": ls["connectRuleJa"],
            "summaryJa": ls["summaryJa"],
            "nuancePointsJa": ls["nuancePointsJa"],
            "cautionJa": ls["cautionJa"],
            "extraExamples": [
                {
                    "ko": ex["ko"],
                    "kana": ex["kana"],
                    "ja": ex["ja"],
                    "audioSrc": f"/audio/step03-ko/{code}-ex{idx}.mp3",
                }
                for idx, ex in enumerate(ls["extraExamples"], start=1)
            ],
            "sentences": [
                {
                    "id": s["id"],
                    "image": f"/nb/grammar/{code}-cut{s['id']}.webp",
                    "audioSrc": f"/audio/step03-ko/{code}-s{s['id']}.mp3",
                    "japanesePrompt": s["japanesePrompt"],
                    "koreanAnswer": s["koreanAnswer"],
                    "kanaReading": s["kanaReading"],
                    "words": s["words"],
                }
                for s in ls["sentences"]
            ],
        }
        all_lessons.append(out_ls)

    # Emit grammar-lessons.ts
    lessons_ts = (
        "export interface WordChip {\n"
        "  ko: string\n"
        "  kana: string\n"
        "  ja: string\n"
        "}\n\n"
        "export interface VisualSceneSentence {\n"
        "  id: number\n"
        "  image: string\n"
        "  audioSrc: string\n"
        "  japanesePrompt: string\n"
        "  koreanAnswer: string\n"
        "  kanaReading: string\n"
        "  words: WordChip[]\n"
        "}\n\n"
        "export interface GrammarPatternSample {\n"
        "  id: number\n"
        "  chapterId: number\n"
        "  levelLabel: string\n"
        "  chapterLabel: string\n"
        "  tabTitle: string\n"
        "  cleanPattern: string\n"
        "  grammarNameJa: string\n"
        "  connectRuleJa: string\n"
        "  summaryJa: string\n"
        "  nuancePointsJa: string[]\n"
        "  cautionJa: string[]\n"
        "  extraExamples: Array<{\n"
        "    ko: string\n"
        "    kana: string\n"
        "    ja: string\n"
        "    audioSrc: string\n"
        "  }>\n"
        "  sentences: VisualSceneSentence[]\n"
        "}\n\n"
        "export interface GrammarChapterMeta {\n"
        "  id: number\n"
        "  label: string\n"
        "  range: [number, number]\n"
        "  thumb: string\n"
        "}\n\n"
        f"export const GRAMMAR_CHAPTERS: GrammarChapterMeta[] = {json.dumps(CHAPTER_META, ensure_ascii=False, indent=2)}\n\n"
        f"export const GRAMMAR_LESSONS: GrammarPatternSample[] = {json.dumps(all_lessons, ensure_ascii=False, indent=2)}\n"
    )
    out_lessons = ROOT / "src" / "nobinobi" / "modules" / "grammar-scene" / "grammar-lessons.ts"
    out_lessons.write_text(lessons_ts, encoding="utf-8")
    print(f"[TS] Wrote {out_lessons} ({len(all_lessons)} lessons)")

    # Build Chapter 1~4 preview voca sets (16 words per chapter = 64 words total)
    voca_sets = []
    voca_mp3_jobs: list[tuple[str, Path]] = []

    for ch in CHAPTER_META:
        ch_id = ch["id"]
        ch_lessons = [ls for ls in all_lessons if ls["chapterId"] == ch_id and ls["id"] >= 2]
        words_out = []
        seen: set[str] = set()
        v_idx = 0

        for ls in ch_lessons:
            for s in ls["sentences"]:
                for w in s["words"]:
                    key = w["ko"].replace(" ", "")
                    if key in seen:
                        continue
                    seen.add(key)
                    v_idx += 1
                    if v_idx > 16:
                        break
                    mp3_name = f"grm-ch{ch_id}-v{v_idx:02d}.mp3"
                    voca_mp3_jobs.append((w["ko"], VOCA_AUDIO_DIR / mp3_name))
                    words_out.append({
                        "id": f"grm-ch{ch_id}-v{v_idx:02d}",
                        "korean": w["ko"],
                        "kana": w["kana"],
                        "meaningJa": w["ja"],
                        "posAndRule": f"{ls['id']:02d}課（{ls['cleanPattern']}）必須表現",
                        "audioSrc": f"/audio/step-voca-ko/{mp3_name}",
                        "episodeLineKo": s["koreanAnswer"],
                        "episodeLineJa": s["japanesePrompt"],
                        "episodeAudioSrc": s["audioSrc"],
                    })
                if v_idx >= 16:
                    break
            if v_idx >= 16:
                break

        lo, hi = ch["range"]
        voca_sets.append({
            "stepKey": "grammar-scene",
            "stepBadge": f"COURSE 04 連動 · {len(words_out)}語",
            "courseTitle": "コア文型スピーキング",
            "episodeTitle": f"{ch['label']}（{lo:02d}〜{hi:02d}課）",
            "thumbSrc": ch["thumb"],
            "summaryJa": f"{ch['label']}（{lo:02d}〜{hi:02d}課）の場面スピーチに登場する重要語彙・コア表現{len(words_out)}語です。",
            "words": words_out,
        })

    # Synthesize 64 voca MP3s
    with ThreadPoolExecutor(max_workers=6) as pool:
        futs = [pool.submit(synth_mp3, t, d) for t, d in voca_mp3_jobs]
        for f in as_completed(futs):
            f.result()
    print(f"[MP3] Voca MP3s ready: {len(voca_mp3_jobs)}")

    # Emit grammar-voca.ts
    voca_ts_lines = [
        "import type { LinkedStepKey, StepLinkedSet } from '../real-voca/RealVocaWorkspace'",
        "",
        "/**",
        " * Preview vocabulary sets for COURSE 04 Core Grammar Speaking (Chapters 1~4, Lessons 02~24).",
        " * Exported cleanly for integration into step-linked-voca-data.ts.",
        " */",
        "export const GRAMMAR_02_24_VOCA_SETS: StepLinkedSet[] = [",
    ]
    for s in voca_sets:
        voca_ts_lines.append("  {")
        voca_ts_lines.append("    stepKey: 'grammar-scene' as LinkedStepKey,")
        voca_ts_lines.append(f"    stepBadge: {json.dumps(s['stepBadge'], ensure_ascii=False)},")
        voca_ts_lines.append(f"    courseTitle: {json.dumps(s['courseTitle'], ensure_ascii=False)},")
        voca_ts_lines.append(f"    episodeTitle: {json.dumps(s['episodeTitle'], ensure_ascii=False)},")
        voca_ts_lines.append(f"    thumbSrc: {json.dumps(s['thumbSrc'], ensure_ascii=False)},")
        voca_ts_lines.append(f"    summaryJa: {json.dumps(s['summaryJa'], ensure_ascii=False)},")
        voca_ts_lines.append("    words: [")
        for w in s["words"]:
            voca_ts_lines.append("      {")
            for k in ("id", "korean", "kana", "meaningJa", "posAndRule", "audioSrc", "episodeLineKo", "episodeLineJa", "episodeAudioSrc"):
                voca_ts_lines.append(f"        {k}: {json.dumps(w[k], ensure_ascii=False)},")
            voca_ts_lines.append("      },")
        voca_ts_lines.append("    ],")
        voca_ts_lines.append("  },")
    voca_ts_lines.append("]")
    voca_ts_lines.append("")

    out_voca = ROOT / "src" / "nobinobi" / "modules" / "grammar-scene" / "grammar-voca.ts"
    out_voca.write_text("\n".join(voca_ts_lines), encoding="utf-8")
    print(f"[TS] Wrote {out_voca} ({len(voca_sets)} sets, {sum(len(s['words']) for s in voca_sets)} words)")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--lessons", nargs="+", type=int, help="Specific lesson IDs (e.g. 2 3 4)")
    parser.add_argument("--skip-images", action="store_true")
    parser.add_argument("--skip-audio", action="store_true")
    args = parser.parse_args()

    targets = [ls for ls in GRAMMAR_LESSONS_02_24 if not args.lessons or ls["id"] in args.lessons]

    if not args.skip_audio:
        mp3_jobs: list[tuple[str, Path]] = []
        for ls in targets:
            code = f"g{ls['id']:02d}"
            for s in ls["sentences"]:
                mp3_jobs.append((s["koreanAnswer"], AUDIO_DIR / f"{code}-s{s['id']}.mp3"))
            for idx, ex in enumerate(ls["extraExamples"], start=1):
                mp3_jobs.append((ex["ko"], AUDIO_DIR / f"{code}-ex{idx}.mp3"))
        print(f"Synthesizing {len(mp3_jobs)} lesson audio MP3s via edge-tts...")
        with ThreadPoolExecutor(max_workers=6) as pool:
            futs = [pool.submit(synth_mp3, t, d) for t, d in mp3_jobs]
            for f in as_completed(futs):
                f.result()
        print(f"[OK AUDIO] {len(mp3_jobs)} MP3s ready")

    if not args.skip_images:
        img_jobs: list[tuple[Path, str]] = []
        for ls in targets:
            code = f"g{ls['id']:02d}"
            for s in ls["sentences"]:
                img_jobs.append((IMG_DIR / f"{code}-cut{s['id']}.webp", s["imgPrompt"]))
        print(f"Generating {len(img_jobs)} 16:9 WEBP illustrations via Gemini Image API...")
        with ThreadPoolExecutor(max_workers=4) as pool:
            futs = [pool.submit(gen_webp, d, p) for d, p in img_jobs]
            for f in as_completed(futs):
                f.result()
        print(f"[OK IMAGES] {len(img_jobs)} WEBP files ready")

    build_ts_modules()


if __name__ == "__main__":
    main()
