"""把交件的全彩圖轉成遊戲用的小張 WebP,再重新產生 artindex.js(哪些朋友、景點、節慶、明信片已經有新圖)。

用法:python3.12 tools/art_index.py(要有 Pillow;約半分鐘)。母檔不在 git 裡;沒有母檔時不轉檔,只照現有的 WebP 重做 artindex.js
新增或刪除圖片之後跑一次。交件的 PNG 是母檔,遊戲不直接讀(一張 1~3 MB,iPad 一次列很多張會撐不住):
  img/friends_color/<id>.png   → img/friends/<id>.webp(512×512,背景透明)
  img/pests_color/<id>.png     → img/pests/<id>.webp(512×512,背景透明;「要小心的生物」和觀察紀錄用,14 種都有,不列進 artindex.js)
  img/postcards_color/<id>.png → img/postcards/<id>.webp(960×640)
"""
import os

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def ids(folder: str, ext: str) -> list[str]:
    d = os.path.join(root, folder)
    return sorted(f[:-len(ext)] for f in os.listdir(d) if f.endswith(ext)) if os.path.isdir(d) else []


def to_webp(src: str, dst: str, size: tuple[int, int]) -> None:
    from PIL import Image      # 放這裡:沒有母檔的 clone 不用裝 Pillow 也能重做 artindex.js
    with Image.open(os.path.join(root, src)) as im:
        im.resize(size, Image.LANCZOS).save(os.path.join(root, dst), quality=82, method=4)


jobs = []
for master, out, size in (('img/friends_color', 'img/friends', (512, 512)), ('img/pests_color', 'img/pests', (512, 512)), ('img/postcards_color', 'img/postcards', (960, 640))):
    os.makedirs(os.path.join(root, out), exist_ok=True)
    jobs += [(f'{master}/{i}.png', f'{out}/{i}.webp', size) for i in ids(master, '.png')]
for j in jobs:
    to_webp(*j)

fr, fc, lo, fe, ca = (ids('img/friends', '.svg'), ids('img/friends', '.webp'), ids('img/places', '.webp'),
                      ids('img/fest', '.webp'), ids('img/postcards', '.webp'))
js = ("'use strict';\n"
      "/* 自動產生(tools/art_index.py),請勿手改:FRIEND_IMG、LOC_IMG、FEST_IMG = 有 B 扁平貼紙風的圖;FRIEND_COLOR、CARD_IMG = 有全彩繪本風的圖 */\n"
      f"const FRIEND_IMG = new Set('{','.join(fr)}'.split(','));\n"
      f"const FRIEND_COLOR = new Set('{','.join(fc)}'.split(','));\n"
      f"const LOC_IMG = new Set('{','.join(lo)}'.split(','));\n"
      f"const FEST_IMG = new Set('{','.join(fe)}'.split(','));\n"
      f"const CARD_IMG = new Set('{','.join(ca)}'.split(','));\n")
open(os.path.join(root, 'artindex.js'), 'w', encoding='utf-8', newline='\n').write(js)
print(f'artindex.js:朋友 {len(fr)} 位舊圖、{len(fc)} 位全彩,景點 {len(lo)} 個、節慶 {len(fe)} 個、明信片 {len(ca)} 張')
