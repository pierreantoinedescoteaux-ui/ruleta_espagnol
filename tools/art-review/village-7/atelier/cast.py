"""Modular concert figures. Local ground z=0, front is negative y."""
from math import pi, sin, cos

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


def head(v,skin,shirt,bun,pose):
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
        v.line(HAIR,[(x+u,-.483+sign*u*.44,.224+.023*cos(20*u))
                     for u in [-.08,-.04,0,.04,.08]],.018)
        oval('ed7055',sign*.318,-.462,-.053,.155,.061,.074)
        if bun:
            oval(HONEY,sign*.537,-.176,-.12,.111,.108,.154)
    oval(skin,0,-.563,-.033,.131,.11,.106)
    if pose=='slip':
        oval(HAIR,0,-.532,-.167,.123,.044,.144)
    else:
        v.line(HAIR,[(x,-.531+.62*x*x,-.174+2.54*x*x)
                     for x in [i/50 for i in range(-7,8)]],.021)
    if bun:
        oval(HAIR,-.084,.138,.706,.77,.72,.63)
        for i in range(11):
            a=2*pi*i/11
            oval('462133',-.084+.276*cos(a),.138+.262*sin(a),.743,.28,.28,.31)
        for i in range(15):
            a=2*pi*i/15
            oval(HAIR,.427*cos(a),.011+.383*sin(a),.394+.051*sin(3*a),.325,.315,.31)
        turned(v,HONEY,-.056,.087,[(.54,.389),(.58,.401),(.624,.38)])
        for j in range(6):
            a=pi*j/3
            oval(RED,.355+.123*cos(a),-.313,.528+.123*sin(a),.178,.152,.178)
        oval(HONEY,.355,-.397,.528,.153,.136,.153)
    else:
        for x in [-.26,0,.28]:
            oval(HAIR,x,-.286,.381,.41,.3,.303)
        turned(v,HONEY,0,0,[(.356,.63),(.37,.758),(.404,.798),(.44,.743)])
        turned(v,CREAM,0,0,[(.425,.72),(.445,.77),(.464,.62),(.482,.528),
                            (.72,.48),(.782,.432),(.80,.326)])
        turned(v,shirt,0,0,[(.466,.54),(.48,.55),(.58,.53),(.6,.504)])
        turned(v,INK,0,0,[(.48,.555),(.510,.552)])
        for i in range(-6,7):
            a=i*.198
            oval(HONEY,.536*sin(a),-.536*cos(a),.555,.061,.051,.054)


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


def person(v,shirt,skin,bun,kind,pose):
    dancer=kind=='pair'
    side=-1 if bun else 1
    jump=pose=='jump' and dancer
    slip=pose=='slip' and dancer
    rise=.27 if jump else 0
    # Grounded feet, one lifted shoe on a misstep, both lifted at jump apex.
    for s in [-1,1]:
        lift=.234 if slip and s==side else 0
        x=s*(.22 if not dancer else .28)+(.26*side if lift else 0)
        y=.082*s if dancer else 0
        z=rise+lift
        v.rod(skin if bun else BLUE,(x,y,z+.144),(s*.177+(.19*side if slip else 0),0,rise+.965),.115,.156,16)
        with v.place(x,y,z,s*.20):
            v.ball(INK,0,-.078,.07,.335,.501,.132,20)
            v.ball(CREAM,0,-.078,.127,.324,.482,.212,20)
            v.ball(shirt,0,.039,.202,.294,.251,.146,20)
            v.box(HONEY,0,-.16,.208,.21,.05,.035,.012)
    shift=.19*side if slip else 0
    with v.place(shift,0,rise):
        v.ball(shirt,0,0,1.234,.891,.673,1.162,24)
        v.rod(skin,(0,0,1.547),(0,0,1.94),.199,.213)
        if bun:
            for i,c in enumerate([HONEY,CREAM,shirt]):
                z=.60+.094*i
                turned(v,c,0,0,[(z,.63-i*.025),(z+.052,.63-i*.025),(1.159,.345)],.033)
            turned(v,HONEY,0,0,[(1.067,.452),(1.145,.443)],.01)
            for i in range(-4,5):
                a=i*.318
                v.ball(CREAM,.37*sin(a),-.33*cos(a),1.56-.12*cos(a),.164,.151,.142)
        else:
            turned(v,INK,0,0,[(.837,.409),(.935,.419)])
            v.box(HONEY,0,-.424,.897,.195,.045,.109,.015)
            for i in range(3):
                v.ball(CREAM,0,-.34,1.08+.136*i,.068,.066,.069)
            for s in [-1,1]:
                v.box(RED,.12*s,-.285,1.535,.19,.101,.326,.049,(0,-.54*s,0))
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
            v.rod(shirt,shoulder,elbow,.202,.169,16)
            v.ball(shirt,*shoulder,.39,.386,.38,16)
            v.ball(shirt,*elbow,.341,.325,.335,16)
            v.rod(skin,elbow,hand,.133,.108,16)
            v.ball(skin,*hand,.292,.287,.31,18)
            v.ball(skin,hand[0]-.072*s,hand[1]-.09,hand[2]+.061,.141,.129,.152)
        with v.place(.08*side if slip else 0,0,2.064,0,1,.116):
            head(v,skin,shirt,bun,pose if dancer else 'hold')
        instruments(v,kind)

def show(v,pose):
    import bpy
    bpy.ops.object.light_add(type='AREA', location=(2.5,-6,3.7))
    fill=bpy.context.object
    fill.rotation_euler=(-fill.location).to_track_quat('-Z','Y').to_euler()
    fill.data.size=5.0
    fill.data.energy=155
    if pose not in ['jump','slip','hold']:
        raise ValueError(pose)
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
    for x,tilt,shirt,skin,bun,kind in [
        (-4.52,.19,BLUE,'bf633a',False,'conga'),
        (-2.97,.073,TEAL,'995032',True,'bass'),
        (3.03,-.075,PINK,'b95836',False,'maracas'),
        (4.57,-.19,HONEY,'8d482f',True,'bongo')]:
        with v.place(x,.072,.325,tilt,.765):
            person(v,shirt,skin,bun,kind,pose)
    for s in [-1,1]:
        with v.place(s*1.003,-2.05,0,-s*.164,1.135):
            person(v,PINK if s==-1 else TEAL,'bf6237' if s==-1 else '93462d',
                   s==-1,'pair',pose)

