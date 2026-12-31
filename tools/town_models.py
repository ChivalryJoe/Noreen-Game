"""Blender --background --factory-startup --python tools/town_models.py
Build a single vertex-coloured GLB, embedded for local file and single HTML play.
Pass -- --preserve-existing to replace coast districts only.
Model coordinates here are right, up, towards player. Blender uses Z up.
"""
import bpy, bmesh, math, base64, random, pathlib, sys
from mathutils import Vector, Matrix
from math import sin, cos, pi
root = pathlib.Path(__file__).resolve().parents[1]
work = root / '.scratch'
work.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
rng = random.Random(8)
bm = bmesh.new()
layer = bm.verts.layers.float_color.new("Col")
cream, wood, dark, leaf, glass, gold, rose = 'fff1ce','ad663f','694334','609857','6fb7c6','ffbb46','ea7363'
eye = '382329'

def xyz(x,y,z):
    return Vector((x,-z,y))

def finish(verts,c,p,rot=None):
    col = tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4)) + (1,)
    for v in verts:
        if rot is not None:
            v.co = rot @ v.co
        v.co += xyz(*p)
        v[layer] = col

def box(c,x,y,z,w,h,d, bevel=.025, tilt=0):
    vs = bmesh.ops.create_cube(bm,size=1)['verts']
    for v in vs:
        v.co = Vector((v.co.x*w,v.co.y*d,v.co.z*h))
    if bevel:

        edges = list({e for v in vs for e in v.link_edges})
        result = bmesh.ops.bevel(bm,geom=edges+vs,offset=min(bevel,min(w,h,d)*.44),segments=2 if bevel>=.06 else 1,affect='EDGES')
        vs = set(result["verts"])
        vs.update(v for f in result["faces"] for v in f.verts)
    finish(vs,c,(x,y,z),Matrix.Rotation(tilt,3,'Y') if tilt else None)

def orb(c,x,y,z,w,h=None,d=None,n=10,tilt=0):
    vs = bmesh.ops.create_uvsphere(bm,u_segments=n,v_segments=max(4,n//2),radius=1)['verts']
    for v in vs:
        v.co = Vector((v.co.x*w,v.co.y*(d or w),v.co.z*(h or w)))
        for f in v.link_faces:
            f.smooth = True
    finish(vs,c,(x,y,z),Matrix.Rotation(tilt,3,'Y') if tilt else None)

def rod(c,a,b,r,s=None,n=9):
    diff = xyz(*b)-xyz(*a)
    vs = bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=n,radius1=r,radius2=r if s is None else s,depth=diff.length)['verts']
    finish(vs,c,tuple((i+j)/2 for i,j in zip(a,b)),Vector((0,0,1)).rotation_difference(diff).to_matrix())

def end(name):
    global bm,layer
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    if name=='orange':
        # The two colours at each stripe share a tangent even with split vertices.
        normals = [v.normal.copy() for v in mesh.vertices]
        pairs = {}
        for v in mesh.vertices:
            p = tuple(v.co)
            if p in pairs:
                i = pairs[p]
                normals[v.index] = normals[i] = (normals[i]+normals[v.index]).normalized()
            else:
                pairs[p] = v.index
        mesh.normals_split_custom_set_from_vertices(normals)
    mesh.color_attributes.active_color_index=0
    obj = bpy.data.objects.new(name,mesh)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()
    layer = bm.verts.layers.float_color.new("Col")

def house(kind,wall,roof,trim):
    barn = kind=='ranch'
    clinic = kind=='clinic'
    frame = cream if barn else '906044'
    box(dark,0,.12,0,4.94,.36,3.9,.08)
    box(wall,0,1.46,0,4.7,2.53,3.65,.1)
    box(trim,0,.42,0,4.76,.29,3.7)
    if kind in ('farm','clinic'):
        # Alternating painted siding and fine grain on the corner timbers.
        for i in range(8):
            shade = ('ffe9b3' if i%2 else 'f8d99d') if kind=='farm' else ('fff5e6' if i%2 else 'f7e9d8')
            box(shade,0,.58+i*.25,1.835,4.48,.018,.025,0)
        for side in (-1,1):
            for dx in (-.035,.035):
                box('b27b55',side*2.29+dx,1.52,1.907,.012,1.95,.012,0)
    for side in (-1,1):
        for z in (-1.82,1.82):
            box(frame,side*2.29,1.54,z,.17,2.46,.16)
        for z in (-.81,.81):
            box(frame,side*2.38,1.55,z,.12,1.28,1.08)
            box(glass,side*2.45,1.55,z,.04,1.05,.86,0)
            box(cream,side*2.49,1.55,z,.05,1.08,.06,0)
            box(cream,side*2.49,1.6,z,.05,.06,.9,0)
            if kind in ('farm','clinic'):
                box('cda477',side*2.48,.96,z,.24,.12,1.19,.025)
    for i in range(14):
        box(wall,0,2.7+i*.1,0,4.72-i*.328,.12,3.6,0)
    # Overlapping roof courses, alternating tiles, ridge and carved verge.
    for side in (-1,1):
        angle = side*.54
        box(dark,side*1.36,3.38,0,3.28,.22,4.42,.05,angle)
        for i in range(6):
            x = .23+i*.46
            for j in range(9):
                box(roof[(i+j*7+j*i)%len(roof)],x*side,4.39-x*.60,(j-4)*.49,.62,.155,.506,.045,angle+.038*side)
        for z in (-2.21,2.21):
            box(frame,side*1.36,3.42,z,3.36,.25,.13,.04,angle)
    rod(roof[1],(0,4.45,-2.29),(0,4.45,2.29),.155)
    if kind in ('farm','clinic'):
        for side in (-1,1):
            rod('b98c65',(side*2.78,2.76,-2.22),(side*2.78,2.76,2.22),.055)
            rod('b98c65',(side*2.78,2.76,-1.91),(side*2.78,.38,-1.91),.044)
    box(trim,0,2.63,1.86,4.8,.18,.14)
    box(wood,1.62,3.94,-.94,.56,1.33,.55,.055)
    for y in (3.68,4,4.32,4.6):
        box(cream,1.62,y,-.94,.63,.095,.62)
    box(dark,1.62,4.68,-.94,.72,.15,.72)
    # Doors, hardware and stepped stoop
    box('c49975',0,.12,2.19,2,.26,.84,.05)
    box('ecd1a1',0,.25,2.07,1.82,.19,.68,.04)
    box(frame,0,1.35,1.866,1.51,2.18,.19,.06)
    for s in (-1,1):
        box(trim,s*.317,1.31,1.98,.61,1.99,.1)
        if barn:
            for a in (-1,1):
                box(cream,s*.31,1.31,2.05,.085,1.95,.06,.01,a*.29)
        else:
            box(glass,s*.31,1.77,2.05,.46,.72,.06)
            box(cream,s*.31,1.8,2.09,.49,.055,.04,0)
            box(wood,s*.31,.78,2.04,.45,.71,.04)
            if kind in ('farm','clinic'):
                box('d49a6a',s*.31,.78,2.07,.34,.56,.025,.01)
                for dx in (-.11,.08):
                    box('b87950',s*.31+dx,.78,2.088,.012,.48,.01,0)
        orb(gold,s*.11,1.18,2.1,.068)
        x = s*1.52
        box(frame,x,1.54,1.88,1.08,1.27,.15)
        if kind in ('farm','clinic'):
            # Shallow, lit window alcoves read clearly without transparent materials.
            box('b99670' if kind=='farm' else 'bad5c4',x,1.54,1.985,.91,1.09,.07)
            if kind=='farm':
                for dx in (-.36,.36):
                    box('f5d49b',x+dx,1.67,2.035,.16,.82,.04,.02)
                box('986341',x,1.37,2.04,.66,.065,.07,.01)
                for dx,c in ((-.22,'e4ae6d'),(.04,'f3d69b'),(.22,'b77b58')):
                    box(c,x+dx,1.48,2.045,.12,.17,.06,.02)
                    box(cream,x+dx,1.58,2.05,.13,.035,.065,.01)
            else:
                box('f6e1bc',x,1.66,2.025,.61,.65,.035,.015)
                box('a17b60',x,1.36,2.045,.64,.075,.07,.01)
                for dx in (-.25,.25):
                    box('a17b60',x+dx,1.28,2.045,.06,.15,.06,.01)
                box('e8b9a0',x,1.52,2.04,.5,.18,.05,.02)
        else:
            box(glass,x,1.54,1.985,.91,1.09,.07)
        pane_front = 2.09 if kind in ('farm','clinic') else 2.04
        box(cream,x,1.54,pane_front,.064,1.1,.04,0)
        box(cream,x,1.57,pane_front,.98,.065,.04,0)
        box(wood,x,.9,2.02,1.2,.14,.35)
        box(trim,x,.79,2.17,1.04,.27,.32)
        for j in range(5):
            px=x+(j-2)*.2
            orb(leaf,px,.986,2.18,.146,.13,.13,7)
            orb([rose,gold,'fffbee'][j%3],px,1.105+(j%2)*.07,2.21,.094,n=7)
    if clinic or kind=='craft':
        for j in range(11):
            x=(j-5)*.42
            c = cream if j%2 else trim
            box(c,x,2.5,2.13,.43,.113,.85)
            orb(c,x,2.4,2.55,.215,.21,.084)
    else:
        box(wood,0,2.5,2.15,1.95,.15,.81)
        for s in (-1,1):
            box(frame,s*.89,1.36,2.46,.135,2.32,.135)
    rod(frame,(0,3.26,1.79),(0,3.26,1.96),.55,n=24)
    rod('fffae3',(0,3.26,1.97),(0,3.26,2),.45,n=24)
    if clinic:
        box(rose,0,3.26,2.06,.62,.21,.07)
        box(rose,0,3.26,2.06,.21,.62,.07)
    elif barn:
        orb('e0bd86',0,3.26,2.03,.32,.3,.1)
        for s in (-1,1):
            orb(eye,s*.108,3.27,2.135,.04)
            orb(wood,s*.308,3.37,2.1,.105,.055,.055)
        orb('fffdf2',0,3.47,2.1,.243,.093,.08)
    elif kind=='craft':
        for j in range(5):
            orb([gold,rose,leaf,glass,'bd7eaa'][j],sin(j*1.257)*.216,3.26+cos(j*1.257)*.216,2.04,.117)
    else:
        rod('f69132',(-.18,3,2.05),(.09,3.36,2.05),.02,.158)
        for i in range(3):
            orb(leaf,.1+i*.09,3.46,2.04,.071,.13,.06,8,i*.6)
    if barn:
        # Feed silo with timber hoops, vents and a little finial.
        rod('ebc990',(-2.16,0,-1.37),(-2.16,4.08,-1.37),.86,n=18)
        for y in (.33,1.25,2.32,3.33,3.95):
            rod('875640',(-2.16,y,-1.37),(-2.16,y+.082,-1.37),.896,n=18)
        rod('61758a',(-2.16,4.02,-1.37),(-2.16,4.95,-1.37),.99,.06,18)
        orb(gold,-2.16,4.98,-1.37,.115)
    if clinic:
        for s in (-1,1):
            rod(dark,(s*1.98,0,2.49),(s*1.98,2.51,2.49),.064)
            orb(gold,s*1.98,2.08,2.49,.142,.182,.142)
        for x in (-1.6,-.8,0,.8,1.6):
            box('b2d7bf',x,.084,2.82,.742,.15,.45)
    if kind=='craft':
        for s in (-1,1):
            rod(wood,(s*2.2,0,2.71),(s*2.2,2.98,2.71),.058)
        for j in range(10):
            x=(j-4.5)*.43
            y=2.71+.051*x*x
            rod(cream,(x-.222,y,2.71),(x+.222,y+.044*x,2.71),.019)
            rod([gold,'dc6b62','8ac7be','f6d1a4'][j%4],(x,y,2.71),(x,y-.35,2.71),.182,.014,4)
    # Distinctive symbols make each new district recognisable at a distance.
    if kind in ('shop','port','bank','factory','bay'):
        box(cream,0,3.26,2.12,.85,.85,.08,.08)
        if kind=='shop':
            for i in range(5):
                box('e65e55' if i%2 else 'fff4d9',(i-2)*.36,2.58,2.38,.35,.16,.7,.02)
            box('d88450',0,3.25,2.19,.58,.36,.07)
            rod('d88450',(-.23,3.43,2.19),(.23,3.43,2.19),.045)
        elif kind=='port':
            rod('477f9f',(0,2.99,2.19),(0,3.52,2.19),.055)
            rod('477f9f',(-.25,3.1,2.19),(.25,3.1,2.19),.055)
            for s in (-1,1): orb('477f9f',s*.23,3.05,2.19,.09)
        elif kind=='bank':
            rod(gold,(0,3.26,2.17),(0,3.26,2.25),.3,n=20)
            box(cream,0,3.26,2.28,.08,.39,.04)
        elif kind=='factory':
            for i in range(8):
                a=i*pi/4
                box('7d7a79',sin(a)*.28,3.26+cos(a)*.28,2.19,.13,.24,.08,.01,-a)
            rod('7d7a79',(0,3.26,2.17),(0,3.26,2.25),.23,n=16)
            box('9c7962',-1.5,4.15,-.8,.5,1.35,.5)
        else:
            for s in (-1,1):
                rod('ef8d83',(0,3.03,2.19),(s*.21,3.45,2.19),.055)
                orb('ef8d83',s*.21,3.45,2.19,.08)
    # Scalloped eaves and matching flower finials
    for side in (-1,1):
        for j in range(9):
            orb(roof[j%4],side*2.8,2.71,(j-4)*.49,.142,.16,.251,10)
        for i in range(5):
            a=i*2*pi/5
            orb(cream,sin(a)*.148,4.448+cos(a)*.148,side*2.31,.112,.11,.061)
        orb(gold,0,4.448,side*2.371,.106)
    end(kind)

house('farm','ffe2a3',['ea7653','f88965','f18350','d95b3d'],'609682')
house('ranch','e97861',['63859b','709ab0','748298','667590'],'8b4234')
house('clinic','fff1df',['378a93','489f9f','63b5ad','418c90'],'65aba5')
house('craft','ffe3bb',['9670a6','b784b5','c993be','b17ca2'],'e89055')
house('shop','ffe8cd',['e96c61','f58473','e97066','d96b63'],'e77967')
house('port','e0f0e5',['5188a5','6e9cb0','6393a8','4c829f'],'659da0')
house('bank','f3ebd4',['8c8fb1','a4a5c3','9398b7','7d84a6'],'b99d71')
house('factory','ead8c4',['bd795f','cc8c6e','bd826c','ad715a'],'987f70')
house('bay','fce5df',['65afad','80c2be','71b7b4','5ca5a3'],'eaa497')


def eel(spotted):
    # Sweep the original curved silhouette. Each section tilts with the spine.
    base = 'fffbee' if spotted else 'ffa339'
    rings = [(0,.016,.08,0),(.018,.165,.08,0),(.064,.245,.08,0),
             (.14,.279,.08,0),(.21,.283,.078,-.06),(.36,.286,.06,-.16),
             (.55,.288,.022,-.22),(.72,.287,-.019,-.2),(.93,.284,-.059,-.12),
             (1.08,.284,-.066,.025),(1.19,.288,-.056,.18),(1.29,.297,-.03,.36),
             (1.40,.309,.032,.69),(1.478,.32,.126,1.02),(1.51,.325,.228,1.38),
             (1.52,.31,.332,1.54),(1.52,.277,.425,1.57),(1.52,.223,.51,1.57),
             (1.52,.153,.578,1.57),(1.52,.078,.615,1.57),(1.52,.004,.628,1.57)]
    def surface(i,a,lift=0):
        y,r,z,t=rings[i]
        r+=lift
        return xyz(sin(a)*r,y-cos(a)*r*sin(t),z+cos(a)*r*cos(t))
    for i in range(1,len(rings)):
        c = 'fffbed' if not spotted and i in (5,7,9,12,13) else base
        if i==1 or c!=prev:
            last=[bm.verts.new(surface(i-1,j*pi/20)) for j in range(40)]
            finish(last,c,(0,0,0))
        row=[bm.verts.new(surface(i,j*pi/20)) for j in range(40)]
        finish(row,c,(0,0,0))
        for j in range(40):
            bm.faces.new([last[j-1],last[j],row[j],row[j-1]]).smooth=True
        last,prev=row,c
    if spotted:
        # Small curved ink patches follow the skin, including the back of the bend.
        for side in (-1,1):
            for u,a,r in [(3.6,1.98,.018),(4.6,1.15,.036),(5.6,1.94,.092),
                          (6.55,.88,.083),(7.45,2.22,.033),(8.1,1.64,.05),
                          (9,2.65,.025),(9.4,.76,.04),(10.9,2.04,.113),
                          (12.7,2.62,.04),(13,1.24,.022),(5,.14,.044),(8.4,.24,.024)]:
                def patch(dx,dy):
                    j=int(u)
                    step=(surface(j+1,a)-surface(j,a)).length
                    v=u+dy/step
                    j=int(v)
                    t=side*(a+dx/.29)
                    return bm.verts.new(surface(j,t,.005).lerp(surface(j+1,t,.005),v-j))
                center=patch(0,0)
                for m in range(1,5):
                    ring=[patch(r*m/4*sin(j*pi/10),r*m/4*cos(j*pi/10)) for j in range(20)]
                    for j in range(20):
                        points=[ring[j-1],ring[j]]+([center] if m==1 else [inner[j],inner[j-1]])
                        bm.faces.new(points if side<0 else points[::-1]).smooth=True
                    finish(ring,'403932',(0,0,0))
                    inner=ring
                finish([center],'403932',(0,0,0))
    for s in (-1,1):
        # Flat concentric eyes with a coloured rim and one bright catchlight.
        def mark(c,y,a,d,w,h,thick):
            before=set(bm.verts)
            orb(c,0,0,0,w,h,thick,20)
            for v in set(bm.verts)-before:
                v.co=Matrix.Rotation(a*s,3,'Z') @ v.co + xyz(s*d*sin(a),y,.228+d*cos(a))
        mark('d19a27' if spotted else '99461c',1.555,1.19,.313,.114,.115,.024)
        mark('ffe15d' if spotted else 'fffbed',1.555,1.19,.323,.103,.104,.022)
        mark('27232a' if spotted else '492518',1.555,1.16,.336,.081,.083,.019)
        mark('595459' if spotted else '885137',1.516,1.16,.352,.045,.018,.006)
        mark('ffffff',1.587,1.08 if spotted else 1.23,.353,.023,.023,.009)
        mark('ff9e91',1.397,1.39,.296,.086,.049,.018)
    def lip(j):
        x=j*.019
        y=1.476+.00079*j*j
        return (x,y,.631-2.52*(x*x+(y-1.52)**2))
    for i in range(-8,8):
        rod('613626',lip(i),lip(i+1),.011)
    end('black' if spotted else 'orange')

eel(True)
eel(False)
for bunny in (False,True):
    fur='bc7750' if bunny else 'ffefd2'
    animal='rabbit' if bunny else 'sheep'
    for s in (-1,1):
        for z in (-.23,.23):
            rod(wood,(s*.194,.08,z),(s*.194,.42,z),.079)
            orb(dark,s*.194,.082,z,.09,.074,.115)
        end(animal+('_feet_left' if s<0 else '_feet_right'))
    orb(fur,0,.54,0,.405,.36,.55,12)
    if not bunny:
        for i in range(12):
            orb('fff7e2',.303*sin(i*pi/6),.58,.397*cos(i*pi/6),.171,.27,.183,8)
    orb(cream,0,.63,-.512,.127)
    if bunny:
        box('52aaa1',0,.522,.398,.62,.155,.26,.063)
    end(animal)
    orb(fur if bunny else 'ae754a',0,.788,.41,.356,.339,.293,14)
    orb(cream,0,.698,.668,.196,.122,.064)
    orb(eye,0,.751,.738,.054,.037,.038)
    for s in (-1,1):
        orb(eye,s*.167,.844,.664,.052,.066,.044,12)
        orb('ffffff',s*.174,.87,.7,.017)
        if bunny:
            orb(fur,s*.155,1.254,.411,.111,.351,.094,12,s*.19)
            orb('f6ab94',s*.155,1.268,.452,.069,.268,.075,12,s*.19)
        else:
            orb(wood,s*.361,.936,.375,.16,.092,.08,10,s*.38)
            for j in range(3):
                orb('fffaf0',s*j*.104,1.056-j*.024,.46,.123)
    end(animal+'_head')

orb('ffdc66',0,.39,0,.378,.322,.474,14)
for s in (-1,1):
    orb('ffbd45',s*.314,.417,0,.149,.188,.313)
end('duck')
orb('ffe379',0,.782,.241,.332,.329,.321,14)
orb('f28b32',0,.719,.574,.171,.063,.155)
for s in (-1,1):
    orb(eye,s*.167,.821,.521,.046,.063,.041)
    orb('ffffff',s*.169,.842,.555,.014)
end('duck_head')
for s in (-1,1):
    orb('ed8a37',s*.16,.05,.061,.109,.049,.181)
    end('duck'+('_feet_left' if s<0 else '_feet_right'))

orb('fff0c7',0,.58,0,.31,.321,.526,14)
for s in (-1,1):
    for z in (-.271,.27):
        rod('edd4a6',(s*.157,.078,z),(s*.157,.48,z),.058,.084)
        orb(dark,s*.157,.086,z,.07,.066,.1)
    end('goat'+('_feet_left' if s<0 else '_feet_right'))
orb(gold,0,.622,.583,.089)
end('goat')
orb('fcf0d4',0,.978,.386,.295,.383,.292,14)
orb('dca577',0,.854,.609,.203,.164,.184)
rod(cream,(0,.789,.629),(0,.543,.644),.116,.015)
for s in (-1,1):
    rod(wood,(s*.152,1.22,.34),(s*.231,1.57,.19),.092,.021)
    orb('c48961',s*.294,1.122,.32,.159,.069,.113,10,s*.34)
    orb(eye,s*.145,1.047,.63,.046,.061,.041)
    orb('ffffff',s*.15,1.069,.664,.014)
    orb(wood,s*.071,.852,.786,.023)
end('goat_head')

# Painted wooden windmill with separate rotor for gentle motion.
rod('f9dfa5',(0,0,0),(0,3.99,0),.974,.646,18)
for y in (.32,2.58,3.95):
    rod('b56a46',(0,y,0),(0,y+.122,0),1.05-y*.08,n=18)
rod('d66646',(0,4.01,0),(0,5.24,0),.887,.04,18)
box(wood,0,.63,.934,.71,1.27,.172)
box(glass,0,1.987,.826,.481,.549,.14)
box(cream,0,1.987,.911,.061,.55,.04)
box(cream,0,1.987,.916,.5,.064,.04)
end('mill')
for i in range(4):
    a=i*pi/2
    box(wood,sin(a)*1.04,cos(a)*1.04,0,.114,2.09,.111,.015,a)
    for j in range(6):
        r=.851+j*.21
        box(cream,sin(a)*r+cos(a)*.256,cos(a)*r-sin(a)*.256,0,.426,.192,.061,.012,a)
orb('7e4831',0,0,.039,.243)
orb(gold,0,0,.222,.122)
end('rotor')

for blossom in (False,True):
    rod('926044',(0,0,0),(.08,2,0),.23,.117)
    for i in range(5):
        a=i*2.4
        rod(wood,(0,1.14,0),(.73*sin(a),1.94,.73*cos(a)),.1,.05)
    colors=['f39792','ffbbb1','f9c2b5','ffdfc9'] if blossom else ['579e74','77b970','98cc70','bcdf7a']
    for i in range(11):
        a=i*2.4
        r= .718 if i<7 else .41
        orb(colors[i%2+i//7],r*sin(a),1.97+i*.089,r*cos(a),.764,.762,.742,9)
    orb(colors[3],0,3.08,0,.827,.671,.847,10)
    for i in range(12):
        a=i*2.4
        orb('ffe3c4' if blossom else 'f98a39',1.32*sin(a),2.26+.36*sin(i*9),1.32*cos(a),.126,n=7)
    end('cherry' if blossom else 'tree')

for s in (-1,1):
    box(wood,s*.885,.475,0,.18,.95,.18)
    box(cream,s*.885,.954,0,.205,.088,.205)
for y in (.36,.74):
    box('edc088',0,y,.057,1.94,.154,.114)
end('fence')
for side in (-1,1):
    box(wood,side*.61,.28,0,.14,.56,.53,.06)
    box(wood,side*.61,.74,-.24,.12,.64,.12)
    box('f8b575',0,.5,side*.15,1.72,.14,.296,.06)
box('7dc7b1',0,.91,-.23,1.76,.39,.13,.06)
for j in range(5):
    orb(cream,.103*sin(j*1.257),.91+.103*cos(j*1.257),-.144,.073,.073,.035)
orb(gold,0,.91,-.11,.069)
end('bench')
rod('517b78',(0,0,0),(0,1.92,0),.104,.071)
rod(wood,(0,0,0),(0,.37,0),.198,.117)
orb('ffdf84',0,2,0,.256,.326,.256,14)
rod('68b3a1',(0,2.19,0),(0,2.46,0),.365,.105,16)
orb(gold,0,2.47,0,.094)
end('lamp')
for i in range(7):
    x,z=sin(i*2.4)*.29,cos(i*2.4)*.29
    orb(leaf,x,.166,z,.094,.27,.092,7,x*2)
    if i%2:
        for j in range(5):
            orb(['fff5da','ff98a0','ffcb47'][i//2],x+.072*sin(j*1.257),.414,z+.072*cos(j*1.257),.057,.04,.06,6)
        orb(gold,x,.443,z,.052,n=6)
end('daisy')
for i in range(5):
    x,z=sin(i*1.26)*.136,cos(i*1.26)*.136
    orb('79b44a',x,.237,z,.127,.259,.127,8,x*4)
orb('a7cb4b',0,.29,0,.194)
end('sprout')

# Rounded river stones with an uneven, hand-shaped outline.
for x,y,z,w,h,d,c in [(-.18,.18,0,.39,.22,.31,'a9b0a0'),
                       (.18,.14,.08,.3,.16,.25,'bdc2ac'),
                       (.02,.11,-.22,.25,.13,.2,'929f91')]:
    before=set(bm.verts)
    orb(c,x,y,z,w,h,d,9)
    for v in set(bm.verts)-before:
        v.co.x += .025*sin(v.co.z*17+v.co.y*9)
        v.co.y += .018*sin(v.co.x*13+v.co.z*8)
end('rock')

# A small group of reeds, upright at a ground-level origin.
for i in range(5):
    x,z=sin(i*2.4)*.13,cos(i*2.4)*.13
    height=.76+(i%3)*.13
    tip=(x*1.45,height,z*1.45)
    rod('789a59',(x,0,z),tip,.018,.011,6)
    orb('987151',tip[0],height+.065,tip[2],.036,.12,.036,8)
    rod('a6bd70',(x,.09,z),(x+.13,.48,z+.06),.045,.004,5)
    rod('87a65f',(x,.08,z),(x-.12,.37,z-.07),.038,.003,5)
end('reed')

bpy.ops.wm.save_as_mainfile(filepath=str(work/'meadow.blend'))
target=work/'meadow.glb'
bpy.ops.export_scene.gltf(filepath=str(target),export_format='GLB',export_vertex_color='ACTIVE',export_materials='NONE',export_all_vertex_colors=True,export_normals=True)
embedded = root / 'try' / 'meadow.glb.js'
generated = target.read_bytes()
if '--preserve-existing' in sys.argv and embedded.exists():
    sys.path.insert(0, str(root / 'tools'))
    from town_merge_models import merge
    previous = base64.b64decode(embedded.read_text(encoding='ascii').split("'")[1])
    generated = merge(previous, generated)
embedded.write_text("// Generated by tools/town_models.py\nconst MEADOW_GLB = '"+base64.b64encode(generated).decode()+"';\n",encoding='ascii')
import gzip
(root / 'try' / 'meadow.bin').write_bytes(gzip.compress(generated, mtime=0))
