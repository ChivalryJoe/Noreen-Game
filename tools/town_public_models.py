"""Blender --background --factory-startup --python tools/town_public_models.py"""
import base64
from math import pi, sin, cos
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / '.scratch'
WORK.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
WOOD, CREAM, GLASS, STONE = '91644d', 'fff0cf', '83c5c8', 'bbc5b4'
bm = bmesh.new()
colors = bm.verts.layers.float_color.new('Col')


def part(shape, color, x, y, z, w, h, d, tilt=0):
    if shape == 'round':
        verts = bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=6, radius=.5)['verts']
    elif shape == 'column':
        verts = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=14,
                                     radius1=.5, radius2=.5, depth=1)['verts']
    else:
        verts = bmesh.ops.create_cube(bm, size=1)['verts']
    rgb = tuple((int(color[i:i+2], 16) / 255)**2.2 for i in (0, 2, 4))
    for vert in verts:
        u, v = vert.co.x*w, vert.co.z*h
        vert.co = Vector((x + u*cos(tilt) - v*sin(tilt), -z + vert.co.y*d,
                          y + u*sin(tilt) + v*cos(tilt)))
        vert[colors] = (*rgb, 1)
        for face in vert.link_faces:
            face.smooth = shape == 'round'


def box(*args):
    part('box', *args)


def finish(name):
    global bm, colors
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    bpy.context.scene.collection.objects.link(bpy.data.objects.new(name, mesh))
    bm = bmesh.new()
    colors = bm.verts.layers.float_color.new('Col')


def base(w=1.92, d=1.75):
    box(STONE, 0,.06,0,w,.14,d)
    box(CREAM, 0,.11,.69,.84,.1,.4)


def hall(name, wall, roof, feature):
    base()
    box(wall,0,.65,0,1.68,1.1,1.46)
    for x in [-.78,.78]:
        box(WOOD,x,.67,.743,.08,1.09,.08)
    for x in [-.53,.53]:
        box(CREAM,x,.79,.752,.37,.42,.07)
        box(GLASS,x,.79,.796,.29,.34,.025)
        box(CREAM,x,.79,.82,.024,.34,.025)
        box(WOOD,x,.54,.8,.4,.07,.12)
    box(WOOD,0,.49,.75,.41,.74,.08)
    box(CREAM,.13,.48,.8,.04,.04,.02)
    for side in [-1,1]:
        for i in range(5):
            x = side*(.115+i*.195)
            for j in range(6):
                box(roof[(i+j)%2],x,1.59-abs(x)*.43,(j-2.5)*.292,.238,.11,.302,-side*.4)
    box(roof[1],0,1.6,0,.13,.13,1.8)
    box(CREAM,0,1.13,.81,.48,.24,.07)
    feature()
    finish(name)


def plaque(color, count):
    for i in range(count):
        box(color,(i-(count-1)/2)*.09,1.13,.86,.055,.145,.04)


hall('post','f7d4a8',('c96854','d97c68'),lambda: box('cc6557',0,1.13,.86,.31,.16,.04))
hall('school','f8dc93',('7f9c63','99ad68'),lambda: part('round','e9ab48',0,1.14,.86,.2,.2,.09))
hall('library','d8c4e8',('746b9a','8b7fb2'),lambda: plaque('8b7fb2',3))


def fire_door():
    box('aa5346',0,.51,.86,.75,.84,.15)
    for y in [.28,.46,.64,.82]:
        box('e69b76',0,y,.947,.72,.06,.024)
    plaque('b75548',2)


hall('firehouse','efb196',('995b55','ab6a59'),fire_door)
hall('station','c4dfed',('527f9e','6896b0'),lambda: plaque('527f9e',2))
hall('council','f8e4b1',('997eaa','ad8cb8'),lambda: plaque('aa869d',4))

base()
for x in [-.77,.77]:
    box('647e83',x,.73,-.49,.11,1.37,.14)
box(GLASS,0,.8,-.57,1.54,.86,.08)
box('729eb5',0,1.46,-.23,1.88,.16,1.23)
box(WOOD,0,.36,-.37,1.51,.14,.35)
finish('bus')

base()
for x, color in [(-.54,'6da87e'),(0,'79adc3'),(.54,'e5b463')]:
    box(color,x,.44,.1,.46,.64,.74)
    box(CREAM,x,.69,.51,.34,.15,.06)
    box(WOOD,x,.72,.53,.23,.047,.025)
box('7f9d69',0,.92,-.44,1.82,.14,.38)
finish('recycle')

base()
for x in [-.42,.42]:
    for z in [-.37,.37]:
        box(WOOD,x,.65,z,.12,1.2,.12,x*.24)
for shape,color,y,h in [('column','639bad',1.48,.81),('round',GLASS,1.87,.39),('column',CREAM,1.32,.08)]:
    part(shape,color,0,y,0,1.13,h,1.13)
finish('tower')

base()
box('8e9ba0',-.48,1,0,.1,1.86,.1)
part('round',CREAM,-.48,1.92,.08,.19,.19,.16)
for i in range(3):
    a = i*2*pi/3
    box(CREAM,-.48-.29*sin(a),1.92+.29*cos(a),.14,.12,.62,.066,a)
box(WOOD,.43,.29,.16,.1,.42,.12)
box('45678e',.43,.56,.14,.88,.1,.78)
for i in range(4):
    box(GLASS,.11+i*.21,.618,.14,.014,.015,.74)
finish('energy')

base()
part('column','b9ccc1',-.37,.18,-.13,1.02,.22,1.02)
part('column','79c7ca',-.37,.3,-.13,.87,.04,.87)
part('column',STONE,-.37,.49,-.13,.12,.4,.12)
part('round','aadce0',-.37,.7,-.13,.19,.21,.19)
box(WOOD,.53,.39,.02,.6,.48,.11)
box(CREAM,.53,.4,.09,.5,.39,.025)
finish('park')

base()
for x in [-.75,.75]:
    box(WOOD,x,.69,-.44,.09,1.19,.11)
box(WOOD,0,.52,.17,1.57,.57,.46)
box(CREAM,0,.8,.17,1.7,.11,.54)
for i in range(7):
    box(['ef9d7c','fff0cc'][i%2],(i-3)*.255,1.31,-.16,.254,.1,.99)
    box(['ef9d7c','fff0cc'][i%2],(i-3)*.255,1.22,.335,.254,.16,.061)
for i in range(3):
    part('round',['e7866f','efbc55','8bb26d'][i],(i-1)*.36,.91,.18,.24,.21,.22)
finish('market')

bpy.ops.wm.save_as_mainfile(filepath=str(WORK / 'town-public.blend'))
target = WORK / 'town-public.glb'
bpy.ops.export_scene.gltf(filepath=str(target), export_format='GLB', export_vertex_color='ACTIVE',
                         export_materials='NONE', export_all_vertex_colors=True, export_normals=True)
encoded = base64.b64encode(target.read_bytes()).decode('ascii')
(ROOT / 'try' / 'public.glb.js').write_text(
    f"// Generated by tools/town_public_models.py\nconst PUBLIC_GLB = '{encoded}';\n", encoding='ascii')
