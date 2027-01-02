"""City backplates and cast share a physical orthographic camera."""
from math import radians, pi, sin, cos
import bpy
from mathutils import Matrix, Vector

CITIES = ['cartagena','medellin','salento','cali','bogota','leticia']
ANGLE = radians(17)


def scenery(v,t,name):
    city=t.cities
    # Rebuild the original landmark in place of a flat image glued to the sky.
    # Only its plinth is omitted, so it can sit on continuous local terrain.
    prior=set(bpy.context.scene.objects)
    builder=getattr(city,name)
    globals_=builder.__globals__
    base=globals_['base']
    globals_['base']=lambda *args:None
    try:
        builder()
    finally:
        globals_['base']=base
    bpy.context.view_layer.update()
    scale={'salento':1.03,'leticia':1.08,'medellin':1.02}.get(name,.855)
    matrix=(Matrix.Translation((0,4.95,.02)) @ Matrix.Rotation(-.20,4,'Z')
            @ Matrix.Scale(scale,4))
    for ob in set(bpy.context.scene.objects)-prior:
        if ob.type=='MESH':
            ob.matrix_world=matrix @ ob.matrix_world
    # Camera-facing sky and hills. Match the vertical coordinates used in Rumbo.
    v.screen.__globals__.update(S=sin(ANGLE),C=cos(ANGLE))
    v.sky()
    mat=v.colors['87dfff']
    ramp=next(n for n in mat.node_tree.nodes if n.type=='VALTORGB')
    for point,n,color in zip(ramp.color_ramp.elements,[.37,.54,.71],['ffedbe','c4f4ff','63cbea']):
        point.position,point.color=n,v.linear(color)
    for x,z,w in [(-4,4.9,2.7),(3.26,5.16,2.1),(5.58,4.92,1.55)]:
        v.cloud(x,z,w)
    water=name in ['cartagena','leticia']
    green=name in ['leticia','salento']
    for j,x in enumerate([-6,-3,1,3.8,6.5]):
        v.mountain(x,3.92+.72*cos(2*j),16,5.5,6.2,
                   ('80cba6' if green else '84c4da') if j%2 else '64b5ba')
    v.box('1fbecb' if water else '9aca48',0,-.5,-.30,21,16,.54)
    if water:
        for j in range(65):
            v.box('9bf6dd',v.rnd(-7,7),v.rnd(-5,10),-.025,v.rnd(.14,.66),.048,.025,.008)
        if name=='cartagena':
            v.box('ffcc7b',0,5,-.25,6.1,4.4,.54,.24)
    for s in [-1,1]:
        if name=='leticia':
            for j in range(8):
                v.tree(s*v.rnd(3.18,6.4),v.rnd(4.6,8),-.1,v.rnd(1.8,4.1))
        elif name=='bogota':
            for j in range(6):
                x=s*(2.9+j*.67)
                h=v.rnd(1.6,3.35)
                v.box(v.pick(['b76b50','899aba','835972']),x,6,h/2,.66,1.1,h)
                for k in range(1,int(h/.4)):
                    v.box('a2d2d9',x,5.4,k*.4,.48,.06,.13,.02)
        else:
            v.house(3.63*s,5.1,.88,'fff0bc' if green else ('fc7759' if s<0 else 'ffad18'),
                    '078080' if s<0 else '036aab',-s*.31,2,z=.02)
        if green or name in ['cartagena','cali']:
            v.palm(5.53*s,3.1,0,3.6 if s<0 else 3.26,-.55*s,1.55)
        else:
            v.tree(5.60*s,3.1,0,2.68)
        for j in range(7):
            v.bush(s*(2.69+j*.57),3.17,0,1.36)
    for j in range(30):
        x=v.rnd(-6.5,6.5)
        v.bush(x,-3.9,0,v.rnd(1,2.2))
        v.ball(v.pick([v.berry,v.yellow,v.coral]),x,-4.16,v.rnd(.23,.58),.28,.28,.28)


def concert(v,t,name):
    t.frame(0,0,2.0,0,ANGLE,12)
    key=next(o for o in bpy.context.scene.objects if o.type=='LIGHT')
    key.location=(-5,-7,12)
    key.data.energy=2340
    key.data.size=5.6
    key.rotation_euler=(Vector((0,1,1))-key.location).to_track_quat('-Z','Y').to_euler()
    if name in CITIES:
        scenery(v,t,name)
    else:
        from cast import show
        show(v,name)
    return 1080,648
