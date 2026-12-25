#!/usr/bin/env python3
"""野柳 360 全景樣板:用 Blender 的 Python 版(bpy)自己建模、算圖,不使用任何街景照片。

用法(要先裝 bpy、pillow;bpy 5.3 要 Python 3.13):
  python tools/pano/yehliu.py                        三站的繪本感(遊戲用的),輸出到 img/pano/
  python tools/pano/yehliu.py --quick                小圖、低取樣,只看構圖(輸出到 --out)
  python tools/pano/yehliu.py --only 1:book,2:real   只算指定的站和畫風(real 真實感遊戲沒有用,留著比較)
  參數:--out 資料夾  --width 3072  --samples 40  --raw 資料夾(留下未壓縮的 PNG)

座標(公尺):+Y 往東南邊的海、-X 往岬角尖端(東北)、+Z 往上;海面 z=0。野柳的岩層向東南傾斜,
東南側是海蝕平台、西北側是峭壁,所以山在 -Y。岩石的位置是照特徵排的示意場景,不是實地測量。
全景圖正中央是 +Y,往右是 +X。遊戲裡熱點的角度和這裡同一套:yaw=0 看海、yaw=90 看 +X。
CYCLES + CPU:不需要螢幕和顯示卡。"""
import argparse, io, math, os, sys, tempfile, time
import bpy, addon_utils
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
EYE = 1.45                                   # 小朋友看出去的高度
# 三站:在步道上的位置。改了要一起改 pano.js 的 yaw
STATIONS = {1: (-9.0, -3.2), 2: (3.5, -1.0), 3: (13.0, 7.6)}
QUEEN = (-7.3, 1.5)                           # 女王頭
CRACK = 1.                                   # 豆腐岩裂縫的顏色畫多寬:繪本版加寬(build),上完水彩才看得出一塊一塊
FOSSIL = (4.3, .75)                           # 海膽化石:第 2 站腳邊


# ---------- 雜訊(numpy,固定種子,每次算出來都一樣) ----------
def _h(ix, iy, iz, s):
    n = (ix * 374761393 + iy * 668265263 + iz * 2147483647 + s * 1274126177) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((n ^ (n >> 16)) & 0xFFFF) / 65535.0


def noise3(x, y, z, s=0):
    x, y, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float), np.asarray(z, float))
    ix, iy, iz = (np.floor(a).astype(np.int64) for a in (x, y, z))
    f = [a - i for a, i in ((x, ix), (y, iy), (z, iz))]
    u, v, w = (t * t * (3 - 2 * t) for t in f)
    r = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                r = r + _h(ix + dx, iy + dy, iz + dz, s) * (u if dx else 1 - u) * (v if dy else 1 - v) * (w if dz else 1 - w)
    return r * 2 - 1


def fbm(x, y, z=0.0, oct=4, s=0, gain=.5):
    a, t, r = 1.0, 0.0, 0
    for i in range(oct):
        r = r + a * noise3(np.asarray(x) * 2 ** i, np.asarray(y) * 2 ** i, np.asarray(z) * 2 ** i, s + i * 17)
        t += a; a *= gain
    return r / t


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ---------- 地形 ----------
PATH = np.array([(-60, -9), (-30, -7.5), (-18, -5), (-9, -3.2), (-2, -2.6), (3.5, -1.0), (8, 2.5), (11, 5.6), (13, 7.6)], float)
POOLS = [(15.6, 9.8, 1.25, .8), (11.2, 10.4, .85, 1.2), (15.9, 6.2, .9, .7), (17.9, 11.6, 1.0, .75), (10.0, 8.0, .55, .8), (12.9, 11.1, 1.2, .6), (6.5, 6.6, .8, .7), (0.5, 7.5, 1.1, .6)]


def path_dist(x, y):
    d = np.full(np.shape(x), 1e9)
    for (ax, ay), (bx, by) in zip(PATH[:-1], PATH[1:]):
        t = np.clip(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1)
        d = np.minimum(d, np.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)))
    return d


def coast(x):                                 # 海岸線:y 比它大就是海
    return 17 + 4.5 * fbm(x * .07, 3.1, oct=3, s=5) + 1.6 * fbm(x * .4, 9.7, oct=2, s=6) - .004 * np.maximum(0, x - 25) ** 2 - .003 * np.maximum(0, -x - 30) ** 2


def base_h(x, y):                             # 海蝕平台:往海的方向慢慢變低
    return np.interp(y, [-34, -20, -5, 6, 14, 22], [4.6, 3.4, 2.5, 1.75, 1.05, .75])


def pool_level(px, py):
    return float(base_h(px, py)) - .13


def tofu(x, y):
    """豆腐岩:m 有多像豆腐岩(0~1);cu、cv 離兩組裂縫多遠(越接近 .625、.5 越靠近裂縫)"""
    m = smooth(5, 0, np.abs(x - 25)) * smooth(6, 1, np.abs(y - 6))
    a = .35; u, v = x * math.cos(a) + y * math.sin(a), -x * math.sin(a) + y * math.cos(a)
    u, v = u + .12 * fbm(x * .8, y * .8, s=9), v + .12 * fbm(x * .8, y * .8, s=10)
    return m, np.abs((u / 1.25) % 1 - .5) * 1.25, np.abs((v / 1.0) % 1 - .5) * 1.0


def height(x, y):
    """回傳高度和材質遮罩(步道、紅線、潮池、濕的地方)"""
    z = base_h(x, y)
    z = z + .42 * fbm(x * .22, y * .22, oct=4, s=1) + .10 * fbm(x * 1.1, y * 1.1, oct=3, s=2)
    # 一層一層的岩層:高度往下切成小階梯
    st = .20; k = np.floor(z / st); f = z / st - k
    z = (k + smooth(.72, 1.0, f)) * st * .85 + z * .15
    # 豆腐岩:兩組互相垂直的裂縫,切成一塊一塊(東側)
    m, cu, cv = tofu(x, y)
    z = z - m * .42 * np.maximum(smooth(.14, .02, .625 - cu), smooth(.14, .02, .5 - cv))
    # 細細的節理裂縫
    crk = m * np.maximum(smooth(.10 * CRACK, .02 * CRACK, .625 - cu), smooth(.10 * CRACK, .02 * CRACK, .5 - cv))
    for i, (an, sp) in enumerate(((.5, 4.2), (1.95, 5.3), (1.2, 9.1))):
        w = x * math.cos(an) + y * math.sin(an) + .5 * fbm(x * .3, y * .3, s=20 + i)
        d = np.abs((w / sp) % 1 - .5) * sp
        br = smooth(-.25, .15, fbm(x * .35, y * .35, s=25 + i)) * (1 - m); z = z - .15 * smooth(.10, .0, d) * br; crk = np.maximum(crk, smooth(.075, .02, d) * br)
    # 海蝕溝:海水沿著裂縫沖進來
    for gx, y0, wid in ((20.8, 5.5, 1.25), (-17.5, 6.5, 1.5), (5.2, 11.5, .8)):
        c = gx + 1.1 * fbm(y * .22, gx, s=31)
        g = smooth(wid * 1.35, wid * .55, np.abs(x - c)) * smooth(y0 - .5, y0 + 2, y)
        z = z * (1 - g) + g * (-.75)
    # 海邊往下掉
    e = coast(x) - y
    z = np.where(e < 0, -1.6, z) * smooth(-.4, .9, e) + -1.6 * (1 - smooth(-.4, .9, e))
    pool = np.zeros_like(z)
    for px, py, r, asp in POOLS:
        q = np.hypot(x - px, (y - py) / asp) / (r * (1 + .28 * fbm(x * 1.3, y * 1.3, s=40)))
        lv = pool_level(px, py)
        rim = smooth(1.7, 1.05, q)
        z = z * (1 - rim) + rim * np.maximum(z, lv + .05)
        b = smooth(1.05, .55, q)
        z = z * (1 - b) + b * (lv - .30 + .07 * fbm(x * 3, y * 3, s=41))
        pool = np.maximum(pool, smooth(1.25, .9, q))
    pd = path_dist(x, y)
    p = smooth(.80, .70, pd)
    z = z * (1 - smooth(1.5, .75, pd)) + smooth(1.5, .75, pd) * (base_h(x, y) + .10)
    red = smooth(.21, .17, np.abs(y - 13.3 - 1.0 * fbm(x * .06, 2.2, oct=2, s=50))) * (1 - p) * (1 - pool) * smooth(.5, 1.5, e)
    return z, p, red, pool, crk * (1 - smooth(1.5, .8, pd)) * (1 - pool)


def mesh_obj(name, verts, faces, mat, attrs=None, smooth_=True):
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(verts)); me.vertices.foreach_set('co', np.asarray(verts, np.float32).ravel())
    f = np.asarray(faces, np.int32); n = f.shape[1]
    me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel())
    me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, n, dtype=np.int32))
    me.update(calc_edges=True)
    me.polygons.foreach_set('use_smooth', np.full(len(f), smooth_))
    for k, v in (attrs or {}).items():
        a = me.attributes.new(k, 'FLOAT', 'POINT'); a.data.foreach_set('value', np.asarray(v, np.float32).ravel())
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    if mat: me.materials.append(mat)
    return ob


def grid(xs, ys):
    nx, ny = len(xs), len(ys); X, Y = np.meshgrid(xs, ys)
    i = np.arange(nx * ny).reshape(ny, nx)
    return X, Y, np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)


# ---------- 材質 ----------
class Nodes:
    def __init__(self, name):
        self.m = bpy.data.materials.new(name)
        if not self.m.node_tree: self.m.use_nodes = True
        self.t = self.m.node_tree; self.t.nodes.clear()
        self.out = self.n('ShaderNodeOutputMaterial')

    def n(self, kind, props=None, **inp):
        nd = self.t.nodes.new(kind)
        for k, v in (props or {}).items(): setattr(nd, k, v)
        for k, v in inp.items(): self.set(nd, k.replace('_', ' '), v)
        return nd

    def set(self, nd, key, v):
        s = nd.inputs[key]
        if isinstance(v, bpy.types.NodeSocket): self.t.links.new(v, s)
        else: s.default_value = (*v, 1) if isinstance(v, tuple) and len(v) == 3 and s.type == 'RGBA' else v

    def pos(self, sx=1, sy=1, sz=1):
        g = self.n('ShaderNodeNewGeometry')
        m = self.n('ShaderNodeMapping'); self.t.links.new(g.outputs['Position'], m.inputs['Vector'])
        m.inputs['Scale'].default_value = (sx, sy, sz); return m.outputs['Vector']

    def noise(self, vec, scale, detail=4, rough=.55):
        nd = self.n('ShaderNodeTexNoise', Scale=scale, Detail=detail, Roughness=rough); self.t.links.new(vec, nd.inputs['Vector'])
        return nd.outputs[0]

    def ramp(self, f, stops):
        r = self.n('ShaderNodeValToRGB'); self.t.links.new(f, r.inputs[0]); e = r.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for el, (p, c) in zip(e, stops):
            el.position = p; el.color = (*(c if isinstance(c, tuple) else (c, c, c)), 1)
        return r.outputs[0]

    def mix(self, f, a, b, mode='MIX'):
        nd = self.n('ShaderNodeMix', {'data_type': 'RGBA', 'blend_type': mode})
        for s, v in ((nd.inputs[0], f), (nd.inputs[6], a), (nd.inputs[7], b)):
            if isinstance(v, bpy.types.NodeSocket): self.t.links.new(v, s)
            else: s.default_value = (*v, 1) if isinstance(v, tuple) else v
        return nd.outputs[2]

    def math(self, op, a, b=0.0, clamp=False):
        nd = self.n('ShaderNodeMath', {'operation': op, 'use_clamp': clamp})
        for s, v in ((nd.inputs[0], a), (nd.inputs[1], b)):
            if isinstance(v, bpy.types.NodeSocket): self.t.links.new(v, s)
            else: s.default_value = v
        return nd.outputs[0]

    def attr(self, name):
        return self.n('ShaderNodeAttribute', {'attribute_name': name}).outputs['Fac']

    def z(self):
        s = self.n('ShaderNodeSeparateXYZ'); self.t.links.new(self.n('ShaderNodeNewGeometry').outputs['Position'], s.inputs[0]); return s.outputs[2]

    def upward(self):
        s = self.n('ShaderNodeSeparateXYZ'); self.t.links.new(self.n('ShaderNodeNewGeometry').outputs['Normal'], s.inputs[0]); return s.outputs[2]

    def finish(self, col, rough=.85, bump=None, strength=.3, dist=.05, **kw):
        b = self.n('ShaderNodeBsdfPrincipled'); self.set(b, 'Base Color', col); self.set(b, 'Roughness', rough)
        b.inputs['Specular IOR Level'].default_value = kw.pop('spec', .3)
        for k, v in kw.items(): self.set(b, k.replace('_', ' '), v)
        if bump is not None:
            bp = self.n('ShaderNodeBump', Strength=strength, Distance=dist); self.t.links.new(bump, bp.inputs['Height']); self.t.links.new(bp.outputs[0], b.inputs['Normal'])
        self.t.links.new(b.outputs[0], self.out.inputs['Surface']); return self.m


PAL = {  # 線性色彩。book:高明度、低飽和、偏暖
    'real': dict(rock0=(.155, .085, .04), rock1=(.36, .215, .105), rock2=(.52, .36, .20), neck=(.44, .32, .20), cap=(.22, .115, .05), wet=.38, path=(.40, .37, .32), red=(.55, .03, .025),
                 pool=(.11, .10, .06), algae=(.09, .13, .035), grass0=(.035, .07, .018), grass1=(.10, .145, .04), far=(.23, .33, .42), ocean=(.075, .21, .32), sand=(.42, .31, .18)),
    'book': dict(rock0=(.50, .30, .16), rock1=(.74, .52, .31), rock2=(.88, .71, .48), neck=(.90, .76, .56), cap=(.60, .36, .20), wet=.72, path=(.86, .80, .70), red=(.80, .16, .12),
                 pool=(.55, .55, .38), algae=(.36, .50, .22), grass0=(.26, .42, .18), grass1=(.52, .66, .30), far=(.52, .70, .76), ocean=(.40, .68, .78), sand=(.88, .74, .52)),
}


def mat_shelf(st):
    P, N = PAL[st], Nodes('shelf'); p = N.pos()
    big, mid = N.noise(p, .35, 5), N.noise(p, 2.4, 6, .62)
    c = N.ramp(big, [(.3, P['rock1']), (.5, P['rock2']), (.7, P['rock1'])])
    c = N.mix(N.ramp(mid, [(.38, 0.), (.68, 1.)]), c, P['rock0'] if st == 'real' else P['rock1'])
    # 岩層的鐵鏽色花紋
    band = N.noise(N.pos(.5, .5, 9), 1.6, 3); c = N.mix(N.math('MULTIPLY', N.ramp(band, [(.5, 0.), (.6, 1.)]), .45), c, P['cap'])
    wet = N.ramp(N.math('ADD', N.math('MULTIPLY', N.z(), .5), N.math('MULTIPLY', N.math('SUBTRACT', mid, .5), .3)), [(.12, 1.), (.55, 0.)])
    c = N.mix(N.math('MULTIPLY', wet, N.ramp(N.noise(p, 1.3, 4), [(.42, 0.), (.6, 1.)])), c, P['algae'])
    c = N.mix(N.attr('pool'), c, N.mix(N.ramp(N.noise(p, 5, 4), [(.4, 0.), (.6, 1.)]), P['pool'], P['algae']))
    c = N.mix(N.math('MULTIPLY', N.attr('crk'), .8 if st == 'real' else 1.), c, P['rock0'])
    dark = N.mix(1., c, (P['wet'],) * 3, 'MULTIPLY'); c = N.mix(wet, c, dark)
    br = N.n('ShaderNodeTexBrick', {'offset': .5}, Scale=1.0, Mortar_Size=.018, Brick_Width=.9, Row_Height=.45); N.t.links.new(p, br.inputs['Vector'])
    for k, f in (('Color1', 1.), ('Color2', .86), ('Mortar', .55)): br.inputs[k].default_value = (*[x * f for x in P['path']], 1)
    c = N.mix(N.attr('path'), c, N.mix(.35, br.outputs[0], N.mix(mid, P['path'], P['rock1'])))
    c = N.mix(N.math('MULTIPLY', N.attr('red'), N.ramp(N.noise(p, 9, 3), [(.3, .8), (.45, 1.)])), c, P['red'])
    fine = N.math('ADD', N.math('MULTIPLY', N.noise(p, 14, 8, .7), .7), N.noise(p, 3.2, 5))
    r = N.math('SUBTRACT', .92, N.math('MULTIPLY', N.math('MAXIMUM', wet, N.attr('pool')), .55 if st == 'real' else .3))
    return N.finish(c, r, fine, .75 if st == 'real' else .25, .06)


def mat_rock(st):
    """蕈狀岩:頭部深棕、有蜂窩般的小洞;頸部顏色比較淺、看得到一層一層"""
    P, N = PAL[st], Nodes('rock'); p = N.pos(); h = N.attr('hh')          # hh:0 底 → 1 頂
    mid, band = N.noise(p, 2.6, 6, .62), N.noise(N.pos(.6, .6, 7), 1.5, 4)
    neck = N.mix(N.ramp(band, [(.40, 0.), (.60, 1.)]), P['neck'], P['rock1'])
    cap = N.mix(N.ramp(mid, [(.35, 0.), (.65, 1.)]), P['cap'], P['rock1'])
    c = N.mix(N.ramp(N.math('ADD', h, N.math('MULTIPLY', N.math('SUBTRACT', mid, .5), .14)), [(.50, 0.), (.60, 1.)]), neck, cap)
    vo = N.n('ShaderNodeTexVoronoi', Scale=9.0, Randomness=1.0); N.t.links.new(p, vo.inputs['Vector'])
    pit = N.ramp(vo.outputs['Distance'], [(.0, 0.), (.34, 1.)]); pm = N.ramp(h, [(.52, 0.), (.64, 1.)])
    c = N.mix(N.math('MULTIPLY', N.math('MULTIPLY', N.math('SUBTRACT', 1., pit), pm), .75 if st == 'real' else .4), c, P['rock0'])
    b = N.math('ADD', N.math('MULTIPLY', N.math('MULTIPLY', pit, pm), 1.1), N.math('ADD', N.math('MULTIPLY', N.noise(p, 12, 8, .7), .6), N.math('MULTIPLY', band, .5)))
    return N.finish(c, .93, b, .8 if st == 'real' else .25, .05)


def mat_water(st, pool=False):
    N = Nodes('pool' if pool else 'sea'); p = N.pos()
    foam = 0. if pool else N.math('MULTIPLY', N.attr('foam'), N.ramp(N.noise(p, 2.2, 7, .7), [(.40, 0.), (.60, 1.)]))
    if st == 'real':
        deep = (.012, .075, .095) if not pool else (.02, .05, .045); shal = (.05, .20, .19)
    else:
        deep = (.20, .50, .60) if not pool else (.42, .68, .68); shal = (.50, .80, .78)
    c = deep if pool else N.mix(N.attr('shal'), deep, shal)
    if not pool: c = N.mix(foam, c, (.86, .90, .90))
    b = N.noise(N.pos(1, 2.2, 1), 1.1 if not pool else 5, 6, .6)
    kw = dict(spec=.5)
    if pool: kw['Alpha'] = .42 if st == 'real' else .55
    r = .06 if pool else N.math('ADD', .10 if st == 'real' else .35, N.math('MULTIPLY', foam, .5))
    return N.finish(c, r, b, (.05 if pool else .5) if st == 'real' else .1, .12, **kw)


def mat_hill(st):
    P, N = PAL[st], Nodes('hill'); p = N.pos(); mid = N.noise(p, .55, 7, .65)
    g = N.mix(N.ramp(mid, [(.35, 0.), (.65, 1.)]), P['grass0'], P['grass1'])
    s = N.mix(N.ramp(N.noise(N.pos(.12, .12, 1.4), 1.4, 5), [(.40, 0.), (.60, 1.)]), P['rock1'], P['rock2'])
    f = N.ramp(N.math('ADD', N.upward(), N.math('MULTIPLY', N.math('SUBTRACT', mid, .5), .55)), [(.60, 0.), (.76, 1.)])
    return N.finish(N.mix(f, s, g), .95, N.math('ADD', mid, N.noise(p, 3.5, 6, .7)), .9 if st == 'real' else .35, .5)


def mat_plain(name, col, rough=.8):
    return Nodes(name).finish(col, rough)


def mat_far(col):                              # 遠山:顏色固定,像隔著空氣看
    N = Nodes('far'); e = N.n('ShaderNodeEmission'); N.set(e, 'Color', col); N.t.links.new(e.outputs[0], N.out.inputs[0]); return N.m


# ---------- 岩石:橢圓球和錐體合在一起 → 體素重建 → 加上風化的凹凸 ----------
def blob(parts, voxel, seed, rough=.05, ledge=.02):
    """parts:[(x,y,z, rx,ry,rz, 傾斜)] 或 ('cone', z0, r0, z1, r1)。回傳 mesh"""
    obs = []
    for q in parts:
        if q[0] == 'cone':
            _, z0, r0, z1, r1 = q[:5]; ox, oy = q[5:7] if len(q) > 5 else (0, 0)
            bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=r0, radius2=r1, depth=z1 - z0, location=(ox, oy, (z0 + z1) / 2))
        else:
            x, y, z, rx, ry, rz = q[:6]
            bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=1, location=(x, y, z), rotation=(0, q[6] if len(q) > 6 else 0, 0)); bpy.context.object.scale = (rx, ry, rz)
        obs.append(bpy.context.object)
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1: bpy.ops.object.join()
    o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel
    s = o.modifiers.new('s', 'SMOOTH'); s.iterations = 9; s.factor = .6
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    n = len(me.vertices); co = np.empty(n * 3, np.float32); no = np.empty(n * 3, np.float32)
    me.vertices.foreach_get('co', co); me.vertices.foreach_get('normal', no); co, no = co.reshape(-1, 3).astype(float), no.reshape(-1, 3)
    x, y, z = co.T
    d = rough * (1.3 * fbm(x * 1.7, y * 1.7, z * 1.7, 3, seed) + .6 * fbm(x * 6, y * 6, z * 6, 3, seed + 3)) + ledge * fbm(x * .5, y * .5, z * 8, 2, seed + 7)
    pit = noise3(x * 8, y * 8, z * 8, seed + 11); top = z.max(); hh = (z - z.min()) / (top - z.min())
    d -= rough * .8 * smooth(.35, .8, pit) * smooth(.5, .65, hh)
    me.vertices.foreach_set('co', (co + no * d[:, None]).astype(np.float32).ravel())
    a = me.attributes.new('hh', 'FLOAT', 'POINT'); a.data.foreach_set('value', hh.astype(np.float32))
    me.polygons.foreach_set('use_smooth', np.full(len(me.polygons), True)); me.update()
    return me


def mushroom(seed, thick):
    r = np.random.default_rng(seed); H = 1.0; neck = {'thin': .13, 'mid': .20, 'fat': .30}[thick] * r.uniform(.9, 1.1)
    cr = r.uniform(.40, .52); cz = H * .74; parts = [('cone', -.35, .62, .22, neck * 1.45), ('cone', .1, neck * 1.55, .45, neck), ('cone', .40, neck, .72, neck * 1.35)]
    parts.append((0, 0, cz, cr, cr * r.uniform(.8, 1), .24))
    for _ in range(4):
        a = r.uniform(0, 6.28); q = cr * r.uniform(.3, .55); parts.append((q * math.cos(a), q * math.sin(a), cz + r.uniform(-.05, .10), cr * r.uniform(.45, .62), cr * r.uniform(.45, .62), r.uniform(.15, .22)))
    return blob(parts, .022, seed, .034, .016)


def queen():
    """女王頭:細長的脖子、往後上方梳高的頭髮、側臉往前。面向 -X。
    脖子最細的地方一圈約 117 公分(2024 年 10 月的測量),換算直徑約 37 公分;其他尺寸沒有公開數字,是照外形估的"""
    P = [('cone', -.5, 1.15, .28, .46), ('cone', .1, .52, .62, .24), ('cone', .55, .25, 1.08, .20, -.02, 0), ('cone', 1.0, .20, 1.32, .27, -.03, 0)]
    P += [(-.12, 0, 1.55, .34, .30, .30, .1), (-.33, 0, 1.50, .15, .18, .19), (-.49, 0, 1.49, .085, .06, .055, .55), (-.40, 0, 1.33, .10, .11, .07),      # 臉、鼻子、下巴
          (.08, 0, 1.72, .46, .36, .31, .35), (.36, 0, 1.84, .42, .34, .29, .42), (.66, 0, 2.02, .27, .25, .23, .45), (-.16, 0, 1.84, .28, .28, .15, .15)]      # 頭髮往後往上
    return blob(P, .020, 77, .030, .016)


def urchin():
    """海膽化石:扁扁的圓盤,上面有五瓣花紋"""
    me = blob([(0, 0, 0, .085, .085, .018)], .004, 5, .001, 0); n = len(me.vertices); co = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    a, q = np.arctan2(co[:, 1], co[:, 0]), np.hypot(co[:, 0], co[:, 1]) / .085
    co[:, 2] -= .008 * smooth(.35, .75, np.cos(2.5 * a) ** 2) * smooth(.08, .16, q) * smooth(.72, .58, q) * (co[:, 2] > 0)
    me.vertices.foreach_set('co', co.ravel()); me.update(); return me


def candle(seed):
    """燭台石:圓錐形的底座,頂上一顆圓圓的結核,周圍有一圈凹溝"""
    return blob([('cone', -.3, .95, .50, .50), (0, 0, .50, .50, .50, .10), (0, 0, .60, .23, .23, .20)], .025, seed, .026, .02)


def ginger(seed):
    """薑石:一塊一塊凹凸不平,像老薑"""
    r = np.random.default_rng(seed); P = []
    for i in range(9): P.append((r.uniform(-.75, .75), r.uniform(-.4, .4), r.uniform(-.05, .22), r.uniform(.25, .5), r.uniform(.22, .42), r.uniform(.18, .34)))
    return blob(P, .03, seed, .06, .01)


def boulder(seed):
    r = np.random.default_rng(seed); return blob([(r.uniform(-.2, .2), r.uniform(-.2, .2), r.uniform(-.05, .1), r.uniform(.4, .6), r.uniform(.35, .55), r.uniform(.25, .4)) for _ in range(4)], .035, seed, .05, .02)


def put(me, x, y, s=1., rz=0., sink=0., sz=None, mat=None):
    z = float(height(np.array([x]), np.array([y]))[0][0])
    o = bpy.data.objects.new(me.name, me); bpy.context.scene.collection.objects.link(o)
    o.location = (x, y, z - sink); o.scale = (s, s, sz or s); o.rotation_euler = (0, 0, rz)
    if mat and not me.materials: me.materials.append(mat)
    return o


# ---------- 場景 ----------
def build(st, quick):
    global CRACK; CRACK = 1. if st == 'real' else 2.2
    bpy.ops.wm.read_factory_settings(use_empty=True); addon_utils.enable('cycles')
    shelf, rock, sea, hill = mat_shelf(st), mat_rock(st), mat_water(st), mat_hill(st)
    d = .16 if quick else .065
    X, Y, F = grid(np.arange(-48, 48, d), np.arange(-30, 25, d)); z, p, red, pool, crk = height(X, Y)
    mesh_obj('shelf', np.stack([X, Y, z], -1).reshape(-1, 3), F, shelf, dict(path=p, red=red, pool=pool, crk=crk))
    X, Y, F = grid(np.arange(-200, 200, .8), np.arange(-30, 25, .8)); z = height(X, Y)[0]      # 左右兩邊遠處的平台(粗一點)
    z = np.where(np.abs(X) < 47.2, -4, z) * smooth(195, 60, np.abs(X)) - 1.7 * (1 - smooth(195, 60, np.abs(X)))
    mesh_obj('shelf2', np.stack([X, Y, z - .02], -1).reshape(-1, 3), F, shelf, dict(path=X * 0, red=X * 0, pool=X * 0, crk=X * 0))
    # 後面的單面山:面向平台這邊是陡崖,看得到岩層;山頂有草
    X, Y, F = grid(np.arange(-150, 190, .7), np.arange(-120, -14, .7))
    ridge = 25 + 12 * fbm(X * .02, 1.7, oct=3, s=60) + 7 * smooth(20, 95, X) - 22 * smooth(-40, -120, X)
    foot = -27 + 4 * fbm(X * .05, 8.1, oct=3, s=61); t = np.clip((foot - Y) / 26, 0, 1)
    prof = np.where(t < 1, smooth(0, 1, t) ** .85, 1); hz = ridge * prof * (1 - .5 * smooth(-60, -120, Y))
    hz += (2.6 * fbm(X * .12, Y * .12, oct=5, s=62) + 1.1 * np.abs(fbm(X * .4, Y * .1, oct=3, s=63))) * smooth(0, .25, t)
    k = np.floor(hz / 2.2); hz = np.where(t < 1, (k + smooth(.35, .9, hz / 2.2 - k)) * 2.2 * .55 + hz * .45, hz) * smooth(190, 130, X) * smooth(-150, -90, X)
    mesh_obj('hill', np.stack([X, Y, hz + base_h(X, np.maximum(Y, -34)) * 1. - 3.2 * (t <= 0)], -1).reshape(-1, 3), F, hill)
    # 海
    X, Y, F = grid(np.arange(-90, 90, .25 if not quick else .6), np.arange(1, 75, .25 if not quick else .6)); g = height(X, Y)[0]
    amp = smooth(-.2, 6, Y - coast(X)) * .16 + .03
    w = amp * (np.sin(Y * .9 + 2.2 * fbm(X * .06, Y * .06, s=70)) + .6 * np.sin(Y * 1.9 + X * .35 + 3 * fbm(X * .1, Y * .1, s=71)) + .8 * fbm(X * .7, Y * .9, oct=4, s=72))
    e = Y - coast(X); near = np.zeros_like(X)
    for dx, dy in ((0, -.9), (.9, 0), (-.9, 0), (0, .6)): near = np.maximum(near, height(X + dx, Y + dy)[0] > -.35)
    foam = np.maximum(near * .95, smooth(4.2, .2, e) * smooth(-.35, .5, np.sin(e * 1.7 + 3 * fbm(X * .22, Y * .22, s=73))) * .85)
    foam = np.maximum(foam, .55 * smooth(.42, .7, fbm(X * .12, Y * .5, oct=4, s=74)) * smooth(2, 20, e))
    mesh_obj('sea', np.stack([X, Y, w], -1).reshape(-1, 3), F, sea, dict(foam=foam, shal=smooth(14, 0, e)))
    X, Y, F = grid(np.arange(-420, 420, 1.6), np.arange(1, 420, 1.6)); inn = (np.abs(X) < 87) & (Y < 72)                # 遠一點的海面(粗一點)
    w = .16 * (np.sin(Y * .9 + 2.2 * fbm(X * .06, Y * .06, s=70)) + .8 * fbm(X * .3, Y * .5, oct=3, s=72)); fo = .55 * smooth(.42, .7, fbm(X * .12, Y * .5, oct=3, s=74))
    mesh_obj('sea2', np.stack([X, Y, np.where(inn, -4, w)], -1).reshape(-1, 3), F, sea, dict(foam=np.where(inn, 0, fo), shal=X * 0))
    R = 6000; v = []; A = np.linspace(0, 2 * math.pi, 97)[:-1]
    v = [(R * math.cos(a), R * math.sin(a), -.12) for a in A] + [(0, 0, -.12)]
    mesh_obj('ocean', v, [(i, (i + 1) % 96, 96) for i in range(96)], mat_far(PAL[st]['ocean']))      # 最遠的海:固定顏色,海平線才不會變成灰白一條
    # 潮池的水面
    pw = mat_water(st, True)
    for px, py, r, asp in POOLS:
        c = [(px + 1.35 * r * math.cos(a), py + 1.35 * r * asp * math.sin(a), pool_level(px, py)) for a in A] + [(px, py, pool_level(px, py))]
        mesh_obj('pw', c, [(i, (i + 1) % 96, 96) for i in range(96)], pw)
    # 女王頭
    put(queen(), *QUEEN, 1.12, .30, .02, mat=rock)
    kinds = [mushroom(100 + i, t) for i, t in enumerate(['thin', 'mid', 'fat', 'mid', 'thin', 'fat', 'mid', 'fat'])]; cs = [candle(200 + i) for i in range(3)]; gs = [ginger(300 + i) for i in range(3)]; bs = [boulder(400 + i) for i in range(4)]
    pts = [(*QUEEN, 2.6), (-6.4, 5.6, 1.9), (-5.4, 9.4, 1.9)]      # 女王頭後面留空,輪廓才清楚
    pts += [(*s, 2.7) for s in STATIONS.values()] + [(px, py, r + .7) for px, py, r, _ in POOLS]
    # 第 2 站旁邊固定放:燭台石、薑石
    for i, (cx, cy, s) in enumerate([(5.6, 3.6, .95), (2.2, 4.9, .8), (3.9, 6.6, 1.0)]): put(cs[i], cx, cy, s, i, .02, mat=rock); pts.append((cx, cy, 1.2))
    for i, (cx, cy, s) in enumerate([(7.4, -2.4, 1.0), (-.3, 2.4, .85), (9.3, -3.9, 1.15)]): put(gs[i], cx, cy, s, i * 1.3, .05, mat=rock); pts.append((cx, cy, 1.3))
    f = put(urchin(), *FOSSIL, 1., .4, -.012); f.rotation_euler[0] = -.12; f.data.materials.append(mat_plain('fossil', PAL[st]['neck'], .8))
    r = np.random.default_rng(8); n = 0
    for _ in range(6000):
        x, y = r.uniform(-46, 46), r.uniform(-20, 13)
        if x > 16.5 and y > 3 and x < 31: continue                                       # 豆腐岩、潮池那邊留空
        h = r.uniform(1.5, 3.1) * (1 if y < 8 else .7); rad = h * .52
        if path_dist(np.array([x]), np.array([y]))[0] < 1.6 + rad or y > coast(np.array([x]))[0] - 2.4: continue
        if height(np.array([x]), np.array([y]))[0][0] < .8 or any(math.hypot(x - a, y - b) < c + rad for a, b, c in pts): continue
        put(kinds[r.integers(len(kinds))], x, y, h, r.uniform(0, 6.28), .03, h * r.uniform(.92, 1.12), rock); pts.append((x, y, rad + .35)); n += 1
        if n >= 95: break
    for _ in range(90):
        x, y = r.uniform(-46, 46), r.uniform(-24, 16)
        if path_dist(np.array([x]), np.array([y]))[0] < 1.5 or any(math.hypot(x - a, y - b) < c for a, b, c in pts): continue
        s = r.uniform(.12, .5); put(bs[r.integers(4)], x, y, s, r.uniform(0, 6.28), s * .15, mat=rock)
    # 遠方的海岸山
    for (x0, x1, y, hh, sd) in ((-2600, -500, -900, 260, 80), (-3000, -900, 900, 190, 81), (900, 3200, -1700, 240, 82)):
        xs = np.linspace(x0, x1, 240); e = np.sin(np.linspace(0, math.pi, 240)) ** .6; top = hh * e * (.62 + .45 * fbm(xs * .003, 1.1, oct=5, s=sd))
        v = [(a, y, -5) for a in xs] + [(a, y - 120, max(-5, b)) for a, b in zip(xs, top)]
        mesh_obj('far', v, [(i, i + 1, i + 241, i + 240) for i in range(239)], mat_far(PAL[st]['far']))
    sky(st)


def sky(st):
    sc = bpy.context.scene; w = bpy.data.worlds.new('w'); sc.world = w
    if not w.node_tree: w.use_nodes = True
    t = w.node_tree; t.nodes.clear(); N = t.nodes.new; L = t.links.new
    out, bg = N('ShaderNodeOutputWorld'), N('ShaderNodeBackground'); L(bg.outputs[0], out.inputs[0])
    tc = N('ShaderNodeTexCoord'); sep = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Generated'], sep.inputs[0])
    ramp = N('ShaderNodeValToRGB'); L(sep.outputs[2], ramp.inputs[0]); e = ramp.color_ramp.elements; e.new(.5); e.new(.5)
    cols = [(.0, (.62, .76, .86)), (.10, (.44, .64, .84)), (.38, (.17, .38, .72)), (1., (.07, .20, .50))] if st == 'real' else [(.0, (.98, .90, .76)), (.12, (.80, .90, .90)), (.42, (.50, .76, .88)), (1., (.36, .64, .82))]
    for el, (p, c) in zip(e, cols): el.position = p; el.color = (*c, 1)
    # 雲:把方向投影到天花板上取雜訊
    def m(op, a, b):
        n = N('ShaderNodeMath'); n.operation = op
        for s, v in ((n.inputs[0], a), (n.inputs[1], b)):
            if isinstance(v, (int, float)): s.default_value = v
            else: L(v, s)
        return n.outputs[0]
    zz = m('ADD', m('MAXIMUM', sep.outputs[2], 0.), .16); cx = N('ShaderNodeCombineXYZ'); L(m('DIVIDE', sep.outputs[0], zz), cx.inputs[0]); L(m('DIVIDE', sep.outputs[1], zz), cx.inputs[1])
    ns = N('ShaderNodeTexNoise'); L(cx.outputs[0], ns.inputs['Vector']); ns.inputs['Scale'].default_value = .85 if st == 'real' else .6; ns.inputs['Detail'].default_value = 9 if st == 'real' else 4; ns.inputs['Roughness'].default_value = .58 if st == 'real' else .5; ns.inputs['Distortion'].default_value = .35
    cr = N('ShaderNodeValToRGB'); L(ns.outputs[0], cr.inputs[0]); a, b = cr.color_ramp.elements; a.position, b.position = (.50, .72) if st == 'real' else (.52, .62)
    fade = m('MULTIPLY', cr.outputs[0], m('MINIMUM', m('MULTIPLY', m('MAXIMUM', sep.outputs[2], 0.), 9.), .9))
    mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; L(fade, mx.inputs[0]); L(ramp.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (.95, .95, .96, 1) if st == 'real' else (1., .97, .92, 1)
    L(mx.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = .95 if st == 'real' else 1.0
    s = bpy.data.lights.new('sun', 'SUN'); s.energy = 4.6 if st == 'real' else 2.4; s.angle = math.radians(.6 if st == 'real' else 5); s.color = (1., .92, .80) if st == 'real' else (1., .95, .86)
    o = bpy.data.objects.new('sun', s); sc.collection.objects.link(o)
    az, el = math.radians(-62), math.radians(40)                   # 早上的太陽在東邊:左前方
    v = (math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el))
    from mathutils import Vector
    o.rotation_euler = Vector(v).to_track_quat('Z', 'Y').to_euler()


def camera(i):
    sc = bpy.context.scene; c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); sc.camera = o
    c.type = 'PANO'; c.panorama_type = 'EQUIRECTANGULAR'; c.clip_end = 20000; c.clip_start = .02
    x, y = STATIONS[i]; o.location = (x, y, float(base_h(x, y)) + .10 + EYE); o.rotation_euler = (math.pi / 2, 0, 0)
    return o


def shoot(path, w, samples, view='AgX', exr=False):
    sc = bpy.context.scene; r = sc.render; r.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = samples; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .02
    cy.use_denoising = not exr; cy.max_bounces = 5; cy.diffuse_bounces = 3; cy.glossy_bounces = 2; cy.transparent_max_bounces = 6; cy.seed = 3
    r.resolution_x, r.resolution_y, r.resolution_percentage = w, w // 2, 100; r.use_persistent_data = True
    sc.view_settings.view_transform = view; sc.view_settings.look = 'AgX - Medium High Contrast' if view == 'AgX' else 'None'; sc.view_settings.exposure = .15 if view == 'AgX' else 0
    r.image_settings.file_format = 'OPEN_EXR' if exr else 'PNG'
    r.filepath = path; bpy.ops.render.render(write_still=True)


# ---------- 繪本感的後製:用法線和距離找輪廓,疊深棕線;再加色鉛筆和紙的質感 ----------
def edges(tmp, w):
    N = Nodes('aux'); g = N.n('ShaderNodeNewGeometry'); cd = N.n('ShaderNodeCameraData')
    em, cm = N.n('ShaderNodeEmission'), N.n('ShaderNodeCombineXYZ'); sp = N.n('ShaderNodeSeparateXYZ'); N.t.links.new(g.outputs['Normal'], sp.inputs[0])
    N.t.links.new(sp.outputs[0], cm.inputs[0]); N.t.links.new(sp.outputs[2], cm.inputs[1]); N.t.links.new(cd.outputs['View Distance'], cm.inputs[2])
    N.t.links.new(cm.outputs[0], em.inputs[0]); N.t.links.new(em.outputs[0], N.out.inputs[0])
    sc = bpy.context.scene; vl = sc.view_layers[0]; vl.material_override = N.m; wd = sc.world; sc.world = None
    p = os.path.join(tmp, 'aux.exr'); shoot(p, w, 4, 'Raw', True); vl.material_override = None; sc.world = wd
    im = bpy.data.images.load(p, check_existing=False); a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a)
    a = a.reshape(im.size[1], im.size[0], 4)[::-1]; bpy.data.images.remove(im)
    dep = np.where(a[..., 2] <= 0, 9999, a[..., 2]); ld = np.log(np.maximum(dep, .3)); nx, nz = a[..., 0], a[..., 1]
    zw = sc.camera.location.z + dep * np.sin(np.linspace(math.pi / 2, -math.pi / 2, dep.shape[0]))[:, None]; sea = (zw < .3) & (dep < 9000)      # 海面的波浪不描線
    lon = (np.arange(w) + .5) / w * 2 * math.pi - math.pi; r = dep * np.cos(np.linspace(math.pi / 2, -math.pi / 2, dep.shape[0]))[:, None]
    m, cu, cv = tofu(sc.camera.location.x + r * np.sin(lon), sc.camera.location.y + r * np.cos(lon))                       # 豆腐岩的裂縫也描線,才看得出一塊一塊
    ink = .75 * smooth(.25, .6, m) * np.maximum(smooth(.10, .04, .625 - cu), smooth(.10, .04, .5 - cv)) * (dep < 40)
    k = max(1, w // 2048); e = 0
    for q in (2 * k, -2 * k): sea = sea & np.roll(sea, q, 0) & np.roll(sea, q, 1)
    for ax in (0, 1):
        s = lambda q: np.roll(q, k, ax) + np.roll(q, -k, ax) - 2 * q                # 二次差:斜斜的地面不會被當成輪廓
        d = lambda q: np.abs(np.roll(q, k, ax) - np.roll(q, -k, ax))
        e = e + smooth(.05, .22, np.abs(s(ld))) + .30 * smooth(.7, 1.3, d(nx) + d(nz)) * smooth(26, 8, dep)
    return np.clip(np.maximum(e, ink), 0, 1) * ~sea, dep


def blur(a, r):
    if r < 1: return a
    for ax in (0, 1):
        q = np.concatenate([np.take(a, range(-r, 0), ax), a, np.take(a, range(0, r + 1), ax)], ax) if ax == 1 else np.pad(a, [(r, r + 1)] + [(0, 0)] * (a.ndim - 1), 'edge')
        c = np.cumsum(q, ax, dtype=np.float64); c = np.concatenate([np.zeros_like(np.take(c, [0], ax)), c], ax); n = a.shape[ax]
        a = (np.take(c, range(2 * r + 1, 2 * r + 1 + n), ax) - np.take(c, range(0, n), ax)) / (2 * r + 1)
    return a


def kuwahara(a, r):
    """水彩一塊一塊的感覺:每個點取四個角落裡顏色最一致的那一塊的平均"""
    L = a.mean(-1); m, v = blur(a, r // 2), None; mu = blur(L, r // 2); v = blur(L * L, r // 2) - mu * mu; best, bv = None, None; h = r // 2 + 1
    for dy in (-h, h):
        for dx in (-h, h):
            mm, vv = np.roll(m, (dy, dx), (0, 1)), np.roll(v, (dy, dx), (0, 1))
            if best is None: best, bv = mm.copy(), vv.copy()
            else: k = vv < bv; best[k] = mm[k]; bv = np.minimum(bv, vv)
    return best


def paint(img, e, dep):
    h, w = e.shape; a = np.asarray(img, np.float32)[..., :3] / 255; k = w / 3072
    a = .72 * kuwahara(a, max(2, round(7 * k))) + .28 * a
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); an = x / w * 2 * math.pi; R = w / (2 * math.pi)                     # 雜訊繞著圓柱取,左右邊緣才接得起來
    cx, cy = np.cos(an) * R, np.sin(an) * R; g = lambda s, o, sd: fbm(cx / (s * k), cy / (s * k), y / (s * k), o, sd)
    wash = g(230, 3, 90); a = a * (1 + .055 * wash[..., None])                                                            # 水彩深淺
    pencil = fbm(cx / (3 * k), cy / (3 * k), (y + x * .8) / (22 * k), 2, 91); grain = g(2.2, 2, 92)
    tone = 1 - a.mean(-1); a = a * (1 + (.050 * pencil * (.4 + tone) + .030 * grain)[..., None])
    lum = a.mean(-1, keepdims=True); a = lum + (a - lum) * .96; a = 1 - (1 - np.clip(a, 0, 1)) * .93; a = a * np.array([1.0, .985, .955])      # 高明度、偏暖
    ln = np.clip(blur(e, 1 if k > .6 else 0) * 1.25, 0, 1) * (.78 + .22 * g(26, 2, 93)) * np.interp(dep, [0, 12, 60, 400], [.88, .75, .42, .15])
    a = a * (1 - ln[..., None]) + np.array([.33, .215, .145]) * ln[..., None]
    return Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))


def save_webp(im, path, lo=520_000, hi=980_000):
    """每張壓在 0.5~1 MB:取放得進上限的最高品質"""
    best = None
    for q in (95, 93, 91, 88, 85, 82, 78, 74, 70, 65, 60, 50):
        b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); best = (q, b.getvalue())
        if len(best[1]) <= hi: break
    open(path, 'wb').write(best[1]); return best[0], len(best[1])


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--out', default=os.path.join(ROOT, 'img', 'pano')); ap.add_argument('--width', type=int, default=3072); ap.add_argument('--samples', type=int, default=40)
    ap.add_argument('--quick', action='store_true'); ap.add_argument('--only', default=''); ap.add_argument('--raw', default='')
    a = ap.parse_args(); w, sp = (1024, 12) if a.quick else (a.width, a.samples)
    only = [(int(q.split(':')[0]), q.split(':')[1]) for q in a.only.split(',') if q] or [(i, 'book') for i in STATIONS]
    os.makedirs(a.out, exist_ok=True); tmp = tempfile.mkdtemp()
    if a.raw: os.makedirs(a.raw, exist_ok=True)
    for st in ('real', 'book'):
        todo = [i for i, s in only if s == st]
        if not todo: continue
        t = time.time(); build(st, a.quick); print('PANO build', st, round(time.time() - t), 's', flush=True)
        for i in todo:
            t = time.time(); cam = camera(i); f = os.path.join(tmp, 'r.png'); shoot(f, w, sp, 'AgX' if st == 'real' else 'Standard'); im = Image.open(f).convert('RGB')
            if st == 'book': im = paint(im, *edges(tmp, w))
            if a.raw: im.save(os.path.join(a.raw, f'yehliu_{i}_{st}.png'))
            q, n = save_webp(im, os.path.join(a.out, f'yehliu_{i}_{st}.webp')); bpy.data.objects.remove(cam)
            print('PANO', f'yehliu_{i}_{st}', im.size, 'q', q, round(n / 1024), 'KB', round(time.time() - t), 's', flush=True)


if __name__ == '__main__':
    main()
