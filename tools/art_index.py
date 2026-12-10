"""依照 img/friends/*.svg 和 img/places/*.webp 重新產生 artindex.js(哪些朋友、景點已經有 B 風格新圖)。

用法:tools/.venv/bin/python tools/art_index.py
新增或刪除圖片之後跑一次;遊戲用 FRIEND_IMG / LOC_IMG 決定要顯示新圖還是原本的畫法。
"""
import os

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def ids(folder, ext):
    d = os.path.join(root, folder)
    return sorted(f[:-len(ext)] for f in os.listdir(d) if f.endswith(ext)) if os.path.isdir(d) else []


fr, lo = ids('img/friends', '.svg'), ids('img/places', '.webp')
js = ("'use strict';\n"
      "/* 自動產生(tools/art_index.py),請勿手改:哪些朋友和景點已經有 B 扁平貼紙風的新圖 */\n"
      f"const FRIEND_IMG = new Set('{','.join(fr)}'.split(','));\n"
      f"const LOC_IMG = new Set('{','.join(lo)}'.split(','));\n")
open(os.path.join(root, 'artindex.js'), 'w', encoding='utf-8').write(js)
print(f'artindex.js:朋友 {len(fr)} 位、景點 {len(lo)} 個')
