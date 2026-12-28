# -*- coding: utf-8 -*-
"""
Generate strongly-typed TypeScript datasets from travel_roleplay_spec.py:
- src/nobinobi/modules/travel-roleplay/travel-episodes.ts
- src/nobinobi/modules/travel-roleplay/travel-voca.ts
"""

from __future__ import annotations

import json
from pathlib import Path

from travel_roleplay_spec import EPISODES

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "src" / "nobinobi" / "modules" / "travel-roleplay"


def build_episodes_ts() -> str:
    ts_episodes = []
    for ep in EPISODES:
        prefix = ep["audioPrefix"]
        turns_out = []
        for t in ep["turns"]:
            order = t["order"]
            speaker = ep["clerkRoleJa"] if t["role"] == "clerk" else ep["customerRoleJa"]
            item = {
                "id": t["id"],
                "order": order,
                "role": t["role"],
                "speakerJa": speaker,
                "korean": t["korean"],
                "kana": t["kana"],
                "japanese": t["japanese"],
                "tipJa": t["tipJa"],
                "audioFemale": f"/audio/roleplay-ko/{prefix}-t0{order}-female.mp3",
                "audioMale": f"/audio/roleplay-ko/{prefix}-t0{order}-male.mp3",
            }
            if "bridge" in t:
                item["bridge"] = t["bridge"]
            turns_out.append(item)

        ts_episodes.append({
            "id": ep["id"],
            "epCode": ep["epCode"],
            "dayLabel": ep["dayLabel"],
            "locationJa": ep["locationJa"],
            "titleJa": ep["titleJa"],
            "subtitleJa": ep["subtitleJa"],
            "bridgeBadge": ep["bridgeBadge"],
            "clerkRoleJa": ep["clerkRoleJa"],
            "customerRoleJa": ep["customerRoleJa"],
            "clerkGender": ep["clerkGender"],
            "images": ep["images"],
            "turns": turns_out,
            "mameList": ep["mameList"],
        })

    body = json.dumps(ts_episodes, ensure_ascii=False, indent=2)
    return f"""// Auto-generated from scripts/travel_roleplay_spec.py (COURSE 03 · EP 01 ~ EP 10)

export interface RoleplayBridgeGrammar {{
  courseCode: string
  pattern: string
  labelJa: string
}}

export interface RoleplayTurn {{
  id: string
  order: number
  role: 'clerk' | 'customer'
  speakerJa: string
  korean: string
  kana: string
  japanese: string
  tipJa: string
  audioFemale: string
  audioMale: string
  bridge?: RoleplayBridgeGrammar
}}

export interface RoleplayMameItem {{
  badge: string
  termKo: string
  kana: string
  descJa: string
}}

export interface TravelRoleplayEpisode {{
  id: string
  epCode: string
  dayLabel: string
  locationJa: string
  titleJa: string
  subtitleJa: string
  bridgeBadge: string
  clerkRoleJa: string
  customerRoleJa: string
  clerkGender: 'male' | 'female'
  images: {{
    side: string
    clerk: string
    customer: string
  }}
  turns: RoleplayTurn[]
  mameList: RoleplayMameItem[]
}}

export const TRAVEL_ROLEPLAY_EPISODES: TravelRoleplayEpisode[] = {body}
"""


def build_voca_ts() -> str:
    packs = []
    all_words = []
    for ep in EPISODES:
        ep_id = ep["id"]
        turn_by_ko = {t["korean"]: t for t in ep["turns"]}
        words = []
        for v_id, ko, kana, ja, pos, ex_ko, ex_ja in ep["voca"]:
            matched = turn_by_ko.get(ex_ko)
            assert matched is not None, (
                f"Turn mismatch in {ep_id}/{v_id}: ex_ko={ex_ko!r} not found in turns!"
            )
            gender = (
                "male"
                if matched["role"] == "clerk" and ep["clerkGender"] == "male"
                else "female"
            )
            w = {
                "id": f"trv-{ep_id}-{v_id}",
                "korean": ko,
                "kana": kana,
                "meaningJa": ja,
                "posAndRule": pos,
                "audioSrc": f"/audio/step-voca-ko/trv-{ep_id}-{v_id}.mp3",
                "episodeLineKo": ex_ko,
                "episodeLineJa": ex_ja,
                "episodeAudioSrc": f"/audio/roleplay-ko/{ep['audioPrefix']}-t0{matched['order']}-{gender}.mp3",
            }
            words.append(w)
            all_words.append(w)
        packs.append({
            "episodeId": ep_id,
            "epCode": ep["epCode"],
            "titleJa": ep["titleJa"],
            "thumbSrc": ep["images"]["side"],
            "words": words,
        })

    packs_json = json.dumps(packs, ensure_ascii=False, indent=2)
    return f"""// Auto-generated from scripts/travel_roleplay_spec.py (COURSE 03 Preview Voca · EP 01 ~ EP 10)
import type {{ StepLinkedPreviewWord }} from '../real-voca/RealVocaWorkspace'

export interface TravelEpisodeVocaPack {{
  episodeId: string
  epCode: string
  titleJa: string
  thumbSrc: string
  words: StepLinkedPreviewWord[]
}}

export const TRAVEL_ROLEPLAY_VOCA_PACKS: TravelEpisodeVocaPack[] = {packs_json}

export const TRAVEL_ROLEPLAY_ALL_VOCA_WORDS: StepLinkedPreviewWord[] =
  TRAVEL_ROLEPLAY_VOCA_PACKS.flatMap((pack) => pack.words)
"""


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    (OUT_DIR / "travel-episodes.ts").write_text(build_episodes_ts(), encoding="utf-8")
    (OUT_DIR / "travel-voca.ts").write_text(build_voca_ts(), encoding="utf-8")
    print("Generated travel-episodes.ts and travel-voca.ts successfully.")


if __name__ == "__main__":
    main()
