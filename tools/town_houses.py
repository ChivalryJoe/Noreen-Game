"""孩子自己蓋的房子。blender --background --factory-startup --python tools/town_houses.py
產生 try/houses.glb.js。每種造型兩個網格：house_<名稱> 是本體，house_<名稱>_roof 是屋頂（只有深淺，遊戲再乘上孩子選的顏色）。
畫法照 tools/town_models.py 的 house()：木框、一片片的瓦、格子窗、花台。
座標：x 右、y 上、z 朝玩家；y = 0 是地面。寬約 5、深約 4，門朝 +z，門口在 z = 2 附近。"""
import base64
import random
from contextlib import contextmanager
from math import atan2, ceil, cos, hypot, pi, sin
from pathlib import Path

import bpy
import bmesh
from mathutils import Matrix, Vector

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / '.scratch'
WORK.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
CREAM, WOOD, DARK, FRAME, LEAF, GLASS, GOLD, ROSE = 'fff1ce', 'ad663f', '694334', '906044', '609857', '6fb7c6', 'ffbb46', 'ea7363'
STEP, STEP2, STONE = 'c49975', 'ecd1a1', ('c9c0ab', 'b9b09c', 'd6cdb8')
TILES = ('ffffff', 'e9e9e9', 'f6f6f6', 'dcdcdc')      # 屋瓦的深淺
rng = random.Random(8)
bm = bmesh.new()
layer = bm.verts.layers.float_color.new('Col')


def xyz(x, y, z):
    return Vector((x, -z, y))


def finish(vs, c, p, rot=None):
    col = tuple((int(c[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)) + (1,)
    for v in vs:
        if rot is not None:
            v.co = rot @ v.co
        v.co += xyz(*p)
        v[layer] = col


def box(c, x, y, z, w, h, d, bevel=0, tilt=0, rot=None):
    """圓角（bevel）一個方塊要 44 面，不圓角 12 面。遊戲裡會縮小到一半，只有大塊的才圓角。"""
    vs = bmesh.ops.create_cube(bm, size=1)['verts']
    for v in vs:
        v.co = Vector((v.co.x * w, v.co.y * d, v.co.z * h))
    if bevel:
        edges = list({e for v in vs for e in v.link_edges})
        made = bmesh.ops.bevel(bm, geom=edges + vs, offset=min(bevel, min(w, h, d) * .44), segments=1, affect='EDGES')
        vs = set(made['verts'])
        vs.update(v for f in made['faces'] for v in f.verts)
    finish(vs, c, (x, y, z), rot or (Matrix.Rotation(tilt, 3, 'Y') if tilt else None))


def orb(c, x, y, z, w, h=None, d=None, n=8):
    vs = bmesh.ops.create_uvsphere(bm, u_segments=n, v_segments=max(4, n // 2), radius=1)['verts']
    for v in vs:
        v.co = Vector((v.co.x * w, v.co.y * (d or w), v.co.z * (h or w)))
        for f in v.link_faces:
            f.smooth = True
    finish(vs, c, (x, y, z))


def rod(c, a, b, r, s=None, n=9, smooth=False):
    diff = xyz(*b) - xyz(*a)
    vs = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=n, radius1=r, radius2=r if s is None else s, depth=diff.length)['verts']
    if smooth:
        for f in {f for v in vs for f in v.link_faces if len(f.verts) == 4}:
            f.smooth = True
    finish(vs, c, tuple((i + j) / 2 for i, j in zip(a, b)), Vector((0, 0, 1)).rotation_difference(diff).to_matrix())


@contextmanager
def turned(x, z, angle):
    """裡面照「正面朝 +z」畫，畫完整組繞著 (x, z) 轉 angle（正的往右轉）。"""
    old = set(bm.verts)
    yield
    centre, turn = xyz(x, 0, z), Matrix.Rotation(angle, 3, 'Z')
    for v in set(bm.verts) - old:
        v.co = centre + turn @ (v.co - centre)


def end(name):
    global bm, layer
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    mesh.color_attributes.active_color_index = 0
    bpy.context.scene.collection.objects.link(bpy.data.objects.new(name, mesh))
    bm = bmesh.new()
    layer = bm.verts.layers.float_color.new('Col')


def flowers(x, y, z, w):
    box(WOOD, x, y, z, w, .2, .24)
    n = max(3, round(w / .22))
    for j in range(n):
        px = x + (j - (n - 1) / 2) * (w - .14) / (n - 1)
        orb((ROSE, GOLD, 'fffbee')[j % 3], px, y + .21 + (j % 2) * .05, z + .05, .085, n=5)
    box(LEAF, x, y + .12, z + .01, w - .04, .12, .2)


def window(x, y, z, w, h, box_=True):
    """格子窗，z 是牆面。"""
    box(FRAME, x, y, z + .03, w + .2, h + .2, .12)
    box(GLASS, x, y, z + .08, w, h, .06, 0)
    box(CREAM, x, y, z + .115, .06, h, .03, 0)
    box(CREAM, x, y + h * .06, z + .115, w, .06, .03, 0)
    if box_:
        flowers(x, y - h / 2 - .14, z + .17, w + .22)


def round_window(x, y, z, r):
    rod(FRAME, (x, y, z), (x, y, z + .1), r + .1, n=16)
    rod(GLASS, (x, y, z + .02), (x, y, z + .125), r, n=16)
    box(CREAM, x, y, z + .13, .055, r * 1.9, .03, 0)
    box(CREAM, x, y, z + .13, r * 1.9, .055, .03, 0)


def door(x, z, trim):
    box(STEP, x, .1, z + .42, 1.7, .2, .8, .05)
    box(STEP2, x, .22, z + .28, 1.4, .18, .56, .04)
    box(FRAME, x, 1.28, z + .03, 1.2, 2.06, .16, .05)
    box(trim, x, 1.24, z + .1, .96, 1.86, .12)
    box(GLASS, x, 1.68, z + .15, .56, .6, .05, 0)
    box(CREAM, x, 1.68, z + .18, .05, .6, .03, 0)
    box(CREAM, x, 1.68, z + .18, .56, .05, .03, 0)
    box('d49a6a', x, .82, z + .16, .6, .6, .03)
    orb(GOLD, x + .36, 1.18, z + .2, .065)


def gable(x, z, half, top, depth, slope=.6):
    """人字屋頂，屋脊朝玩家。half 是屋簷到屋脊的寬，top 是屋脊高度。"""
    angle, rows, cols = atan2(slope, 1), ceil(half / .46), ceil(depth / .49)
    long, gap = half / cos(angle), half / rows
    for s in (-1, 1):
        box(TILES[3], x + s * half / 2, top - half * slope / 2 - .12, z, long, .18, depth - .04, 0, s * angle)
        for i in range(rows):
            for j in range(cols):
                u = (i + .5) * gap
                box(TILES[(i + j * 7 + j * i) % 4], x + s * u, top - u * slope, z + (j - (cols - 1) / 2) * depth / cols, gap / cos(angle) + .1, .14, depth / cols + .012, 0, s * (angle + .04))
    rod(TILES[1], (x, top + .06, z - depth / 2 - .04), (x, top + .06, z + depth / 2 + .04), .14)


def cone_roof(x, y, z, r, h):
    """圓錐屋頂，一圈圈的瓦，上一圈壓著下一圈。"""
    rows, long = round(hypot(r, h) / .42), hypot(r, h)
    rod(TILES[3], (x, y - .02, z), (x, y + h - .1, z), r - .06, .02, 20)
    lean = atan2(h, r)
    for i in range(rows):
        t = (i + .42) / rows
        q = r * (1 - t)
        n = max(6, round(2 * pi * r * (1 - i / rows) / .44))
        wide = 2 * pi * r * (1 - i / rows) / n
        for j in range(n):
            a = 2 * pi * (j + (i % 2) / 2) / n
            rot = Matrix.Rotation(a, 3, 'Z') @ Matrix.Rotation(lean - .05, 3, 'X')
            box(TILES[(i * 3 + j * 7) % 4], x + sin(a) * q, y + h * t + .03, z + cos(a) * q, wide + .01, .11, long / rows + .12, rot=rot)


def cottage(x, z, w, d, wall, trim, top):
    """小屋的牆、木框和山牆。屋頂另外用 gable() 畫。"""
    eave = top - (w / 2) * .6
    box(DARK, x, .12, z, w + .24, .34, d + .24, .06)
    box(wall, x, (eave + .2) / 2, z, w, eave - .2, d, .06)
    box(trim, x, .42, z, w + .06, .28, d + .06)
    for i in range(8):
        box(wall, x, eave + (i + .5) * (top - eave - .12) / 8, z, w * (1 - (i + .7) / 8), (top - eave) / 8, d - .06, 0)
    for s in (-1, 1):
        for q in (-1, 1):
            box(FRAME, x + s * w / 2, eave / 2 + .1, z + q * d / 2, .17, eave - .1, .17)
    box(FRAME, x, eave - .04, z + d / 2, w + .1, .16, .14)
    angle = atan2(.6, 1)
    for s in (-1, 1):      # 山牆的斜木條
        box(FRAME, x + s * w / 4, (top + eave) / 2 - .14, z + d / 2 + .02, w / 2 / cos(angle), .14, .1, 0, s * angle)


def tower():
    """圓塔屋：小屋旁邊接一座圓塔。"""
    wall, trim, stone_wall = 'fbe6bd', '7fb0a4', 'f3dcc0'
    cx, cz, w, d, top = -.78, .12, 3.2, 3.3, 3.75
    cottage(cx, cz, w, d, wall, trim, top)
    front = cz + d / 2
    door(cx - .1, front, trim)
    window(cx - 1.12, 1.5, front, .5, .72, False)
    round_window(cx, 3.0, front + .03, .27)
    for s in (-.8, .8):
        with turned(cx, cz, -pi / 2):
            window(cx + s, 1.5, cz + w / 2, .7, .86)
    box(WOOD, cx - .85, 3.6, cz - .75, .5, 1.2, .5, .05)      # 煙囪
    for y in (3.55, 3.85):
        box(CREAM, cx - .85, y, cz - .75, .56, .08, .56)
    box(DARK, cx - .85, 4.22, cz - .75, .64, .13, .64)
    tx, tz, r, high = 1.42, .3, 1.08, 4.55
    rod(DARK, (tx, 0, tz), (tx, .26, tz), r + .2, n=20)
    for i in range(3):      # 石頭塔腳
        n = 14
        for j in range(n):
            a = 2 * pi * (j + (i % 2) / 2) / n
            box(STONE[(i + j * 2) % 3], tx + sin(a) * (r + .02), .4 + i * .27, tz + cos(a) * (r + .02), .47, .25, .16, .05, rot=Matrix.Rotation(a, 3, 'Z'))
    rod(stone_wall, (tx, .2, tz), (tx, high, tz), r, r * .95, 24, True)
    for y in (1.16, 2.78, high - .1):
        rod(FRAME, (tx, y, tz), (tx, y + .14, tz), r + .07, n=24)
    for j in range(8):      # 上層的木框
        a = 2 * pi * (j + .5) / 8
        box(FRAME, tx + sin(a) * r * .98, 3.66, tz + cos(a) * r * .98, .13, 1.66, .13, rot=Matrix.Rotation(a, 3, 'Z'))
    for a in (0, pi / 4, pi / 2, -pi / 4, pi, -pi * 3 / 4, pi * 3 / 4):
        with turned(tx, tz, a):
            window(tx, 3.72, tz + r * .93, .42, .8, abs(a) < 2)
    with turned(tx, tz, .2):
        round_window(tx, 1.98, tz + r * .97, .33)
    orb(GOLD, tx, high + 2.34, tz, .15)
    rod(DARK, (tx, high + 2.1, tz), (tx, high + 2.3, tz), .05, n=6)
    for x, z in ((-2.5, 2.15), (.42, 2.05), (2.35, 1.6)):      # 牆邊的花叢
        orb(LEAF, x, .2, z, .3, .24, .24)
        for j in range(3):
            orb((ROSE, GOLD, 'fffbee')[j], x + (j - 1) * .17, .4 + (j % 2) * .06, z + .1, .085, n=6)
    end('house_tower')
    gable(cx, cz, w / 2 + .34, top + .1, d + .5)
    cone_roof(tx, high, tz, r + .42, 2.15)
    end('house_tower_roof')


tower()
target = WORK / 'houses.glb'
bpy.ops.export_scene.gltf(filepath=str(target), export_format='GLB', export_vertex_color='ACTIVE', export_materials='NONE', export_all_vertex_colors=True, export_normals=True)
data = base64.b64encode(target.read_bytes()).decode('ascii')
(ROOT / 'try' / 'houses.glb.js').write_text(f"// Generated by tools/town_houses.py\nconst HOUSES_GLB = '{data}';\n", encoding='ascii')
print('TRI', {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects}, 'KB', len(data) // 1024)
