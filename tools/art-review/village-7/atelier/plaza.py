"""City backplates and cast share a physical orthographic camera."""
from math import radians, pi, sin, cos
import bpy
from mathutils import Vector
from pathlib import Path
import ast
import json

CITIES = ['cartagena','medellin','salento','cali','bogota','leticia']
ANGLE = radians(17)


# Scene recipes use the postcard, Rumbo and trail palettes. No map tile imports.
VIEWS = json.loads(Path(__file__).with_name('palette.json').read_text())['stage']


def sailboat(v):
    # render-postcards has an unguarded exporter. Load just this pure builder.
    path=Path(__file__).resolve().parents[4]/'scripts/render-postcards.py'
    tree=ast.parse(path.read_text())
    tree.body=[f for f in tree.body if isinstance(f,ast.FunctionDef) and f.name=='sailboat']
    scope=vars(v).copy()
    exec(compile(tree,str(path),'exec'),scope)
    return scope['sailboat']


def scenery(v,t,name,clean=False,quiet=False):
    view=VIEWS[name]
    sky,terrain,hills=view['sky'],view['ground'],view['hills']
    x0={'cartagena':3.5,'leticia':-2.9,'salento':2.5,'bogota':-2.1,
        'medellin':2.76,'cali':-3.11}[name]
    # Camera-facing sky and hills. Match the vertical coordinates used in Rumbo.
    v.screen.__globals__.update(S=sin(ANGLE),C=cos(ANGLE))
    v.sky()
    mat=v.colors['87dfff']
    ramp=next(n for n in mat.node_tree.nodes if n.type=='VALTORGB')
    for point,n,color in zip(ramp.color_ramp.elements,[.39,.55,.69],sky):
        point.position,point.color=n,v.linear(color)
    if name not in ('leticia','cali'):
        v.cloud(.22 if name=='cartagena' else -x0*.84,4.91,1.98)
    if name=='medellin':
        # The valley opens at center. Keep the cable against the light sky.
        for x,z,w in [(-5.7,5.86,6),(-2.6,5.08,5.7),(0,4.41,6),(4.3,4.81,7),(6.3,5.8,5)]:
            v.mountain(x,z,22,w,6.8,hills[0] if z>5 else '84cde2')
        for x,z,w in [(-5.6,4.95,7),(-3,4.44,6.4),(0,3.93,4.9),(4.8,4.06,6.5)]:
            v.mountain(x,z,15,w,6,hills[1] if z>4 else '45b69b')
    elif hills:
        for i,x in enumerate([-6,-2,2,6]):
            v.mountain(x,4.14+.60*cos(2*i+x0),19,8,6,hills[0])
            v.mountain(x+1,3.42+.48*cos(i*3+x0),14,7.8,6,hills[1])
    v.box(terrain,0,2 if name in ('cartagena','leticia') else -.45,-.31,23,20,.58)
    if name in ['cartagena','leticia']:
        if name=='cartagena':
            # Long low horizon with an uninterrupted swath of Caribbean water.
            v.box('048bbf',0,10.97,-.06,20,2.11,.12)
            v.box('03abce',0,9.17,-.06,20,1.54,.12)
            # Cartagena rampart, old town, tower and bay from the travel postcard.
            if quiet:
                from platforms import pad
                pad(v,-4.38,10.98,3.01,1.04,.44,.54,'e8a455',2)
                pad(v,-4.38,10.98,3.04,1.08,.58,.21,'ffdc82',2)
                v.house(-4.18,11.03,.366,'ff8953',v.cream,.08,2,z=.58)
                with v.place(-2.64,10.61,.48,.08):
                    v.tower(0,0,.292)
                v.palm(-5.37,10.88,.58,1.36,.12,.57)
                v.bush(-1.99,10.53,.58,.66)
            else:
                v.box('e8a455',-4.3,7.9,.255,7.1,2.7,.64,.14)
                v.box('ffdc82',-4.3,7.9,.589,7.18,2.78,.17,.063)
                for j in range(6):
                    v.box('ffb451' if j%2 else 'f8bf69',-1.28-j,6.54,.27,.96,.18,.44,.04)
                for x,y,c,trim in [(-5.5,7.61,'ffca23','276aa7'),(-3.81,8.01,'ff6180',v.cream),
                                   (-1.74,8.41,v.sea,v.cream)]:
                    v.house(x,y,.546,c,trim,.16*sin(x),2,z=.67)
                with v.place(-2.88,6.93,.536,.09):
                    v.tower(0,0,.446)
                for x in [-5.44,-4.65,-1.39]:
                    v.palm(x,6.69,.665,1.87,.12,.65)
                    v.bush(x,6.39,.66,.74)
            for i in range(0 if quiet else 9):
                h=.64+.5*cos(i*3.2)
                v.box('8fd5e6',1.33+.57*i,11.86,h/2,.53,.51,h,.057)
            boat=sailboat(v)
            if quiet:
                boat(1.03,8.67,0,-.32,.445,v.coral)
            elif not clean:
                foreground_boat(v)
            if not quiet:boat(.53,10.07,0,.13,.27,v.yellow)
            if quiet:
                v.palm(6.53,5.7,0,2.88,-.98,1.38)
            else:
                v.palm(5.98,4.1,0,3.42,-.68,1.8)
        else:
            # Stilt homes line the river, with a canoe tied at the landing.
            for x,y in [(-4.4,7.66),(-2.48,8.67)]:
                for dx in (-.71,.71):
                    v.rod(v.wood,(x+dx,y-.48,-.08),(x+dx,y-.48,.89),.073)
                v.box(v.wood,x,y,.86,1.95,1.58,.16,.04)
                v.house(x,y,.64,'ffc344','ab4828',.07,1,z=.91)
            v.ball('b74a2d',-2.37,6.32,.083,2.37,.56,.36,24)
            v.ball('ffb744',-2.37,6.32,.17,2.16,.48,.16,24)
            v.rod(v.wood,(-3,6.09,.57),(-2.17,5.95,.02),.038)
            for j in range(8):
                v.tree(2.48+j*.54,7+cos(j)*1.3,-.08,2.32+1.6*abs(cos(j)))
            v.palm(-5.95,4.3,0,3.7,.35,1.84)
        for j in range(9 if quiet else 46):
            v.box('96eaca',v.rnd(-6,6),v.rnd(-2,11.84),.009,v.rnd(.16,.75),.07,.023,.01)
    elif name=='medellin':
        # Two suspended cars from Rumbo, above terraced houses from the postcard.
        with v.place(-1.36,0,.16,0,.665):
            v.cable()
        for level in range(2):
            for j in range(9):
                x=-6.12+1.54*j+.47*level
                y=8.2-1.67*level
                z=.065+(.12+abs(x)*.107)*(1.21-level)
                v.box('468954',x,y,z/2,1.61,1.84,z,.046)
                v.house(x,y,.409,v.pick(['c75430','ec8646','ffd158','ff7945']),
                        v.pick([v.cream,v.sea,'ffcc30']),v.rnd(-.18,.18),v.pick([1,2]),z=z)
        v.palm(-5.73,4.5,0,2.8,.23,1.13)
        v.tree(5.38,4.38,.06,2.22)
    elif name=='salento':
        for x,y,h in [(-5.1,4.5,3.66),(-4.28,5.15,2.36),(5.68,4,3.2)]:
            v.palm(x,y,0,h,.14,1.07)
        v.house(-3.42,5.7,.79,v.cream,v.teal,.2,2,True,z=.66)
        for j in range(3):
            v.ball(['70ac27','a3d538','699b26'][j],-4.48+3.28*j,4.43,0,7,4,1.77+.58*cos(j),32)
        for i in range(4):
            for j in range(8):
                v.ball(v.pick(['1c9448','21963e','0a7f39']),1.38+j*.485+i*.25,5.1-i*.67,
                       1.08-.098*i+.08*sin(j*.67),.51,.52,.49,16)
    elif name=='bogota':
        # Monserrate above the built-up valley, without the icon's floating base.
        v.mountain(-3.45,4.12,10,7.22,5.4,'429563')
        v.house(-3.55,7.3,.56,v.cream,v.wood,.1,1,z=1.71)
        v.box('409b4d',-3.48,7.3,1.56,1.66,1.38,.38,.15)
        v.box(v.cream,-3.96,7.08,2.35,.52,.54,1.42,.036)
        v.opening(-3.96,6.81,2.42,.27,.29,v.wood,True)
        v.rod('c34431',(-3.96,7.08,3.02),(-3.96,7.08,3.51),.47,.026,n=4)
        for x in [-5.59,-4.14,-2.69,-1.24,.21]:
            v.house(x,5.63,.49,'e57545',v.cream,.18*sin(x),2,z=0)
        for i,x in enumerate([1.44,2.25,3.1,4,4.83,5.61]):
            h=[1.47,2.05,2.92,1.87,2.35,1.13][i]
            v.box(['d56842','42aaba','a44b43'][i%3],x,6,h/2,.76,1.1,h,.062)
            for j in range(1,int(h/.4)):
                v.box('fff0c2',x,5.4,j*.4,.51,.06,.13,.02)
    else:
        v.ball('ffe98d',3.26,10,1.52,1.83,.38,1.83,36)
        v.house(-4.81,6.87,.78,'ffcb67','007d84',.34,2,z=0)
        v.house(-2.82,7.48,.625,v.cream,'e03851',.05,2,z=0)
        v.palm(-5.76,3.66,0,3.43,.33,1.26)
        v.house(2.41,6.87,.76,'ffe7bc','008481',-.22,2,z=0)
        v.house(4.29,7.44,.68,'ff726b','702958',-.16,2,z=0)
        for i in range(7):
            v.bush(1.9+i*.64,4,.02,.91)
            v.ball(v.berry,1.9+i*.64,3.64,.42,.19,.19,.19)
        v.palm(5.39,4.54,0,3.39,-.65,1.42)
        v.palm(4.64,5.35,0,2.13,.06,1.04)


def foreground_boat(v):
    sailboat(v)(2.84,8.48,0,-.32,.49,v.coral)


def camera(v,t):
    t.frame(0,0,2.0,0,ANGLE,12)
    key=next(o for o in bpy.context.scene.objects if o.type=='LIGHT')
    key.location=(-5,-7,12)
    key.data.energy=2340
    key.data.size=5.6
    key.rotation_euler=(Vector((0,1,1))-key.location).to_track_quat('-Z','Y').to_euler()


def concert(v,t,name):
    camera(v,t)
    if name=='sail':
        foreground_boat(v)
    elif name=='bay':
        scenery(v,t,'cartagena',clean=True)
    elif name in CITIES:
        scenery(v,t,name)
    else:
        from cast import show
        show(v,name)
    return 1080,648
