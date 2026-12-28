# -*- coding: utf-8 -*-
"""
Exports REAL_VOCA_18_TOPICS + output/real_voca_18_boxes.json into
src/nobinobi/modules/real-voca/basic-voca-scenes.ts with zero pin numbers or zoom fields.
"""
import json
from pathlib import Path
from real_voca_18_spec import REAL_VOCA_18_TOPICS

ROOT = Path(r"D:\000_New Projects\ChinchaHangul")
BOXES_JSON = ROOT / "output" / "real_voca_18_boxes.json"
OUT_TS = ROOT / "src" / "nobinobi" / "modules" / "real-voca" / "basic-voca-scenes.ts"


def main():
    boxes_map = json.loads(BOXES_JSON.read_text(encoding="utf-8"))
    topics_out = []
    for topic in REAL_VOCA_18_TOPICS:
        tid = topic["id"]
        t_boxes = boxes_map[tid]
        assert len(t_boxes) == 10, f"Missing 10 boxes for {tid}"
        items_out = []
        for idx, (it, bx) in enumerate(zip(topic["items"], t_boxes), 1):
            ko, kana, m_ja, _, p_ko, p_kana, p_ja, note_ja = it
            items_out.append(
                {
                    "id": f"rv-{tid}-{idx:02d}",
                    "korean": ko,
                    "kana": kana,
                    "meaningJa": m_ja,
                    "nuanceNoteJa": note_ja,
                    "xPct": bx["xPct"],
                    "yPct": bx["yPct"],
                    "widthPct": bx["widthPct"],
                    "heightPct": bx["heightPct"],
                    "phraseKo": p_ko,
                    "phraseKana": p_kana,
                    "phraseJa": p_ja,
                    "wordAudioSrc": f"/audio/real-voca-ko/{tid}-{idx:02d}-word.mp3",
                    "phraseAudioSrc": f"/audio/real-voca-ko/{tid}-{idx:02d}-phrase.mp3",
                }
            )
        topics_out.append(
            {
                "id": tid,
                "code": topic["code"],
                "group": topic["group"],
                "tier": topic["tier"],
                "titleJa": topic["titleJa"],
                "subtitleJa": topic["subtitleJa"],
                "imageSrc": f"/nb/real-voca-scenes/{tid}.webp",
                "items": items_out,
            }
        )

    header = """export interface BasicVocaSceneItem {
  id: string
  korean: string
  kana: string
  meaningJa: string
  nuanceNoteJa: string
  xPct: number
  yPct: number
  widthPct: number
  heightPct: number
  phraseKo: string
  phraseKana: string
  phraseJa: string
  wordAudioSrc: string
  phraseAudioSrc: string
}

export interface BasicVocaSceneTopic {
  id: string
  code: string
  group: string
  tier: string
  titleJa: string
  subtitleJa: string
  imageSrc: string
  items: BasicVocaSceneItem[]
}

export const BASIC_VOCA_18_SCENES: BasicVocaSceneTopic[] = """
    ts_code = header + json.dumps(topics_out, ensure_ascii=False, indent=2) + "\n"
    OUT_TS.write_text(ts_code, encoding="utf-8")
    print(f"[OK] Wrote {OUT_TS} ({len(topics_out)} scenes, {sum(len(t['items']) for t in topics_out)} items)")


if __name__ == "__main__":
    main()
