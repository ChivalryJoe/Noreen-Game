# 從程式裡找出所有「寫死的文字」會被唸出來的句子,輸出 raw_say.js 給 dump_say.html 使用
import re, json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
CJK = re.compile(r'[一-鿿]')
out = []
def add(who, t):
    if CJK.search(t) and '${' not in t: out.append([who, t])
for f in ['uikit.js', 'game.js', 'life.js', 'minigames.js', 'games2.js', 'map.js', 'extras.js', 'places.js']:
    s = (root / f).read_text(encoding='utf-8')
    # say('文字') 或 say('文字', who)
    for m in re.finditer(r"say\((['\"])((?:(?!\1).)*)\1(?:\s*,\s*(['\"]?)(\w+)\3)?\)", s):
        who = m.group(4) or 'guide'
        add('eel' if who in ('eelKey', 'key') else who, m.group(2))
    # 按鈕文字(按下去會唸)
    for m in re.finditer(r"btn\('([^']*)'", s): add('guide', m.group(1))
    # 隨機句子陣列(鰻說的話)
    for m in re.finditer(r"rand\(\[([^\]]*)\]\)", s):
        for q in re.findall(r"'([^']*)'", m.group(1)): add('eel', q)
# 鰻的需求、問候、節日、每日禮物
g = (root / 'game.js').read_text(encoding='utf-8')
m = re.search(r"const NEEDS = \{(.*?)\};", g, re.S)
for q in re.findall(r": '([^']*)'", m.group(1)): add('eel', q)
l = (root / 'life.js').read_text(encoding='utf-8')
for q in re.findall(r"'([^']*)'", l): add('eel', q)
# 去重
seen = set(); res = []
for w, t in out:
    if (w, t) not in seen: seen.add((w, t)); res.append([w, t])
(root / 'tools' / 'raw_say.js').write_text('window.RAW=' + json.dumps(res, ensure_ascii=False) + ';', encoding='utf-8')
print(len(res), 'raw lines')
