"""Original Colombian highland village panorama for the Ruleta home page.
Run with Blender 4.3 from the repository root:
blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/render-rumbo.py
Append -- preview to save a test render as rumbo-preview.webp in the temp directory.
"""
from collections import defaultdict
from contextlib import contextmanager
from math import cos, sin, pi, tau, radians
from pathlib import Path
from random import Random
from tempfile import gettempdir
import sys

import bpy
from mathutils import Euler, Matrix, Vector

root = Path(__file__).resolve().parents[1]
preview = 'preview' in sys.argv
rng = Random(42)
pick, rnd = rng.choice, rng.uniform
cream, yellow, orange, coral, red = 'fff1cf', 'ffbf18', 'ff7910', 'ff503b', 'd42936'
berry, pink, ink, wood, clay = 'cb154d', 'ff4587', '322141', '813c31', 'b85224'
blue, sea, teal = '1085d0', '00bcaf', '007e79'
leaves = ['00774e','09ae57','68c72d','bddb26']
grass = 'a5d73e'
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
groups, colors = defaultdict(lambda: ([],[],[])), {}
transform = Matrix.Identity(4)


def linear(hexcolor):
    return [((int(hexcolor[i:i+2], 16)/255+.055)/1.055)**2.4 for i in (0,2,4)] + [1]


@contextmanager
def place(x,y,z,angle=0,size=1,tilt_head=0):
    global transform
    old = transform
    transform = old @ Matrix.Translation((x,y,z)) @ Matrix.Rotation(angle,4,'Z') @ Matrix.Scale(size,4)
    if tilt_head:
        transform @= Matrix.Rotation(tilt_head,4,'X')
    yield
    transform = old


# Batch the many small details by bevel size to keep scene setup fast.
def mesh(color, vertices, faces, bevel=0, smooth=False):
    if color not in colors:
        m = bpy.data.materials.new(color)
        m.diffuse_color = linear(color)
        m.roughness = .73
        colors[color] = m
    vs, fs, mats = groups[bevel, smooth]
    offset = len(vs)
    vs.extend(transform @ Vector(p) for p in vertices)
    for face in faces:
        fs.append(tuple(i+offset for i in face))
        mats.append(color)


def finish():
    for (bevel,smooth),(vs,fs,mats) in groups.items():
        obj_mesh = bpy.data.meshes.new('Village')
        obj_mesh.from_pydata(vs,[],fs)
        material_indices = {}
        for c in dict.fromkeys(mats):
            material_indices[c] = len(material_indices)
            obj_mesh.materials.append(colors[c])
        obj_mesh.polygons.foreach_set('material_index',[material_indices[c] for c in mats])
        if smooth:
            obj_mesh.polygons.foreach_set('use_smooth',[True]*len(fs))
        obj = bpy.data.objects.new('Village',obj_mesh)
        scene.collection.objects.link(obj)
        if bevel>0:
            edges = obj.modifiers.new('Rounded corners','BEVEL')
            edges.width = bevel
            edges.segments = 3
            obj.modifiers.new('Normals','WEIGHTED_NORMAL')


def box(color,x,y,z,w,d,h,bevel=.04,rotation=None):
    v = [(i*w/2,j*d/2,k*h/2) for k in (-1,1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    if rotation:
        rotate = Euler(rotation).to_matrix()
        v = [rotate @ Vector(p) for p in v]
    v = [(x+a,y+b,z+c) for a,b,c in v]
    mesh(color,v,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(2,3,7,6),(1,2,6,5),(3,0,4,7)],bevel)


def rings(color,levels,n=12,smooth=True,caps=True):
    v = [p for row in levels for p in row]
    f = []
    for k in range(len(levels)-1):
        for j in range(n):
            a,b = n*k+j,n*k+(j+1)%n
            f.append((a,b,b+n,a+n))
    if caps:
        f.append(tuple(reversed(range(n))))
        f.append(tuple(range(len(v)-n,len(v))))
    mesh(color,v,f,smooth=smooth)


def ball(color,x,y,z,w,d,h,n=12):
    levels = []
    count = n//2+1
    for i in range(count+1):
        a = pi*((i+.01)/(count+.02)-.5)
        levels.append([(x+w/2*cos(a)*cos(j*tau/n),y+d/2*cos(a)*sin(j*tau/n),z+h/2*sin(a)) for j in range(n)])
    rings(color,levels,n)


def rod(color,p,q,r,s=None,n=10):
    a,b = Vector(p),Vector(q)
    rot = (b-a).to_track_quat('Z','Y')
    rings(color,[[v+rot @ Vector((rad*cos(j*tau/n),rad*sin(j*tau/n),0)) for j in range(n)]
                 for v,rad in [(a,r),(b,r if s is None else s)]],n)


def line(color,points,r):
    for a,b in zip(points,points[1:]):
        rod(color,a,b,r,n=8)


# In the orthographic view x spans ±11. The top 30 percent of the sky
# remains clear at the centre for the HTML title in either theme.
tilt = radians(23)
C,S = cos(tilt),sin(tilt)
mid = 3.28


def screen(x,v,depth):
    return Vector((x,v*S+depth*C,v*C-depth*S))


def sky():
    v = [screen(x,v,49) for x,v in [(-15,-5),(15,-5),(15,10.5),(-15,10.5)]]
    mesh('87dfff',v,[(0,1,2,3)],-1)
    mat = colors['87dfff']
    mat.use_nodes = True
    nt = mat.node_tree
    tex = nt.nodes.new('ShaderNodeTexCoord')
    split = nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    for i,(p,c) in enumerate([(.48,'fff6c5'),(.69,'92eaff'),(1,'38acef')]):
        node = ramp.color_ramp.elements[i] if i<2 else ramp.color_ramp.elements.new(p)
        node.position, node.color = p,linear(c)
    em = nt.nodes.new('ShaderNodeEmission')
    nt.links.new(tex.outputs['Generated'],split.inputs[0])
    nt.links.new(split.outputs['Z'],ramp.inputs[0])
    nt.links.new(ramp.outputs[0],em.inputs[0])
    nt.links.new(em.outputs[0],nt.nodes.get('Material Output').inputs[0])


def mountain(x,v,depth,w,h,c):
    n=48
    seed=rnd(0,tau)
    rows=[]
    for k in range(19):
        t=k/18
        ring=[]
        for i in range(n):
            a=tau*i/n
            r=cos(t*pi/2)**.61*w/2*(1+.1*sin(4*a+seed+t)+.05*sin(8*a+seed+2*t))
            ring.append(screen(x+r*cos(a)+.05*w*sin(tau*t),v-h*(1-t)+.022*h*sin(3*a+t)*cos(t*pi/2),depth+r*.55*sin(a)))
        rows.append(ring)
    rings(c,rows,n)


def cloud(x,v,w):
    pos=screen(x,v,31)
    with place(*pos,size=w):
        for a,b,r in [(-.33,0,.31),(-.1,.07,.45),(.15,.03,.34),(.36,-.03,.22)]:
            ball('fffaf0',a,0,b,r,.29,r*.83,20)
        ball('fffaf0',0,-.03,-.086,1.0,.32,.18,20)


def highlands():
    sky()
    for i,(x,v,w) in enumerate([(-11,7.2,8),(-6.3,7.34,6),(-3.75,5.83,5),(.7,5.64,5),(3.4,5.75,4),(6.21,6.89,7),(10,7.72,6)]):
        mountain(x,v,24+i%2*1.7,w,6.8,['579fc1','64bbcf','86c2d9'][i%3])
    for i,(x,v,w) in enumerate([(-9.22,6.78,7),(-4.95,6.08,5.5),(-1.3,4.81,4.25),(1.88,5.18,4.7),(5.15,5.89,5.0),(8.69,6.25,6.3)]):
        mountain(x,v,18+i%2,w,5.5,['209880','45b69b','34afa2'][i%3])
    for x,v,w in [(-9,7.62,4.74),(-4.93,6.83,1.76),(6.66,7.64,3.7),(10,7.85,3.8),(-6.9,8.8,1.3)]:
        cloud(x,v,w)


def ground(y):
    return .055*(y+5)


def road(y):
    return .28+1.63*sin(-.755*y-1.73)


def stream(y):
    return -6.72+1.3*sin(.58*y+.65)-.15*y


def band(curve,width,color,rise,offset=0):
    vs,fs=[],[]
    for i in range(178):
        y=i*.1-11
        x=curve(y)
        for k in (-.5,.5):
            vs.append((x+(offset+k)*width(y),y,ground(y)+rise))
        if i:
            a=2*i
            fs.append((a-2,a-1,a+1,a))
    mesh(color,vs,fs)


def street_width(y):
    return max(1.28,2.84-.195*y)


def water_width(y):
    return 1.56-y*.055


def valley():
    band(lambda y:0,lambda y:37,grass,0)
    for curve,width,colorset in [(road,street_width,['c58627','ffdf73','ffb82e']),(stream,water_width,['68ac37','fff2b1','08bfdb'])]:
        for i,color in enumerate(colorset):
            band(curve,lambda y:width(y)+(.43,.31,0)[i],color,.022+i*.016)
    for i in range(65):
        y=rnd(-10,6.6)
        x=stream(y)+rnd(-.38,.38)*water_width(y)
        ball(pick(['98fcf3','5cddf3','dcfff7']),x,y,ground(y)+.059,rnd(.12,.5),.037,.012,8)
    for i in range(115):
        y=rnd(-9,7)
        x=road(y)+rnd(-.43,.43)*street_width(y)
        ball(pick(['ffd251','ffdc61','ef9c29']),x,y,ground(y)+.063,rnd(.06,.24),rnd(.07,.18),.018,8)


def bush(x,y,z,w):
    for i in range(4):
        b=rnd(.33,.7)*w
        ball(pick(leaves),x+rnd(-.28,.28)*w,y+rnd(-.22,.22)*w,z+b*.21,b,b,b*rnd(.76,1.45))


def tree(x,y,z,h):
    rod(wood,(x,y,z),(x,y,z+h*.74),.065*h,.033*h)
    color=pick(['078454','00a854','8aca20','359832','40ac39'])
    ball(color,x,y,z+h*.75,h*.52,h*.58,h*.75)
    for a in [-1,1]:
        ball(color,x+a*.17*h,y-.03*h,z+h*.65,h*.33,h*.38,h*.46)


def leaf(c,x,y,z,length,width,rise,droop,a):
    # A folded blade, with an upward centre rib and turned-down tips.
    v,f=[],[]
    for k in range(11):
        t=k/10
        r=t*length
        b=width*sin(pi*(.006+t*.987))**.72
        for j in [-1,0,1]:
            side=b*j
            v.append((x+r*cos(a)-side*sin(a),y+r*sin(a)+side*cos(a),z+rise*t-droop*t*t-abs(j)*b*.37))
        if k:
            for j in range(2):
                u=(k-1)*3+j
                f.append((u,u+3,u+4,u+1))
    mesh(c,v,f,smooth=True)


def palm(x,y,z,h,lean,spread):
    start=Vector((x,y,z))
    for i in range(14):
        t=(i+1)/14
        p=Vector((x+lean*(t*.28+.72*t*t),y,z+h*t))
        radius=h*.021*(1.25-.46*t)
        rod(['af5827','b96032','984729'][i%3],start,p,radius,radius*.89)
        start=p
    x+=lean
    z+=h
    for i in range(14):
        a=tau*i/14
        b=spread*(1 if i%2==0 else .72)*rnd(.9,1.2)
        leaf(pick(leaves[:2] if i%2==0 else leaves[1:]),x,y,z,b,b*.17,b*.98,b*(1.49 if i%2==0 else .79),a)
    for i in [-1,0,1]:
        ball('b06121',x+i*.15,y-.09,z-.12+.05*abs(i),.19,.21,.24)


def hillside():
    for x,y,z,w,d,h in [(-9,6.6,.44,10,7,3.79),(-3,8,.17,9,4,2.43),(5.25,7.65,.28,12.2,5.6,2.6),(11,5,.7,10,8,3.8)]:
        ball(pick(['4fb847','4ec755','80c639']),x,y,z,w,d,h,32)
        for _ in range(19):
            a=rnd(-.85,.85)
            b=rnd(-.91,-.32)
            t=z+h/2*max(0,1-a*a-b*b)**.5
            tree(x+w*a/2,y+d*b/2,t-.15,rnd(.44,1.11))
    for i in range(94):
        y=rnd(-8,6.6)
        x=rnd(-12,12)
        if abs(x-road(y))<street_width(y)/2+.48 or abs(x-stream(y))<water_width(y)/2+.29:continue
        bush(x,y,ground(y),rnd(.62,1.45))
    for x,y,h in [(-10,-1,3),(-7.1,2.7,2.5),(-5.9,4,2.1),(-5.6,1,2.1),(8.4,1.7,2.6),(9.6,-2.6,2.7),(5.7,-3.7,1.6),(3.8,3.7,2.8)]:
        tree(x,y,ground(y),h)




def flower(x,y,z,size,c):
    for i in range(5):
        a=i*tau/5
        ball(c,x+cos(a)*size*.26,y+sin(a)*size*.14,z+sin(a)*size*.21,size*.52,size*.36,size*.52,8)
    ball(yellow,x,y-size*.12,z+size*.12,size*.34,size*.3,size*.33,8)


def opening(x,y,z,w,h,trim,arch=False):
    box(trim,x,y-.018,z+h*.5,w+.12,.10,h+.14,.03)
    box(ink,x,y-.066,z+h*.5,w,.065,h,.02)
    if arch:
        for c,rad in [(trim,w*.5+.06),(ink,w*.5)]:
            step=.07 if c==trim else .12
            rod(c,(x,y,z+h),(x,y-step,z+h),rad,n=24)
    else:
        box(trim,x,y-.1,z+h*.5,.042,.045,h,.012)
        box(trim,x,y-.1,z+h*.68,w,.045,.038,.012)
        for i in [-1,1]:
            box(trim,x+i*w*.67,y-.04,z+h*.47,w*.25,.075,h+.04,.018)
    box(cream,x,y-.12,z-.026,w+.24,.2,.072,.016)


def roof(w,d,z):
    # Eaves, rounded clay barrel tiles, ridge caps and a filled gable.
    a=.40
    mid=z+d*.104
    for i in [-1,1]:
        box(clay,0,i*d*.25,mid,w,d*.55,.13,.025,(-i*a,0,0))
        n=int(w/.135)
        for k in range(n):
            x=w*((k+.5)/n-.5)
            rod(pick([coral,'fd6535','e34122','f56c38']),(x,i*d*.515,z+.046),(x,0,z+.046+d*.214),.079)
    rod('ff6138',(-w/2,0,z+d*.214+.07),(w/2,0,z+d*.214+.07),.105)
    for i in [-1,1]:
        x=i*(w/2-.19)
        mesh('f8c476',[(x,-d*.5,z),(x,d*.5,z),(x,0,z+d*.21)],[(0,1,2)])


def house(x,y,size,paint,trim,bearing=0,levels=2,market=False,z=None):
    if z is None:z=ground(y)
    with place(x,y,z,bearing,size):
        w,d=2.42,1.85
        h=1.14*levels
        box(paint,0,0,h*.5-.04,w,d,h+.08,.06)
        box(trim,0,0,.12,w+.06,d+.055,.28,.03)
        box(cream,0,0,h-.11,w+.085,d+.085,.19,.025)
        for i in (-1,1):
            box(trim,i*(w/2-.046),-.93,h*.5,.097,.103,h,.018)
            opening(i*.76,-.94,.4,.4,.46,trim)
            with place(i*w/2,0,0,i*pi/2):
                for k in range(levels):
                    opening(0,0,k*1.14+.34,.58,.55,trim)
        opening(0,-.96,.03,.52,.67,trim,True)
        box(wood,0,-1.075,.36,.42,.052,.71,.028)
        for j in [-.13,0,.13]:
            box('c47936',j,-1.107,.36,.034,.032,.65,.009)
        ball(yellow,.13,-1.14,.37,.068,.066,.068)
        if levels==2:
            box(trim,0,-.06,1.16,w+.2,d+.3,.115,.024)
            box(wood,0,-.91,1.17,w+.12,.75,.1,.02)
            for i in (-1,0,1):
                opening(i*.77,-.94,1.38,.39,.57,trim)
            for i in range(17):
                x=(i-8)*.145
                box(trim,x,-1.23,1.37,.054,.061,.41,.013)
            box(trim,0,-1.23,1.58,w,.082,.082,.018)
            for i in [-1,1]:
                box(trim,i*1.14,-1.18,1.75,.082,.092,1.03,.013)
                box(clay,i*.7,-1.30,1.49,.42,.14,.12,.02)
                for j in [-1,0,1]:
                    ball(pick([berry,pink,red]),i*.7+j*.13,-1.31,1.61,.19,.18,rnd(.18,.25),8)
        roof(w+.44,d+.74,h+.015)
        if market:
            for i in range(11):
                c=pick(['fff1ce','fff5ed']) if i%2 else red
                box(c,(i-5)*.214,-1.27,.98,.22,.69,.057,.015,(.31,0,0))
                rod(c,((i-5)*.214,-1.55,.86),((i-5)*.214,-1.63,.86),.11)
            for i in [-1,1]:
                rod(wood,(i*1.05,-1.57,-.06),(i*1.05,-1.57,.87),.038)
                box(wood,i*.76,-1.57,.12,.53,.42,.39,.035)
                for j in range(7):
                    ball(pick([orange,yellow,'86c01d']),i*.75+rnd(-.2,.2),-1.53+rnd(-.15,.15),.33,.18,.18,.16,8)


def tower(x,y,size):
    with place(x,y,ground(y),-.115,size):
        box('ffcf58',0,0,1.66,1.46,1.38,3.56,.07)
        for i in [-1,1]:
            box(cream,i*.7,-.69,1.57,.15,.13,3.19,.02)
        for z in [.19,1.87,2.96,3.5]:
            box(cream,0,0,z,1.66,1.53,.14,.032)
        opening(0,-.69,.025,.74,1,wood,True)
        for a in [0,pi/2,-pi/2]:
            with place(0,0,0,a):
                rod(wood,(0,-.69,2.41),(0,-.758,2.41),.44,n=32)
                rod(cream,(0,-.76,2.41),(0,-.785,2.41),.355,n=32)
                for dx,dz in [(-.19,.14),(.16,.22)]:
                    rod(ink,(0,-.81,2.41),(dx,-.81,2.41+dz),.031)
                ball(red,0,-.834,2.41,.105,.088,.105)
                for j in [-1,0,1]:
                    box(wood,j*.32,-.708,3.23,.14,.055,.24,.023)
        for radius,z,h,c,t in [(.95,3.56,.46,coral,.49),(.54,4,.17,cream,.54),(.61,4.14,.67,'db472f',.068)]:
            rod(c,(0,0,z),(0,0,z+h),radius,t,n=8)
        ball(yellow,0,0,4.84,.24,.24,.23)
        rod(wood,(0,0,4.9),(0,0,5.7),.026)
        for z,h,c in [(5.585,.23,yellow),(5.408,.118,blue),(5.29,.117,red)]:
            box(c,.376,0,z,.75,.065,h,.022)


def village():
    house(-9.45,1.7,.77,cream,sea,.21,1)
    house(-5.3,3.5,.82,cream,'0f948b',.12,2)
    house(-3.82,4.8,.68,'fb6751',cream,.24)
    house(0,4.63,.62,cream,blue,.12)
    house(3.78,4.58,.67,coral,cream,-.17)
    house(5.64,4.34,.57,'fee174',teal,-.22)
    house(7.56,3.8,.71,cream,red,-.11)
    tower(-2.05,3.02,.83)
    house(-4.05,-1.55,1.03,cream,'009d8a',.23,2,True)
    house(3.82,1.08,.94,'ffc537',berry,-.23,2)
    house(6.54,.34,1.08,'30ceba',cream,-.18,2,True)
    house(9.82,1.47,.83,cream,red,-.07,1)
    for x,y,h,l,s in [(-9,-2,6.75,.58,1.89),(-6.67,.59,4.95,-.22,1.33),(-3.67,3.48,3.51,.32,1.02),
                      (2.48,4.29,3.45,.32,.86),(8.94,-1.77,6.25,-.24,1.72),(10.94,-1.95,5.27,-.51,1.42),
                      (5.12,-2.73,3.17,.19,1.03),(-10.85,.15,4.99,.28,1.32)]:
        palm(x,y,ground(y),h,l,s)


def bridge():
    y=-3.91
    with place(stream(y),y,ground(y),-.13):
        for k in range(-8,9):
            x=k*.214
            h=.22-.071*x*x
            box(pick(['b65b2b','ce7733','e7954f']),x,0,h,.216,.99,.14,.021,(0,.14*x,0))
        for side in [-1,1]:
            for k in range(-3,4):
                x=k*.529
                rod(wood,(x,side*.46,.12-.06*x*x),(x,side*.46,.67-.06*x*x),.052)
            line('eb8349',[(x*.2,side*.46,.67-.06*(x*.2)**2) for x in range(-8,9)],.05)




def cable():
    def wire(x):
        return 5.16+.369*(x-2.84)+.012*(x-2.84)*(x-10.6)
    line(ink,[screen(i*.28+2.84,wire(i*.28+2.84),4.47) for i in range(35)],.035)
    p=screen(2.84,wire(2.84),4.47)
    rod(ink,(p.x,p.y,1.32),p,.079)
    box(ink,*p,.5,.15,.098,.024)
    for x,s,c in [(6.42,1.05,red),(10.21,.73,yellow)]:
        v=wire(x)
        with place(*screen(x,v,4.47),-.23,s):
            rod(ink,(0,0,0),(0,0,-.57),.043)
            box(ink,0,0,0,.39,.12,.12,.025,(0,-.34,0))
            box(c,0,0,-1.09,1.35,.89,1.09,.16)
            box(ink,0,0,-.98,1.399,.947,.58,.10)
            for side in [-1,1]:
                box('72e4ed',side*.31,-.474,-.98,.54,.071,.419,.049)
                box('41bdd2',side*.688,0,-.98,.075,.71,.421,.049)
                box('ccfcfd',side*.31-.08,-.514,-.98,.082,.015,.433,.005,(0,.43,0))
            box(cream,0,-.46,-1.399,.83,.069,.065,.018)




def bus():
    y=-3.36
    with place(road(y),y,ground(y)+.102,-.694,.967):
        for i in [-1,1]:
            for j in [-1,1]:
                for r,edge,c in [(.32,.71,ink),(.187,.74,cream),(.115,.763,'d92c47')]:
                    rod(c,(i*.91,j*.52,.328),(i*.91,j*edge,.328),r,n=20)
        box(red,-.08,0,.701,2.73,1.23,.62,.085)
        box('ffb91d',-.25,0,1.098,2.39,1.21,1.025,.084)
        box(blue,-.21,0,.68,2.49,1.271,.18,.026)
        box(red,1.223,0,.781,.66,1.15,.56,.12)
        box(ink,1.545,0,.758,.066,.66,.355,.028)
        for j in range(-2,3):
            box('a0daed',1.596,j*.109,.74,.04,.042,.29,.012)
        box(cream,1.58,0,.44,.14,1.371,.146,.042)
        for j in [-1,1]:
            box(ink,.939,j*.266,1.303,.074,.465,.455,.038)
            box('85e4ee',.978,j*.266,1.303,.07,.391,.383,.039)
            box('dcfdff',1.016,j*.266+.05,1.303,.011,.063,.397,.004,(.44,0,0))
            rod(cream,(1.489,.454*j,.837),(1.59,.454*j,.837),.117,n=18)
            for k in range(5):
                x=-1.167+.45*k
                box(ink,x,.611*j,1.31,.381,.068,.456,.04)
                box('25a4bf',x,.654*j,1.31,.293,.045,.35,.03)
                box(cream,x,j*.665,.868,.145,.028,.145,.008,(0,.786,0))
        box('ff6a2e',-.25,0,1.644,2.563,1.397,.138,.063)
        box(wood,-.24,0,1.78,2.153,1.071,.145,.036)
        for x,c,w,h in [(-.88,teal,.684,.41),(-.158,yellow,.652,.31),(.38,red,.37,.26)]:
            box(c,x,0,1.851+h/2,w,.82,h,.08)
            for dx in [-1,1]:
                box(cream,x+w*.26*dx,0,1.866+h/2,.061,.846,h+.025,.025)




def bouquet(x,y,w):
    z=ground(y)
    bush(x,y,z,w)
    for j in range(9):
        leaf(pick(leaves[:3]),x,y,z,w*rnd(.28,.52),w*.10,rnd(.72,1.29)*w,w*.33,tau*j/9)
    for j in range(4):
        flower(x+w*rnd(-.34,.34),y-.33*w,z+rnd(.31,.61)*w,rnd(.18,.31)*w,pick([coral,pink,berry,yellow,cream]))


def gardens():
    for x,y,w in [(-8,-7.3,2.57),(-10.4,-5.7,2.9),(-6.3,-7.8,2.52),(-4.7,-7.91,1.9),
                  (-2.6,-5.51,1.25),(-3.62,-4.67,1.25),(-4.91,-3.59,.93),
                  (4.43,-5.75,1.44),(6.34,-6.35,2.46),(9,-5.64,2.77),(10.83,-4.11,2.52),
                  (3.36,-7.39,1.89),(1.98,-8.32,1.14),(2.9,-1.25,.78)]:
        bouquet(x,y,w)


def bunting():
    def cord(t):
        return Vector((-2.67+5.18*t,-2.27+2.56*t,2.58+.06*t-1.37*t*(1-t)))
    line(wood,[cord(i/28) for i in range(29)],.017)
    for i in range(13):
        t=(i+.5)/13
        tip=cord(t)+Vector((.043,-.054,-.32))
        mesh([red,'ffdf37',teal,cream,berry,blue][i%6],[cord(t-.031),tip,cord(t+.031)],[(0,1,2)])


def render(name="rumbo", night=False):
    finish()
    scene.render.engine='CYCLES'
    scene.render.threads_mode='FIXED'
    scene.render.threads=2
    scene.cycles.samples=12 if preview else 192 if name=='rumbo' else 144 if night else 72
    scene.cycles.max_bounces=3
    scene.cycles.use_denoising=False
    scene.render.resolution_x=1100
    scene.render.resolution_y=640
    scene.render.resolution_percentage=60 if preview else 100
    scene.render.image_settings.file_format='WEBP'
    scene.render.image_settings.quality=94
    scene.view_settings.view_transform='Khronos PBR Neutral'
    scene.world=bpy.data.worlds.new('Day')
    scene.world.color=(.66,.8,1.0)
    bpy.ops.object.light_add(type='SUN')
    sun=bpy.context.object
    sun.rotation_euler=Vector((.58,.41,-1)).to_track_quat('-Z','Y').to_euler()
    sun.data.energy=3.1
    sun.data.color=(1,.89,.72)
    sun.data.angle=radians(14)
    # Soft bounce light on the shopfronts and beneath the palm leaves.
    bpy.ops.object.light_add(type='SUN')
    fill=bpy.context.object
    fill.rotation_euler=Vector((-.4,1,-.33)).to_track_quat('-Z','Y').to_euler()
    fill.data.energy=.66
    fill.data.color=(1,.88,.76)
    fill.data.angle=radians(46)
    fill.data.use_shadow=False
    if night:
        scene.world.color=(.09,.11,.43)
        sun.data.energy=1.28
        sun.data.color=(.5,.57,1)
        fill.data.energy=.4
        fill.data.color=(1,.51,.25)
    bpy.ops.object.camera_add(location=screen(0,mid,-32))
    cam=scene.camera=bpy.context.object
    cam.rotation_euler=(pi/2-tilt,0,0)
    cam.data.type='ORTHO'
    cam.data.ortho_scale=22
    scene.render.filepath=str(Path(gettempdir())/(name+'-preview.webp') if preview else root/('assets/'+name+'.webp'))
    bpy.ops.render.render(write_still=True)


def pueblo():
    highlands()
    valley()
    hillside()
    village()
    bridge()
    cable()
    bus()
    gardens()
    bunting()


if __name__ == '__main__':
    pueblo()
    render()
