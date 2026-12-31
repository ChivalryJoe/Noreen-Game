"""孩子自己蓋的房子。blender --background --factory-startup --python tools/town_houses.py
產生 try/houses.glb.js，一種造型一個網格 house_<名稱>。樣子照孩子選的初稿（docs/ui-proposal/houses-10.html）。
座標：x 右、y 上、z 朝玩家；y = 0 是地面。房子和院子放在 x -3.9～3.6、z -1.9～1.9 裡面，門一律在 x = DOOR、朝 +z。
畫在 roof() 裡的東西只有深淺，頂點的 alpha 是 0：遊戲（try/meadow.js 的 dyed）再乘上孩子選的屋頂顏色。"""
import base64
import random
from contextlib import contextmanager
from math import atan2, cos, pi, sin
from pathlib import Path

import bpy
import bmesh
from mathutils import Matrix, Vector

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / '.scratch'
WORK.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
CREAM, PEACH, WHITE, STONE, GLASS, GOLD = 'fff0cf', 'ffc9a8', 'fffaf0', 'efe2cd', 'a9def2', 'ffcf4f'
CORAL, PINK, ROSE, HEART, LEAF, LEAF2 = 'ff9a7e', 'ff9fae', 'ff8fa3', 'fff3b0', '7cc65e', '69b557'
MIX = (ROSE, 'ffe27a', 'ffffff', 'c9a2f0')
TILES = ('ffffff', 'f5f5f5', 'fbfbfb', 'eeeeee')      # 屋瓦的深淺
DOOR = -1.45
rng = random.Random(8)
bm = bmesh.new()
layer = bm.verts.layers.float_color.new('Col')
alpha = 1


def xyz(x, y, z):
    return Vector((x, -z, y))


def finish(vs, c, p=(0, 0, 0), rot=None, smooth=False):
    col = tuple((int(c[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)) + (alpha,)
    for v in vs:
        if rot is not None:
            v.co = rot @ v.co
        v.co += xyz(*p)
        v[layer] = col
        if smooth:
            for f in v.link_faces:
                f.smooth = True


@contextmanager
def roof():
    """屋頂：遊戲會換顏色的部分。"""
    global alpha
    alpha = 0
    yield
    alpha = 1


@contextmanager
def moved(x=0, y=0, z=0, turn=0, lean=0, tip=0, k=1):
    """裡面照原點、正面朝 +z 畫，畫完再擺：tip 往左右倒、lean 往玩家倒、turn 往右轉。"""
    old = set(bm.verts)
    yield
    m = Matrix.Rotation(turn, 3, 'Z') @ Matrix.Rotation(lean, 3, 'X') @ Matrix.Rotation(tip, 3, 'Y') * k
    for v in set(bm.verts) - old:
        v.co = m @ v.co + xyz(x, y, z)


def solid(points, faces, c, smooth=False):
    vs = [bm.verts.new(xyz(*p)) for p in points]
    fs = [bm.faces.new([vs[i] for i in f]) for f in faces]
    bmesh.ops.recalc_face_normals(bm, faces=fs)
    finish(vs, c, smooth=smooth)


def box(c, x, y, z, w, h, d, bevel=0, soft=1):
    """圓角（bevel）很費面數，只用在大塊的。soft 是圓角切幾段，2 段以上看起來是鼓鼓的。"""
    vs = bmesh.ops.create_cube(bm, size=1)['verts']
    for v in vs:
        v.co = Vector((v.co.x * w, v.co.y * d, v.co.z * h))
    if bevel:
        edges = list({e for v in vs for e in v.link_edges})
        made = bmesh.ops.bevel(bm, geom=edges + vs, offset=min(bevel, min(w, h, d) * .45), segments=soft, profile=.5, affect='EDGES')
        vs = set(made['verts'])
        vs.update(v for f in made['faces'] for v in f.verts)
    finish(vs, c, (x, y, z), smooth=soft > 1)


def orb(c, x, y, z, w, h=None, d=None, n=8):
    vs = bmesh.ops.create_uvsphere(bm, u_segments=n, v_segments=max(4, n // 2), radius=1)['verts']
    for v in vs:
        v.co = Vector((v.co.x * w, v.co.y * (d or w), v.co.z * (h or w)))
    finish(vs, c, (x, y, z), smooth=True)


def lathe(c, x, y, z, profile, n=16, deep=1):
    """把 (半徑, 高) 的輪廓轉一圈。deep 是前後壓扁幾倍。"""
    points = [(x + r * sin(2 * pi * j / n), y + h, z + r * deep * cos(2 * pi * j / n)) for r, h in profile for j in range(n)]
    faces = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(profile) - 1) for j in range(n)]
    solid(points, faces + [tuple(range(n)), tuple(range((len(profile) - 1) * n, len(profile) * n))], c, True)


def tube(c, path, r, n=6):
    """沿著路徑的圓管，兩頭封起來。"""
    path = [Vector(p) for p in path]
    points = []
    side = None
    for i, p in enumerate(path):
        way = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized()
        if side is None:
            side = way.cross(Vector((0, 0, 1)) if abs(way.z) < .9 else Vector((1, 0, 0))).normalized()
        side = (side - way * side.dot(way)).normalized()
        up = way.cross(side)
        points += [p + side * r * cos(2 * pi * j / n) + up * r * sin(2 * pi * j / n) for j in range(n)]
    faces = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(path) - 1) for j in range(n)]
    solid(points, faces + [tuple(range(n)), tuple(range((len(path) - 1) * n, len(path) * n))], c, True)


def slab(c, outline, back, front):
    """正面看是 outline（x, y）的一片，從 z = back 到 front。"""
    n = len(outline)
    points = [(x, y, z) for z in (back, front) for x, y in outline]
    solid(points, [tuple(range(n)), tuple(range(n, 2 * n))] + [(j, (j + 1) % n, n + (j + 1) % n, n + j) for j in range(n)], c)


def arch(w, h, n=8):
    """上面是半圓的門形。"""
    r = w / 2
    return [(-r, 0), (r, 0)] + [(r * cos(pi * i / n), h - r + r * sin(pi * i / n)) for i in range(n + 1)]


def end(name):
    global bm, layer
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    mesh.color_attributes.active_color_index = 0
    bpy.context.scene.collection.objects.link(bpy.data.objects.new(name, mesh))
    bm = bmesh.new()
    layer = bm.verts.layers.float_color.new('Col')


# ---------- 每種造型都用得到的零件 ----------
def round_window(x, y, z, r=.3):
    """白框圓窗，z 是牆面。"""
    ring = lambda q: [(q * cos(2 * pi * i / 16), q * sin(2 * pi * i / 16)) for i in range(16)]
    with moved(x, y, z):
        slab(WHITE, ring(r + .1), -.05, .09)
        slab(GLASS, ring(r), 0, .11)
        box(WHITE, 0, 0, .12, .055, r * 1.95, .05)
        box(WHITE, 0, 0, .12, r * 1.95, .055, .05)


def door(z, color, y=.22):
    """圓頂門、愛心、門把和兩階石階。z 是牆面。"""
    for i, r in ((0, .84), (1, .66)):
        lathe(STONE, DOOR, i * .1, z + .1, [(r, 0), (r, .07), (r - .05, .11)], 20, .8)
    with moved(DOOR, y, z):
        slab(WHITE, arch(1.24, 1.56, 10), -.1, .12)
        slab(color, arch(.98, 1.42, 10), 0, .19)
        t = [2 * pi * i / 18 for i in range(18)]
        slab(HEART, [(.21 * sin(a) ** 3, .98 + .014 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a))) for a in t], .15, .23)
        orb(GOLD, .3, .62, .22, .075, n=6)


def awning(y, z, w, color):
    """門口的條紋雨棚：從牆面 z 往前彎下來，前緣是一格格的圓弧。"""
    n, steps = round(w / .17), 4
    line = [(z + .56 * sin(pi / 2 * i / steps), y - .42 * (1 - cos(pi / 2 * i / steps))) for i in range(steps + 1)]
    line.append((line[-1][0] + .01, line[-1][1] - .12))
    for j in range(n):
        a, b = (DOOR + (j + s) * w / n - w / 2 for s in (0, 1))
        points = [(x, h - q, d) for q in (0, .07) for d, h in line for x in (a, b)]
        k = len(line) * 2
        faces = [(i, i + 1, i + 3, i + 2) for q in (0, k) for i in range(q, q + k - 2, 2)]
        faces += [(i + s, i + s + 2, i + s + 2 + k, i + s + k) for s in (0, 1) for i in range(0, k - 2, 2)]
        solid(points, faces + [(k - 2, k - 1, 2 * k - 1, 2 * k - 2), (0, 1, k + 1, k)], WHITE if j % 2 else color)


def picket(*points):
    """白色矮圍欄，沿著 (x, z) 的折線。"""
    for (x, z), (u, v) in zip(points, points[1:]):
        tube(WHITE, [(x, .44, z), (u, .44, v)], .055, 5)
        n = max(1, round(((u - x) ** 2 + (v - z) ** 2) ** .5 / .3))
        for i in range(1, n):
            box(WHITE, x + (u - x) * i / n, .22, z + (v - z) * i / n, .075, .44, .075)
    for x, z in points:
        box(WHITE, x, .27, z, .15, .54, .15)
        orb(WHITE, x, .6, z, .11, n=6)


def bloom(x, z, color, h=.5, k=1.7):
    """一朵有莖的花，花面朝上又朝玩家。"""
    tube(LEAF2, [(x, 0, z), (x, h, z)], .025, 3)
    orb(LEAF2, x + .09, h * .45, z, .1, .04, .05, 4)
    with moved(x, h, z, lean=-.6, k=k):
        petals = [((.1 + .07 * abs(cos(2.5 * a))) * cos(a), (.1 + .07 * abs(cos(2.5 * a))) * sin(a)) for a in (2 * pi * i / 15 for i in range(15))]
        slab(color, petals, 0, .05)
        orb(GOLD, 0, 0, .06, .065, .065, .045, 5)


def bush(x, z, k=1, colors=MIX):
    with moved(x, 0, z, k=k):
        for u, y, v, r in ((0, .3, 0, .42), (.38, .2, -.04, .3), (-.36, .2, -.04, .3)):
            orb(LEAF2, u, y, v, r, r * .9, n=10)
        for i in range(6):
            a = i * 1.05 - .4
            orb(colors[i % len(colors)], .4 * cos(a), .5 + .16 * (i % 2), .3 * sin(a) + .08, .11, n=5)


def stones(*points, r=.27):
    for x, z in points:
        lathe(STONE, x, 0, z, [(r * 1.15, 0), (r * 1.15, .05), (r, .09)], 10, .8)


def curved_roof(x, y, half, high, back, front, rows=6):
    """拱形的屋頂：一片片圓角瓦、屋脊、白色滾邊。y 是屋脊高度。回傳曲線：k 是 -1～1，算出 (x, y)。"""
    curve = lambda k, up=0: (x + half * k, y - high + high * sin((1 - abs(k)) * pi / 2) ** .85 + up)
    line = [curve(i / 9) for i in range(-9, 10)]
    slab(TILES[3], line + [(p, q - .13) for p, q in reversed(line)], back, front)
    cols = round((front - back) / .5)
    wide = (front - back) / cols
    for s in (-1, 1):
        for i in range(rows):
            (ax, ay), (bx, by) = curve(s * min(1, (i + 1.12) / rows), .02), curve(s * max(.02, (i - .12) / rows), .02)
            long, angle = ((ax - bx) ** 2 + (ay - by) ** 2) ** .5, atan2(ay - by, ax - bx)
            for j in range(cols):
                # 瓦片：平躺時長邊沿 +x，尾端是圓弧；下緣翹起來壓住下一排
                r, e = wide / 2, []
                for q in range(6):
                    a = -pi / 2 + pi * q / 5
                    e.append((long - .16 + .16 * cos(a), r * sin(a)))
                shape = [(0, -r), *e, (0, r)]
                n, c, sn, mid = len(shape), cos(angle), sin(angle), back + (j + .5) * wide
                points = []
                for t in (0, .1):
                    for u, v in shape:
                        up = (t + .05 * u / long) * s
                        points.append((bx + u * c - up * sn, by + u * sn + up * c, mid + v))
                solid(points, [tuple(range(n, 2 * n))] + [(q, (q + 1) % n, n + (q + 1) % n, n + q) for q in range(n - 1)], TILES[(i + j * 3) % 4])
    tube(TILES[0], [(x, y + .1, back - .02), (x, y + .1, front + .02)], .16, 8)
    return curve


def edge(curve, z, n=8):
    tube(WHITE, [(*curve(i / 12, .03), z) for i in range(-12, 13)], .13, n)
    for k in (-1, 1):
        orb(WHITE, *curve(k, .02), z, .18, n=8)


def ear(x, y, z, tip, k=1):
    """貓耳朵：外面跟屋頂同色，裡面粉紅色。"""
    with moved(x, y, z, tip=tip, k=k):
        with roof():
            lathe(TILES[0], 0, 0, 0, [(.42, -.25), (.4, .1), (.32, .38), (.2, .64), (.08, .8)], 12, .62)
        lathe(PINK, 0, .08, .17, [(.24, 0), (.22, .16), (.13, .4), (.03, .54)], 10, .5)


def planter(x, y, z, width, turn=0):
    """窗下或露台上的花箱。"""
    with moved(x, y, z, turn=turn):
        points = [(s * (width / 2 - inset), h, t * d)
                  for inset, h, d in ((.04, 0, .097), (0, .24, .13))
                  for s, t in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        solid(points, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4),
                       (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], 'cb9059')
        orb(LEAF, 0, .23, .01, width * .49, .13, .14, n=6)
        count = round(width / .2)
        for i in range(count):
            u = width * ((i + .5) / count - .5)
            orb(MIX[i % len(MIX)], u, .33 + .024 * (i % 2), .055, .087, n=5)


def arch_window(x, y, z, w, h, turn=0):
    """上面是半圓的窗，y 是窗底。"""
    with moved(x, y, z, turn=turn):
        slab(WHITE, arch(w, h), -.07, .085)
        slab(GLASS, [(u, v + .065) for u, v in arch(w - .13, h - .13)], 0, .105)
        box(WHITE, 0, h / 2, .11, .042, h - .15, .032)
        box(WHITE, 0, h * .47, .11, w - .14, .043, .032)


def parasol(x, y, z):
    """粉紅陽傘和小圓桌。"""
    with moved(x, y, z):
        tube(WHITE, [(0, -.018, 0), (0, 1.33, 0)], .04, 8)
        lathe(WHITE, 0, .42, 0, [(.31, 0), (.34, .025), (.34, .06), (.30, .078)], 12)
        canopy = ((.68, .98), (.56, 1.13), (.31, 1.27), (.04, 1.34))
        points = [(r * sin(i * pi / 6), h, r * cos(i * pi / 6))
                  for r, h in canopy for i in range(12)]
        for i in range(12):
            j = (i + 1) % 12
            wedge = [(0, .992, 0), *(points[k + a] for k in (0, 12, 24, 36) for a in (i, j))]
            solid(wedge, [(0, 1, 2), (1, 3, 4, 2), (3, 5, 6, 4),
                          (5, 7, 8, 6), (0, 7, 8)], (ROSE, 'ffabbc')[i % 2])
        orb(WHITE, 0, 1.36, 0, .061, n=6)
        for u, v in ((-.47, .19), (.40, .31)):
            lathe('f5c275', u, -.01, v, [(.115, 0), (.148, .22), (.124, .26)], 8)


def roofgarden_shrub(x, z):
    orb(LEAF, x, .28, z, .48, .28, .37, n=10)
    orb(LEAF2, x - .25, .19, z + .12, .29, .19, .26, n=6)
    for i, (u, h, v) in enumerate(((-.23, .422, .23), (.04, .537, .14), (.28, .478, -.01))):
        orb(MIX[i], x + u, h, z + v, .095, n=5)


# ---------- 造型 ----------
def cottage():
    """貓耳花園小屋：拱形瓦屋頂、兩隻貓耳朵，右邊是有花拱門的小花園。"""
    x, half, high, top = DOOR, 2.3, 2.5, 3.5
    with roof():
        curve = curved_roof(x, top, half, high, -1.7, 1.7)
    for z in (-1.72, 1.72):
        edge(curve, z, 8 if z > 0 else 5)
    box(STONE, x, .12, 0, 3.9, .28, 3.2, .1)
    box(CREAM, x, 1.2, 0, 3.5, 2.1, 2.8, .3, 3)
    box(PEACH, x, .52, 0, 3.6, .62, 2.9, .26, 3)
    slab(CREAM, [(x - 1.55, 1.5), (x + 1.55, 1.5)] + [curve(k / 12, -.1) for k in range(8, -9, -1)], -1.36, 1.36)
    front = 1.4
    for s in (-1, 1):
        round_window(x + s * 1.16, 1.3, front, .29)
        ear(x + s * 1.08, 3.16, 1.3, s * .36, 1.35)
    round_window(x, 2.68, front - .03, .24)
    door(front + .03, CORAL)
    awning(2.22, front, 1.53, PINK)
    a, b, back, near = 1.2, 3.5, -1.5, 1.7      # 院子
    gate, wide = 1.55, .9
    picket((a, near), (gate, near))
    picket((gate + wide, near), (b, near), (b, back), (a, back))
    r = wide / 2
    bow = [(gate + r - r * cos(pi * i / 8), 1.25 + .5 * sin(pi * i / 8), near) for i in range(9)]
    tube(WHITE, [(gate, 0, near), *bow, (gate + wide, 0, near)], .075, 6)
    for i, (u, v, w) in enumerate(bow):
        orb(LEAF, u, v + .02, w - .02, .15, n=6)
        orb((ROSE, 'ffffff')[i % 2], u + rng.uniform(-.05, .05), v + rng.uniform(-.03, .1), w + .13, .11, n=5)
    stones((2.0, 2.1), (2.02, 1.35), (2.1, .65), (2.2, -.05))
    for i, (u, v) in enumerate(((1.45, 1.15), (1.5, .6), (1.42, .05), (2.7, 1.25), (3.15, 1.05), (2.72, .72), (3.15, .5), (2.75, .15), (3.18, -.05))):
        bloom(u, v, (ROSE, 'ffe27a', 'c9a2f0', 'ffffff')[(i * 3 + i // 4) % 4], (.42, .54, .48)[i % 3])
    bush(3.0, -.95, .9)
    bush(1.65, -1.05, .9)
    end('house_cottage')


def roofgarden():
    """露台花園屋：粉紅小屋、陽傘和白圍欄花園。"""
    center, deck = -.78, 2.32
    box(STONE, center, .13, -.04, 5.14, .26, 3.28, .09)
    box(CREAM, center, 1.205, -.04, 4.88, 1.99, 2.96, .36, 3)
    box(PEACH, center, .46, -.04, 4.96, .56, 3.015, .245, 3)
    box(WHITE, center, 2.17, -.04, 5.05, .22, 3.15, .10, 2)
    box('dfae79', center, 2.285, -.04, 4.86, .07, 2.96, .029, 2)

    door(1.46, CORAL)
    awning(2.22, 1.28, 1.53, PINK)
    stones((DOOR + .08, 2.14), r=.205)
    for x in (-.13, 1.02):
        round_window(x, 1.245, 1.44, .285)
        planter(x, .615, 1.505, .78)
    for z in (-.79, .64):
        arch_window(1.65, .81, z, .73, .88, pi / 2)
        planter(1.72, .59, z, .78, pi / 2)

    # 瓦、屋脊和底板一起換色，白色滾邊留在換色區外。
    with moved(-1.6, deck - .018, -.24, k=.79):
        with roof():
            curve = curved_roof(0, 3.14, 2.29, 2.13, -1.55, 1.66, rows=4)
        edge(curve, -1.58, 4)
        edge(curve, 1.69, 6)
        wall = [(-1.68, 0), (1.68, 0)]
        wall += [curve(i / 15, -.075) for i in range(11, -12, -1)]
        slab('ffd2d8', wall, -1.34, 1.33)
        box('ffe6a6', 0, .21, -.005, 3.47, .42, 2.75, .17, 3)
        for x in (-1.09, 1.09):
            round_window(x, 1.16, 1.33, .265)
        round_window(0, 2.49, 1.33, .195)
        arch_window(0, .38, 1.33, .74, 1.04)
        planter(0, .33, 1.405, .78)

    with moved(y=deck - .016):
        picket((.02, 1.29), (1.51, 1.29), (1.51, -1.35))
    planter(.76, deck - .01, 1.105, 1.19)
    planter(1.34, deck - .01, -.91, .75, pi / 2)
    parasol(.91, deck, -.02)

    picket((1.81, 1.6), (3.47, 1.6), (3.47, -1.64))
    roofgarden_shrub(2.33, .89)
    roofgarden_shrub(2.34, -.67)
    for i, (x, z) in enumerate(((2.93, 1.24), (3.21, .72),
                                (3.21, -.06), (3.13, -.66), (2.98, -1.25))):
        bloom(x, z, MIX[i % 4], (.49, .61, .53)[i % 3], 1.24)
    end('house_roofgarden')


HILL = (-.72, -.265, 2.82, 1.63, 3.25, 2.3)


def burrow_mound():
    """封底的半顆圓蛋，靠近地面的坡腳收一點圓角。"""
    x, z, wide, deep, high, power = HILL
    sides, rings = 40, 23
    points = []
    for i in range(rings):
        a = pi / 2 * i / rings
        for j in range(sides):
            b = 2 * pi * j / sides
            u, h, v = cos(a) * sin(b), sin(a), cos(a) * cos(b)
            r = (abs(u) ** power + h ** power + abs(v) ** power) ** (-1 / power)
            foot = .987 if i == 0 else 1
            points.append((x + wide * u * r * foot, high * h * r, z + deep * v * r * foot))
    top = len(points)
    points.append((x, high, z))
    faces = [tuple(range(sides))]
    for i in range(0, top - sides, sides):
        for j in range(sides):
            k = (j + 1) % sides
            faces.append((i + j, i + k, i + sides + k, i + sides + j))
    faces.extend((top - sides + j, top - sides + (j + 1) % sides, top) for j in range(sides))
    with roof():
        solid(points, faces, TILES[0], True)


def burrow_front(x, y):
    center, z, wide, deep, high, power = HILL
    return z + deep * max(0, 1 - abs((x - center) / wide) ** power
                         - (y / high) ** power) ** (1 / power)


def burrow_face():
    front, half, spring, rise = 1.38, 1.63, 1.04, 1.64
    bow = [(DOOR - half * cos(pi * i / 24), spring + rise * sin(pi * i / 24))
           for i in range(25)]
    left, right = DOOR - half, DOOR + half
    slab(CREAM, [(left, .01), (right, .01), *reversed(bow)], -.12, front)
    # 桃色裙邊帶著圓肩，兩端收進白色滾邊。
    with moved(DOOR, .235, 1.04):
        box(PEACH, 0, 0, 0, 3.23, .47, .78, .105, 2)
    tube(WHITE, [(left, .16, front), *((x, y, front) for x, y in bow),
                 (right, .16, front)], .135, 8)
    for x in (left, right):
        orb(WHITE, x, .17, front + .014, .177, .17, .167, 9)
    for side in (-1, 1):
        round_window(DOOR + side * 1.10, 1.19, front, .252)
    door(front + .008, 'ffbd56')
    awning(2.35, 1.325, 1.58, PINK)


def burrow_tree():
    lathe(WHITE, -2.02, 2.78, -.60,
          [(.23, 0), (.23, .89), (.21, .94)], 16)
    lathe(PINK, -2.02, 3.63, -.60,
          [(.25, 0), (.30, .035), (.30, .15), (.25, .19)], 16)
    tube('b78154', [(-.14, 3.05, -.45), (-.10, 3.65, -.43), (.01, 3.93, -.43)], .135, 8)
    for x, y, z, w, h, d, n in (
        (-.10, 3.93, -.43, .60, .63, .51, 16),
        (-.52, 3.72, -.43, .41, .41, .39, 12),
        (.33, 3.69, -.43, .43, .40, .38, 12),
    ):
        orb(LEAF, x, y, z, w, h, d, n)
    for i, (x, y, z, r) in enumerate((
        (-.49, 4.33, -.25, .128), (-.51, 3.53, -.10, .118),
        (-.09, 3.95, .066, .133), (.32, 3.43, -.174, .122),
        (.62, 3.84, -.19, .127), (.10, 4.02, -.89, .119),
    )):
        orb(('ff735f', 'fa6656')[i % 2], x, y, z, r, n=7)


def burrow_slide():
    # 入口貼山頂，連續彎到沙坑，槽底在末段放平。
    anchors = [Vector(p) for p in ((.62, 3.09, .26), (1.27, 2.79, .49), (1.85, 2.14, .75),
                                  (2.26, 1.15, .94), (2.55, .45, 1.08), (2.96, .235, 1.18))]
    guides = [2 * anchors[0] - anchors[1], *anchors, 2 * anchors[-1] - anchors[-2]]
    path = []
    for i in range(len(anchors) - 1):
        a, b, c, d = guides[i:i + 4]
        for j in range(4):
            t = j / 4
            path.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2
                              + (3 * b - a - 3 * c + d) * t ** 3))
    path.append(anchors[-1])
    profile = [(-.37, .04), (-.30, -.028), (-.15, -.068), (0, -.076),
               (.15, -.068), (.30, -.028), (.37, .04), (.33, -.124),
               (0, -.163), (-.33, -.124)]
    n = len(profile)
    points, rails = [], ([], [])
    for i, p in enumerate(path):
        direction = path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]
        side = Vector((-direction.z, 0, direction.x)).normalized()
        for w, h in profile:
            points.append(p + side * w + Vector((0, h, 0)))
        for sign, rail in zip((-1, 1), rails):
            rail.append(p + side * (sign * .36) + Vector((0, .096, 0)))
    faces = [(i + j, i + (j + 1) % n, i + n + (j + 1) % n, i + n + j)
             for i in range(0, len(points) - n, n) for j in range(n)]
    solid(points, faces + [tuple(range(n)), tuple(range(len(points) - n, len(points)))],
          'ffb54d', True)
    for rail in rails:
        tube(PINK, rail, .093, 8)
        for p in (rail[0], rail[-1]):
            orb(PINK, *p, .093, n=7)
    lathe('f5d48c', 2.88, 0, 1.17,
          [(.60, 0), (.70, .028), (.71, .082), (.66, .12), (.60, .123),
           (.55, .081)], 24, .91)
    lathe('da8651', 2.87, .065, 1.16, [(.105, 0), (.105, .067)], 8)
    p = path[5] - Vector((0, .14, 0))
    tube('da8651', [p - Vector((.22, .30, .10)), p], .085, 8)


def burrow():
    """圓拱門的草坡小屋，右邊是從山頂滑進沙坑的溜滑梯。"""
    burrow_mound()
    burrow_face()
    x, y = .93, 1.36
    with moved(x, y, burrow_front(x, y) + .018, turn=.38, lean=-.20):
        with moved(lean=pi / 2):
            lathe(WHITE, 0, 0, 0, [(.485, -.22), (.51, -.09), (.493, .025)], 20)
        round_window(0, 0, 0, .39)
    burrow_tree()
    burrow_slide()
    for i, (x, y, r) in enumerate((
        (-2.85, 2.13, .096), (-1.97, 2.82, .092), (-.97, 2.94, .092),
        (-.26, 2.53, .104), (.43, 2.22, .122), (.38, .56, .098),
        (1.35, .79, .112), (1.64, .40, .102), (-3.26, 1.13, .089),
    )):
        colors = ('ffe27a', WHITE, ROSE, WHITE, 'c9a2f0', 'ffe27a', CORAL, ROSE, 'ffe27a')
        orb(colors[i], x, y, burrow_front(x, y) + .006, r, n=7)
    with moved(y=.075):
        bush(2.74, -.64, .95)
    for i, (x, z, h) in enumerate(((2.36, .18, .50), (2.87, .23, .62),
                                    (3.30, -.15, .76), (3.05, -.97, .59))):
        bloom(x, z, MIX[i], h, 1.48)
    end('house_burrow')


def swirl(x, y, z, big, high, fat, turns, deep, n=9, each=22):
    """擠奶油：一圈圈往上繞、越上面越小的螺旋。big、fat 是最下面那圈的半徑和粗細。回傳 at(t, up)：第 t 段（0～1）表面上仰角 up 的點。"""
    def at(t, up, out=1):
        a, r = pi + 2 * pi * turns * t, fat * (1 - .42 * t) * min(1, .25 + 14 * t) * out
        q = big * (1 - t) + .2 * t + r * cos(up)
        return x + q * sin(a), y + high * t + r * sin(up), z + q * cos(a) * deep
    steps = round(each * turns)
    points = [at(i / steps, 2 * pi * j / n) for i in range(steps + 1) for j in range(n)]
    faces = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(steps) for j in range(n)]
    solid(points, faces + [tuple(range(n)), tuple(range(steps * n, steps * n + n))], TILES[0], True)
    return at


def lollipop(x, z, color, h=.95):
    tube(WHITE, [(x, 0, z), (x, h, z)], .045, 6)
    for c, r, d in ((color, .34, .07), (WHITE, .22, .09), (color, .11, .11)):
        slab(c, [(x + r * cos(pi * i / 8), h + .2 + r * sin(pi * i / 8)) for i in range(16)], z - d, z + d)


def cupcake():
    """杯子蛋糕屋：摺紋紙杯、一大圈奶油霜、頂上一顆草莓，右邊是陽傘和棒棒糖。"""
    x, deep, low, top, high = DOOR, .82, 1.62, 1.98, 2.2
    lathe(STONE, x, 0, 0, [(2.2, 0), (2.2, .1), (2.08, .18)], 32, deep)
    n = 56      # 一凸一凹的摺紋
    cup = [(r + (.07 if j % 2 else 0), h, j) for r, h in ((low, .14), (top, high)) for j in range(n)]
    solid([(x + r * sin(2 * pi * j / n), h, r * deep * cos(2 * pi * j / n)) for r, h, j in cup],
          [(j, (j + 1) % n, n + (j + 1) % n, n + j) for j in range(n)] + [tuple(range(n)), tuple(range(n, 2 * n))], 'ffd9a8')
    with roof():
        lathe(TILES[3], x, 2.1, 0, [(1.95, 0), (1.95, .3), (1.3, 1.1), (.55, 1.8)], 24, deep)
        cream = swirl(x, 2.55, 0, 1.78, 1.62, .5, 3.6, deep)
    for i in range(38):      # 彩色糖粒，插在奶油霜朝外朝上的那一面
        t, up, way = .03 + .9 * (i + rng.random()) / 38, rng.uniform(.25, 1.15), rng.uniform(-1, 1)
        a, b = (Vector(cream(t + s * .006 * way, up + s * .17 * (1 - abs(way)), 1.03)) for s in (-1, 1))
        mid, d = (a + b) / 2, (b - a).normalized() * .1
        tube((GOLD, 'ffffff', '8fdcec', 'c9a2f0')[i % 4], [mid - d, mid + d], .045, 4)
    berry = [(.3, 0), (.46, .14), (.5, .33), (.42, .59), (.25, .83), (.08, .97)]
    for i in range(7):
        a = 2 * pi * i / 7
        orb(LEAF, x + .44 * sin(a), 4.2, .44 * cos(a), .18, .06, .13, 6)
    lathe('f4556a', x, 4.18, 0, berry, 16)
    for h, r, m, s in ((.2, .475, 8, 0), (.43, .47, 8, .4), (.65, .37, 6, 0)):
        for i in range(m):
            a = 2 * pi * (i + s) / m
            orb('fff3b0', x + r * sin(a), 4.18 + h, r * cos(a), .042, .066, n=4)

    front = 1.55
    with moved(DOOR, .22, front):
        slab(WHITE, arch(1.24, 1.56, 10), -.5, -.08)
    door(front, '6cc7cf')
    box('ffd9a8', DOOR, 2.0, front - .2, 1.5, .3, .4)
    awning(2.36, front, 1.53, 'ffdc6e')
    for a in (-.86, .84, 1.6):
        r = low + (top - low) * .52 + .05
        with moved(x + r * sin(a), 1.2, r * deep * cos(a), turn=atan2(deep * sin(a), cos(a)), lean=.17):
            round_window(0, 0, .03, .32)

    parasol(2.3, 0, -.15)
    lollipop(1.2, .75, ROSE)
    lollipop(3.22, .35, '6cc7cf', 1.05)
    stones((.1, 2.0), (.75, 1.8), (1.4, 1.5))
    bush(3.05, -1.3, .9)
    for i, (u, v) in enumerate(((1.35, -1.2), (1.85, -1.5), (2.0, 1.45), (2.5, 1.2), (3.0, 1.45), (3.3, 1.1))):
        bloom(u, v, MIX[i % 4], (.46, .56, .5)[i % 3], 1.5)
    end('house_cupcake')


def scallop(x, y, z, w, h, ribs=11, steps=5):
    """立起來的大扇貝：一條條往前鼓的稜，屋頂顏色；外緣一圈白色波浪滾邊。"""
    per = 6      # 一條稜橫著切幾段
    def at(j, t, back=0):
        a, s = (-14 + 208 * j / (ribs * per)) * pi / 180, abs(sin(pi * j / per))
        q = t * (1 + .07 * s * t)
        up = h * (.12 * min(1, t * 6) + q * (.88 * sin(a) + .06))
        return x + w * q * cos(a), y + up, z + .5 * t * t + .17 * s * t - .1 * up - back
    n = (per + 1) * 2
    for k in range(ribs):
        with roof():
            points = [at(k * per + j, max(.04, i / steps), b) for i in range(steps + 1) for b, js in ((0, range(per + 1)), (.15, range(per, -1, -1))) for j in js]
            faces = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(steps) for j in range(n)]
            solid(points, faces + [tuple(range(n)), tuple(range(steps * n, steps * n + n))], ('ffffff', 'ececec')[k % 2], True)
    rim = [Vector(at(j, 1, .07)) for j in range(ribs * per + 1)]
    tube(WHITE, rim, .115, 6)
    for p in (rim[0], rim[-1]):
        orb(WHITE, *p, .16, n=8)


def coral(x, z, h, color):
    tube(color, [(x, 0, z), (x, h, z)], .1, 6)
    orb(color, x, h, z, .115, n=6)
    for s, q in ((-1, .4), (1, .58)):
        tube(color, [(x, h * q, z), (x + s * .2, h * q + .05, z), (x + s * .27, h * q + .2, z), (x + s * .27, h * q + .42, z)], .08, 5)
        orb(color, x + s * .27, h * q + .42, z, .09, n=6)


def starfish(x, y, z, r, color, turn=0, flat=True):
    with moved(x, y, z, turn=turn, lean=-pi / 2 if flat else 0):
        slab(color, [((r if i % 2 == 0 else r * .5) * sin(pi * i / 5), (r if i % 2 == 0 else r * .5) * cos(pi * i / 5)) for i in range(10)], -.07, .07)


def shell():
    """貝殼屋：打開的扇貝裡一顆珍珠當家，右邊是有海星和珊瑚的小水池。"""
    x, back = DOOR, -.12      # 珍珠的中心
    wide, tall, thick, mid = 1.6, 1.52, 1.3, 1.62
    # 底下的貝殼：波浪邊，門口那一段壓低，才看得到石階
    n, rings = 88, ((1.5, 0, 0), (2.2, .16, .04), (2.29, .34, .06), (2.14, .32, .04), (1.3, .12, 0))
    points = []
    for r, h, k in rings:
        for j in range(n):
            a = 2 * pi * j / n
            q = r * (1 + k * abs(sin(pi * j / 4)))
            points.append((x + q * sin(a), h * (1 - .62 * max(0, cos(a)) ** 6), q * .74 * cos(a)))
    faces = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(rings) - 1) for j in range(n)]
    solid(points, faces + [tuple(range(n)), tuple(range(len(points) - n, len(points)))], 'ffd9dc', True)
    scallop(x, .3, -1.42, 2.17, 4.15)
    orb('fff6ea', x, mid, back, wide, tall, thick, 28)

    front = 1.3
    with moved(DOOR, .22, front):
        slab(WHITE, arch(1.24, 1.56, 10), -1, -.08)
    door(front, 'a996e2')
    box('fff6ea', DOOR, 2.2, front - .3, 1.5, .26, .6)
    awning(2.36, front, 1.53, '6cc7cf')
    for a in (-.88, .86, 1.6):
        with moved(x + wide * sin(a), mid + .1, back + thick * cos(a), turn=atan2(thick * sin(a), wide * cos(a))):
            round_window(0, 0, .02, .32)
    for i in range(12):
        a, q = -1.9 + 3.8 * i / 11, (1 - (.86 / tall) ** 2) ** .5
        orb('8fdcec', x + wide * q * sin(a), mid + .86, back + thick * q * cos(a), .1, n=8)
    starfish(x, mid + tall + .3, back, .4, GOLD, flat=False)

    u, v = 2.32, .1
    lathe('ffe8b8', u, 0, v, [(1.26, 0), (1.26, .07), (1.16, .12)], 28, 1.2)
    lathe('8fdcec', u + .05, .1, v - .15, [(.78, 0), (.78, .07)], 20, .85)
    for i in range(14):
        a = 2 * pi * i / 14
        orb(STONE, u + .05 + .84 * sin(a), .17, v - .15 + .72 * cos(a), .19, .13, .16, 7)
    starfish(1.55, .2, 1.0, .3, CORAL, .3)
    starfish(2.75, .2, 1.1, .25, GOLD, -.3)
    coral(3.1, -1.15, 1.15, 'a996e2')
    coral(3.2, -.35, .85, ROSE)
    coral(1.4, -1.0, .85, 'ffb066')
    stones((.35, 1.95), (1.0, 1.75))
    end('house_shell')


for make in (cottage, roofgarden, burrow, cupcake, shell):
    make()
target = WORK / 'houses.glb'
bpy.ops.export_scene.gltf(filepath=str(target), export_format='GLB', export_vertex_color='ACTIVE', export_materials='NONE', export_all_vertex_colors=True, export_normals=True)
data = base64.b64encode(target.read_bytes()).decode('ascii')
(ROOT / 'try' / 'houses.glb.js').write_text(f"// Generated by tools/town_houses.py\nconst HOUSES_GLB = '{data}';\n", encoding='ascii')
print('TRI', {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects}, 'KB', len(data) // 1024)
