"""Bake the Colombia relief once, from the repo root.
blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/render-terrain.py
"""
import math
from pathlib import Path
import random
import re
import xml.etree.ElementTree as ET

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
svg = ET.parse(ROOT / 'assets/colombia.svg')
rng = random.Random(47)
pitch = math.radians(43)
scale = math.cos(pitch)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 22
scene.cycles.max_bounces = 3
scene.cycles.use_denoising = False
scene.render.threads_mode = 'FIXED'
scene.render.threads = 2
scene.render.resolution_x, scene.render.resolution_y = 1000,1065
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.quality = 92
scene.render.filepath = str(ROOT / 'assets/terrain.webp')
scene.view_settings.view_transform = 'Standard'
scene.world = bpy.data.worlds.new('Sky')
scene.world.color = (.54,.45,.62)
cam = bpy.data.cameras.new('Atlas')
cam.type = 'ORTHO'
cam.ortho_scale = 426
cam.clip_end = 1800
scene.camera = bpy.data.objects.new('Camera', cam)
scene.collection.objects.link(scene.camera)
scene.camera.rotation_euler.x = pitch
scene.camera.location = (0,-800*math.sin(pitch),800*scale)
sun = bpy.data.lights.new('Afternoon',type='SUN')
sun.energy, sun.angle = 2.7,.34
sun.color = (1,.92,.8)
light = bpy.data.objects.new('Sun',sun)
scene.collection.objects.link(light)
light.rotation_euler = Vector((-5,3,7)).to_track_quat('Z','Y').to_euler()


def xyz(x,y,z):
    # Undo camera foreshortening for the z=0 plane to keep all city pins aligned.
    return x-200,(213-y)/scale,z


def linear(hexcode):
    return [((int(hexcode[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4)] + [1]


palette = {}
def paint(color):
    if color not in palette:
        mat = bpy.data.materials.new(color)
        mat.use_nodes = True
        nodes = mat.node_tree.nodes
        bsdf = nodes.get('Principled BSDF')
        bsdf.inputs['Base Color'].default_value = linear(color)
        bsdf.inputs['Roughness'].default_value = .74
        palette[color] = mat
    return palette[color]


def mesh(name,vertices,faces,color,smooth=False):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    obj = bpy.data.objects.new(name,data)
    scene.collection.objects.link(obj)
    data.materials.append(paint(color))
    for p in data.polygons:
        p.use_smooth = smooth
    return obj


# Chaikin smoothing preserves the coastline while softening small corners.
coast = svg.find('.//*[@id="land"]').get('d').split('Z')[0]
points = [Vector((float(x),float(y))) for x,y in re.findall(r'([\d.]+),([\d.]+)',coast)]
for _ in range(2):
    points = [p.lerp(points[(i+1)%len(points)],k) for i,p in enumerate(points) for k in (.25,.75)]
n = len(points)
normals = []
for i in range(n):
    dx,dy = points[(i+4)%n]-points[i-4]
    normals.append(Vector((dy,-dx)).normalized())
# Tangent-derived outward offsets give each lip a rounded rim.
def layer(name,profile,color):
    verts = [xyz(*(p+normal*offset),z) for z,offset in profile for p,normal in zip(points,normals)]
    faces = [(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n)
             for j in range(len(profile)-1) for i in range(n)]
    obj = mesh(name,verts,faces,color,True)
    return obj


layer('Ochre', [(-24,0),(-23,1.6),(-20,2),(-17,1.8),(-15,1.6)], 'cb6847')
layer('Sandstone', [(-15,1.6),(-13,2),(-6,2)], 'fa9757')
layer('Sand', [(-6,2),(-5,2.8),(-3,2.7),(-2,2)], 'ffda82')
layer('Turf rim', [(-2,2),(-1,1.6),(-.3,.9),(0,0)], 'c5df48')
grass = mesh('Turf',[xyz(*p,0) for p in points],[list(reversed(range(n)))],'b3df56')
mat = grass.data.materials[0]
nodes = mat.node_tree.nodes
links = mat.node_tree.links
coords = nodes.new('ShaderNodeTexCoord')
split = nodes.new('ShaderNodeSeparateXYZ')
links.new(coords.outputs['Generated'],split.inputs[0])
ramp = nodes.new('ShaderNodeValToRGB')
links.new(split.outputs['Y'],ramp.inputs[0])
colors = ramp.color_ramp.elements
colors[0].color = linear('28be86')
colors[1].color = linear('ffcf58')
for k,hexcode in [(.31,'64d579'),(.59,'a6d951'),(.85,'deea5f')]:
    colors.new(k).color = linear(hexcode)
links.new(ramp.outputs[0],nodes.get('Principled BSDF').inputs['Base Color'])


def river(points,width,z,color):
    curve = bpy.data.curves.new('Stream','CURVE')
    curve.dimensions='3D'
    curve.bevel_depth = width
    curve.bevel_resolution = 2
    line = curve.splines.new('BEZIER')
    line.bezier_points.add(len(points)-1)
    for pt,(x,y) in zip(line.bezier_points,points):
        pt.co = xyz(x,y,0)
        pt.handle_left_type = pt.handle_right_type = 'AUTO'
    obj = bpy.data.objects.new('Stream',curve)
    obj.location.z = z
    obj.scale.z = .07
    scene.collection.objects.link(obj)
    obj.data.materials.append(paint(color))


mouths = []
for path in [[(122,252),(141,213),(156,185),(154,155),(164,126),(159,102),(151,80),(158,52)],
             [(172,210),(193,197),(230,213),(257,206),(280,212),(312,202)],
             [(119,267),(141,282),(168,290),(194,288),(220,318),(245,311),(274,324)],
             [(198,155),(233,167),(254,157),(282,177),(319,167)]]:
    mouths.extend([path[0],path[-1]])
    river(path,3.3,.10,'dcf49f')
    river(path,2.2,.26,'11d4dc')


def peak(x,y,r,h):
    sides = 10
    layers = [(0,1),(.17,.90),(.61,.51),(.76,.38),(.95,.20),(1,.10)]
    jitter = [rng.uniform(.84,1.14) for _ in range(sides)]
    vertices=[]
    for k,(height,radius) in enumerate(layers):
        for i in range(sides):
            a = 2*math.pi*i/sides
            d = r*radius*jitter[i]
            z = h*(height+(rng.uniform(-.14,.04) if k==3 else 0))
            vertices.append(xyz(x+d*math.cos(a)+height*r*.15,y+d*math.sin(a)*scale,z))
    faces = [(k*sides+i,k*sides+(i+1)%sides,(k+1)*sides+(i+1)%sides,(k+1)*sides+i)
             for k in range(len(layers)-1) for i in range(sides)]
    faces.append(list(reversed(range(len(vertices)-sides,len(vertices)))))
    obj = mesh('Andes',vertices,faces,rng.choice(['399670','439b69','479077']))
    obj.data.materials.append(paint('fff8eb'))
    for i,p in enumerate(obj.data.polygons):
        p.flip()
        if i>=3*sides and h>=31:
            p.material_index=1
    bevel = obj.modifiers.new('Soft ridges','BEVEL')
    bevel.width = .96
    bevel.segments = 2


for args in [(172,71,12,31),(183,73,8,14),(122,127,17,37),(113,141,12,19),
             (183,124,14,33),(193,143,18,40),(175,153,13,25),(165,172,10,19),
             (116,251,16,41),(93,262,12,26),(134,266,16,32),(157,250,10,21)]:
    peak(*args)

# Reuse the same sphere mesh for matching clay crowns, trunks and flowers.
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2)
template = bpy.context.object
template.data.materials.append(paint('75cc51'))
for p in template.data.polygons:
    p.use_smooth = True
template.hide_render=True


def pebble(x,y,z,r,h,color):
    obj = bpy.data.objects.new('Foliage',template.data)
    obj.location = xyz(x,y,z)
    obj.scale = (r,r,h)
    obj.material_slots[0].link = 'OBJECT'
    obj.material_slots[0].material = paint(color)
    scene.collection.objects.link(obj)
    return obj


# Rounded stream mouths, little glints, highland lakes and flower meadows.
for i,(x,y) in enumerate(mouths):
    radius = 5.6 if i in (2,4) else 2.2
    pebble(x,y,.1,radius+1.1,.2,'dcf49f')
    pebble(x,y,.28,radius,.35,'11d4dc')
    if radius>3:
        pebble(x-1,y,.64,2.8,.03,'d8fcf5').scale.y=.65
for x,y in [(160,118),(157,164),(228,213),(270,209),(224,164),(244,311)]:
    pebble(x,y,.5,1.8,.13,'e7fff9').scale.y=.6
for x,y in [(225,231),(231,306),(177,236),(203,266),(167,118),(208,173),
            (125,173),(102,283),(158,286),(118,219),(174,292),(258,268),
            (144,81),(207,43),(222,335),(259,355)]:
    for dx,dy in [(-3,0),(2,-2),(5,1),(1,3)]:
        pebble(x+dx,y+dy,.34,1.43,1.44,['fffed6','ee2a65','ffa319','f97065'][dx%4])


def grove(x,y,size):
    for dx,dy,s in [(0,-5,1.26),(-6,1,.92),(6,1,.78)]:
        s *= size
        px,py = x+dx*size,y+dy*size
        pebble(px,py,3*s,1.25*s,4*s,'8b5142')
        color = rng.choice(['00a475','179269','038e76','55c04c','a0cb36'])
        pebble(px,py,9*s,4.9*s,rng.uniform(5,9)*s,color)
    for j in range(7):
        pebble(x+rng.uniform(-10,10)*size,y+rng.uniform(3,7)*size,.4,
               rng.uniform(.66,1.72)*size,1.3*size,rng.choice(['ffda48','fff1be','50aa52','f96356']))


for group in [(143,102,.83),(169,94,.66),(109,174,.75),(119,197,.73),
              (214,187,.87),(242,189,1.08),(280,192,.9),(299,185,.86),
              (194,225,.79),(210,249,1.14),(230,254,.76),(248,249,1.03),
              (270,234,1.13),(296,244,1),(166,270,1),(189,278,.85),(215,278,1.08),
              (248,292,.8),(203,312,1.1),(186,322,.69),(215,332,.94),(244,340,1.18)]:
    grove(*group)

bpy.ops.render.render(write_still=True)
