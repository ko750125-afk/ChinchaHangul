# -*- coding: utf-8 -*-
"""
Generates all 18 natural 4:3 (1200x900) Real-Voca scene illustrations (ZERO numbers, ZERO text),
detects exact 2D bounding boxes [ymin, xmin, ymax, xmax] for all 10 objects in each scene using Gemini Vision,
saves boxes to output/real_voca_18_boxes.json, and renders 3 QA overlay contact sheets in scratch/
so every hitbox is visually verified before wiring into the UI.

Image Model Waterfall:
  gemini-3.1-flash-image -> gemini-3-pro-image -> nano-banana-pro-preview -> gemini-2.5-flash-image -> gemini-3.1-flash-lite-image
If all hit 429 quota, exits with special code 42 so caller can invoke ELDO Google Flow or schedule wakeup.
"""
import base64
import io
import json
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

from real_voca_18_spec import REAL_VOCA_18_TOPICS

ROOT = Path(r"D:\000_New Projects\ChinchaHangul")
SCENE_DIR = ROOT / "public" / "nb" / "real-voca-scenes"
SCENE_DIR.mkdir(parents=True, exist_ok=True)
OUT_DIR = ROOT / "output"
OUT_DIR.mkdir(parents=True, exist_ok=True)
BOXES_JSON = OUT_DIR / "real_voca_18_boxes.json"
SCRATCH = Path(r"C:\Users\USER\.gemini\antigravity\brain\e582d767-ad3a-4658-a1fa-59b3dfe3b30d\scratch")
SCRATCH.mkdir(parents=True, exist_ok=True)


def load_api_key() -> str:
    env_path = Path(r"D:\000_New Projects\nobinobi_kr\.env.local")
    for line in env_path.read_text(encoding="utf-8-sig").splitlines():
        k, sep, v = line.partition("=")
        if sep and k.strip() == "GEMINI_API_KEY":
            return v.strip().strip('"').strip("'")
    raise RuntimeError("Missing GEMINI_API_KEY")


KEY = load_api_key()

IMAGE_MODELS = [
    "gemini-3.1-flash-image",
    "gemini-3-pro-image",
    "nano-banana-pro-preview",
    "gemini-2.5-flash-image",
    "gemini-3.1-flash-lite-image",
]

VISION_MODELS = [
    "gemini-2.5-pro",
    "gemini-3.1-pro-preview",
    "gemini-2.5-flash",
    "gemini-3.8-flash",
]


def save_4x3_webp(im: Image.Image, dest: Path):
    rgb = im.convert("RGB")
    w, h = rgb.size
    target_ratio = 4.0 / 3.0
    cur_ratio = w / float(h)
    # If aspect ratio is already close to 4:3 (within 8%), fit cleanly; otherwise pad with edge color so no edge object gets clipped
    if abs(cur_ratio - target_ratio) / target_ratio <= 0.10:
        fitted = ImageOps.fit(rgb, (1200, 900), method=Image.Resampling.LANCZOS)
    else:
        fitted = ImageOps.pad(rgb, (1200, 900), method=Image.Resampling.LANCZOS, color=rgb.getpixel((4, 4)))
    dest.parent.mkdir(parents=True, exist_ok=True)
    fitted.save(dest, "WEBP", quality=88)


def generate_scene_image(topic: dict) -> Path:
    dest = SCENE_DIR / f"{topic['id']}.webp"
    if dest.exists() and dest.stat().st_size > 25000:
        print(f"[SKIP IMG] {dest.name} exists ({dest.stat().st_size // 1024} KB)", flush=True)
        return dest

    prompt = topic["scenePrompt"]
    quota_hits = 0
    for model in IMAGE_MODELS:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        for use_img_cfg in (True, False):
            gen_cfg: dict = {"responseModalities": ["IMAGE", "TEXT"]}
            if use_img_cfg:
                gen_cfg["imageConfig"] = {"aspectRatio": "4:3"}
            body = {
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": gen_cfg,
            }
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
                    im = Image.open(io.BytesIO(raw_bytes))
                    save_4x3_webp(im, dest)
                    print(f"[OK IMG] {dest.name} via {model} (orig={im.size}, {dest.stat().st_size // 1024} KB)", flush=True)
                    time.sleep(2.0)
                    return dest
            except urllib.error.HTTPError as e:
                err_txt = ""
                try:
                    err_txt = e.read().decode("utf-8", errors="ignore")[:220]
                except Exception:
                    pass
                if e.code == 400 and use_img_cfg:
                    continue
                if e.code == 429:
                    quota_hits += 1
                    print(f"  [429] {model} for {topic['id']} -> switching model...", flush=True)
                    time.sleep(2.5)
                    break
                print(f"  [HTTP {e.code}] {model} for {topic['id']}: {err_txt}", flush=True)
                break
            except Exception as e:
                print(f"  [ERR] {model} for {topic['id']}: {e}", flush=True)
                break

    if quota_hits >= len(IMAGE_MODELS):
        print("[QUOTA_EXHAUSTED_ALL_GEMINI_IMAGE_MODELS]", flush=True)
        sys.exit(42)
    raise RuntimeError(f"Failed to generate scene image for {topic['id']}")


def detect_bounding_boxes(topic: dict, img_path: Path) -> list[dict]:
    img_bytes = img_path.read_bytes()
    b64 = base64.b64encode(img_bytes).decode("ascii")

    targets_desc = "\n".join(
        f"{idx + 1}. id={idx + 1}, korean=\"{it[0]}\", visual=\"{it[3]}\""
        for idx, it in enumerate(topic["items"])
    )
    prompt = (
        "Locate each of the following 10 objects in this 4:3 illustration.\n"
        "Return ONLY a JSON array of 10 objects in exact order (id 1 to 10), where each element has:\n"
        '  {"id": <1..10>, "box_2d": [ymin, xmin, ymax, xmax]}\n'
        "using integer coordinates normalized from 0 to 1000 (0=top/left, 1000=bottom/right).\n"
        "Make each bounding box tightly enclose that specific object (or the clearest representative group of that item) "
        "so clicking inside the box selects that item cleanly.\n\n"
        f"Objects to locate:\n{targets_desc}"
    )

    for model in VISION_MODELS:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        body = {
            "contents": [
                {
                    "parts": [
                        {"inlineData": {"mimeType": "image/webp", "data": b64}},
                        {"text": prompt},
                    ]
                }
            ],
            "generationConfig": {
                "temperature": 0.1,
                "responseMimeType": "application/json",
            },
        }
        req = urllib.request.Request(
            url,
            json.dumps(body).encode("utf-8"),
            {"Content-Type": "application/json", "x-goog-api-key": KEY},
        )
        try:
            with urllib.request.urlopen(req, timeout=120) as resp:
                res = json.load(resp)
            txt = "".join(
                p.get("text", "")
                for c in res.get("candidates", [])
                for p in c.get("content", {}).get("parts", [])
            ).strip()
            txt = re.sub(r"^```(?:json)?|```$", "", txt, flags=re.MULTILINE).strip()
            arr = json.loads(txt)
            if isinstance(arr, dict) and "items" in arr:
                arr = arr["items"]
            if not isinstance(arr, list) or len(arr) != 10:
                raise ValueError(f"Expected 10 boxes, got {type(arr)} len={len(arr) if isinstance(arr, list) else 'n/a'}")
            out = []
            for idx, entry in enumerate(arr):
                b = entry.get("box_2d") or entry.get("box")
                ymin, xmin, ymax, xmax = [max(0.0, min(1000.0, float(v))) for v in b]
                if ymax <= ymin + 20:
                    ymax = min(1000.0, ymin + 80.0)
                if xmax <= xmin + 20:
                    xmax = min(1000.0, xmin + 80.0)
                cx = round((xmin + xmax) / 20.0, 2)
                cy = round((ymin + ymax) / 20.0, 2)
                wp = round(max(8.5, min(42.0, (xmax - xmin) / 10.0)), 2)
                hp = round(max(8.5, min(42.0, (ymax - ymin) / 10.0)), 2)
                out.append({"idx": idx + 1, "xPct": cx, "yPct": cy, "widthPct": wp, "heightPct": hp})
            print(f"[OK BOXES] {topic['id']} via {model}", flush=True)
            time.sleep(1.2)
            return out
        except Exception as e:
            print(f"  [WARN BOX] {model} for {topic['id']}: {e}", flush=True)
            time.sleep(2.0)
    raise RuntimeError(f"Failed bbox detection for {topic['id']}")


def render_qa_contact_sheets(all_boxes: dict):
    try:
        font = ImageFont.truetype(r"C:\Windows\Fonts\malgunbd.ttf", 16)
        title_font = ImageFont.truetype(r"C:\Windows\Fonts\malgunbd.ttf", 20)
    except Exception:
        font = ImageFont.load_default()
        title_font = font

    colors = [
        "#ef4444", "#f97316", "#eab308", "#22c55e", "#14b8a6",
        "#0ea5e9", "#3b82f6", "#6366f1", "#a855f7", "#ec4899",
    ]
    for sheet_idx in range(3):
        subset = REAL_VOCA_18_TOPICS[sheet_idx * 6 : (sheet_idx + 1) * 6]
        cw, ch = 600, 480
        canvas = Image.new("RGB", (cw * 2, ch * 3), (244, 247, 252))
        cdraw = ImageDraw.Draw(canvas)
        for i, topic in enumerate(subset):
            gx, gy = (i % 2) * cw, (i // 2) * ch
            img_p = SCENE_DIR / f"{topic['id']}.webp"
            if not img_p.exists():
                continue
            im = Image.open(img_p).convert("RGB").resize((580, 435), Image.Resampling.LANCZOS)
            idraw = ImageDraw.Draw(im)
            boxes = all_boxes.get(topic["id"], [])
            for b, item in zip(boxes, topic["items"]):
                col = colors[(b["idx"] - 1) % len(colors)]
                x0 = (b["xPct"] - b["widthPct"] / 2) / 100.0 * 580
                y0 = (b["yPct"] - b["heightPct"] / 2) / 100.0 * 435
                x1 = (b["xPct"] + b["widthPct"] / 2) / 100.0 * 580
                y1 = (b["yPct"] + b["heightPct"] / 2) / 100.0 * 435
                idraw.rectangle([x0, y0, x1, y1], outline=col, width=3)
                lbl = item[0]
                idraw.rectangle([x0, max(0, y0 - 22), min(578, x0 + len(lbl) * 16 + 12), max(22, y0)], fill=col)
                idraw.text((x0 + 5, max(1, y0 - 21)), lbl, fill="#ffffff", font=font)
            canvas.paste(im, (gx + 10, gy + 36))
            cdraw.text((gx + 14, gy + 8), f"{topic['code']} {topic['id']} ({topic['titleJa']})", fill="#0f172a", font=title_font)
        out_sheet = SCRATCH / f"voca_bbox_qa_sheet_{sheet_idx + 1}.jpg"
        canvas.save(out_sheet, "JPEG", quality=88)
        print(f"[QA SHEET] Saved {out_sheet}", flush=True)


def main():
    # Audit Japanese strings for stray Hangul/foreign typos first
    hangul_re = re.compile(r"[가-힣ㄱ-ㅎㅏ-ㅣ]")
    bad_kana_re = re.compile(r"[^\u30A0-\u30FF\u3000-\u303F ・ー！？。、（）0-9A-Za-z]")
    for t in REAL_VOCA_18_TOPICS:
        assert not hangul_re.search(t["titleJa"]), f"Hangul in titleJa: {t['titleJa']}"
        for it in t["items"]:
            ko, kana, m_ja, _, p_ko, p_kana, p_ja, _ = it
            assert not bad_kana_re.search(kana), f"Bad char in kana ({ko}): {kana}"
            assert not bad_kana_re.search(p_kana), f"Bad char in phraseKana ({ko}): {p_kana}"
            assert not hangul_re.search(p_ja), f"Stray Hangul in phraseJa ({ko}): {p_ja}"

    all_boxes = {}
    if BOXES_JSON.exists():
        all_boxes = json.loads(BOXES_JSON.read_text(encoding="utf-8"))

    for idx, topic in enumerate(REAL_VOCA_18_TOPICS, 1):
        print(f"=== [{idx:02d}/18] {topic['id']} ===", flush=True)
        img_path = generate_scene_image(topic)
        if topic["id"] not in all_boxes or len(all_boxes[topic["id"]]) != 10:
            all_boxes[topic["id"]] = detect_bounding_boxes(topic, img_path)
            BOXES_JSON.write_text(json.dumps(all_boxes, ensure_ascii=False, indent=2), encoding="utf-8")

    render_qa_contact_sheets(all_boxes)
    print("=== ALL 18 NATURAL SCENE IMAGES + 180 BOUNDING BOXES COMPLETED! ===", flush=True)


if __name__ == "__main__":
    main()
