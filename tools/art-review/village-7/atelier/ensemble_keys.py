"""Right-wing alternatives for the existing Sprint musicians, one 8-step loop."""
from math import sin, cos, tau
from mathutils import Vector, Matrix
from ensemble import play, strike
from cast import head, jacket, limb, LOOKS

NAVY, TURQUOISE, CORAL = '151631','007f89','e52d35'
BRASS, SUN, SHADE = 'ffac14','ffe577','bb5712'


def keyboard(v,touches):
    # An X stand with rubber feet. The slightly raked key bed faces the audience.
    for s in (-1,1):
        v.rod(NAVY,(-s*.68,-.75+.057*s,.064),(s*.68,-.75+.057*s,.907),.058)
        v.rod(NAVY,(s*.68,-1.08,.067),(s*.68,-.43,.067),.065)
        v.rod(TURQUOISE,(s*.68,-1.12,.067),(s*.68,-1.01,.067),.074)
    v.rod(BRASS,(0,-.87,.49),(0,-.65,.49),.095)
    with v.place(0,-.809,1.027,0,1,.127):
        v.box(NAVY,0,0,-.038,2.129,.771,.236,.067)
        v.box(TURQUOISE,0,-.377,-.056,2.056,.06,.131,.025)
        v.box(SUN,0,-.406,-.013,1.941,.022,.032,.009)
        v.box(CORAL,0,.286,.092,2.071,.18,.18,.041)
        for s in (-1,1):
            v.box(CORAL,s*1.006,-.031,.04,.127,.715,.22,.046)
            for j in range(3):
                v.ball(SUN,s*(.708+j*.083),.258,.184,.056,.069,.068)
        for i in range(14):
            down=touches.get(i,0)
            v.box('fff7df',(i-6.5)*.132,-.084,.112-.041*down,.124,.61,.116,.013)
            if i%7 in (0,1,3,4,5):
                v.box(NAVY,(i-6)*.132,.006,.208,.077,.314,.098,.013)


def trumpet(v,valves):
    # Mouthpiece at the local origin, bell pointing along negative Y.
    v.rod('eee4d2',(0,.036,0),(0,-.164,0),.101,.049,20)
    v.rod(BRASS,(0,-.127,0),(0,-1.015,0),.05,.064,18)
    v.line(BRASS,[(0,-1.015,0),(0,-1.129,-.046),(0,-1.161,-.171),
                  (0,-1.108,-.269),(0,-1.021,-.298),(0,-.38,-.298),
                  (0,-.261,-.26),(0,-.222,-.153),(0,-.28,-.085),
                  (0,-.418,-.062)],.044)
    for i in range(3):
        y=-.485-i*.171
        top=.143-.071*valves[i]
        v.rod(BRASS,(0,y,-.291),(0,y,.051),.073,n=16)
        v.rod('fff1d9',(0,y,.045),(0,y,top),.036)
        v.rod(SUN,(0,y,top),(0,y,top+.041),.079,n=18)
        v.rod(SHADE,(0,y,-.342),(0,y,-.296),.075)
    def tube(c,section):
        v.rings(c,[[(r*cos(a),-d,r*sin(a)+.018)
                    for a in (tau*i/32 for i in range(32))] for d,r in section],32,caps=False)
    tube(BRASS,[(.88,.066),(1.115,.091),(1.235,.121),(1.354,.181),(1.467,.292),(1.51,.378)])
    tube(SUN,[(1.49,.353),(1.514,.386),(1.55,.393),(1.572,.354)])
    tube(SHADE,[(1.572,.354),(1.487,.283),(1.398,.225)])
    v.rod('662914',(0,-1.381,.018),(0,-1.404,.018),.226,n=32)
    for c in (BRASS,SUN,SHADE):
        v.colors[c].metallic=.43
        v.colors[c].roughness=.235


def musician(v,index,skin,step,joy,silent):
    piano=index==2
    look=LOOKS['maracas' if piano else 'bongo']
    rest=float(silent) if not piano else 0
    active=0 if joy else 1-rest
    phase=tau*step/8
    lean=sin(phase+.64*index)*active
    beat=cos(phase*4-.35*index)*active
    shift=.078*lean
    hit=strike(step,[0,1,4,5],.56)*active
    body=.103*lean if piano else .488+.079*lean
    if joy:body=.075 if piano else .19
    body+=(.19-body)*rest
    for s in (-1,1):
        limb(v,look,s,(s*.22,0,0),s*.177+shift)
    with v.place(shift,0,-.03*beat,body):
        v.rod(skin,(0,0,1.547),(0,0,1.94),.199,.213)
        jacket(v,look,skin)
        gaze=.148*sin(phase+.39*index)*active if piano else .21*active
        with v.place(.043*lean,0,2.064,gaze,1,.11+.083*beat-.149*joy if piano else .078-.048*hit-.118*joy):
            head(v,skin,look[2],not piano,'hold',look)
    hands={}
    if piano:
        touches={}
        for s in (-1,1):
            hits=[1,5] if s<0 else [3,7]
            drop=strike(step,hits,.398)*active
            wind=strike(step,[(h-.50)%8 for h in hits],.447)*active
            key=(3 if s<0 else 10)+round(1.34*sin(phase+.75*s))
            touches[key]=drop
            x=.132*(key-6.5)
            hand=(x,-.925,1.467+.101*wind-.193*drop)
            if joy and s==1:hand=(.817,-.33,2.14)
            hands[s]=(hand,(s*.64+shift,-.328,1.372+.148*wind+.38*(joy and s==1)))
        keyboard(v,touches)
    else:
        azimuth=.865+.111*lean
        tilt=.117-.148*hit+.034*beat
        mouth=(shift+.043*lean+.516*sin(body+.21),-.516*cos(body+.21),1.849-.03*beat+.027*hit)
        if joy or rest:
            amount=1 if joy else rest
            mouth=Vector(mouth).lerp(Vector((.06,-.588,1.486 if joy else 1.35)),amount)
            tilt+=((.633 if joy else .764)-tilt)*amount
            azimuth+=(.991-azimuth)*amount
        valves=[strike(step,h,.36)*active for h in ([0,4],[1,5],[0,5])]
        with v.place(*mouth,azimuth,1,tilt):
            trumpet(v,valves)
        matrix=Matrix.Rotation(azimuth,3,'Z') @ Matrix.Rotation(tilt,3,'X')
        for s in (-1,1):
            offset=(-.136,-.552,-.203) if s<0 else (.114,-.657,.012-.047*hit)
            hand=Vector(mouth)+matrix@Vector(offset)
            e=(s*.514+.197+shift,-.217,1.21+.085*hit)
            if joy and s<0:
                hand=(-.538,-.227,2.251)
                e=(-.489,-.214,1.762)
            hands[s]=(hand,e)
    for s,(hand,e) in hands.items():
        shoulder=(s*.33*cos(body)+shift,s*.33*sin(body),1.503-.03*beat)
        v.rod(look[2],shoulder,e,.202,.169,16)
        v.ball(look[2],*shoulder,.39,.386,.38,16)
        v.ball(look[3],*e,.341,.325,.335,16)
        v.rod(skin,e,hand,.129,.107,16)
        v.ball(skin,*hand,.276,.274,.251,18)
        if piano and not (joy and s==1):
            for finger in range(-1,2):
                v.ball(skin,hand[0]+finger*.074,hand[1]-.115,hand[2]-.055,.093,.169,.122)
        else:
            v.ball(skin,hand[0]-.072*s,hand[1]-.09,hand[2]+.061,.141,.129,.152)


def band(v,step,joy=False,silent=False):
    for index,(x,tilt,skin,lead,kind) in enumerate([
        (-4.52,.19,'f8c498',False,'conga'),
        (-2.97,.073,'603527',True,'bass'),
        (3.03,-.075,'dc8852',False,'maracas'),
        (4.57,-.19,'754032',True,'bongo')]):
        with v.place(x,.072,.325,tilt,.765):
            if index<2:
                play(v,skin,lead,kind,step,index,0,joy,0)
            else:
                musician(v,index,skin,step,joy,silent)
