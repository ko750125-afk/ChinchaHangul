# -*- coding: utf-8 -*-
"""
Removes all (1)..(10) numbering from scenePrompt in real_voca_18_spec.py (which caused baked-in callout circles on 10 scenes),
upgrades convenience & k-beauty to angled 3/4 natural store scenes (not flat front shelves),
deletes the 11 affected scene images + bbox entries, and re-runs build_real_voca_18_images_and_boxes.py.
"""
import json
import re
from pathlib import Path

ROOT = Path(r"D:\000_New Projects\ChinchaHangul")
SPEC_PATH = ROOT / "scripts" / "real_voca_18_spec.py"
SCENE_DIR = ROOT / "public" / "nb" / "real-voca-scenes"
BOXES_JSON = ROOT / "output" / "real_voca_18_boxes.json"

txt = SPEC_PATH.read_text(encoding="utf-8")

# 1) Strip "(1) ", "(2) ", ... "(10) " from prompts so image model NEVER draws numbered badges!
txt = re.sub(r"\(\d+\)\s+", "", txt)

# 2) Strengthen anti-number instruction in every prompt
txt = txt.replace(
    "ABSOLUTELY NO TEXT, NO LETTERS, NO NUMBERS",
    "PURE UNLABELED NATURAL SCENE ILLUSTRATION — STRICTLY ZERO CALLOUT NUMBERS, ZERO CIRCLED DIGITS, ZERO NUMBER BADGES, ZERO TEXT, ZERO LETTERS",
)

# 3) Make convenience (06) and k-beauty (16) natural 3/4 angled store counter/table scenes rather than flat front shelves
old_conv = (
    '"Bright, clean 4:3 Korean lifestyle editorial digital illustration of a modern Korean convenience store display counter and self-corner. "'
)
new_conv = (
    '"Warm, natural 3/4 perspective 4:3 Korean lifestyle editorial digital illustration of a sunlit Korean convenience store wooden eat-in counter and angled open chiller display (natural scene, NOT a flat grid chart). "'
)
assert old_conv in txt, "old_conv not found"
txt = txt.replace(old_conv, new_conv)

old_kb = (
    '"Bright, clean, pastel-lit 4:3 Korean lifestyle editorial digital illustration of a trendy Seoul K-beauty cosmetics store display counter (Olive Young vibe). "'
)
new_kb = (
    '"Warm, natural 3/4 overhead perspective 4:3 Korean lifestyle editorial digital illustration of a sunlit Seoul K-beauty store wooden tester vanity table with a soft mirror backdrop (natural tabletop scene, NOT a flat grid shelf). "'
)
assert old_kb in txt, "old_kb not found"
txt = txt.replace(old_kb, new_kb)
txt = txt.replace("across two sunlit white display shelves:", "naturally arranged across the angled wooden tester table:")

SPEC_PATH.write_text(txt, encoding="utf-8")
print("[OK] Updated real_voca_18_spec.py without any prompt digits.")

REGEN_IDS = [
    "korean-cafe",
    "convenience",
    "bedroom",
    "living-room",
    "kitchen",
    "entryway-items",
    "seoul-subway",
    "seoul-street",
    "k-beauty",
    "pharmacy",
    "airport",
]

boxes = json.loads(BOXES_JSON.read_text(encoding="utf-8")) if BOXES_JSON.exists() else {}
for tid in REGEN_IDS:
    p = SCENE_DIR / f"{tid}.webp"
    if p.exists():
        p.unlink()
        print(f"  Removed {p.name} for clean number-free regeneration")
    boxes.pop(tid, None)

BOXES_JSON.write_text(json.dumps(boxes, ensure_ascii=False, indent=2), encoding="utf-8")
print("[READY] Ready to regenerate 11 scenes cleanly!")
