"""把 codex 生成的一整張「圓形景點徽章」切成單張透明背景的 WebP。

用法:tools/.venv/bin/python tools/badge_crop.py <徽章表.png> <欄數> <列數> <輸出資料夾> <名稱1,名稱2,...> [邊長=320]
第一次使用:tools/.venv/bin/pip install pillow

做法:每一格裡,找出和背景色差很多、又不是地上淡色影子的像素,取它們的範圍找出圓心,
     再從圓心往外找到白色貼紙邊的外緣當半徑,裁下來、套一個圓形的透明遮罩(放大 4 倍畫再縮小,邊緣才平滑),縮成邊長 320 的 WebP。
     名稱寫 - 的格子會跳過。
"""
import math
import os
import sys

from PIL import Image, ImageDraw

sheet, cols, rows, out, names = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5].split(',')
size = int(sys.argv[6]) if len(sys.argv) > 6 else 320
os.makedirs(out, exist_ok=True)
im = Image.open(sheet).convert('RGB')
W, H = im.size
px = im.load()
corners = [px[0, 0], px[W - 1, 0], px[0, H - 1], px[W - 1, H - 1]]
BG = tuple(sum(c[k] for c in corners) / 4 for k in range(3))


def is_bg(p):
    d = sum((p[k] - BG[k]) ** 2 for k in range(3)) ** .5
    if d < 40:
        return True
    # 地上的淡色影子:暖米色、偏暗、不是白色
    return d < 90 and min(p) < 238 and p[0] - p[2] > 15 and max(p) < 245


RING = [(math.cos(a * math.pi / 60), math.sin(a * math.pi / 60)) for a in range(120)]
total = 0
for i, name in enumerate(names):
    if name == '-':
        continue
    cx, cy = i % cols, i // cols
    x0, y0, x1, y1 = cx * W // cols, cy * H // rows, (cx + 1) * W // cols, (cy + 1) * H // rows
    xs, ys = [], []
    for y in range(y0, y1, 2):
        for x in range(x0, x1, 2):
            if not is_bg(px[x, y]):
                xs.append(x)
                ys.append(y)
    if not xs:
        print('空的格子:', name)
        continue
    # 去掉零星的雜點:取 0.5% 到 99.5% 的範圍
    xs.sort()
    ys.sort()
    k = max(1, len(xs) // 200)
    bx0, bx1, by0, by1 = xs[k], xs[-k - 1], ys[k], ys[-k - 1]
    mx, my = (bx0 + bx1) / 2, (by0 + by1) / 2
    # 隔壁的徽章靠太近時,會伸進這一格的邊上,範圍就變得一邊比較長:
    # 這時用比較短的那一邊當直徑,從沒有碰到格子邊的那一側量圓心
    w, h = bx1 - bx0, by1 - by0
    if w > h * 1.03:
        if x1 - bx1 < 8 <= bx0 - x0:
            mx = bx0 + h / 2
        elif bx0 - x0 < 8 <= x1 - bx1:
            mx = bx1 - h / 2
    elif h > w * 1.03:
        if y1 - by1 < 8 <= by0 - y0:
            my = by0 + w / 2
        elif by0 - y0 < 8 <= y1 - by1:
            my = by1 - w / 2
    # 白色貼紙邊和奶油色背景很像,上面那一步找不到它:從圓心往外一圈一圈看,
    # 一圈上超過一半的點還不是背景(白邊或外框),就再往外,直到整圈都是背景為止
    r = min(w, h) / 2 * .95
    while r < min(w, h) / 2 * 1.2:
        ring = [px[min(W - 1, max(0, round(mx + r * c))), min(H - 1, max(0, round(my + r * s)))] for c, s in RING]
        if sum(1 for p in ring if sum((p[k] - BG[k]) ** 2 for k in range(3)) ** .5 > 12) < len(ring) / 2:
            break
        r += 1
    side = round(2 * r)
    bx, by = round(mx - side / 2), round(my - side / 2)
    box = (bx, by, bx + side, by + side)
    crop = im.crop(box).convert('RGBA')
    big = Image.new('L', (side * 4, side * 4), 0)
    ImageDraw.Draw(big).ellipse((0, 0, side * 4 - 1, side * 4 - 1), fill=255)
    crop.putalpha(big.resize((side, side), Image.LANCZOS))
    crop = crop.resize((size, size), Image.LANCZOS)
    f = os.path.join(out, name + '.webp')
    crop.save(f, 'WEBP', quality=82, method=6)
    total += os.path.getsize(f)
print(f'{len([n for n in names if n != "-"])} 個徽章 → {out}(共 {total // 1024} KB)')
