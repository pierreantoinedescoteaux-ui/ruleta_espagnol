"""World and everyday objects for the vocabulary shelf. Run from the repo root.
blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/topic-world.py [-- animals body]
"""
from pathlib import Path
from types import SimpleNamespace
from runpy import run_path
from math import sin, cos, pi
import bpy
from mathutils import Matrix, Vector

t = SimpleNamespace(**run_path(str(Path(__file__).with_name('topics.py'))))
cities = t.cities
ball, box, tube, lathe = t.ball, t.box, t.tube, t.lathe
rings, sparkle, frame = t.rings, t.sparkle, t.frame
cream, ink, gold, teal = t.cream, t.ink, t.yellow, t.mint
coral, cherry, pink, leaf = 'fd3626', 'd91442', 'f4296a', '6fd127'


def tilt(angle):
    bpy.context.view_layer.update()
    for obj in bpy.context.scene.objects:
        if obj.type in ('MESH','CURVE'):
            obj.matrix_world = Matrix.Rotation(angle,4,'Y') @ obj.matrix_world


def colombia():
    frame(0,0,0,.15,.19,5.08)
    # A single folded cloth. The half-height yellow band and two quarter
    # bands share the same vertices so there is no seam between the stripes.
    verts, faces, indices = [], [], []
    for i in range(41):
        u=i/40
        for j in range(9):
            v=j/8
            phase=2*pi*u + .28*v
            verts.append((-1.79+3.9*u,.5*sin(phase)-.16*u,
                          1.79+.33*sin(phase-.6)-.37*u-2.74*v))
            if i*j:
                n=i*9+j
                faces.append((n-10,n-1,n,n-9))
                indices.append(0 if j<=4 else 1 if j<=6 else 2)
    flag=t.mesh('Tricolor','ffca05',verts,faces,0)
    flag.data.materials.append(t.material('103c9c'))
    flag.data.materials.append(t.material('ed1739'))
    for face,index in zip(flag.data.polygons,indices):
        face.material_index=index
    flag.modifiers.new('Thickness','SOLIDIFY').thickness=.13
    edge=flag.modifiers.new('Hem','BEVEL')
    edge.width,edge.segments=.06,4
    tube('854326',[(-1.8,0,-2.04),(-1.8,0,1.95)],.126)
    ball(gold,-1.8,0,1.94,.49,.49,.49)
    tilt(.105)
    sparkle(1.74,-1.94,.39)
    sparkle(.96,-2.07,.24)


def animals():
    frame(.03,0,.11,.27,.18,5.07)
    midnight='20213e'
    # Folded wing, golden bib, tucked feet and tail.
    ball(midnight,-.67,.12,-.40,1.98,1.58,2.63,(0,.17,0))
    ball(midnight,-1.29,.31,-1.24,.82,.84,2.26,(0,.89,0))
    ball('ffb800',-.29,-.34,.03,1.48,1.06,2.01,(0,.18,0))
    for x in (-.92,-.38):
        ball('ff7212',x,-.16,-1.67,.73,.72,.45)
    ball('394670',-1.11,-.48,-.59,1.21,.73,1.85,(0,.52,0))
    ball('008f9d',-1.21,-.72,-.81,.53,.36,1.17,(0,.58,0))
    ball(midnight,-.43,0,.93,2.24,1.93,2.13)
    ball(cream,-.13,-.49,.80,1.62,1.20,1.65)
    ball(teal,-.27,-1.005,1.10,.83,.32,.85)
    ball(ink,-.22,-1.12,1.12,.56,.32,.64)
    ball('ffffff',-.272,-1.26,1.25,.18,.10,.19)
    # Oversized crescent bill, cut across its tip with a dark patch.
    def bill(c,sections):
        rings(c,[[(x,-.31+r*cos(i*pi/12),z+h*sin(i*pi/12)) for i in range(24)]
                 for x,z,r,h in sections])
    bill('ff8412',[(.31,.93,.45,.44),(.38,.97,.71,.65),(.83,.99,.67,.68),
                    (1.64,.96,.47,.56),(1.98,.79,.35,.43),(2.07,.7,.27,.31)])
    bill('ffbe05',[(.33,1.19,.54,.26),(.49,1.28,.65,.41),(1.21,1.24,.65,.45),
                    (1.86,1.02,.43,.35),(2.04,.88,.21,.22)])
    bill('48223d',[(1.72,.93,.42,.48),(1.89,.81,.46,.49),
                    (2.19,.58,.37,.42),(2.2,.2,.18,.3),(2.09,.04,.05,.06)])
    sparkle(-1.83,1.62,.34)


def outdoors():
    frame(.02,0,.05,.36,.29,5.20)
    dark='006566'
    # Webbing, carrying loop, and a rolled sleeping mat.
    tube(dark,[(-.76,.15,1.12),(-.54,.14,1.86),(.5,.14,1.86),(.77,.15,1.12)],.17)
    for side in (-1,1):
        tube('0f4e58',[(side*.81,.51,1.03),(side*1.15,1.18,.29),(side*.89,.58,-1.39)],.21)
    box('00958c',0,0,-.34,3.07,1.77,3.26,.57)
    box('026065',0,-.04,-1.65,3.14,1.77,.73,.3)
    for side in (-1,1):
        box(teal,side*1.52,.04,-.74,.81,1.28,1.48,.31)
        box(dark,side*1.53,.04,-.13,.83,1.29,.30,.13)
    box('00b1a1',0,-.47,.71,3.18,1.31,1.33,.45)
    box('ff5326',0,-.97,-.95,2.45,.66,1.28,.29)
    box('ab2841',0,-1.28,-.68,1.82,.10,.12,.045)
    box(gold,.65,-1.36,-.79,.23,.14,.38,.06)
    for side in (-1,1):
        x=side*.86
        box('754032',x,-1.12,.53,.32,.21,1.39,.1)
        box(gold,x,-1.26,.21,.53,.18,.43,.1)
        box('693236',x,-1.36,.23,.27,.09,.15,.04)
    box(cream,0,-1.15,.74,.51,.14,.51,.11,(0,pi/4,0))
    def roll(c,x,d,w):
        cities.drum(c,x,-.03,1.51,d,w,angle=(0,pi/2,0))
    roll('ffa10b',0,1.01,3.62)
    for side in (-1,1):
        roll('653648',side*.86,1.06,.26)
        roll('e25216',side*1.81,.73,.09)
        roll(gold,side*1.85,.41,.09)
    sparkle(-2.05,.46,.42)


def motion():
    frame(0,0,0,.18,.22,5.05)
    lathe('ff6611',[(-2.92,.03),(-2.61,.15),(-2.19,.44),(-1.79,.53),(-1.38,.24)])
    ball('ffdb22',0,-.31,-2.03,.52,.45,.97)
    lathe(ink,[(-1.69,.66),(-1.59,.68),(-1.12,.46),(-1.08,.41)])
    lathe(cream,[(-1.36,.59),(-1.18,.73),(-.24,1.08),(.74,1.04),(1.56,.79),(1.68,.64)])
    lathe(coral,[(1.33,.85),(1.48,.86),(2.12,.61),(2.73,.12),(2.76,.025)])
    lathe(gold,[(1.22,.88),(1.26,.91),(1.38,.88),(1.40,.83)])
    for side in (-1,1):
        rings(coral,[[(side*x+w*cos(i*pi/8),h*sin(i*pi/8),z) for i in range(16)]
                     for z,x,w,h in [(-1.91,1.48,.07,.07),(-1.3,1.16,.56,.27),
                                      (-.73,1.14,.54,.35),(-.2,.9,.31,.2),(.14,.76,.08,.09)]])
    ball(coral,0,-.82,-1.12,.49,.93,1.64,(-.16,0,0))
    for y,d,c in [(-.91,1.34,'ff9314'),(-1.02,1.10,ink),(-1.11,.88,'04b6ca')]:
        ball(c,0,y,.38,d,.37,d)
    ball(cream,-.16,-1.27,.55,.21,.11,.25)
    tilt(.73)
    sparkle(-1.15,1.53,.44)
    sparkle(1.69,-1.12,.35)


def restaurant():
    frame(0,0,0,.20,.23,5.23)
    lathe('ee8424',[(-1.58,1.11),(-1.57,1.79),(-1.34,2),(-.97,1.96),(-.95,1.85)])
    lathe('74322b',[(-1.12,1.67),(-1.02,2.01),(-.48,2.02),(-.48,1.85)])
    # Melted cheese overhangs the patty on all four corners.
    rings('ffbd02',[[((r+.21*cos(4*a))*cos(a),(r+.21*cos(4*a))*sin(a),
                        z-.34*cos(4*a)*max(0,r-1.35)) for a in [i*pi/32 for i in range(64)]]
                       for r,z in [(1.48,-.6),(2.04,-.61),(2.11,-.52),(2.04,-.38),(1.5,-.32)]])
    lathe('e72322',[(-.45,1.86),(-.43,2.06),(-.04,2.07),(-.01,1.78)])
    rings(leaf,[[((r+.12*sin(8*a))*cos(a),(r+.12*sin(8*a))*sin(a),
                  z+.118*sin(9*a)) for a in [i*pi/32 for i in range(64)]]
                 for r,z in [(1.31,-.14),(2.23,-.13),(2.29,.09),(2.14,.2),(1.53,.27)]])
    lathe('ff941f',[(.10,1.42),(.10,2.02),(.33,2.12),(.94,1.96),
                     (1.36,1.41),(1.65,.69),(1.66,.03)])
    for i in range(9):
        a=i*2*pi/9
        ball(cream,1.47*cos(a),1.47*sin(a),1.25,.18,.32,.14,(0,.62,a))
    for i in range(5):
        a=i*2*pi/5+.23
        ball(cream,.83*cos(a),.83*sin(a),1.54,.31,.15,.14,(0,.39,a))
    tilt(.14)
    sparkle(-1.94,1.56,.36)
    sparkle(1.83,1.61,.42)


def body():
    frame(0,0,.04,.09,.13,5.1)
    arm='ff9837'
    # Bend one continuous tube around the elbow and swell the biceps.
    profile=[(-1.23,1.22,.42,.41,0),(-1.25,.72,.56,.49,0),
             (-1.41,.03,.57,.64,-.04),(-1.46,-.54,.79,.76,-.10),
             (-1.46,-1.21,.76,.73,.19),(-1.29,-1.45,.72,.68,.93),
             (-.71,-1.38,.58,.63,1.77),(-.21,-1.21,.66,.67,1.7),
             (.03,-.98,.75,.93,1.65),(.58,-.57,.95,1.36,1.60),
             (1.29,-.54,1.06,1.37,1.55),(1.98,-.70,.88,1.13,1.53),
             (2.21,-.92,.54,.72,1.55),(2.23,-1,.26,.34,1.57)]
    rings(arm,[[(x+w*cos(a)*cos(b),d*sin(a),z+w*cos(a)*sin(b))
                for a in [i*pi/12 for i in range(24)]] for x,z,d,w,b in profile],True)
    box(arm,-1.18,.02,1.49,1.38,1.04,1.24,.42,(0,.1,0))
    for i in range(4):
        ball(arm,-1.62+i*.31,-.37,1.73-.045*i,.41,.49,.78,(0,-.04,0))
    tube(arm,[(-.44,-.04,1.57),(-.44,-.4,1.31),(-.91,-.51,1.27)],.26)
    for z,h,d,c in [(.65,.55,1.31,teal),(.65,.15,1.34,cream)]:
        cities.drum(c,-1.30,0,z,d,h,angle=(0,.15,0))
    sparkle(.54,1.42,.44)
    sparkle(1.57,1.76,.32)


def landscape():
    frame(0,.02,-.07,.09,.33,5.12)
    lathe('df7730',[(-1.76,.74),(-1.66,1.7),(-1.15,2.18),(-1.08,2.16)])
    lathe('8acf33',[(-1.25,2.13),(-1.21,2.29),(-1,2.29),(-.93,2.02),(-.86,.7)])
    def summit(x,y,h,r,color):
        def mountain(c,rows):
            rings(c,[[(x+r*w*cos(a),y+r*w*sin(a),z+drop*cos(6*a+.4))
                      for a in [i*pi/24 for i in range(48)]] for z,w,drop in rows])
        mountain(color,[(-1,1,0),(-.81,1.04,0),(h*.61,.29,.01),(h*.72,.19,.01)])
        mountain(cream,[(h*.45,.32,.19),(h*.43,.42,.22),(h*.60,.36,.06),
                        (h,.12,0),(h,.03,0)])
    ball('ffa20d',1.21,.51,1.26,1.35,.54,1.35)
    summit(-.57,.43,2.02,1.51,'2a878c')
    summit(.76,.05,1.24,1.23,'00b280')
    tube('ffd760',[(.53,-.42,-.91),(-.35,-.99,-.89),(.55,-1.51,-.93),
                    (.18,-2.12,-1.07)],.14)
    for x,y,h in [(-1.51,-.74,.95),(-1.11,-1.18,.69),(1.42,-.85,.90)]:
        for i,c in enumerate(('056051','07864e')):
            cities.drum(c,x,y,-.56+h*.4*i,.84*h,.98*h,top=.06)
    sparkle(-1.8,1.48,.34)


def colors():
    frame(0,0,0,.21,.19,5.10)
    # Sweep from the thumb hole around the rolled edge and back.
    verts,faces=[],[]
    sections=[(.01,.14),(0,-.12),(.03,-.24),(.12,-.26),(.90,-.26),
              (.98,-.24),(1,-.15),(1,.16),(.96,.26),(.09,.26)]
    n=64
    for j,(u,y) in enumerate(sections):
        for i in range(n):
            a=i*2*pi/n
            x=2.24*cos(a)
            z=2.11*sin(a)+.26*cos(a)-.71*max(0,cos(a-.44))**8
            verts.append((u*x+(1-u)*(-.22+.42*cos(a)),y,
                          u*z+(1-u)*(-.81+.39*sin(a))))
            k=(i+1)%n
            b=n*((j+1)%len(sections))
            faces.append((j*n+i,b+i,b+k,j*n+k))
    t.mesh('Palette','ffbf6e',verts,faces,2)
    for x,z,c in [(-1.36,-.99,'a238cd'),(-1.64,.09,'1f71ed'),(-1.04,1.10,'009d96'),
                  (.01,1.52,'ffef04'),(1.05,1.12,'eb233f')]:
        ball(c,x,-.27,z,.81,.60,.82)
    tube('6b3039',[(.29,-.6,-1.90),(1.47,-.60,-.18)],.15)
    tube('fff9e1',[(1.30,-.6,-.46),(1.58,-.60,-.09)],.21)
    ball('ec1c52',1.79,-.60,.21,.58,.58,1.04,(0,.60,0))
    tilt(-.12)
    sparkle(1.77,-1.52,.35)


if __name__=='__main__':
    out=cities.root / 'assets/topics'
    for topic in (colombia,restaurant,body,landscape,animals,colors,outdoors,motion):
        if not cities.args or topic.__name__ in cities.args:
            cities.render(topic,destination=out,quality=89)
