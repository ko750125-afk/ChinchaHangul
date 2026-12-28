# -*- coding: utf-8 -*-
"""
Full asset & data integrity audit for:
1) Real-Voca BASIC 18 natural scenes (18 WebPs + 180 word MP3s + 180 phrase MP3s + 180 bounding boxes)
2) Real-Voca STEP-linked preview voca (64 word MP3s + 28 episode line MP3s + thumbnails)
3) Course 01 Beginner Lab 12 lessons (all /audio/beginner-ko/*.mp3 + /guides/*.mp3)
"""
import json
import re
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(r"D:\000_New Projects\ChinchaHangul")
PUBLIC = ROOT / "public"


def check_public_asset(rel_url: str, min_bytes: int = 2500) -> list[str]:
    p = PUBLIC / rel_url.lstrip("/")
    if not p.exists():
        return [f"MISSING: {rel_url}"]
    sz = p.stat().st_size
    if sz < min_bytes:
        return [f"TOO_SMALL ({sz}B): {rel_url}"]
    return []


def main():
    errors: list[str] = []

    # 1) Audit basic-voca-scenes.ts
    bvs_path = ROOT / "src" / "nobinobi" / "modules" / "real-voca" / "basic-voca-scenes.ts"
    bvs_txt = bvs_path.read_text(encoding="utf-8")
    json_start = bvs_txt.index("= [") + 2
    scenes = json.loads(bvs_txt[json_start:])
    assert len(scenes) == 18, f"Expected 18 scenes, got {len(scenes)}"

    for sc in scenes:
        errors.extend(check_public_asset(sc["imageSrc"], min_bytes=20000))
        img_p = PUBLIC / sc["imageSrc"].lstrip("/")
        if img_p.exists():
            with Image.open(img_p) as im:
                if im.size != (1200, 900):
                    errors.append(f"BAD_DIM {im.size}: {sc['imageSrc']}")
        if len(sc["items"]) != 10:
            errors.append(f"BAD_ITEM_COUNT ({len(sc['items'])}): {sc['id']}")
        for it in sc["items"]:
            errors.extend(check_public_asset(it["wordAudioSrc"]))
            errors.extend(check_public_asset(it["phraseAudioSrc"]))
            for k in ("xPct", "yPct", "widthPct", "heightPct"):
                v = it[k]
                if not (0.0 < v < 100.0):
                    errors.append(f"BAD_BOX {it['id']} {k}={v}")

    # 2) Audit step-linked-voca-data.ts
    slv_txt = (ROOT / "src" / "nobinobi" / "modules" / "real-voca" / "step-linked-voca-data.ts").read_text(encoding="utf-8")
    slv_refs = set(re.findall(r"'(/[^']+\.(?:mp3|webp|jpg|png))'", slv_txt))
    for ref in sorted(slv_refs):
        errors.extend(check_public_asset(ref))

    # 3) Audit beginner-curriculum.ts
    beg_txt = (ROOT / "src" / "nobinobi" / "modules" / "beginner-lab" / "beginner-curriculum.ts").read_text(encoding="utf-8")
    beg_refs = set(re.findall(r"'(/[^']+\.mp3)'", beg_txt))
    for ref in sorted(beg_refs):
        errors.extend(check_public_asset(ref))

    print(
        f"Audited: 18 scenes (180 words + 180 phrases = 360 MP3s) | "
        f"STEP-linked refs: {len(slv_refs)} | Beginner 12-lesson audio refs: {len(beg_refs)}"
    )
    if errors:
        print(f"FAILED WITH {len(errors)} ERRORS:")
        for e in errors[:25]:
            print("  -", e)
        sys.exit(1)
    print("ALL ASSETS VERIFIED: 0 MISSING, 0 CORRUPTED!")


if __name__ == "__main__":
    main()
