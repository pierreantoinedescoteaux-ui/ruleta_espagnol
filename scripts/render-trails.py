"""Vertical city scenery. Use the same Cycles studio and modelling kit as Rumbo.
blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/render-trails.py -- cartagena
"""
import runpy
import sys
from pathlib import Path

studio = runpy.run_path(str(Path(__file__).with_name('render-rumbo.py')))
globals().update({key:value for key,value in studio.items() if not key.startswith('_')})

city = sys.argv[sys.argv.index('--')+1]
soil, verge, shade = {
    'cartagena': ('ffda94','f4ba76','e7915d'),
    'medellin': ('a7dec0','72ba8c','368669'),
    'salento': ('d6e492','a9ca54','639938'),
    'cali': ('ffc89a','ed947f','c86160'),
    'bogota': ('bdd0e4','879abb','575c90'),
    'leticia': ('8adcc1','4fbd94','237b66'),
}[city]
# Orthographic view. The last and first rows share geometry and shadows.
angle = radians(35)
period = 24/cos(angle)
box(soil,0,0,-.34,20,period*2,.68)

def stone(x,y,c,w):
    ball(c,x,y,.02,w,w*.72,w*.46)

def canoe(x,y):
    with place(x,y,.06,-.28):
        for c,z,w in [(wood,0,.58),(orange,.09,.5),(wood,.17,.32)]:
            ball(c,0,0,z,w,2.05*w/.58,.27)
        for v in (-.39,.38):
            box('ffbf70',0,v,.22,.49,.14,.07)
        rod(wood,(-.1,-.23,.28),(.54,.48,.28),.032)
        ball(yellow,.54,.48,.28,.18,.35,.09)

def palmside(x,y):
    palm(x,y,.03,rnd(1.7,2.55),-.19*x/5,rnd(.89,1.25))
    bush(x+.2,y-.28,.04,.78)

def cableway(s,y):
    a,b=(s*6.6,y-3,1.7),(s*3.72,y+2.25,2.45)
    rod('46636a',(b[0],b[1],0),b,.09)
    rod(ink,a,b,.038)
    for f,c in [(.4,coral),(.81,yellow)]:
        with place(*(Vector(a).lerp(Vector(b),f)),s*.45,.72):
            rod(ink,(0,0,0),(0,0,-.42),.046)
            box(c,0,0,-.85,1.15,.86,1.04,.14)
            box('31516c',0,0,-.8,1.19,.91,.57,.09)
            box(c,0,0,-.31,1.04,.82,.14,.067)

def bank(s,start,end):
    # Uneven edges and a jetty on only one bank. Keep the centre clear.
    coast = city=='cartagena'
    edge = [6.6,5.4,4.9,4.54,4.42,4.1,4.05,4.28,4.24,4.36,4.41,5.2,6.6]
    if not coast:
        edge = [6.6,4.71,4.05,4.31,4.29,4,3.96,4.14,4.6,4.35,4.44,4.95,6.6]
    if s==-1:
        edge.reverse()
    for layer,c in enumerate(['fff7d6','72ddcf','10b5be'] if coast else ['438458','27b9a8','078c96']):
        z=.015+layer*.02
        v=[]
        for j,x in enumerate(edge):
            y=start+(end-start)*j/(len(edge)-1)
            v.extend([(s*(x+layer*.12),y,z),(s*7,y,z)])
        faces=[(k,k+1,k+3,k+2) for k in range(0,len(v)-2,2)]
        mesh(c,v,faces if s==1 else [tuple(reversed(f)) for f in faces])
    for _ in range(13):
        box('a8f4df',s*rnd(4.97,6),rnd(start+1.4,end-1.4),.08,rnd(.12,.44),.054,.04)
    for i in range(14):
        y=pick([start+1.38,end-1.44])+rnd(-.68,.68)
        x=s*rnd(4.52,5.88)
        if coast:
            stone(x,y,pick(['c28267','ca906e',cream]),rnd(.35,.81))
        else:
            bush(x,y,0,rnd(.6,1.2))
    if s==-1:
        canoe(s*5.04,(start+end)/2)
    elif coast:
        for j in range(9):
            box('be7342' if j%2 else 'cb8450',3.75+j*.21,-4.9,.18,.2,.87,.09)
        for x in [4.36,5.34]:
            for y in [-5.32,-4.48]:
                rod(wood,(x,y,.02),(x,y,.37),.09)
    else:
        for j in range(8):
            x,y=rnd(4.64,5.95),rnd(-6,-1.5)
            ball(pick(leaves[1:]),x,y,.08,.52,.51,.09)
            if j%2:flower(x,y,.16,.29,pink)

def landscape(s):
    shift = 0 if s==1 else 6.5
    with place(0,shift,0):
        if city in ('cartagena','leticia'):
            bank(s,-9.4,-.6 if city=='cartagena' else 3.4)
            for y in [-10.5,-.5 if city=='cartagena' else 4.4,10]:
                palmside(5.35*s,y)
        if city=='cartagena':
            for x,y,p,t in [(5.4,3,coral,cream),(4.8,5.1,yellow,blue),(5.7,7,sea,cream)]:
                house(x*s,y,.74,p,t,-s*.63,z=.02)
            for i in range(16):
                stone(s*rnd(4.18,6),rnd(11.6,15.3),pick([cream,verge,shade]),rnd(.2,.64))
        if city=='leticia':
            for y in [-13,-10.5,4.3,6,8.4,10.6,13.1,15]:
                for i in range(3):
                    x=s*rnd(4.25,6.4)
                    tree(x,y+rnd(-.8,.8),0,rnd(1.2,2.6))
                    bush(x-.45*s,y,.03,1.34)
                flower(4.2*s,y,.61,.4,pick([coral,yellow]))
            house(s*5.15,7,.72,wood,orange,-s*.7,1,z=.13)
        if city in ('medellin','salento','bogota'):
            for y in [-12,-9.3,-5.6,-1.8,2.7,6.2,10,13.9]:
                ball(pick([shade,verge]),s*rnd(5.95,6.5),y,-.09,rnd(3.3,5.1),rnd(4.5,6.7),rnd(1.3,3.3),20)
                tree(s*rnd(3.81,4.69),y-.84,.03,rnd(.85,1.72))
            if city=='medellin':
                cableway(s,1.3)
                for j,y in enumerate([-11,-9,-6,8,10,12]):
                    house(rnd(4.23,5.45)*s,y,rnd(.48,.76),pick([coral,cream,yellow]),teal,-s*rnd(.12,.85),1+j%2,z=.64)
            if city=='salento':
                for y in [-11,-7,3.6,9.6,12]:
                    palm(4.65*s,y,.58,3.68,.12*s,.83)
                house(4.16*s,-2,.91,cream,pick([teal,red]),-s*.4,z=.42)
                for i in range(4):
                    for j in range(4):
                        bush(s*(3.05+i*.39),4+j*.54+.26*i,.09,.62)
                        ball(red,s*(3.05+i*.39),4+j*.54+.26*i,.42,.15,.15,.15)
            if city=='bogota':
                for y in [-12,-4,6,11]:
                    for i in range(3):
                        x=s*(4.1+i*.8)
                        h=rnd(1.35,3.2)
                        with place(x,y+.4*i,.3,-s*.36):
                            box(pick(['9196bc','bb7370','6778a8']),0,0,h/2,.84,1.1,h)
                            for j in range(1,int(h/.39)):
                                box('afdef5',0,-.55,j*.39,.6,.07,.14)
                            box(cream,0,0,h,.86,1.13,.12)
                for y in [1,9,-8]:
                    for i in range(4):
                        ball('e6f1ff',s*rnd(4.46,6),y+rnd(-.63,.63),2.15,1.82,1.66,.84)
        if city=='cali':
            for y in [-12,-3,6,12]:
                palmside(s*5.42,y)
                for j in range(5):
                    x=s*rnd(4.39,6)
                    ball(pick(['ec447e','ff717c','c73678']),x,y+1+rnd(-.52,.65),.65,1.43,1.38,1.19)
                for j,c in enumerate([berry,orange,teal,cream]):
                    box(c,s*(3.46+j*.32),y+.22*j,.07,.33,.33,.12,.04,(0,0,.49))
            for y in [-7.52,1.58,9]:
                house(4.75*s,y,.86,pick([pink,yellow,teal]),cream,-s*.49,1,True,z=.03)
                for j in range(6):
                    box(cream,s*(3.34+j*.4),y-1.2,.05,.28,.28,.09,.04,(0,0,.42))

for side in [-1,1]:
    for repeat in [-1,0,1]:
        rng.seed(83+side)
        with place(0,period*repeat,0):
            landscape(side)
            for i in range(46):
                x,y=side*rnd(1.74,4.26),rnd(-period/2,period/2)
                stone(x,y,pick([verge,soil]),rnd(.06,.21))

finish()
scene.render.engine='CYCLES'
scene.cycles.samples=12
scene.cycles.max_bounces=2
scene.cycles.use_denoising=False
scene.render.resolution_x=560
scene.render.resolution_y=1120
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='WEBP'
scene.render.image_settings.quality=89
scene.view_settings.view_transform='Khronos PBR Neutral'
scene.world=bpy.data.worlds.new('Day')
scene.world.color=(.66,.8,1)
bpy.ops.object.light_add(type='SUN')
light=bpy.context.object
light.rotation_euler=Vector((.54,.43,-1)).to_track_quat('-Z','Y').to_euler()
light.data.energy=2.85
light.data.color=(1,.89,.76)
light.data.angle=radians(16)
bpy.ops.object.camera_add(location=(0,-32*sin(angle),32*cos(angle)))
cam=scene.camera=bpy.context.object
cam.rotation_euler=(angle,0,0)
cam.data.type='ORTHO'
cam.data.ortho_scale=24
scene.render.filepath=str(root/'assets/cities'/('trail-'+city+'.webp'))
bpy.ops.render.render(write_still=True)
