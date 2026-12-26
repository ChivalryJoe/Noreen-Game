# 把「景點與問答內容.xlsx」匯入遊戲:產生 prototype/xdata.js(景點介紹/導覽詞、朋友自我介紹與被動技能、問答題庫)
# 用法:python tools/import_xlsx.py [xlsx 路徑] [--force]
# 注意:遊戲裡的 xdata.js 有很多查證後的更正沒有寫回 Excel(eel-v201 起)。內容不同時只列出差異、不寫檔;
#       確定要用 Excel 蓋掉更正才加 --force。只想加新內容,就照差異清單直接改 xdata.js。
# 之後要:① 確認新字都有注音(遊戲裡 zh() 找不到注音的字,補進 zhuyin4.js) ② 遞增 sw.js 的 VERSION ③ 重做自我介紹語音清單(tools/intro_list.json)
import json, os, re, sys, zipfile
from xml.etree import ElementTree as ET

NS = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
T = '{%s}t' % NS['m']


def load(path):
    """只用標準函式庫讀 xlsx:回傳 {分頁名: [ {欄位字母: 文字} ... ]}"""
    z = zipfile.ZipFile(path)
    ss = [''.join(t.text or '' for t in si.iter(T)) for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si', NS)]
    names = [s.get('name') for s in ET.fromstring(z.read('xl/workbook.xml')).find('m:sheets', NS)]
    out = {}
    for i, name in enumerate(names):
        rows = []
        for r in ET.fromstring(z.read('xl/worksheets/sheet%d.xml' % (i + 1))).iter('{%s}row' % NS['m']):
            row = {}
            for c in r.findall('m:c', NS):
                col = re.match('[A-Z]+', c.get('r')).group()
                v, t = c.find('m:v', NS), c.get('t')
                row[col] = ss[int(v.text)] if t == 's' and v is not None else ''.join(x.text or '' for x in c.iter(T)) if t == 'inlineStr' else (v.text if v is not None else '')
            rows.append(row)
        out[name] = rows
    return out


here = os.path.dirname(os.path.abspath(__file__))
args = [a for a in sys.argv[1:] if a != '--force']
src = args[0] if args else os.path.join(here, '..', '..', '知識查證', '景點與問答內容.xlsx')
d = load(src)
tr = str.maketrans({'，': ',', '！': '!', '？': '?', '：': ':', '；': ';'})   # 遊戲裡的標點用半形逗號、驚嘆號、問號
n = lambda s: (s or '').translate(tr).strip()
loc = {r['A']: {'b': n(r['F']), 'g': n(r['G'])} for r in d['景點'][1:]}
name2id = {r['D']: r['A'] for r in d['景點'][1:]}
fr = {r['A']: {'i': n(r['F']), 'r': r['H'], 't': n(r['I']), 's': r['J'], 'd': n(r['K'])} for r in d['朋友'][1:]}
q = {}
for r in d['問答'][1:]:
    row = [n(r['C']), n(r['D']), n(r['E']), n(r['F']), n(r['G'])]
    if r.get('I'):
        row += [r['I'], n(r.get('J'))]
    q.setdefault(name2id[r['A']], []).append(row)
dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
js = "'use strict';\n/* 由「景點與問答內容.xlsx」匯入的內容。重新匯入:python tools/import_xlsx.py */\nconst XLOC = %s;\nconst XFR = %s;\nconst XQ = %s;\n" % (dump(loc), dump(fr), dump(q))
out = os.path.join(here, '..', 'xdata.js')
if '--force' not in sys.argv and os.path.exists(out):
    rows = lambda l, f, q: {'%s %s' % (k, v) for d in (l, f) for k, v in d.items()} | {'%s %s' % (k, r) for k, v in q.items() for r in v}
    old = rows(*[json.loads(x) for x in re.findall(r'^const X\w+ = (.*);$', open(out, encoding='utf8').read(), re.M)])
    new = rows(loc, fr, q)
    if old != new:
        for tag, s in (('只在 xdata.js(會被蓋掉)', old - new), ('只在 Excel', new - old)):
            print('%s:%d 筆' % (tag, len(s)))
            for x in sorted(s)[:10]:
                print('   ', x[:110])
        sys.exit('沒有寫入:xdata.js 和 Excel 內容不同。確定要用 Excel 蓋掉,請加 --force')
open(out, 'w', encoding='utf8').write(js)
print('景點', len(loc), '朋友', len(fr), '題目', sum(len(v) for v in q.values()))
