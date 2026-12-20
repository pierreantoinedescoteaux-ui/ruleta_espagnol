"""Bake the topic tiles with Blender 4.3. Run from the repo root.
blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/topics.py [-- run feel coffee]
"""
from runpy import run_path
from types import SimpleNamespace
from math import cos, sin, pi
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

cities = SimpleNamespace(**run_path(str(Path(__file__).with_name('render-cities.py'))))
ball, box, material = cities.ball, cities.box, cities.material
cream, ink, yellow, mint = cities.cream, cities.ink, cities.mango, cities.mint


def mesh(name, color, vertices, faces, smooth=1):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.materials.append(material(color))
    obj = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(obj)
    for poly in data.polygons:
        poly.use_smooth = True
    if smooth:
        obj.modifiers.new('Cushion', 'SUBSURF').levels = smooth
    return obj


def tube(color, path, radius, cap=True):
    curve = bpy.data.curves.new('Cord', 'CURVE')
    curve.dimensions='3D'
    curve.bevel_depth=radius
    curve.bevel_resolution=4
    spline = curve.splines.new('BEZIER')
    spline.bezier_points.add(len(path)-1)
    for p,point in zip(spline.bezier_points,path):
        p.co = point
        p.handle_left_type = p.handle_right_type = 'AUTO'
    obj=bpy.data.objects.new('Cord',curve)
    curve.materials.append(material(color))
    bpy.context.scene.collection.objects.link(obj)
    if cap:
        for point in (path[0],path[-1]):
            ball(color,*point,*([2*radius]*3))


def rings(color, loops, reverse=False):
    n = len(loops[0])
    faces = [(j*n+i, j*n+(i+1)%n, (j+1)*n+(i+1)%n, (j+1)*n+i)
             for j in range(len(loops)-1) for i in range(n)]
    faces.extend([list(reversed(range(n))),list(range((len(loops)-1)*n,len(loops)*n))])
    if reverse:
        faces=[list(reversed(face)) for face in faces]
    return mesh('Sculpt',color,[point for ring in loops for point in ring], faces,2)


def lathe(color, profile, x=0):
    return rings(color,[[(x+r*cos(i*pi/32),r*sin(i*pi/32),z) for i in range(64)]
                        for z,r in profile])


def sparkle(x,z,r):
    # Four-pointed polished gold fleck in the plane of the camera.
    loops = []
    for y,s in [(-.12,.16),(-.07,.86),(0,1.16),(.07,.86),(.12,.16)]:
        loops.append([(x+(1 if i%2==0 else .28)*r*cos(i*pi/4)*s,y,
                       z+(1.3 if i%2==0 else .32)*r*sin(i*pi/4)*s) for i in range(8)])
    rings(yellow,loops,True)


def frame(x, y, z, angle, elevation, size):
    cam=bpy.context.scene.camera
    target=Vector((x,y,z))
    cam.location=target+Vector((sin(angle)*cos(elevation),-cos(angle)*cos(elevation),sin(elevation)))*12
    cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.ortho_scale=size
    bpy.context.scene.cycles.samples=38


def heart(color, radius, thickness):
    loops=[]
    for j in range(1,24):
        angle=pi*j/24
        r=radius*sin(angle)
        loop=[]
        for i in range(80):
            t=i*pi/40
            x=sin(t)**3
            z=(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t)+2.5)/16
            # Inflate the middle, preserving the notch only towards the edge.
            weight=sin(angle)**4
            loop.append((r*(weight*x+(1-weight)*sin(t)),
                         -thickness*cos(angle),
                         r*(weight*z+(1-weight)*.65*cos(t))))
        loops.append(loop)
    return rings(color,loops)


def feel():
    frame(0,0,.07,.41,.14,5.13)
    love=heart('ef1f51',2.23,.95)
    love.rotation_euler.y=-.17
    material('ef1f51').roughness=.31
    ball('ffd4d2',-1.05,-.58,.95,.28,.18,.61,(-.5,.51,-.34))
    sparkle(1.86,-.93,.45)
    sparkle(-2.08,1.94,.39)


def coffee():
    frame(0,0,1.27,.16,.50,5.12)
    # Nested turned porcelain, espresso, crema and a milk heart.
    x=-.18
    lathe('008e8a',[(0,1.05),(.02,1.4),(.20,2.06),(.35,2.17),
                      (.4,2.05),(.23,1.37),(.2,1.10)],x)
    lathe(cream,[(.24,.81),(.29,.87),(.36,.79),(.55,1.16),
                 (1.12,1.48),(1.84,1.56),(1.94,1.53),(1.94,1.35),(1.85,1.35),
                 (1.13,1.29),(.6,.6)],x)
    lathe('d17936',[(1.7,1.32),(1.8,1.39),(1.82,1.35)],x)
    lathe('64242b',[(1.80,1.14),(1.82,1.25),(1.85,1.07)],x)
    tube(cream,[(1.30,0,1.51),(1.91,0,1.72),(2.04,0,1.35),(1.69,0,.88),(1.06,0,.76)],.195)
    h=heart('ffdc91',.82,.065)
    h.rotation_euler.x=-pi/2
    h.location=(x,0,1.86)
    for dx in [-.41,.25]:
        tube('fff5cf',[(dx,.86,2.18),(dx+.11,.86,2.49),(dx-.10,.86,2.84),
                       (dx+.04,.86,3.15+dx*.39)],.094)
    sparkle(-1.5,2.96,.39)
    for i in [-1,1]:
        ball('ee2248',-1.19+i*.19,-1.25,.56,.46,.47,.47)
    ball('70c636',-1.63,-.99,.63,.43,.76,.21,(.33,.1,.62))
    ball('209742',-1.68,-1.41,.54,.68,.32,.21,(.23,-.16,-.13))


def run():
    frame(.02,0,1.03,.37,.33,5.33)
    # Cross-sections from the heel through the toe box. The last rises slightly
    # at the front, the tongue sits above and the two-part sole wraps under.
    sections=[(-2.14,.38,.06,1.61),(-2.03,.65,.06,2.09),(-1.52,.72,.04,2.16),
              (-1.14,.70,.06,1.76),(-.72,.6,.13,1.79),(-.47,.58,.14,2.14),
              (.12,.68,.09,1.43),(.56,.75,.03,1.23),(1.13,.79,.04,1.13),
              (1.8,.71,.16,.99),(2.15,.51,.28,.94),(2.31,.23,.46,.82)]
    for color,z0,z1,mul in [('253047',0,.18,1.06),(cream,.12,.51,1.11),('fb4134',.38,None,1)]:
        rows=[]
        for x,r,base,top in sections:
            bottom=base+z0
            upper=base+z1 if z1 else top
            row=[]
            def rounded(v):
                return abs(v)**.66 if v>0 else -abs(v)**.66
            for j in range(24):
                ang=pi*j/12
                row.append((x*(.973 if z1 else 1),r*mul*rounded(cos(ang)),
                           (bottom+upper)/2+(upper-bottom)*rounded(sin(ang))/2))
            rows.append(row)
        rings(color,rows)
    ball('ff8223',-1.33,0,1.89,1.35,1.36,.55,(0,.21,0))
    ball(ink,-1.33,0,2.04,1.01,1.09,.36,(0,.21,0))
    ball('f92c5f',-.6,0,1.94,.48,1,.64,(0,-.38,0))
    box(yellow,-.6,-.01,2.18,.18,.58,.22,.058,(0,-.36,0))
    for i in range(4):
        x=-.36+.29*i
        z=1.91-.225*i
        r=.48+.04*i
        tube(cream,[(x,-r,z-.20),(x,0,z+.08),(x,r,z-.20)],.082)
    # Two-tone wing sweeping off the heel.
    tube(mint,[(-1.94,-.48,1.46),(-1.45,-.67,1.34),(-1.07,-.68,1.08),(-.79,-.59,.79)],.15)
    tube(yellow,[(-.65,-.60,1.46),(-.36,-.60,1.15),(-.09,-.62,.93),(.26,-.68,1.08)],.14)
    tube(yellow,[(-1.98,.05,1.85),(-2.34,.03,2.38),(-2.19,.05,2.58),(-1.81,.03,2)],.09)
    bpy.context.view_layer.update()
    for o in bpy.context.scene.objects:
        if o.type in ('MESH','CURVE'):
            o.matrix_world = Matrix.Rotation(.23,4,'Y') @ o.matrix_world
    sparkle(1.6,2.21,.46)
    sparkle(.99,2.75,.29)


if __name__ == '__main__':
    out = cities.root / 'assets/topics'
    out.mkdir(exist_ok=True)
    for topic in (feel,coffee,run):
        if not cities.args or topic.__name__ in cities.args:
            cities.render(topic,destination=out,quality=89)
