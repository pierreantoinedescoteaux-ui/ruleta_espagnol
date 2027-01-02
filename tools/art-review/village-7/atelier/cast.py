"""Modular concert figures. Local ground z=0, front is negative y."""
from math import pi, sin, cos
from wardrobe import LOOKS, dress, shirt as jacket, limb, hair

INK='241934'
CREAM='fff0cb'
HONEY='ffbb16'
TEAL='00a89c'
PINK='e41759'
RED='f23826'
BLUE='174890'
HAIR='31182b'


def turned(v,c,x,y,profile,pleat=0):
    v.rings(c,[[(x+(r+pleat*sin(12*a))*cos(a),y+(r+pleat*sin(12*a))*sin(a),z)
                for a in [i*pi/32 for i in range(64)]] for z,r in profile],64)


def head(v,skin,shirt,lead,pose,look):
    # Adapt topic-market's rounded cheeks, bead eyes, ear studs and highlights.
    def oval(c,x,y,z,w,d,h):
        v.ball(c,x,y,z,w,d,h,24)
    oval(HAIR,0,.056,.145,1.13,1.03,1.08)
    oval(skin,0,-.081,.015,1.07,.952,1.02)
    for sign in [-1,1]:
        oval(skin,sign*.51,-.062,0,.219,.167,.257)
        x=sign*.208
        if pose=='jump':
            v.line(INK,[(x+u,-.521+sign*u*.36,.05+.035*cos(u*22))
                        for u in [-.065,-.03,0,.03,.065]],.021)
        else:
            oval(INK,x,-.525,.066,.103,.083,.151)
            oval('ffffff',x-.013,-.569,.096,.038,.026,.038)
        shy=pose in ('shy','startled')
        v.line(HAIR,[(x+u,-.483+sign*u*.44,.224+.023*cos(20*u)+(.052+.021*sign if shy else 0)-(.39*sign*u if pose in ('retry','shy') else 0))
                     for u in [-.08,-.04,0,.04,.08]],.018)
        if shy:
            oval('ff6050',sign*.313,-.473,-.058,.192,.069,.098)
        else:
            oval('ed7055',sign*.318,-.462,-.053,.155,.061,.074)
        if lead:
            oval(HONEY,sign*.537,-.176,-.12,.111,.108,.154)
    oval(skin,0,-.563,-.033,.131,.11,.106)
    if pose=='retry':
        v.line(HAIR,[(x,-.526+.62*x*x,-.159-2.5*x*x) for x in [i/50 for i in range(-6,7)]],.023)
    elif pose=='shy':
        v.line(HAIR,[(x,-.535+.60*x*x,-.169+.095*x) for x in [-.086,-.04,0,.042,.086]],.019)
    elif pose=='startled':
        oval(HAIR,0,-.533,-.169,.113,.052,.112)
    elif pose=='slip':
        oval(HAIR,0,-.532,-.167,.123,.044,.144)
    else:
        v.line(HAIR,[(x,-.531+.62*x*x,-.174+2.54*x*x)
                     for x in [i/50 for i in range(-7,8)]],.021)
    hair(v,look)


def instruments(v,kind):
    if kind in ('conga','bongo'):
        for x in ([-.315,.315] if kind=='bongo' else [0]):
            w=.28 if x else .48
            b=.61 if x else .019
            y=-.699
            turned(v,TEAL if x else RED,x,y,[(b,w*.74),(b+.12,w*.8),
                (1.22,w*1.02),(1.39,w*.9)])
            for z,c in [(b+.07,INK),(1.23,HONEY),(1.368,INK),(1.43,CREAM)]:
                r=w*(.82 if z<1 else 1.032)
                turned(v,c,x,y,[(z-.057,r-.015),(z-.04,r),(z+.04,r),(z+.067,r-.026)])
            for i in range(9):
                a=2*pi*i/9
                v.rod(HONEY,(x+w*.921*cos(a),y+w*.921*sin(a),1.0),
                      (x+w*cos(a),y+w*sin(a),1.339),.021)
    if kind=='bass':
        v.ball('aa3a24',-.24,-.644,.945,.878,.34,.964,20)
        v.ball('c94f28',.075,-.646,1.16,.706,.361,.68,20)
        v.ball(INK,-.095,-.827,1.059,.267,.061,.241,20)
        v.rod('824026',(.086,-.69,1.193),(.966,-.661,2.169),.104)
        v.rod(HONEY,(.82,-.69,2.004),(1.044,-.678,2.24),.136)
        v.box(INK,-.391,-.84,.803,.3,.072,.084,.03,(0,.78,0))
        for n in [-1,0,1]:
            v.rod(CREAM,(-.396+.04*n,-.888,.807),(.97+.04*n,-.788,2.18),.009)
            v.ball(INK,.806+.077*n,-.70,2.186+.077*n,.075,.134,.074)


def person(v,skin,lead,kind,pose):
    look=LOOKS[("festival" if lead else "linen") if kind=="pair" else kind]
    shirt=look[2]
    dancer=kind=='pair'
    side=-1 if lead else 1
    jump=pose=='jump' and dancer
    slip=pose=='slip' and dancer
    rise=.27 if jump else 0
    # Grounded feet, one lifted shoe on a misstep, both lifted at jump apex.
    for s in [-1,1]:
        lift=.234 if slip and s==side else 0
        x=s*(.22 if not dancer else .28)+(.26*side if lift else 0)
        y=.082*s if dancer else 0
        z=rise+lift
        hip=s*.177+(.19*side if slip else 0)
        if look[0]=='flounce':
            v.rod(skin,(x,y,z+.144),(hip,0,rise+.965),.115,.156,16)
        limb(v,look,s,(x,y,z),hip)
    shift=.19*side if slip else 0
    with v.place(shift,0,rise):
        v.rod(skin,(0,0,1.547),(0,0,1.94),.199,.213)
        if look[0]=='flounce':
            dress(v,look,skin,pose)
        else:
            jacket(v,look,skin)
        for s in [-1,1]:
            if dancer:
                if s==side:
                    hand=(s*.843,-.205,2.017 if pose=='hold' else 1.44 if jump else 1.02)
                else:
                    hand=(s*.849,-.236,1.35 if not slip else 1.138)
            elif kind=='bass':
                hand=(.583,-.78,1.76) if s>0 else (-.284,-.893,1.086)
            elif kind=='maracas':
                hand=(s*.681,-.418,1.329+.213*s)
                v.rod(HONEY,hand,(s*.81,-.439,hand[2]+.46),.045)
                v.ball(RED,s*.81,-.443,hand[2]+.471,.329,.339,.472,20)
                v.ball(HONEY,s*.81,-.443,hand[2]+.471,.338,.348,.128,20)
            else:
                hand=(s*.253,-.725,1.563+.061*s)
            shoulder=(s*.33,0,1.503)
            elbow=(s*.64,-.157,1.39 if not dancer else (hand[2]+1.46)*.5)
            if look[0]=='flounce':
                v.rod(skin,shoulder,elbow,.142,.118,16)
                v.ball(skin,*shoulder,.289,.276,.28,16)
                v.ball(skin,*elbow,.248,.245,.25,16)
            else:
                v.rod(shirt,shoulder,elbow,.202,.169,16)
                v.ball(shirt,*shoulder,.39,.386,.38,16)
                v.ball(look[3],*elbow,.341,.325,.335,16)
            v.rod(skin,elbow,hand,.133,.108,16)
            v.ball(skin,*hand,.292,.287,.31,18)
            v.ball(skin,hand[0]-.072*s,hand[1]-.09,hand[2]+.061,.141,.129,.152)
        with v.place(.08*side if slip else 0,0,2.064,0,1,.116):
            head(v,skin,shirt,lead,pose if dancer else 'hold',look)
        instruments(v,kind)

def fill_light():
    import bpy
    bpy.ops.object.light_add(type='AREA', location=(2.5,-6,3.7))
    fill=bpy.context.object
    fill.rotation_euler=(-fill.location).to_track_quat('-Z','Y').to_euler()
    fill.data.size=5.0
    fill.data.energy=155


def deck(v):
    # Plank floor, painted apron and raised side platforms for the musicians.
    for z,c,w,h in [(-.37,'8b3325',11.28,.28),(-.29,TEAL,11.54,.14),
                    (-.17,HONEY,11.65,.147)]:
        v.box(c,0,-.48,z,w,6.76,h,.064)
    for i in range(13):
        v.box(['e99852','f8b25f','ffbd69'][i%3],0,-3.57+i*.515,-.065,11.54,
              .513,.13,.027)
    for s in [-1,1]:
        for c,z,w,h in [('a6432e',.1,3.78,.196),(HONEY,.202,3.85,.09),
                        ('ffcf80',.279,3.81,.092)]:
            v.box(c,s*3.608,.091,z,w,2.388,h,.042)


def show(v,pose):
    if pose not in ['jump','slip','hold','retry']:
        raise ValueError(pose)
    fill_light()
    deck(v)
    for x,tilt,skin,lead,kind in [
        (-4.52,.19,'f8c498',False,'conga'),
        (-2.97,.073,'603527',True,'bass'),
        (3.03,-.075,'dc8852',False,'maracas'),
        (4.57,-.19,'754032',True,'bongo')]:
        with v.place(x,.072,.325,tilt,.765):
            person(v,skin,lead,kind,pose)
    for s in [-1,1]:
        with v.place(s*1.003,-2.05,0,-s*.164,1.135):
            person(v,'ce7847' if s==-1 else 'ac5c37',
                   s==-1,'pair',pose)
