# 把全台灣縣市界(g0v twCounty2010,公開資料)簡化成地圖用的 twdata.js
# 用法:先把 twCounty2010.geo.json 存成 twcounty_raw.json,再 python make_twmap.py
import json, math, pathlib
root = pathlib.Path(__file__).resolve().parent
d = json.load(open(root / 'twcounty_raw.json', encoding='utf-8'))

def rdp(pts, eps):
    if len(pts) < 3: return pts
    keep = [False] * len(pts); keep[0] = keep[-1] = True
    st = [(0, len(pts) - 1)]
    while st:
        a, b = st.pop(); ax, ay = pts[a]; bx, by = pts[b]
        dx, dy = bx - ax, by - ay; L = math.hypot(dx, dy) or 1e-12
        m, mi = -1, -1
        for i in range(a + 1, b):
            px, py = pts[i]; dist = abs(dy * (px - ax) - dx * (py - ay)) / L
            if dist > m: m, mi = dist, i
        if m > eps: keep[mi] = True; st += [(a, mi), (mi, b)]
    return [p for p, k in zip(pts, keep) if k]

def area(r):
    s = 0
    for i in range(len(r) - 1): s += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]
    return abs(s) / 2

out = []
for f in d['features']:
    g = f['geometry']; polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    rings = []
    for poly in polys:
        r = poly[0]
        if area(r) < 0.00004: continue            # 太小的礁石不要(約 0.5 平方公里)
        P = [(x, y) for x, y in r]; far = max(range(len(P)), key=lambda i: (P[i][0] - P[0][0]) ** 2 + (P[i][1] - P[0][1]) ** 2)   # 封閉的圈要先拆成兩段
        s = rdp(P[:far + 1], 0.0016)[:-1] + rdp(P[far:], 0.0016)
        if len(s) >= 4: rings.append(s)
    if not rings: print('EMPTY', f['properties']['name'], len(polys)); continue
    rings.sort(key=lambda r: -area(r))
    big = rings[0]; xs = [p[0] for p in big]; ys = [p[1] for p in big]
    out.append({'n': f['properties']['name'], 'c': [round((min(xs) + max(xs)) / 2, 3), round((min(ys) + max(ys)) / 2, 3)],
                'r': [[round(c, 3) for p in r for c in p] for r in rings]})
js = 'const TWDATA = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
(root.parent / 'twdata.js').write_text('// 全台灣縣市界(g0v twCounty2010 公開資料,經簡化)\n' + js, encoding='utf-8')
print(len(js) // 1024, 'KB,', sum(len(x['r']) for x in out), 'rings')
