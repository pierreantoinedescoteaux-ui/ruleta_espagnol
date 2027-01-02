"""One bar of the classic Sprint. Step 0..7 marks its eighth-note grid."""
from math import tau, sin, cos, exp
from cast import head, instruments, jacket, limb, LOOKS, HONEY, RED


def strike(step, moments, span=.29):
    return max(exp(-(((step-hit+4)%8-4)/span)**2) for hit in moments)


def band(v,step,rest=0,joy=0,pulse=0):
    for index,(x,tilt,skin,lead,kind) in enumerate([
        (-4.52,.19,'f8c498',False,'conga'),
        (-2.97,.073,'603527',True,'bass'),
        (3.03,-.075,'dc8852',False,'maracas'),
        (4.57,-.19,'754032',True,'bongo')]):
        with v.place(x,.072,.325,tilt,.765):
            play(v,skin,lead,kind,step,index,rest,joy,pulse)


def play(v,skin,lead,kind,step,index,rest,joy,pulse):
    look=LOOKS[kind]
    shirt=look[2]
    # In the landing take the hands settle first, then eyes follow the pair.
    r=max(0,min(1,rest*1.22-index*.065))
    r=r*r*(3-2*r)
    phase=tau*step/8
    lean=sin(phase+.64*index)
    beat=cos(phase*4-.35*index)
    lean*=1-joy
    beat=beat*(1-joy)-pulse
    shift=.081*lean
    for s in [-1,1]:
        limb(v,look,s,(s*.22,0,0),s*.177+shift)
    with v.place(shift,0,-.028*beat,.11*lean):
        v.rod(skin,(0,0,1.547),(0,0,1.94),.199,.213)
        jacket(v,look,skin)
        gaze=(.58 if index<2 else -.62)*r
        gaze+=.15*sin(phase+.39*index)*(1-joy)-[.19,.073,-.075,-.19][index]*joy
        with v.place(.05*lean,0,2.064,gaze,1,.116+.105*beat-.19*r-.436*joy):
            head(v,skin,shirt,lead,('slip' if index%2 else 'shy') if r>.29 else 'hold',look)
    # The drums stay on the deck. Hands drop onto the corresponding head
    # at a scheduled strike. Bass strings and shaker stems move with the grips.
    if kind in ('conga','bongo'):
        instruments(v,kind)
    for s in [-1,1]:
        shoulder=(s*.33+shift,.03*s*lean,1.503-.028*beat)
        if kind=='bass':
            accent=strike(step,[3,6],.37)
            fret=.52+.12*sin(phase-.3)
            hand=(fret,-.78,fret*1.11+1.10) if s>0 else (-.275+.185*accent,-.932,1.04+.14*accent)
            e=(s*.65+shift,-.235,1.25+.12*accent)
        elif kind=='maracas':
            reach=s*cos(phase*4)
            hand=(s*(.72+.09*lean)+shift,-.48,1.45+.246*reach-.23*r+joy*(.28+.08*pulse-.246*reach))
            end=(hand[0]+s*(.10+.165*sin(phase*4-.24)),-.54,hand[2]+.447)
            v.rod(HONEY,hand,end,.047)
            v.ball(RED,*end,.329,.339,.472,20)
            v.ball(HONEY,*end,.338,.348,.128,20)
            e=(s*.65+shift,-.14,1.29+.101*reach)
        else:
            conga=kind=='conga'
            hits=([0,6] if s<0 else [2,7]) if conga else ([1] if s<0 else [4])
            drop=strike(step,hits,.35)
            wind=strike(step,[(h-.56)%8 for h in hits],.46)
            hand=(s*(.214 if conga else .316),-.749+.105*wind,
                  1.77-.13*r-.145*drop+.21*wind+.032*sin(phase*2+s)*(1-drop))
            e=(s*(.63+.06*wind)+shift,-.186,1.385+.19*wind-.114*drop)
        if joy and kind!='maracas' and s==(-1 if index<2 else 1):
            def lift(a,b):
                return tuple(x+(y-x)*joy for x,y in zip(a,b))
            hand=lift(hand,(s*.81,-.32,2.24+.112*pulse))
            e=lift(e,(s*.71,-.19,1.79+.048*pulse))
        v.rod(shirt,shoulder,e,.202,.169,16)
        v.ball(shirt,*shoulder,.39,.386,.38,16)
        v.ball(look[3],*e,.341,.325,.335,16)
        v.rod(skin,e,hand,.133,.108,16)
        v.ball(skin,*hand,.292,.287,.31,18)
        v.ball(skin,hand[0]-.072*s,hand[1]-.09,hand[2]+.061,.141,.129,.152)
    if kind=='bass':
        instruments(v,kind)
