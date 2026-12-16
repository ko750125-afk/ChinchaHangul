"""Optional asset preparation. Run with fonttools and brotli after changing headings."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
root=Path(__file__).resolve().parents[1]
original=root/'node_modules/@fontsource/zen-maru-gothic/files/zen-maru-gothic-japanese-900-normal.woff2'
target=root/'src/assets/maru-course.woff2'
font=TTFont(original, recalcTimestamp=False)
# Retain the entire kana and punctuation sets. New text can fall back to Noto Sans.
codes=set(range(32,127))|set(range(0x3000,0x3100))|set(range(0xff01,0xffef))
for p in (root/'src').rglob('*'):
    if p.suffix in {'.tsx','.ts','.json'}:
        codes.update(map(ord,p.read_text(encoding='utf-8')))
keep=codes.intersection(font.getBestCmap())
tool=subset.Subsetter()
tool.populate(unicodes=keep)
tool.subset(font)
target.parent.mkdir(exist_ok=True)
font.save(target)
assert keep.issubset(TTFont(target).getBestCmap())
print(len(keep),'code points;',original.stat().st_size,'->',target.stat().st_size,'bytes')
