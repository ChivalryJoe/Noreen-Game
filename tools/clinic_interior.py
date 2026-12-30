import bpy, math, base64
from pathlib import Path
from mathutils import Vector

ROOT = Path(__file__).resolve().parent.parent
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
for m in list(bpy.data.materials): bpy.data.materials.remove(m)
def material(name, color):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF'); p.inputs['Base Color'].default_value=(*color,1); p.inputs['Roughness'].default_value=.84
    return m
cream=material('warm plaster',(0.88,.82,.70)); floor=material('warm floor',(.76,.65,.52)); wood=material('honey wood',(.58,.36,.20)); mint=material('soft mint',(.48,.72,.65)); blue=material('soft blue',(.51,.68,.75)); blush=material('soft coral',(.83,.55,.48)); white=material('ivory',(.94,.90,.81)); dark=material('dark details',(.28,.34,.32)); leaf=material('leaves',(.35,.58,.39)); gold=material('brass',(.79,.60,.32)); paper=material('paper',(.92,.82,.66))
def box(name,x,z,y,sx,sz,sy,mat, bevel=.045):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x,-z,y)); ob=bpy.context.object; ob.name=name; ob.dimensions=(sx,sz,sy); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        mod=ob.modifiers.new('soft edges','BEVEL'); mod.width=min(bevel,sx/4,sz/4,sy/4); mod.segments=2
        bpy.context.view_layer.objects.active=ob; bpy.ops.object.modifier_apply(modifier=mod.name)
    ob.data.materials.append(mat); return ob
def ball(name,x,z,y,r,mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=6, radius=r, location=(x,-z,y)); ob=bpy.context.object; ob.name=name; ob.data.materials.append(mat)
    for p in ob.data.polygons:p.use_smooth=True
    return ob
def chair(x,z,mat=blue):
    box('chair seat',x,z,.48,.74,.65,.18,mat); box('chair back',x,z-.27,.85,.74,.14,.76,mat)
    for dx in [-.27,.27]:
        for dz in [-.22,.22]: box('chair leg',x+dx,z+dz,.22,.08,.08,.44,wood,.015)
def table(x,z,sx=1.6,sz=.85):
    box('table top',x,z,.79,sx,sz,.12,wood)
    for dx in [-sx/2+.12,sx/2-.12]:
        for dz in [-sz/2+.12,sz/2-.12]:box('table leg',x+dx,z+dz,.38,.12,.12,.76,wood,.015)
def plant(x,z):
    box('plant pot',x,z,.28,.45,.45,.52,blush)
    for dx,dz,h in [(-.17,0,.68),(.16,0,.72),(0,.13,.82),(0,-.1,.65)]:ball('plant leaf',x+dx,z+dz,h,.19,leaf)
def shelf(x,z):
    box('shelf back',x,z,1.0,1.55,.18,1.9,wood)
    for h in [.3,.82,1.34,1.85]:box('shelf board',x,z+.16,h,1.65,.46,.08,wood)
    for dx,mat in [(-.5,blue),(-.2,paper),(.18,mint),(.5,blush)]:box('book',x+dx,z+.18,1.52,.16,.21,.31,mat,.01)
def bed(x,z,mat=white):
    box('bed base',x,z,.57,2.15,1.05,.25,wood);box('bed cushion',x,z,.74,2.02,.98,.22,mat);box('pillow',x-.7,z,.90,.43,.76,.13,white)
    for dx in [-.86,.86]:
        for dz in [-.38,.38]:box('bed leg',x+dx,z+dz,.26,.12,.12,.52,wood)
# Open-front cutaway with low side walls and clear entrance at positive Z.
box('floor slab',0,0,-.12,16,12,.24,floor)
for x in range(-7,8,2):
    for z in range(-5,6,2):box('floor inset',x,z,.012,1.94,1.94,.025,cream,.01)
box('back wall',0,-5.92,1.25,16,.16,2.5,cream)
for x in [-7.92,7.92]:box('side wall',x,0,.65,.16,12,1.3,cream)
for x in [-6,-2,2,6]:
    box('window recess',x,-5.81,1.55,2.1,.06,1.25,wood)
    box('window glass',x,-5.76,1.55,1.9,.04,1.06,blue)
    box('window divider',x,-5.72,1.55,.07,.05,1.06,white)
# Rugs identify the eight spaces without text or blocking the paths.
for x,z,sx,sz,mat in [(-5,3,3.6,2.0,mint),(0,3.7,3.8,2,blue),(5,3,3.5,2,blush),(-5,0,3.5,1.9,blue),(0,0,3.5,1.9,mint),(5,0,3.5,1.9,blue),(-4,-3.5,4,2,blush),(4,-3.5,4,2,mint)]:box('area rug',x,z,.04,sx,sz,.04,mat,.02)
# reception
box('reception counter',-5,3,.60,2.9,.72,1.2,wood);box('counter top',-5,3,1.23,3.05,.85,.12,white);box('desk register',-5.6,2.95,1.36,.55,.38,.12,dark);ball('desk bell',-4.5,2.95,1.34,.11,gold);plant(-7,4.7)
# waiting
for x in [-1.2,0,1.2]:chair(x,4.25,blue)
table(0,2.8,1.0,.7);box('magazine',0,2.8,.87,.48,.34,.04,paper)
# consult


table(5,3,1.7,.9);chair(4.4,4,blush);chair(5.6,2,blue);box('notebook',5,3,.88,.45,.36,.04,paper)
# exam
bed(-5,0,blue);box('exam cabinet',-7,-.8,.75,.65,.65,1.5,white);plant(-7,1)
# imaging: friendly display and examination couch
bed(0,.15,white);box('image screen frame',0,-1.05,1.45,1.5,.15,1.0,wood);box('image screen',0,-.95,1.45,1.3,.05,.8,blue)
# treatment
bed(5,0,mint);box('supply cabinet',7,-.8,.75,.65,.65,1.5,white);box('supply tray',6.8,.3,.9,.5,.5,.08,gold)
# education
shelf(-6,-4.95);table(-3.7,-3.3,1.5,.85);chair(-4.3,-2.3,blush);chair(-3.1,-2.3,blush);box('open book',-3.7,-3.3,.88,.7,.45,.05,paper)
# vet
bed(3.8,-3.3,blush);box('pet cushion',6,-3.5,.2,1.05,.75,.3,blue);ball('pet toy',6,-3.5,.4,.16,gold);plant(7,-4.8)
# Export the same visible scene as the editable source and offline runtime GLB.
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'.scratch'/'clinic-interior.blend'))
# Join only the exported copy by material to limit draw calls on tablets.
for mat in bpy.data.materials:
    objects=[o for o in bpy.context.scene.objects if o.type=='MESH' and len(o.data.materials)==1 and o.data.materials[0]==mat]
    if len(objects)<2: continue
    bpy.ops.object.select_all(action='DESELECT')
    for ob in objects: ob.select_set(True)
    bpy.context.view_layer.objects.active=objects[0]
    bpy.ops.object.join()
glb=ROOT/'.scratch'/'clinic-interior.glb'
bpy.ops.export_scene.gltf(filepath=str(glb), export_format='GLB', export_apply=True)
encoded=base64.b64encode(glb.read_bytes()).decode('ascii')
(ROOT/'try'/'clinic-interior.glb.js').write_text('// Generated by tools/clinic_interior.py using Blender.\nconst CLINIC_INTERIOR_GLB = "'+encoded+'";\n',encoding='utf-8')

