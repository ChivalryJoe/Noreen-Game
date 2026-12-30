"""小鎮海邊的老工廠。blender --background --factory-startup --python tools/gearworks_model.py
產生 try/gearworks.glb.js。修好的部分各自是一個網格,由 try/gearworks.js 依進度放上去。
座標:x 右、y 上、z 朝玩家;y = 0 是陸地高度,海面約 -.34。"""
import base64
from math import pi, sin, cos
from pathlib import Path

import bpy
import bmesh
from mathutils import Matrix, Vector

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / '.scratch'
WORK.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
WALL, WALL2, TRIM, WOOD, DARK, STONE, RUST, STEEL = '8fb0ab', '83a5a1', 'dfe6d2', 'a77a54', '6b4a38', 'b9b8a6', 'b9775a', '8c9aa3'
MOSS, WEED, GOLD, GLASS_OFF = '86ab6a', '5c9470', 'f0b848', '4f6a72'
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


def box(c, x, y, z, w, h, d, bevel=.025, tilt=0):
    vs = bmesh.ops.create_cube(bm, size=1)['verts']
    for v in vs:
        v.co = Vector((v.co.x * w, v.co.y * d, v.co.z * h))
    if bevel:
        edges = list({e for v in vs for e in v.link_edges})
        r = bmesh.ops.bevel(bm, geom=edges + vs, offset=min(bevel, min(w, h, d) * .44), segments=1, affect='EDGES')
        vs = set(r['verts']) | {v for f in r['faces'] for v in f.verts}
    finish(vs, c, (x, y, z), Matrix.Rotation(tilt, 3, 'Y') if tilt else None)


def orb(c, x, y, z, w, h=None, d=None, n=10):
    vs = bmesh.ops.create_uvsphere(bm, u_segments=n, v_segments=max(4, n // 2), radius=1)['verts']
    for v in vs:
        v.co = Vector((v.co.x * w, v.co.y * (d or w), v.co.z * (h or w)))
        for f in v.link_faces:
            f.smooth = True
    finish(vs, c, (x, y, z))


def rod(c, a, b, r, s=None, n=10):
    q = xyz(*b) - xyz(*a)
    vs = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=n, radius1=r, radius2=r if s is None else s, depth=q.length)['verts']
    finish(vs, c, tuple((i + j) / 2 for i, j in zip(a, b)), Vector((0, 0, 1)).rotation_difference(q).to_matrix())


def end(name):
    global bm, layer
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    mesh.color_attributes.active_color_index = 0
    bpy.context.scene.collection.objects.link(bpy.data.objects.new(name, mesh))
    bm = bmesh.new()
    layer = bm.verts.layers.float_color.new('Col')


# 窗戶的位置:正面兩排,左右兩面各兩個。(x, y, z, 朝向 0 正面 / 1 右 / -1 左)
WINS = [(.62, 2.5, 1.53, 0), (1.42, 2.5, 1.53, 0), (-1.75, 2.75, 1.53, 0), (2.13, 1.75, .62, 1), (2.13, 1.75, -.62, 1), (-2.13, 1.75, .62, -1), (-2.13, 1.75, -.62, -1)]
SAW = [-1.4, 0, 1.4]      # 鋸齒屋頂,每個寬 1.4


def pane(c, x, y, z, side, w, h, t):
    if side:
        box(c, x + side * .03, y, z, t, h, w, .015)
    else:
        box(c, x, y, z + .03, w, h, t, .015)


def saw(roof, thick, lift=0):
    for k, x in enumerate(SAW):
        for i in range(4):      # 斜面一排一排的瓦
            u = (i + .5) / 4
            box(roof[(i + k) % len(roof)], x - .7 + u * 1.4, 3.14 + u * .78 + lift, 0, .4, thick, 3.36, .02, -.51)


# --- 本體:停工的樣子 ---
for x in (-2.2, -.75, .75, 2.2):      # 木樁
    for z in (-1.7, .2, 1.9):
        rod(DARK, (x, -1.5, z), (x, .3, z), .11, .1, 8)
for i in range(13):      # 平台
    box(('b98d63', WOOD, 'a47650')[i % 3], -2.46 + i * .41, .38, .1, .39, .12, 4.5, .02)
box(STONE, -1.25, -.25, 1.72, 1.5, 1.15, .62, .06)      # 地下室的石頭牆,門另外做
for i in range(5):
    box(('c9c7b5', 'aaa998')[i % 2], -1.8 + i * .28, .29, 2.04, .25, .1, .05, .01)
box(WALL, 0, 1.78, 0, 4.2, 2.7, 3, .06)
for i in range(8):      # 一條一條的木板
    for z in (1.515, -1.515):
        box(WALL2 if i % 2 else '9bbab4', 0, .62 + i * .33, z, 4.1, .03, .03, 0)
    for s in (-1, 1):
        box(WALL2 if i % 2 else '9bbab4', s * 2.115, .62 + i * .33, 0, .03, .03, 2.9, 0)
for s in (-1, 1):
    for z in (-1.5, 1.5):
        box(TRIM, s * 2.1, 1.78, z, .18, 2.74, .18, .03)
box(TRIM, 0, 3.08, 0, 4.36, .16, 3.16, .03)
for k, x in enumerate(SAW):      # 鋸齒的三角牆和高窗
    for i in range(5):
        u = (i + .5) / 5
        box(WALL, x + .7 - (1 - u) * .7, 3.1 + u * .72, 0, 1.36 * (1 - u) + .06, .17, 2.96, 0)
    box(TRIM, x + .7, 3.5, 0, .1, .84, 3.1, .02)
    for z in (-1, 0, 1):
        box(GLASS_OFF, x + .755, 3.5, z, .03, .56, .74, .01)
saw(['9a8f86', '8b8179', 'a59b90'], .1)
for x, y, z, side in WINS:
    pane(TRIM, x, y, z, side, .72, .86, .06)
    pane(GLASS_OFF, x + side * .02, y, z + (0 if side else .02), side, .58, .72, .06)
    pane(TRIM, x + side * .05, y, z + (0 if side else .05), side, .05, .72, .04)
    pane(TRIM, x + side * .05, y, z + (0 if side else .05), side, .58, .05, .04)
rod(TRIM, (-.55, 1.8, 1.5), (-.55, 1.8, 1.62), .98, n=28)      # 大齒輪的圓洞
rod('56707a', (-.55, 1.8, 1.58), (-.55, 1.8, 1.65), .86, n=28)
box(DARK, 1.12, 1.18, 1.53, 1.12, 1.52, .1, .03)      # 大門,一扇開著一點
box('a0694c', .86, 1.16, 1.6, .5, 1.4, .08, .03)
box('a0694c', 1.36, 1.16, 1.64, .46, 1.4, .08, .03, .03)
for x in (.86, 1.36):
    for y in (.75, 1.55):
        box(RUST, x, y, 1.69, .42, .07, .03, .01)
orb(GOLD, 1.06, 1.12, 1.7, .05)
box('e9d9ae', 1.12, 2.02, 1.62, 1.2, .1, .3, .03)
rod(RUST, (1.5, 3.1, -.9), (1.5, 5.1, -.9), .3, .24, 14)      # 煙囪
for y in (3.9, 4.5, 5.08):
    rod('9c6049', (1.5, y - .05, -.9), (1.5, y + .05, -.9), .33, n=14)
rod(STEEL, (-2.2, .5, -1.1), (-2.2, 2.9, -1.1), .09)      # 外牆水管
orb(STEEL, -2.2, 2.9, -1.1, .13)
for i, (x, z) in enumerate(((-2.35, 1.95), (-1.9, 2.1), (.2, 2.15), (2.4, 1.6), (2.38, -1.2), (-2.4, -.4), (1.75, 2.2))):      # 海草和藤壺
    for j in range(4):
        h = .3 + .16 * ((i + j) % 3)
        rod((WEED, MOSS)[j % 2], (x + (j - 1.5) * .07, .42, z), (x + (j - 1.5) * .13, .42 + h, z + .03 * (j % 2)), .035, .012, 5)
for i in range(9):
    orb(('e6dcc4', 'd5c9ae')[i % 2], -1.95 + (i * .37) % 1.4, -.28 + (i % 3) * .07, 2.05, .06, .045, .05, 6)
for x, y, z in ((-2.0, .75, 1.54), (-1.45, .62, 1.54), (2.05, .7, 1.54), (.25, .6, 1.54)):
    orb(MOSS, x, y, z, .3, .2, .07, 8)
box('c4a273', 2.1, .72, 1.75, .5, .5, .45, .03)
box('b18d5e', 2.0, .62, -1.75, .42, .42, .42, .03)
end('gw_base')
for x, z in ((-.35, .7), (1.05, -.6), (-1.75, -.9)):      # 破掉補過的地方
    box('c2ab86', x, 3.62, z, .5, .06, .6, .01, -.51)
for x, y, z in ((1.42, 2.44, 1.64), (-1.75, 2.7, 1.64)):      # 釘在窗上的木板
    box(WOOD, x, y, z, .82, .13, .05, .01, .3)
    box('b98d63', x, y - .1, z + .02, .82, .13, .05, .01, -.25)
end('gw_broken')

# --- 地下室的圓門 ---
rod(STEEL, (0, 0, -.05), (0, 0, .07), .47, n=22)
rod('5f7480', (0, 0, .05), (0, 0, .1), .38, n=22)
rod(GOLD, (0, 0, .09), (0, 0, .14), .16, .13, 14)
for i in range(8):
    orb('d3dade', .425 * cos(i * pi / 4), .425 * sin(i * pi / 4), .07, .035, n=6)
for i in range(3):
    a = i * pi / 3
    rod(RUST, (-.27 * cos(a), -.27 * sin(a), .13), (.27 * cos(a), .27 * sin(a), .13), .025, n=6)
end('gw_hatch')
orb('ffffff', 0, 0, 0, .05, n=8)
end('gw_dot')

# --- 齒輪,中心在原點 ---
rod(GOLD, (0, 0, -.06), (0, 0, .06), .66, n=26)
rod('d99a35', (0, 0, .05), (0, 0, .09), .5, n=26)
rod('fff0c4', (0, 0, .08), (0, 0, .13), .17, n=16)
rod(RUST, (0, 0, .12), (0, 0, .17), .08, n=12)
for i in range(12):
    a = i * pi / 6
    rod(GOLD, (.6 * cos(a), .6 * sin(a), 0), (.82 * cos(a), .82 * sin(a), 0), .11, .085, 4)
for i in range(5):
    a = i * 2 * pi / 5
    rod('56707a', (.34 * cos(a), .34 * sin(a), .08), (.34 * cos(a), .34 * sin(a), .1), .1, n=12)
end('gw_gear')

# --- 亮起來的窗戶 ---
for x, y, z, side in WINS:
    pane('ffe08a', x + side * .035, y, z + (0 if side else .035), side, .56, .7, .06)
for x in SAW:
    for z in (-1, 0, 1):
        box('ffe9a8', x + .765, 3.5, z, .03, .54, .72, .01)
end('gw_lit')
for x, y, z, side in WINS[:3]:      # 木板拆掉之後的窗框
    pane('f7f3df', x, y, z + .05, side, .05, .72, .06)
    pane('f7f3df', x, y, z + .05, side, .58, .05, .06)
end('gw_frames')

# --- 吊車:底座在右後方,臂在原點轉 ---
rod(STEEL, (0, -2.6, 0), (0, .1, 0), .1, n=10)
rod(GOLD, (0, 0, 0), (0, .16, 0), .2, n=14)
end('gw_mast')
box(GOLD, .75, .2, 0, 2.1, .13, .16, .03)
box(RUST, -.38, .2, 0, .3, .32, .3, .03)
rod(STEEL, (0, .68, 0), (1.65, .27, 0), .02, n=5)
rod(STEEL, (0, .2, 0), (0, .7, 0), .05, n=8)
rod(DARK, (1.6, .18, 0), (1.6, -.75, 0), .018, n=5)
box('d8a566', 1.6, -.93, 0, .42, .36, .38, .03)
box('8d5e3c', 1.6, -.93, .2, .44, .06, .02, 0)
end('gw_crane')

# --- 新屋頂、旗子、燈塔 ---
saw(['e98a6c', 'ee9b78', 'df7b62'], .12, .07)
end('gw_roof')
P, R = (-2.1, 3.35, 1.7), (2.1, 3.35, 1.7)
prev = None
for i in range(15):
    u = i / 14
    p = (P[0] + (R[0] - P[0]) * u, 3.35 - .42 * sin(pi * u), 1.72)
    if prev:
        rod('fff6de', prev, p, .014, n=4)
    if 0 < i < 14:
        rod(('ef8f78', 'ffd15c', '7cc4d8', '9ccf86')[i % 4], (p[0], p[1], p[2]), (p[0], p[1] - .25, p[2]), .11, .008, 4)
    prev = p
for x, c in ((-2.35, 'ef8f78'), (2.45, '7cc4d8')):
    rod('f3ead2', (x, .4, 2.15), (x, 2.0, 2.15), .035, n=6)
    box(c, x + .27, 1.78, 2.15, .5, .34, .03, .01)
end('gw_flags')
rod('f5efdc', (0, 0, 0), (0, .8, 0), .36, .28, 14)
rod('e98a6c', (0, .28, 0), (0, .48, 0), .345, .32, 14)
rod(STEEL, (0, .8, 0), (0, .87, 0), .38, n=14)
rod('ffe9a0', (0, .87, 0), (0, 1.22, 0), .22, n=12)
rod('e98a6c', (0, 1.22, 0), (0, 1.5, 0), .32, .02, 14)
end('gw_tower')
orb('ffffff', 0, 0, 0, 1, n=10)
end('gw_puff')

bpy.ops.wm.save_as_mainfile(filepath=str(WORK / 'gearworks.blend'))
target = WORK / 'gearworks.glb'
bpy.ops.export_scene.gltf(filepath=str(target), export_format='GLB', export_vertex_color='ACTIVE', export_materials='NONE', export_all_vertex_colors=True, export_normals=True)
data = base64.b64encode(target.read_bytes()).decode('ascii')
(ROOT / 'try' / 'gearworks.glb.js').write_text(f"// Generated by tools/gearworks_model.py\nconst GEARWORKS_GLB = '{data}';\n", encoding='ascii')
print('TRI', {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects})
