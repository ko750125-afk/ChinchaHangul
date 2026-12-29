# -*- coding: utf-8 -*-
"""
Generate preview files only. The app uses Typecast Jinwoo and Jinhee.
Synthesize all COURSE 03 Travel Roleplay audio using free edge-tts:
- 10 episodes x 8 turns x 2 voices (female ko-KR-SunHiNeural + male ko-KR-InJoonNeural) = 160 MP3s
  -> output/travel-samples/roleplay-ko/{audioPrefix}-t0{order}-{female|male}.mp3
- 10 episodes x 6 preview voca words (female ko-KR-SunHiNeural) = 60 MP3s
  -> output/travel-samples/step-voca-ko/trv-{epId}-{vId}.mp3
"""

from __future__ import annotations

import asyncio
from pathlib import Path

import edge_tts

from travel_roleplay_spec import EPISODES

ROOT = Path(__file__).resolve().parent.parent
ROLEPLAY_DIR = ROOT / "output" / "travel-samples" / "roleplay-ko"
VOCA_DIR = ROOT / "output" / "travel-samples" / "step-voca-ko"

VOICE_FEMALE = "ko-KR-SunHiNeural"
VOICE_MALE = "ko-KR-InJoonNeural"

SEM = asyncio.Semaphore(8)


async def synth_one(text: str, voice: str, out_path: Path) -> None:
    async with SEM:
        out_path.parent.mkdir(parents=True, exist_ok=True)
        comm = edge_tts.Communicate(text=text, voice=voice, rate="-4%")
        await comm.save(str(out_path))


async def main() -> None:
    tasks = []
    roleplay_count = 0
    voca_count = 0

    for ep in EPISODES:
        prefix = ep["audioPrefix"]
        ep_id = ep["id"]
        for turn in ep["turns"]:
            order = turn["order"]
            ko = turn["korean"]
            f_path = ROLEPLAY_DIR / f"{prefix}-t0{order}-female.mp3"
            m_path = ROLEPLAY_DIR / f"{prefix}-t0{order}-male.mp3"
            tasks.append(synth_one(ko, VOICE_FEMALE, f_path))
            tasks.append(synth_one(ko, VOICE_MALE, m_path))
            roleplay_count += 2

        for v_id, ko, *_ in ep["voca"]:
            v_path = VOCA_DIR / f"trv-{ep_id}-{v_id}.mp3"
            tasks.append(synth_one(ko, VOICE_FEMALE, v_path))
            voca_count += 1

    print(f"Synthesizing {roleplay_count} roleplay MP3s + {voca_count} preview voca MP3s...")
    await asyncio.gather(*tasks)
    print(f"DONE! Total {roleplay_count + voca_count} MP3 files generated.")


if __name__ == "__main__":
    asyncio.run(main())
