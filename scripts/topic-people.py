"""Blender 4.3, from the project root
blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/topic-people.py [-- agreement speed]
"""
from math import sin, cos, pi
from pathlib import Path
from runpy import run_path
from types import SimpleNamespace

import bpy
from mathutils import Matrix

kit = SimpleNamespace(**run_path(str(Path(__file__).with_name('topics.py'))))
studio = kit.cities
ball, box, tube, frame = kit.ball, kit.box, kit.tube, kit.frame
cream, ink, yellow, mint = kit.cream, kit.ink, kit.yellow, kit.mint
berry, red, gold = 'ee1750', 'fa4033', 'ffca21'


def tilt(angle):
    bpy.context.view_layer.update()
    for obj in bpy.context.scene.objects:
        if obj.type in ('MESH', 'CURVE'):
            obj.matrix_world = Matrix.Rotation(angle, 4, 'Y') @ obj.matrix_world


def enamel(color, outline, depth, bevel, y=0):
    """Extrude a silhouette on the vertical plane with a toy-like rounded rim."""
    area = sum(a*d-b*c for (a,b),(c,d) in zip(outline,outline[1:]+outline[:1]))
    if area < 0:
        outline = outline[::-1]
    n = len(outline)
    vertices = [(x,y+offset,z) for offset in (-depth/2, depth/2) for x,z in outline]
    faces = [list(range(n)), list(reversed(range(n,2*n)))]
    faces.extend((i,n+i,n+(i+1)%n,(i+1)%n) for i in range(n))
    obj = kit.mesh('Enamel',color,vertices,faces,0)
    for poly in obj.data.polygons:
        poly.use_smooth = False
    edge = obj.modifiers.new('Polish','BEVEL')
    edge.width, edge.segments = bevel, 6
    edge.use_clamp_overlap = False
    obj.modifiers.new('Normals','WEIGHTED_NORMAL')
    kit.material(color).roughness = .36


def people():
    frame(0,0,.04,.33,.16,5.34)
    kit.lathe(red,[(-1.83,.04),(-1.77,.22),(-.6,1.05),(.05,1.55),
                   (.83,1.66),(1.78,1.35),(2.32,.60),(2.38,.12)])
    ball(cream,0,-1.37,.91,1.89,.61,1.89)
    ball('681e44',0,-1.56,.91,1.29,.44,1.29)
    tilt(.19)
    for c,w,z in [('00867c',3.21,-2.10),(mint,3.12,-2.02),(cream,1.66,-1.94)]:
        studio.drum(c,-.32,0,z,w,.15)
    kit.sparkle(-1.74,1.37,.41)


def speed():
    frame(0,0,0,.38,.20,5.25)
    shape = [(.94,2.32),(-1.73,-.06),(-1.66,-.41),(-.27,-.41),
             (-1.07,-2.29),(-.80,-2.32),(1.75,.12),(1.67,.47),(.22,.47),(1.19,2.28)]
    enamel('ff7112',shape,.80,.115)
    enamel(gold,shape,.43,.11,-.34)
    kit.sparkle(-1.22,1.56,.56)
    kit.sparkle(1.53,-1.21,.38)


def pronouns():
    frame(0,0,0,.27,.09,5.15)
    # Classic contact bust in a rounded teal sweater with a yellow collar.
    kit.lathe('00aa9e',[(-2.20,1.15),(-2.16,1.76),(-1.82,1.98),
                         (-.95,1.79),(-.41,1.15),(-.25,.56)])
    kit.lathe(gold,[(-.74,.58),(-.58,1.09),(-.26,.95),(-.23,.57)])
    ball('feac66',0,0,1,2.56,2.51,2.56)
    ball('ffce83',-.29,-1.10,1.64,.36,.115,.17,(0,-.43,-.18))
    for side in (-1,1):
        ball(ink,side*.45,-1.16,.99,.22,.17,.36)
        ball('ff6653',side*.73,-.99,.71,.38,.16,.19,(0,0,side*.56))
    tube(ink,[(-.25,-1.19,.62),(0,-1.19,.49),(.25,-1.19,.62)],.065)
    tilt(-.10)
    kit.sparkle(1.74,1.56,.44)


def objects():
    frame(-.07,0,.03,.49,.32,5.25)
    box('e21a51',0,0,-.61,3.13,3.13,2.51,.32)
    box('ff4764',0,0,.70,3.43,3.43,.80,.23)
    for w,d,h,z in [(.59,3.22,2.48,-.6),(3.22,.59,2.48,-.6),
                    (.64,3.5,.87,.7),(3.5,.64,.87,.7)]:
        box(gold,0,0,z,w,d,h,.11)
    for side in (-1,1):
        tube(gold,[(0,0,1.23),(.95*side,.14,2.04),(1.35*side,.05,1.66),
                   (.88*side,-.05,1.28),(0,0,1.29)],.205)
    ball(yellow,0,-.08,1.37,.83,.95,.8)
    tilt(-.12)


def agreement():
    frame(0,0,0,.24,.25,5.95)
    # Shared curved interlock with a slim line of daylight between the tiles.
    tab = [(0,-.36)] + [(.56+.57*cos(i*pi/7),.57*sin(i*pi/7)) for i in range(-5,6)] + [(0,.36)]
    left = [(-2,-1.3),(0,-1.3)] + tab + [(0,1.3)]
    left += [(-.97-z,1.3+x) for x,z in tab] + [(-2,1.3)]
    right = [(0,-1.3)] + tab + [(0,1.3),(2,1.3),(2,-1.3)]
    right += [(1.05-z,-1.3-x) for x,z in tab]
    enamel(mint,[(x-.07,z) for x,z in left],.92,.107)
    enamel(berry,[(x+.07,z) for x,z in right],.92,.107,.09)
    tilt(.51)
    kit.sparkle(1.58,1.64,.52)
    kit.sparkle(-1.63,-1.57,.33)


def tastes():
    frame(0,0,0,.16,.07,5.05)
    ball(gold,0,0,0,4.40,4.40,4.40)
    for side in (-1,1):
        eye = kit.heart('ef164a',.76,.32)
        eye.location=(side*.91,-1.92,.49)
        eye.rotation_euler=(0,side*.17,side*.39)
    tube(ink,[(-.88,-1.93,-.57),(-.44,-1.94,-.99),(0,-1.91,-1.09),
              (.44,-1.94,-.99),(.88,-1.93,-.57)],.143)
    tilt(-.14)
    kit.sparkle(1.79,1.65,.43)


def medal():
    frame(.10,0,.06,.34,.12,5.65)
    for side,c in [(-1,'00839b'),(1,'00cbb0')]:
        angle=(0,side*.54,0)
        box(c,side*.78,.19,1.12,1.08,.35,2.66,.12,angle)
        box(cream,side*.78,-.005,1.12,.20,.06,2.57,.02,angle)
    for color,w,y,h in [('d87516',3.3,0,.57),(gold,3.3,-.18,.45),('f99d10',2.77,-.39,.18)]:
        studio.drum(color,0,y,-.81,w,h,angle=(pi/2,0,0))
    star = [((.61 if i%2 else 1.26)*sin(i*pi/5),
             (.61 if i%2 else 1.26)*cos(i*pi/5)-.81) for i in range(10)]
    enamel(cream,star,.38,.135,-.55)
    tilt(-.13)
    kit.sparkle(1.94,.79,.45)


if __name__ == '__main__':
    medal.__name__ = 'group-run'
    for builder in [people,speed,pronouns,objects,agreement,tastes,medal]:
        if not studio.args or builder.__name__ in studio.args:
            studio.render(builder,destination=studio.root/'assets/topics',quality=89)
