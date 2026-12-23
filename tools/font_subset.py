"""把 jf open 粉圓只留遊戲用到的字，改名成 NoreenRound，輸出 fonts/NoreenRound.woff2。

新增文字後重跑一次：
    tools/.venv/bin/python tools/font_subset.py

第一次使用要先準備：
    python3 -m venv tools/.venv
    tools/.venv/bin/pip install fonttools brotli
    下載 jf-openhuninn-2.1.ttf 放到 tools/fonts/
    （https://github.com/justfont/open-huninn-font/releases）

注意：2026-12 之後，字型裡有 377 個字是另外補的（374 個來自 Google Fonts 的 Huninn，
「䴉、厴、蛺」來自 Chiron GoRound TC）；直接重跑會少掉這些字，要再補一次。
只缺幾個字時不用重做：用 tools/font_extra.mjs 另外補一個小字型（NoreenRoundExtra.ttf）。
"""
import glob
import os
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'tools', 'fonts', 'jf-openhuninn-2.1.ttf')
OUT = os.path.join(ROOT, 'fonts', 'NoreenRound.woff2')

files = []
for pat in ('*.js', '*.html', '*.json', 'eel_adventure/**/*.js', 'eel_adventure/**/*.html', 'eel_adventure/**/*.json'):
    files += glob.glob(os.path.join(ROOT, pat), recursive=True)
text = ''.join(open(p, encoding='utf-8', errors='ignore').read() for p in files if '/tools/' not in p)

cps = {ord(c) for c in text if ord(c) >= 0x2E80}
cps |= set(range(0x20, 0x7F))                       # 英數
cps |= set(range(0x3000, 0x3040))                   # 全形標點、括號
cps |= set(range(0xFF01, 0xFF5F))                   # 全形英數符號
cps |= set(range(0x3105, 0x3130)) | {0x02C7, 0x02CA, 0x02CB, 0x02D9}  # 注音與聲調
cps |= {0x2026, 0x2014, 0x00B7, 0x2027, 0x300C, 0x300D}

cmap = TTFont(SRC).getBestCmap()
keep = sorted(c for c in cps if c in cmap)

opt = subset.Options()
opt.flavor = 'woff2'
opt.layout_features = ['*']
opt.name_IDs = ['*']
opt.notdef_outline = True
font = subset.load_font(SRC, opt)
s = subset.Subsetter(opt)
s.populate(unicodes=keep)
s.subset(font)
# 修改過的字型不能再用保留名稱 'open huninn'、'huninn'(OFL 第 3 條);版權、商標、作者、授權(ID 0、7、9、13…)照原文留著
for rec in font['name'].names:
    if rec.nameID in (1, 3, 4, 6, 16, 18, 21, 25):
        rec.string = 'NoreenRound'
os.makedirs(os.path.dirname(OUT), exist_ok=True)
subset.save_font(font, OUT, opt)
print(f'{len(keep)} 個字 → {OUT} ({os.path.getsize(OUT) / 1024:.0f} KB)')
