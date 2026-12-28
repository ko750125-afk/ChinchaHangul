# -*- coding: utf-8 -*-
"""
Export ALL scripts for Courses 02, 03, 04, 05 into a clean, editable Excel workbook
on the User's Desktop so 대표님 can directly edit any Korean line and we can re-import & rebuild.
Output: C:\\Users\\USER\\Desktop\\친차한글_전체대본_검수용.xlsx
"""

from __future__ import annotations

import json
import subprocess
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

ROOT = Path(__file__).resolve().parent.parent
DESKTOP_OUT = Path.home() / "Desktop" / "친차한글_전체대본_검수용.xlsx"

HEADER_FILL = PatternFill("solid", fgColor="1E3A8A")
HEADER_FONT = Font(name="Malgun Gothic", size=11, bold=True, color="FFFFFF")
EDIT_FILL = PatternFill("solid", fgColor="FFFBEB")
BODY_FONT = Font(name="Malgun Gothic", size=10)
KO_FONT = Font(name="Malgun Gothic", size=10, bold=True, color="0F172A")
THIN = Side(style="thin", color="CBD5E1")
BORDER = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)


def style_sheet(ws, col_widths: list[int], edit_col_idx: int) -> None:
    ws.freeze_panes = "A2"
    ws.row_dimensions[1].height = 26
    for col_i, width in enumerate(col_widths, start=1):
        col_letter = ws.cell(row=1, column=col_i).column_letter
        ws.column_dimensions[col_letter].width = width
        cell = ws.cell(row=1, column=col_i)
        cell.fill = HEADER_FILL
        cell.font = HEADER_FONT
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = BORDER

    for row in ws.iter_rows(min_row=2, max_row=ws.max_row, min_col=1, max_col=len(col_widths)):
        ws.row_dimensions[row[0].row].height = 24
        for idx, cell in enumerate(row, start=1):
            cell.border = BORDER
            cell.alignment = Alignment(
                horizontal="center" if idx <= 3 else "left",
                vertical="center",
                wrap_text=True,
            )
            if idx == edit_col_idx:
                cell.fill = EDIT_FILL
                cell.font = KO_FONT
            else:
                cell.font = BODY_FONT


def load_grammar_lessons() -> list[dict]:
    ts_path = ROOT / "src" / "nobinobi" / "modules" / "grammar-scene" / "grammar-lessons.ts"
    node_code = (
        "const fs = require('fs');"
        f"const src = fs.readFileSync({json.dumps(str(ts_path))}, 'utf8');"
        "const m = src.match(/export const GRAMMAR_LESSONS:\\s*GrammarPatternSample\\[\\]\\s*=\\s*(\\[[\\s\\S]*\\]);?\\s*$/);"
        "const data = Function('return ' + m[1])();"
        "process.stdout.write(JSON.stringify(data));"
    )
    res = subprocess.run(["node", "-e", node_code], capture_output=True, text=True, encoding="utf-8", check=True)
    return json.loads(res.stdout)


def main() -> None:
    wb = Workbook()

    # ------------------------------------------------------------------
    # Sheet 1: 03_여행회화 (EP 01 ~ EP 10)
    # ------------------------------------------------------------------
    ws3 = wb.active
    ws3.title = "03_여행회화"
    ws3.append(["ID", "화", "번호", "장소/제목", "화자", "한국어 대사 (수정칸)", "일본어 뜻 (참고)", "수정 메모"])
    import sys
    sys.path.insert(0, str(ROOT / "scripts"))
    import travel_roleplay_spec

    for ep in travel_roleplay_spec.EPISODES:
        for t in ep["turns"]:
            speaker = ep["clerkRoleJa"] if t["role"] == "clerk" else "여행객(손님)"
            ws3.append([
                t["id"],
                ep["epCode"],
                t["order"],
                ep["locationJa"],
                speaker,
                t["korean"],
                t["japanese"],
                "",
            ])
    style_sheet(ws3, [12, 8, 6, 24, 16, 46, 44, 24], edit_col_idx=6)

    # ------------------------------------------------------------------
    # Sheet 2: 02_애니드라마 (EP 01 ~ EP 12)
    # ------------------------------------------------------------------
    ws2 = wb.create_sheet("02_애니드라마")
    ws2.append(["ID", "화", "번호", "제목", "화자", "한국어 대사 (수정칸)", "일본어 뜻 (참고)", "수정 메모"])
    for ep_no in range(1, 13):
        ep_json = ROOT / "public" / "ani-drama" / f"hana-ep{ep_no:02d}" / "episode.json"
        if not ep_json.exists():
            continue
        data = json.loads(ep_json.read_text(encoding="utf-8"))
        labels = data.get("speakerLabels", {})
        for ln in data.get("lines", []):
            ws2.append([
                f"ani-ep{ep_no:02d}-{ln['order']:02d}",
                f"EP {ep_no:02d}",
                ln["order"],
                data.get("titleKo") or data.get("title", ""),
                labels.get(ln["speaker"], ln["speaker"]),
                ln["ko"],
                ln["ja"],
                "",
            ])
    style_sheet(ws2, [14, 8, 6, 26, 14, 46, 44, 24], edit_col_idx=6)

    # ------------------------------------------------------------------
    # Sheet 3: 04_코어문형 (01과 ~ 24과)
    # ------------------------------------------------------------------
    ws4 = wb.create_sheet("04_코어문형")
    ws4.append(["ID", "과", "구분", "문형", "한국어 문장 (수정칸)", "일본어 뜻 (참고)", "수정 메모"])
    for ls in load_grammar_lessons():
        no = int(ls["id"])
        for s in ls.get("sentences", []):
            ws4.append([
                f"g{no:02d}-s{s['id']}",
                f"{no:02d}과",
                f"장면 {s['id']}",
                ls["cleanPattern"],
                s["koreanAnswer"],
                s["japanesePrompt"],
                "",
            ])
        for idx, ex in enumerate(ls.get("extraExamples", []), start=1):
            ws4.append([
                f"g{no:02d}-ex{idx}",
                f"{no:02d}과",
                f"응용 {idx}",
                ls["cleanPattern"],
                ex["ko"],
                ex["ja"],
                "",
            ])
    style_sheet(ws4, [12, 8, 10, 26, 48, 46, 24], edit_col_idx=5)

    # ------------------------------------------------------------------
    # Sheet 4: 05_실사K드라마 (EP 01 ~ EP 12)
    # ------------------------------------------------------------------
    ws5 = wb.create_sheet("05_실사K드라마")
    ws5.append(["ID", "화", "번호", "핵심표현", "화자", "한국어 대사 (수정칸)", "일본어 뜻 (참고)", "수정 메모"])
    for ep_no in range(1, 13):
        ep_json = ROOT / "public" / "kdrama" / f"ep{ep_no:02d}" / "episode.json"
        if not ep_json.exists():
            continue
        data = json.loads(ep_json.read_text(encoding="utf-8"))
        labels = data.get("speakerLabels", {})
        for ln in data.get("lines", []):
            ws5.append([
                f"kd-ep{ep_no:02d}-{ln['order']:02d}",
                f"EP {ep_no:02d}",
                ln["order"],
                data.get("targetExpression", ""),
                labels.get(ln["speaker"], ln["speaker"]),
                ln["ko"],
                ln["ja"],
                "",
            ])
    style_sheet(ws5, [14, 8, 6, 28, 14, 48, 46, 24], edit_col_idx=6)

    wb.save(str(DESKTOP_OUT))
    print(f"EXPORTED: {DESKTOP_OUT}")
    print(
        f"ROWS -> 03_여행회화:{ws3.max_row-1}, 02_애니드라마:{ws2.max_row-1}, "
        f"04_코어문형:{ws4.max_row-1}, 05_실사K드라마:{ws5.max_row-1}"
    )


if __name__ == "__main__":
    main()
