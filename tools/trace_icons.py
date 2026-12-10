"""把透明背景的 PNG 圖示轉成 SVG(vtracer)。

用法:tools/.venv/bin/python tools/trace_icons.py <PNG 資料夾> <SVG 資料夾>
第一次使用:tools/.venv/bin/pip install vtracer
之後再跑 node tools/svg_clean.mjs <SVG 資料夾> <輸出資料夾> 裁掉多餘的畫布。
"""
import glob
import os
import sys
import vtracer

src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
# B 扁平貼紙風只有少數幾種平塗色,16 色就夠;簡化曲線讓檔案小一點
cfg = vtracer.Config(max_colors=16, filter_speckle=6, simplify=0.8, path_precision=1, optimize=2)
total = 0
for f in sorted(glob.glob(os.path.join(src, '*.png'))):
    out = os.path.join(dst, os.path.basename(f)[:-4] + '.svg')
    cfg.convert_file(f, out)
    total += os.path.getsize(out)
print(f'{len(glob.glob(os.path.join(src, "*.png")))} 張 → {dst}({total // 1024} KB)')
