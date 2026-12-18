import glob
import json
import os
import sys
import numpy as np
from PIL import Image

MANIFEST_PATH = r"d:\000_New Projects\ChinchaHangul\scripts\word-sheets.json"
ARTIFACT_DIR = r"C:\Users\USER\.gemini\antigravity\brain\16261848-7718-411f-b88d-0b7e57df70d2"
SHEETS_DIR = os.path.join(ARTIFACT_DIR, "scratch", "sheets")
OUT_DIR = r"d:\000_New Projects\ChinchaHangul\public\art\words"

os.makedirs(OUT_DIR, exist_ok=True)


def find_sheet_image(sid: str) -> str | None:
    for ext in ("png", "jpg", "jpeg", "webp"):
        p = os.path.join(SHEETS_DIR, f"{sid}.{ext}")
        if os.path.exists(p):
            return p
    matches = sorted(
        glob.glob(os.path.join(ARTIFACT_DIR, f"{sid}_*.*")) + glob.glob(os.path.join(ARTIFACT_DIR, f"{sid}.*")),
        key=os.path.getmtime,
        reverse=True,
    )
    for m in matches:
        if m.lower().endswith((".png", ".jpg", ".jpeg", ".webp")):
            return m
    return None


def extract_cell(sheet_img: Image.Image, col: int, row: int, cols: int = 4, rows: int = 3, out_size: int = 362) -> Image.Image:
    w, h = sheet_img.size
    cw = w / cols
    ch = h / rows

    # Crop cell with tiny inner guard (1.5%) to avoid stray edge pixels
    pad_x = int(cw * 0.015)
    pad_y = int(ch * 0.015)
    x0 = int(round(col * cw)) + pad_x
    y0 = int(round(row * ch)) + pad_y
    x1 = int(round((col + 1) * cw)) - pad_x
    y1 = int(round((row + 1) * ch)) - pad_y

    cell = sheet_img.crop((x0, y0, x1, y1)).convert("RGB")
    arr = np.array(cell, dtype=np.int16)

    # Estimate local background color from the 4px outer perimeter of the cell
    top = arr[:4, :, :].reshape(-1, 3)
    bot = arr[-4:, :, :].reshape(-1, 3)
    left = arr[:, :4, :].reshape(-1, 3)
    right = arr[:, -4:, :].reshape(-1, 3)
    border = np.concatenate([top, bot, left, right], axis=0)
    bg_color = np.median(border, axis=0)

    # Distance from background color
    diff = np.max(np.abs(arr - bg_color), axis=2)
    mask = diff > 14

    if np.count_nonzero(mask) < 40:
        # Fallback if very pale object
        mask = diff > 7

    ys, xs = np.where(mask)
    if len(xs) == 0:
        raise ValueError(f"Empty cell at col={col}, row={row}")

    # Ignore tiny isolated corner dust by taking 0.3% - 99.7% quantiles if noisy,
    # or connected bounding box around main mass
    bx0, bx1 = int(xs.min()), int(xs.max()) + 1
    by0, by1 = int(ys.min()), int(ys.max()) + 1

    obj = cell.crop((bx0, by0, bx1, by1))
    obj_arr = np.array(obj, dtype=np.float32)

    # Whiten background smoothly so card background #FFFFFF blends invisibly
    obj_diff = np.max(np.abs(obj_arr - bg_color), axis=2)
    # Pixels within diff <= 8 become pure 255; 8..20 feather smoothly to original
    alpha = np.clip((obj_diff - 7.0) / 12.0, 0.0, 1.0)[..., None]
    cleaned = np.clip(obj_arr * alpha + 255.0 * (1.0 - alpha), 0, 255).astype(np.uint8)
    clean_obj = Image.fromarray(cleaned, mode="RGB")

    ow, oh = clean_obj.size
    target_box = int(out_size * 0.80)  # 80% occupancy matching item-1..12.webp
    scale = min(target_box / ow, target_box / oh)
    nw = max(1, int(round(ow * scale)))
    nh = max(1, int(round(oh * scale)))
    resized = clean_obj.resize((nw, nh), Image.Resampling.LANCZOS)

    canvas = Image.new("RGB", (out_size, out_size), (255, 255, 255))
    ox = (out_size - nw) // 2
    oy = (out_size - nh) // 2
    canvas.paste(resized, (ox, oy))
    return canvas


def process_sheets(filter_ids=None):
    with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
        sheets = json.load(f)

    count = 0
    for sheet in sheets:
        sid = sheet["sheet_id"]
        if filter_ids and sid not in filter_ids:
            continue
        img_path = find_sheet_image(sid)
        if not img_path:
            print(f"SKIP (not generated yet): {sid}")
            continue
        img = Image.open(img_path)
        n_items = len(sheet["items"])
        cols = 4 if n_items > 4 else n_items
        rows = 3
        for idx, item in enumerate(sheet["items"]):
            row = idx // 4
            col = idx % 4
            card = extract_cell(img, col, row, cols=4, rows=rows)
            out_path = os.path.join(OUT_DIR, f"{item['key']}.webp")
            card.save(out_path, "WEBP", quality=86, method=6)
            count += 1
        print(f"OK {sid} ({os.path.basename(img_path)}): sliced {len(sheet['items'])} cards ({img.size})")
    print(f"Total sliced cards: {count}")


if __name__ == "__main__":
    ids = sys.argv[1:] if len(sys.argv) > 1 else None
    process_sheets(ids)
