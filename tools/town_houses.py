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
    with moved(x, h, z, lean=.6, k=k):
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


cottage()
target = WORK / 'houses.glb'
bpy.ops.export_scene.gltf(filepath=str(target), export_format='GLB', export_vertex_color='ACTIVE', export_materials='NONE', export_all_vertex_colors=True, export_normals=True)
data = base64.b64encode(target.read_bytes()).decode('ascii')
(ROOT / 'try' / 'houses.glb.js').write_text(f"// Generated by tools/town_houses.py\nconst HOUSES_GLB = '{data}';\n", encoding='ascii')
print('TRI', {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects}, 'KB', len(data) // 1024)
