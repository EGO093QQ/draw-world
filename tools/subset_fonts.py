"""著色紙用的圓體字型（只留用得到的字，檔案才小）。

字型：jf「粉圓」Huninn 與「注音粉圓」Bpmf Huninn（SIL OFL 1.1 開源授權）。
新增角色或改了著色紙文字之後，在專案根目錄執行：
    pip install fonttools brotli
    python3 tools/subset_fonts.py <Huninn.ttf> <BpmfHuninn.ttf>
字型原檔可從 Google Fonts 下載（Huninn、Bpmf Huninn）。
"""
import glob, sys
from fontTools import subset

SOURCES = ['js/core/sheetsvg.js', 'js/core/intros.js', 'print.html'] + glob.glob('js/scenes/*/characters.js') + glob.glob('js/scenes/*/index.js')

chars = set(chr(c) for c in range(0x20, 0x7f))
for f in SOURCES:
    for c in open(f, encoding='utf-8').read():
        if ord(c) >= 0x2e80:
            chars.add(c)
text = ''.join(sorted(chars))
print(len(chars), 'chars')

for src, out in zip(sys.argv[1:3], ['fonts/huninn-sheet.woff2', 'fonts/bpmf-huninn-sheet.woff2']):
    opts = subset.Options()
    opts.flavor = 'woff2'
    opts.layout_features = ['*']
    opts.name_IDs = ['*']
    font = subset.load_font(src, opts)
    sub = subset.Subsetter(opts)
    sub.populate(text=text)
    sub.subset(font)
    subset.save_font(font, out, opts)
    print(out)
