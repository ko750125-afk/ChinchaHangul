"""Generate remaining 5 visual assets via Gemini image model (sequentially with retry backoff) and convert all 8 assets cleanly into public/."""
import base64
import json
import os
import shutil
import time
import urllib.error
import urllib.request
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(r"D:\000_New Projects\ChinchaHangul")
ARTIFACT = Path(r"C:\Users\USER\.gemini\antigravity\brain\e582d767-ad3a-4658-a1fa-59b3dfe3b30d")

def load_api_key() -> str:
    env_path = Path(r"D:\000_New Projects\nobinobi_kr\.env.local")
    for line in env_path.read_text(encoding="utf-8-sig").splitlines():
        k, sep, v = line.partition("=")
        if sep and k.strip() == "GEMINI_API_KEY":
            return v.strip().strip('"').strip("'")
    raise RuntimeError("Missing GEMINI_API_KEY")

KEY = load_api_key()

def save_16x9_webp_or_png(src_img: Image.Image, dest: Path):
    dest.parent.mkdir(parents=True, exist_ok=True)
    fitted = ImageOps.fit(src_img.convert("RGB"), (1280, 720), method=Image.Resampling.LANCZOS)
    if dest.suffix.lower() == ".webp":
        fitted.save(dest, "WEBP", quality=88)
    elif dest.suffix.lower() in (".jpg", ".jpeg"):
        fitted.save(dest, "JPEG", quality=90)
    else:
        fitted.save(dest, "PNG")
    print(f"[SAVED] {dest} ({dest.stat().st_size // 1024} KB)")

def generate_gemini_image(prompt: str, dest: Path):
    if dest.exists() and dest.stat().st_size > 20000:
        print(f"[SKIP] {dest} already exists")
        return
    models = [
        "gemini-2.5-flash-image",
        "gemini-3-pro-image-preview",
        "imagen-3.0-generate-002",
    ]
    for model in models:
        if model.startswith("imagen-"):
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:predict"
            body = {
                "instances": [{"prompt": prompt}],
                "parameters": {"sampleCount": 1, "aspectRatio": "16:9"},
            }
        else:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
            body = {
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {"responseModalities": ["IMAGE", "TEXT"]},
            }
        for attempt in range(2):
            req = urllib.request.Request(
                url,
                json.dumps(body).encode("utf-8"),
                {"Content-Type": "application/json", "x-goog-api-key": KEY},
            )
            try:
                with urllib.request.urlopen(req, timeout=120) as resp:
                    res = json.load(resp)
                raw_bytes = None
                if model.startswith("imagen-"):
                    preds = res.get("predictions", [])
                    if preds and "bytesBase64Encoded" in preds[0]:
                        raw_bytes = base64.b64decode(preds[0]["bytesBase64Encoded"])
                else:
                    for cand in res.get("candidates", []):
                        for part in cand.get("content", {}).get("parts", []):
                            inl = part.get("inlineData", {})
                            if inl.get("mimeType", "").startswith("image/"):
                                raw_bytes = base64.b64decode(inl["data"])
                                break
                if raw_bytes:
                    from io import BytesIO
                    im = Image.open(BytesIO(raw_bytes))
                    save_16x9_webp_or_png(im, dest)
                    time.sleep(1.2)
                    return
            except Exception as e:
                print(f"[WARN] {model} attempt {attempt+1} for {dest.name}: {e}")
                time.sleep(3)
    raise RuntimeError(f"Could not generate {dest}")

def main():
    # 1. Copy & fit the 3 already-generated images
    with Image.open(ARTIFACT / "hana_ep01_scene_01_1797941004288.jpg") as im:
        save_16x9_webp_or_png(im, ROOT / "public/ani-drama/hana-ep01/scene-01.png")
        save_16x9_webp_or_png(im, ROOT / "public/ani-drama/hana-ep01/poster.jpg")

    with Image.open(ARTIFACT / "ep01_seongsu_side_1797941015191.jpg") as im:
        save_16x9_webp_or_png(im, ROOT / "public/nb/roleplay/ep01-seongsu-side.webp")

    with Image.open(ARTIFACT / "hero_beginner_hangul_1797941025509.jpg") as im:
        save_16x9_webp_or_png(im, ROOT / "public/nb/hero/hero-beginner-hangul.webp")

    # 2. Generate the remaining 5 images
    tasks = [
        (
            ROOT / "public/ani-drama/hana-ep01/scene-02.png",
            "16:9 widescreen modern anime illustration, Makoto Shinkai warm sunlit aesthetic, no text or letters on signs. Bright morning on a trendy red-brick cafe street in Seongsu-dong, Seoul. A cheerful 24-year-old woman with a light brown bob haircut in a cream blouse, navy slacks, and canvas tote bag walking happily along the tree-lined red-brick sidewalk, stylish industrial brick cafe exterior and soft morning commuters in the background.",
        ),
        (
            ROOT / "public/ani-drama/hana-ep01/scene-03.png",
            "16:9 widescreen modern anime illustration, Makoto Shinkai warm sunlit aesthetic, no text or letters anywhere. At the wooden takeout counter of a trendy Seongsu-dong red-brick cafe in Seoul. A friendly young Korean male barista in a dark apron smiling and handing a clear iced Americano cup to a cheerful 24-year-old woman with light brown bob hair in a cream blouse, espresso machine and warm pendant lights glowing.",
        ),
        (
            ROOT / "public/ani-drama/hana-ep01/scene-04.png",
            "16:9 widescreen modern anime illustration, Makoto Shinkai warm sunlit aesthetic, no garbled text or letters. Clean modern Seoul subway station concourse in morning light. A cheerful 24-year-old woman with light brown bob hair in a cream blouse and navy slacks tapping a transit card on the sleek metallic subway turnstile gate while holding an iced Americano in her other hand, smiling brightly.",
        ),
        (
            ROOT / "public/nb/roleplay/ep01-seongsu-clerk.webp",
            "16:9 photorealistic Korean lifestyle POV photograph, no text or logos. First-person customer POV standing at the wooden counter of a trendy red-brick Seongsu-dong cafe in Seoul. Looking directly across the counter at a friendly smiling young Korean male barista in a beige apron over a white shirt. On the counter: a round black Korean cafe vibration bell puck, an iced vanilla latte, and a cute pastel cupholder with fresh flowers. Warm sunlight through big windows.",
        ),
        (
            ROOT / "public/nb/roleplay/ep01-seongsu-customer.webp",
            "16:9 photorealistic Korean lifestyle POV photograph, no text or logos. First-person barista POV from behind the espresso counter of a trendy red-brick Seongsu-dong cafe in Seoul, looking directly at a cheerful young Japanese female traveler in a cream knit cardigan smiling warmly as she orders at the counter. Warm exposed brick wall, sunlit cafe window, and pastel flower photo zone softly blurred behind her.",
        ),
    ]
    for dest, prompt in tasks:
        generate_gemini_image(prompt, dest)

    print("ALL 8 VISUAL ASSETS READY!")

if __name__ == "__main__":
    main()
