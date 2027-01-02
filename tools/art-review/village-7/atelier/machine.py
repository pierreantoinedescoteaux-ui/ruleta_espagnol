"""Painted chiva cabinet. All art is wordless, including the turned reel beds."""
from math import cos, sin, pi, radians
import bpy

INK, TEAL, MINT = '251933', '006469', '03b6a5'
RED, DARK, GOLD, EDGE = 'e53126','8e1f26','ffb221','ffe08b'
IVORY, BERRY = 'fff2cd','d61651'


def cabinet(v,t,name):
    rows = 2 if name=='four' else 1
    cols = {'one':1,'two':2,'four':2}.get(name,3)
    H = 2.5 * (rows-1)
    cx = -.38
    box, ball, rod = v.box, v.ball, v.rod
    def panel(c,y,z,w,d,h,r):
        box(c,cx,y,z,w,d,h,r)
    def stripe(c,y,z,w,d,h):
        panel(c,y,z,w,d,h,min(h,d)*.38)
    def tile(x,y,z,r,color):
        box(color,x,y,z,r,.055,r,r*.095,(0,pi/4+.092*sin(6*x+z),0))
    def bolt(x,y,z,r):
        ball(EDGE,x,y,z,r,r*.7,r,20)
    # Cabinet, inset black felt and brass liner. Shadows fall into actual wells.
    panel(DARK,.02,2.49+H/2,8.85,1.90,4.36+H,.42)
    panel(RED,-.39,2.52+H/2,8.87,1.55,4.24+H,.34)
    panel(GOLD,-.88,2.43+H/2,8.30,1.05,3.29+H,.28)
    panel(INK,-1.08,2.43+H/2,7.96,.84,2.96+H,.23)
    # Sculpted barrel segments. Their vertical falloff stays behind the live type.
    for row in range(rows):
        z = 2.42+2.5*(rows-row-1)
        for i in range(cols):
            x = cx+(i-(cols-1)/2)*7.52/cols
            w = 7.52/cols-.14
            color = ['ffcf45','67e1ed','ff9c91','8be3b9'][row*cols+i]
            box(TEAL,x,-1.44,z,w+.13,.22,2.48,.10)
            box(INK,x,-1.54,z,w+.065,.18,2.43,.075)
            verts,faces=[],[]
            for j in range(41):
                a=(j-20)/20*1.14
                for u,b in [(-.50,.10),(-.494,.029),(-.474,0),(.474,0),(.494,.029),(.50,.10)]:
                    verts.append((x+u*w,-1.25-.82*cos(a)+b,z+1.26*sin(a)))
                if j:
                    k=(j-1)*6
                    for m in range(5):
                        a0=k+m
                        faces.append((a0,a0+1,a0+7,a0+6))
            v.mesh(color,verts,faces,smooth=True)
            # A fixed brass-and-enamel header in front of each moving barrel.
            # Text is added by the host, in its own stationary layer.
            for color,y,d,h,inset in [(INK,-2.013,.124,.765,-.08),
                                       (GOLD,-2.075,.117,.701,-.065),
                                       ('00454f',-2.136,.088,.544,.084)]:
                box(color,x,y,z+.927,w-inset,d,h,.043)
            for s in [-1,1]:
                bolt(x+s*(w/2-.164),-2.182,z+.927,.073)
            for sign in [-1,1]:
                box(GOLD,x+sign*(w/2+.036),-1.69,z,.052,.08,2.32,.024)
        if row: stripe(GOLD,-1.72,z+1.25,7.65,.21,.105)
    # Enamel side pillars with fluted brass sleeves and painted lozenges.
    for side in [-1,1]:
        x = cx+side*4.108
        box(TEAL,x,-1.20,2.46+H/2,.63,.72,3.21+H,.21)
        for d in [-1,0,1]:
            box(MINT,x+d*.133,-1.545,2.46+H/2,.069,.086,2.47+H,.031)
        for z in [1.11,3.78+H]:
            box(GOLD,x,-1.23,z,.70,.88,.31,.11)
            box(EDGE,x,-1.36,z+.05,.70,.70,.06,.029)
        for z in [2.46+H/2]:
            tile(x,-1.60,z,.432,GOLD)
            tile(x,-1.64,z,.258,RED)
            bolt(x,-1.69,z,.127)
        # Two low feet and the mounting lugs under the rail.
        box(INK,cx+side*3.38,-.31,.22,1.13,1.65,.4,.14)
    stripe(TEAL,-.39,.58,9.13,2.60,.60)
    stripe(MINT,-1.45,.54,9.04,.54,.20)
    stripe(GOLD,-.52,.91,8.98,2.60,.27)
    stripe(RED,-1.45,1.11,8.59,.67,.20)
    stripe(EDGE,-1.72,.90,8.71,.26,.063)
    for j in range(-6,7):
        tile(cx+j*.594,-1.74,.554+.026*sin(j*1.88),.125,IVORY if j%2 else GOLD)
    # Curved crest and sun fan. A horizontal lintel is shared by all layouts.
    stripe(GOLD,-.65,3.88+H,8.68,2.09,.32)
    stripe(TEAL,-.49,4.28+H,8.69,2.27,.69)
    # Bow the roofline, lift the ends and let the paint follow a hand-set arc.
    def bend(u):
        return .10*cos(pi*2*u)+.055*sin(5*u+.45)
    for col,y,d,h,thick in [(RED,-.43,2.37,4.69,.36),(GOLD,-1.62,.10,4.71,.077)]:
        path,faces=[],[]
        for i in range(51):
            u=i/25-1
            path.extend([(cx+4.46*u,y+dy*d/2,h+H+bend(u)+dz*thick/2)
                         for dy,dz in [(-1,-1),(1,-1),(1,1),(-1,1)]])
            if i:
                for k in range(4):
                    j=4*(i-1)
                    p,q=j+k,j+(k+1)%4
                    faces.append((p,q,q+4,p+4))
        v.mesh(col,path,faces+[(3,2,1,0),(200,201,202,203)],thick*.29)
    for j in range(-5,6):
        if abs(j)<2: continue
        x=cx+j*.715
        h=4.255+H+.42*bend(j*.16)
        if abs(j) in [2,4]:
            for k in range(5):
                a=2*pi*k/5+.21*j
                ball(IVORY if abs(j)==4 else 'ff8660',x+.137*cos(a),-1.648,h+.137*sin(a),
                     .169,.094,.165,14)
            bolt(x,-1.72,h,.175)
        else:
            tile(x,-1.65,h,.263,GOLD)
            tile(x,-1.696,h,.141,RED)
            for s in [-1,1]:
                bolt(x+s*.272,-1.655,h+.035*s,.088)
    z=4.04+H
    for c,y,r in [(DARK,-.35,1.50),(RED,-.88,1.43),(GOLD,-1.27,1.34),
                  (TEAL,-1.49,1.21)]:
        # Raised semicircular cornice.
        p=[(cx+r*cos(j*pi/40),y,z+r*sin(j*pi/40)) for j in range(41)]
        v.mesh(c,p+[(x,y+.96,h) for x,y,h in p],
               [tuple(range(41)), tuple(range(81,40,-1))]+
               [(i,i+41,(i+1)%41+41,(i+1)%41) for i in range(41)],.046)
    for j in range(1,12):
        a=j*pi/12
        rod(EDGE if j%2 else GOLD,(cx+.62*cos(a),-1.693,z+.62*sin(a)),
            (cx+1.064*cos(a),-1.693,z+1.064*sin(a)),.057 if j%2 else .079)
    ball(GOLD,cx,-1.68,z+.08,1.08,.295,.93,32)
    stripe(GOLD,-1.826,3.84+H,2.32,.139,.293)
    stripe(EDGE,-1.915,3.95+H,8.51,.154,.105)
    # Keep the axle on the fixed body. The inspection view includes both moving parts.
    x=cx+4.35
    for c,dx,r in [(INK,.05,.43),(GOLD,.29,.36),(TEAL,.47,.28)]:
        rod(c,(x+dx-.16,-.14,2+H/2),(x+dx+.16,-.14,2+H/2),r)
    # Use the identical camera and materials for an isolated arm and ball.
    # The separate knob stays round when the shaft tilts towards the viewer.
    if name in ('lever','knob'):
        v.groups.clear()
    if name in ('lever','angle'):
        rod(GOLD,(x+.47,-.14,2+H/2),(x+.72,-.38,3.72+H/2),.123)
    if name in ('knob','angle'):
        ball(RED,x+.72,-.38,3.84+H/2,.71,.71,.74,32)
        ball('ff9474',x+.58,-.67,4.01+H/2,.13,.085,.16,20)
    # Brass pinstripes on the curved side housing.
    for side in (() if name in ("lever","knob") else (-1,1)):
        for y in (.29,.47):
            box(GOLD,cx+side*4.43,y,2.56+H/2,.055,.068,3.48+H,.025)
    for c,rough,metal in [(RED,.29,.07),(GOLD,.30,.35),(EDGE,.28,.31),(TEAL,.36,.08)]:
        v.colors[c].roughness=rough
        v.colors[c].metallic=metal
    # Reuse the city disk key, pull it forward and enlarge it for the wider model.
    key=next(o for o in bpy.context.scene.objects if o.type=='LIGHT')
    key.location=(-5,-9,10)
    key.data.energy=1690
    key.data.size=5
    key.rotation_euler=(-key.location).to_track_quat('-Z','Y').to_euler()
    t.frame(-.12,0,2.61+H/2,.39 if name=='angle' else .14,
            radians(18 if name=='angle' else 9),11.68 if name=='angle' else 10.93)
    return 1072, (744 if name=='angle' else 620+int(100*H))
