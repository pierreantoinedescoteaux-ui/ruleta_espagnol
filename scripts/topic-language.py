"""Language topics. Blender 4.3, from the repo root:
blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/topic-language.py [-- clock verbs]
"""
from contextlib import contextmanager
from math import sin, cos, pi
from pathlib import Path
from runpy import run_path
from types import SimpleNamespace

import bpy
from mathutils import Matrix, Euler

studio = SimpleNamespace(**run_path(str(Path(__file__).with_name('topics.py'))))
cities = studio.cities
frame, rings, tube, sparkle = studio.frame, studio.rings, studio.tube, studio.sparkle
box, ball, drum, rod = cities.box, cities.ball, cities.drum, cities.rod
gold, red, berry, mint, ink, cream = cities.mango, cities.red, cities.berry, cities.mint, cities.ink, cities.cream
teal, light = '00898a', 'fff9df'


@contextmanager
def pose(x=0, y=0, z=0, tilt=0, yaw=0):
    # Pivot a group around its local origin before placing in the scene.
    scene = bpy.context.scene
    existing = set(scene.objects)
    yield
    bpy.context.view_layer.update()
    transform = Matrix.Translation((x,y,z)) @ Euler((0,tilt,yaw)).to_matrix().to_4x4()
    for obj in set(scene.objects)-existing:
        obj.matrix_world = transform @ obj.matrix_world


def plush(color, outline, depth):
    # Clockwise contour, soft bevel and a gently raised face.
    loops = [[(x*s,y*depth,z*s) for x,z in outline] for y,s in [
        (-1,.28),(-.97,.72),(-.82,.96),(-.3,1.03),(.3,1.03),(.82,.96),(.97,.72),(1,.28)]]
    return rings(color, loops)


def dot(color, x,y,z,d):
    ball(color,x,y,z,d,d,d)


def questions():
    frame(0,0,0,.29,.18,5)
    with pose(z=.24, tilt=-.13):
        plush('00b99e', [(-2,-.75),(-1.95,.94),(-1.5,1.65),(1.4,1.65),
                         (2,1.08),(2,-.88),(1.47,-1.45),(.48,-1.47),
                         (-.23,-2.05),(-.84,-2.42),(-.84,-1.5),(-1.55,-1.46)], .53)
        tube(light,[(-.68,-.51,.59),(-.38,-.55,1),(.31,-.55,1.03),
                    (.64,-.55,.61),(.5,-.58,.21),(.08,-.6,-.1),(.05,-.6,-.25)],.245)
        dot(light,.03,-.55,-.91,.51)
    sparkle(1.76,-1.42,.53)
    sparkle(-1.94,1.91,.32)


def wish():
    frame(0,0,0,.18,.2,5.15)
    with pose(tilt=.78):
        for color,z,h,w in [(ink,-.47,2.10,.4),(berry,-1.8,1.38,.58),
                            (mint,-1.15,.2,.64),(gold,-2.4,.21,.65),(cream,-1.48,.13,.59)]:
            drum(color,0,0,z,w,h)
        dot(berry,0,0,-2.43,.54)
    with pose(.72,-.12,.8,tilt=.18):
        outline=[]
        # Pair points near tips to keep all five points crisp after subdivision.
        for i in range(5):
            a=2*pi*i/5
            for k,r in [(-.09,1.58),(.09,1.58),(.57,.76),(.69,.76)]:
                outline.append((sin(a+k)*r,cos(a+k)*r))
        plush(gold,outline,.5)
        ball(light,-.24,-.445,.84,.19,.15,.45,(0,.44,0))
        for i in (-1,1):
            ball(ink,i*.36,-.48,.08,.17,.11,.29)
        tube('8b402d',[(-.14,-.5,-.11),(0,-.51,-.2),(.14,-.5,-.11)],.046)
    sparkle(-1.56,1.28,.59)
    sparkle(-1.96,.31,.28)
    sparkle(1.56,-1.26,.46)


def friends():
    frame(-.04,0,0,.11,.19,5.52)
    for side,color in [(-1,'00bca5'),(1,'f73558')]:
        with pose(1.02*side,-.31*side,-.47*side,tilt=.33*side,yaw=-.26*side):
            plush(color,[(-1.28,1.07),(-1.16,1.46),(0,1.09),(1.16,1.46),(1.28,1.07),
                         (1.16,-.53),(.76,-1.11),(0,-1.55),(-.76,-1.11),(-1.16,-.53)],.43)
            for i in (-1,1):
                x=i*.49
                if side<0:
                    tube(ink,[(x-.2,-.43,.14),(x,-.43,.35),(x+.2,-.43,.14)],.083)
                else:
                    ball(ink,x,-.42,.14,.26,.16,.45)
                    tube(ink,[(x-.16*i,-.4,.75),(x+.18*i,-.4,.55)],.077)
                ball('ffa783',x*1.53,-.393,-.15,.35,.08,.19)
            if side<0:
                plush_mouth=[(-.63,-.22),(0,-.36),(.63,-.22),(.32,-.81),(0,-.91),(-.32,-.81)]
                with pose(y=-.406):
                    plush(ink,plush_mouth,.086)
            else:
                tube(ink,[(-.42,-.41,-.69),(0,-.45,-.43),(.42,-.41,-.69)],.103)
    sparkle(1.02,1.64,.46)
    sparkle(-1.65,-1.73,.35)


def clock():
    frame(0,0,.05,.35,.23,5.23)
    with pose(tilt=-.19):
        for side in (-1,1):
            rod(ink,(side*.82,0,-1.2),(side*1.22,0,-2.06),.3)
            rod(ink,(side*.97,0,1.18),(side*1.38,0,1.68),.24)
            ball(mint,side*1.31,.01,1.58,1.54,.94,.82,(0,side*.65,0))
        drum(gold,0,0,1.93,.43,.36)
        for color,y,d,w in [(berry,0,3.62,1.09),(gold,-.54,3.55,.2),(light,-.61,3.15,.18)]:
            drum(color,0,y,0,d,w,n=64,angle=(pi/2,0,0))
        for i in range(12):
            a=i*pi/6
            dot(ink,1.33*sin(a),-.71,1.33*cos(a),.18 if not i%3 else .105)
        tube(ink,[(-.68,-.79,.52),(0,-.79,0)],.14)
        tube(teal,[(0,-.83,0),(.6,-.83,.93)],.105)
        dot(red,0,-.88,0,.41)


def bridge():
    frame(0,0,.47,-.22,.22,5.66)
    # Paired arches above the water, flags of France and Colombia on the piers.
    for x,y,z,w in [(-.13,-.11,-1.11,4.9),(.03,-.62,-1.18,3.58)]:
        ball(mint,x,y,z,w,1.55,.31)
    for side in (-1,1):
        x=1.52*side
        box('fd7a26',x,0,-.72,.65,.92,.9,.13)
        box(berry,x,0,-.93,.8,1.05,.34,.075)
        for y in (-.4,.4):
            box(red,x,y,.24,.28,.28,1.9,.07)
            dot(gold,x,y,1.18,.36)
        rod(ink,(x,0,.98),(x,0,2.46),.117)
        dot(gold,x,0,2.48,.23)
    for i,c in enumerate(('193b85',light,'ef3341')):
        box(c,-1.28+.43*i,0,1.91,.44,.145,.85,.048)
    for c,z,h in [('ffca08',2.125,.425),('18428e',1.806,.219),('ef2238',1.593,.219)]:
        box(c,1.015,0,z,1.29,.145,h,.045)
    box('ffc144',0,0,-.23,4.69,1.09,.29,.087)
    for side in (-1,1):
        y=.53*side
        tube(red,[(-1.53,y,-1),(-.94,y,-.51),(0,y,-.35),(.94,y,-.51),(1.53,y,-1)],.164)
        cables = [(x,y,.36+.37*x*x) for x in (-.94,-.47,0,.47,.94)]
        tube(berry,[(-2.29,y,-.06),(-1.54,y,1.02),*cables,(1.54,y,1.02),(2.29,y,-.06)],.08)
        for point in cables:
            rod(red,(point[0],y,-.22),point,.108)
    sparkle(-2.25,1.48,.35)


def link():
    frame(-.055,0,0,.12,.1,5.58)
    # Capsule curves on planes a quarter-turn apart cross twice at the joint.
    with pose(tilt=-.75):
        for side,color in [(-1,'00baa9'),(1,'ff3a50')]:
            x=side*1.22
            path=[]
            for sign in (-1,1):
                for i in range(17):
                    a=pi*i/16
                    radius=.885
                    path.append((x+sign*(.64+radius*sin(a)),
                                 side*sign*radius*cos(a)/2**.5,
                                 sign*radius*cos(a)/2**.5))
            tube(color,path,.365,cap=False)
            bpy.context.scene.objects[-1].data.splines[0].use_cyclic_u=True
    sparkle(-1.74,1.66,.51)
    sparkle(1.75,-1.39,.38)


def verbs():
    frame(-.1,0,.13,.21,.30,5.42)
    with pose(tilt=-.13):
        box(teal,0,.045,0,.63,.54,3.38,.18)
        for side in (-1,1):
            with pose(yaw=-side*.22):
                box(teal,side*1.13,.11,0,2.28,.39,3.39,.135)
                box(mint,side*1.14,-.11,.01,2.24,.16,3.32,.08)
                box('ffcf86',side*1.076,-.281,.062,2.06,.26,3.06,.12)
                box(cream,side*1.12,-.43,.096,1.92,.21,3.01,.095)
                if side<0:
                    tube(berry,[(-1.61,-.548,-.52),(-1.077,-.548,.85)],.15)
                    tube(berry,[(-.55,-.548,-.52),(-1.077,-.548,.85)],.15)
                    tube(berry,[(-1.44,-.554,-.138),(-.72,-.554,-.138)],.135)
                else:
                    for i,c in enumerate([red,'bb8976','bb8976']):
                        tube(c,[(.44,-.55,.84-i*.45),(1.67-.18*i,-.55,.84-i*.45)],.087)
                    box(berry,1.36,-.53,-1.3,.44,.19,1.13,.055)
                    box(gold,1.36,-.56,-.8,.46,.19,.16,.039)
    sparkle(-1.78,2.23,.383)


def writing():
    frame(.124,0,-.06,.20,.21,5.4)
    # Hexagonal lacquer, conical cedar and a contrasting exposed graphite tip.
    with pose(x=.05,tilt=.756):
        drum(gold,0,0,.027,1.06,3.37,n=6)
        drum('ffc688',0,0,-2.045,1.055,.843,top=3.28,n=6)
        drum(ink,0,0,-2.615,.37,.49,top=3.85,n=6)
        drum('ff4e7b',0,0,2.23,1.06,.75)
        ball('ff4e7b',0,0,2.58,1.06,1.06,.39)
        drum(teal,0,0,1.745,1.112,.51)
        for z in (1.53,1.95):
            drum(mint,0,0,z,1.14,.126)
        box('ff7524',0,-.47,.021,.21,.098,2.944,.042)
    tube(berry,[(-1.86,.05,-2),(1.42,.05,-2.08),(1.9,.05,-1.82),
                (1.76,.05,-1.53),(1.23,.05,-1.42)],.123)
    sparkle(-1.46,1.18,.63)
    sparkle(-.88,1.9,.33)


if __name__ == '__main__':
    for topic in (questions,wish,bridge,friends,link,clock,verbs,writing):
        if not cities.args or topic.__name__ in cities.args:
            cities.render(topic, destination=cities.root / 'assets/topics', quality=89)
