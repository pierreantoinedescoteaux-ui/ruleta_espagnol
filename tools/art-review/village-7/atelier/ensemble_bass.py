"""Independent poses for the Orquesta rhythm section. Each cycle is 32 cells."""
from math import cos, sin, tau, pi
from mathutils import Vector, Matrix
from cast import LOOKS, head, instruments, jacket, limb, HONEY, RED


def ease(t,start,end):
    x=max(0,min(1,(t-start)/(end-start)))
    return x*x*(3-2*x)


def percussion(v,kind,frame,joy=False,pulse=0,rest=False):
    drum=kind=='conga'
    skin='f8c498' if drum else 'a7522d'
    look=LOOKS[kind]
    phase=tau*frame/32
    active=not (joy or rest)
    lean=.068*sin(phase)*active
    yaw=.114*sin(phase)*active
    for s in (-1,1):
        limb(v,look,s,(s*.22,0,0),s*.177+lean)
    with v.place(lean,0,.032*pulse,yaw):
        v.rod(skin,(0,0,1.547),(0,0,1.94),.199,.213)
        jacket(v,look,skin)
        with v.place(.025*sin(phase)*active,0,2.064,.116*cos(phase)*active,
                     1,.131+.053*cos(phase)*active-.319*joy):
            head(v,skin,look[2],False,'hold',look)
    if drum:
        instruments(v,'conga')
    for s in (-1,1):
        shoulder=(s*.33+lean,s*.33*yaw,1.503+.032*pulse)
        if drum:
            # Left and right contact at 0 and 16. Raise the wrist outwards
            # on preparation so it stays clear of the face, then land flat.
            age=(frame-(16 if s>0 else 0))%32
            lift=.224*ease(age,0,6)+.334*ease(age,10,24)-.558*ease(age,24,32)
            if rest:lift=.009
            if joy:lift=.195
            hand=(s*(.211+.81*lift),-.739+.10*lift,1.635+lift)
            elbow=(s*(.596+.133*lift)+lean,-.216,1.324+.408*lift)
            if joy and s<0:
                hand=(-.802,-.32,2.24+.112*pulse)
                elbow=(-.7,-.19,1.79+.048*pulse)
        else:
            # Opposed shaker reversals at 0 and 16. Pivot each stem about
            # the grip, keeping both red heads inside the 71px player slot.
            swing=s*cos(phase)*active
            hand=(s*(.693+.032*swing)+lean,-.466,
                  1.373+.329*swing-.202*rest+.369*joy+.084*pulse)
            elbow=(s*.538+lean,-.159,1.251+.167*swing-.127*rest+.213*joy)
            tilt=.132+.106*swing
            tip=(hand[0]+s*.442*sin(tilt),hand[1]-.046,hand[2]+.442*cos(tilt))
            v.rod(HONEY,hand,tip,.049)
            v.ball(RED,*tip,.349,.342,.465,20)
            v.ball(HONEY,*tip,.353,.346,.123,20)
        v.rod(look[2],shoulder,elbow,.202,.169,16)
        v.ball(look[2],*shoulder,.39,.386,.38,16)
        v.ball(look[3],*elbow,.341,.325,.335,16)
        v.rod(skin,elbow,hand,.133,.108,16)
        v.ball(skin,*hand,.292,.287,.31,18)
        v.ball(skin,hand[0]-.072*s,hand[1]-.09,hand[2]+.061,.141,.129,.152)


def bassist(v,skin,frame,joy=0,pulse=0,rest=False):
    look=LOOKS['bass']
    phase=tau*frame/32
    active=not (joy or rest)
    # One continuous pluck. At cell 16 the palm crosses the strings.
    # Keep the feet planted: the audio may ask for two notes a second.
    sweep=(ease(frame,0,11)-2*ease(frame,11,21)+ease(frame,21,32))*active
    sway=active*sin(phase)
    shift=.044*sway
    rise=.091*pulse
    for s in (-1,1):
        limb(v,look,s,(s*.284,-.095*s,0),s*.175+shift)
    with v.place(shift,0,rise,.052*sway):
        v.rod(skin,(0,0,1.547),(0,0,1.94),.199,.213)
        jacket(v,look,skin)
        with v.place(.021*sway,0,2.064,.103+.065*sway,
                     1,.082-.043*sweep-.235*joy):
            head(v,skin,look[2],True,'hold',look)
    turn=-.042*sweep-.044*joy
    offset=Vector((-.043-.85*turn+.018*sway,0,1.04+.71*rise-.067*rest))
    rotation=Matrix.Rotation(turn,3,'Y')
    def joint(p):
        return offset+rotation@(Vector(p)-Vector((0,0,1.04)))
    with v.place(*offset,pi/2,1,turn),v.place(0,0,-1.04,-pi/2):
        instruments(v,'bass')
    fret=.512-.181*cos(phase)*active+.11*joy
    fingering=joint((fret,-.808,1.095+1.104*fret))
    pluck=joint((-.133-.264*sweep,-1.026,1.081+.312*sweep-.083*rest))
    if joy:
        pluck=Vector((-.711,-.27,2.237+.173*pulse))
    for s,hand in [(-1,pluck),(1,fingering)]:
        shoulder=Vector((s*.333+shift,s*.054*sway,1.503+rise))
        if s<0:
            elbow=Vector((-.706+.019*sway-.061*sweep,-.51,1.263+.231*sweep+.499*joy))
        else:
            elbow=Vector((.702+.041*sway,-.21,1.205+.39*(fret-.36)+rise))
        v.rod(look[2],shoulder,elbow,.199,.155,16)
        v.ball(look[2],*shoulder,.389,.379,.38,16)
        v.ball(look[3],*elbow,.32,.32,.33,16)
        v.rod(skin,elbow,hand,.133,.107,16)
        v.rod('fff2bf' if s<0 else 'ffb618',elbow.lerp(hand,.46),elbow.lerp(hand,.78),.15,.149,16)
        v.ball(skin,*hand,.319,.294,.324,18)
        v.ball(skin,hand.x-.077*s,hand.y-.096,hand.z+.074,.155,.137,.17,16)
    for dx in (-.079,0,.079):
        finger=joint((fret+dx,-.872,1.13+1.104*(fret+dx)))
        v.ball(skin,*finger,.105,.123,.171,14)
