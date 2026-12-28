# -*- coding: utf-8 -*-
from pathlib import Path
from PIL import Image
from travel_roleplay_spec import EPISODES

root = Path(__file__).resolve().parent.parent
img_ok, img_bad, sizes = 0, [], set()
mp3_ok, mp3_bad = 0, []
voca_ok, voca_bad = 0, []
max_words = 0
bad_phrase = []

for ep in EPISODES:
    for pov, rel in ep["images"].items():
        p = root / "public" / rel.lstrip("/")
        if not p.exists() or p.stat().st_size < 50000:
            img_bad.append(str(p))
        else:
            with Image.open(p) as im:
                sizes.add(im.size)
            img_ok += 1
    prefix = ep["audioPrefix"]
    for t in ep["turns"]:
        ko = t["korean"]
        if "두 인분" in ko:
            bad_phrase.append(ko)
        max_words = max(max_words, len(ko.split()))
        order = t["order"]
        for g in ("female", "male"):
            mp = root / "public" / "audio" / "roleplay-ko" / f"{prefix}-t0{order}-{g}.mp3"
            if not mp.exists() or mp.stat().st_size < 2000:
                mp3_bad.append(str(mp))
            else:
                mp3_ok += 1
    ep_id = ep["id"]
    for v_id, *_ in ep["voca"]:
        vp = root / "public" / "audio" / "step-voca-ko" / f"trv-{ep_id}-{v_id}.mp3"
        if not vp.exists() or vp.stat().st_size < 2000:
            voca_bad.append(str(vp))
        else:
            voca_ok += 1

print(f"IMAGES: {img_ok}/30 ok | sizes={sorted(sizes)} | bad={img_bad}")
print(f"ROLEPLAY_MP3: {mp3_ok}/160 ok | bad={mp3_bad}")
print(f"VOCA_MP3: {voca_ok}/60 ok | bad={voca_bad}")
print(f"MAX_WORDS_PER_TURN: {max_words} | BAD_PHRASE_CHECK: {bad_phrase}")
