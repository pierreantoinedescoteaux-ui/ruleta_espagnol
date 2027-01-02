"""Eight-count salsa for the two plaza leads. Times are in beats, floor z=0."""
from math import sin, cos, pi, tau, sqrt
from mathutils import Vector
from cast import head
from wardrobe import LOOKS, dress, shirt


def ease(b, left, right):
    u=min(1,max(0,(b-left)/(right-left)))
    return u*u*(3-2*u)


def path(b, *keys):
    value=keys[0][1]
    for (lo,a),(hi,c) in zip(keys,keys[1:]):
        value+=(c-a)*ease(b,lo,hi)
    return value


class Swirl:
    """Adapt the wardrobe's lower ruffles to angular speed, leaving the waist pinned."""
    def __init__(self,v,lift):
        self.v,self.lift=v,lift
        self.ball=v.ball

    def rings(self,color,loops,n):
        if loops[0][0][2]<.97:
            def fly(x,y,z):
                w=min(1,max(0,(1.055-z)*1.55))*self.lift
                return x*(1+.28*w),y*(1+.29*w),z+.145*w
            loops=[[fly(*p) for p in loop] for loop in loops]
        self.v.rings(color,loops,n)


def sole(v,look,foot,yaw,side,pitch):
    with v.place(*foot,yaw+side*.20,1,pitch):
        v.ball('25162a',0,-.078,.07,.345,.511,.132,20)
        v.ball(look[5],0,-.088,.123,.343,.523,.206,20)
        if look[0]=='flounce':
            v.box(look[3],0,-.157,.20,.232,.071,.043,.018)


def leg(v,look,skin,hip,foot,yaw,side,seated,pitch=0):
    sole(v,look,foot,yaw,side,pitch)
    ankle=foot+Vector((0,0,.16))
    # A pole in front of the dancer keeps the knees bending towards the toes.
    axis=hip-ankle
    fwd=Vector((sin(yaw),-cos(yaw),.22+seated))
    bend=fwd-axis*fwd.dot(axis)/axis.length_squared
    knee=(hip+ankle)*.5 + bend.normalized()*sqrt(max(.002,.406**2-axis.length_squared*.25))
    bare=look[0]=='flounce'
    color=skin if bare else look[4]
    r=.119 if bare else .187
    v.rod(color,hip,knee,r*1.18,r,16)
    v.ball(color,*knee,2*r,2*r,2*r,16)
    v.rod(color,knee,ankle,r,r*.96,16)


def step(b,side,out,turn,fall):
    # Swing only between contacts. Opposed forward and back breaks on 1 and 5.
    far=side==out
    front=out if far else -out
    start=Vector((side*.27,.08*side,0))
    if far:
        # Compact back break, replace, outward flick and quick close.
        moves=[(0,.48,(side*.165,.39*front,0)),(.5,1,(side*.25,.01,0)),
               (1.5,2,(side*.42,-.338,.135)),(2,2.45,(side*.39,-.19,0)),
               (2.5,3,(side*.315,.045,0))]
    else:
        moves=[(.99,1.5,(side*.153,-.425,0)),(2.5,3,(side*.241,-.11,0)),(3,3.75,(side*.205,0,0))]
    if turn:
        # Compact pivot steps under the skirt. Each shoe lands before its mate moves.
        if far:
            moves.extend([(3.75,4.35,(.10,-.155,0)),(4.95,5.55,(-.185,.15,0)),
                          (6.25,7,(side*.265,-.085,0))])
        else:
            moves.extend([(4.35,4.95,(-.17,-.065,0)),(5.55,6.25,(.24,.08,0))])
    elif not fall:
        if far:
            moves.extend([(5,6,(side*.415,.09,0)),(6.45,7.25,(side*.27,-.08,0))])
        else:
            moves.extend([(4,5,(side*.11,-.32*front,0)),(6,6.45,(side*.255,.08,0))])
    elif out==1:
        if far:
            moves.extend([(3.75,4.65,(.49,-.54,.31)),(4.65,5.6,(.40,-.68,0))])
        else:
            moves.extend([(4.65,5.74,(-.36,-.61,0))])
    else:
        moves.append((4 if far else 5,5 if far else 6,(side*.31,.10*side,0)))
    for lo,hi,target in moves:
        if b<=lo:break
        end=Vector(target)
        if b<hi:
            u=(b-lo)/(hi-lo)
            return start.lerp(end,ease(u,0,1))+Vector((0,0,.115*sin(pi*u)**2))
        start=end
    return start


def arm(v,look,skin,s,hand,bend):
    shoulder=Vector((s*.341,0,1.503))
    elbow=(shoulder+hand)*.5+Vector((s*.114,-.094,bend))
    bare=look[0]=='flounce'
    c=skin if bare else look[2]
    r=.142 if bare else .194
    v.rod(c,shoulder,elbow,r,r*.86,16)
    v.ball(c,*shoulder,2*r,2*r,2*r,16)
    v.ball(skin if bare else look[3],*elbow,r*1.77,r*1.77,r*1.77,16)
    v.rod(skin,elbow,hand,.133,.108,16)
    v.ball(skin,*hand,.292,.287,.31,18)
    v.ball(skin,hand.x-.072*s,hand.y-.09,hand.z+.061,.141,.129,.152)


def dancers(v,cue,t,alternate=False,pulse=0):
    if cue not in ('turn','stumble'):
        raise ValueError(cue)
    b=min(1,max(0,t))*8
    miss=cue=='stumble'
    twirl=ease(b,3.38,6.24)
    flare=sin(pi*twirl)
    release=ease(b,2.32,3.44)-(0 if miss else ease(b,6.03,7.04))
    settle=ease(b,6.18,7.61)
    surprise=ease(b,3.72,4.52)*(1-settle) if miss else 0
    with v.place(0,-2.05,0,0,1.135):
        for out in (-1,1):
            lead=out<0
            look=LOOKS['festival' if lead else 'linen']
            skin='ce7847' if lead else 'ac5c37'
            spinning=lead and not miss
            seated=ease(b,4.5,5.69) if not lead and miss else 0
            beat=sin(pi*b)**2*(1-settle)
            sway=path(b,(0,0),(1,-.098),(2,-.02),(3,.078),(4,.04),
                      (5,.008),(6,.124),(7,-.035),(8,-.035))
            x=out*(.884+sway+.08*release)
            y=-out*.136*sin(pi*b/2)*(1-settle)+.125*seated
            accent=sin(pi*b/3)**2 if b<3 else 0
            x+=out*.081*sin(2*pi*b-.36)*accent
            base=.902-.06*beat-.071*ease(b,2.43,3)*(1-ease(b,3,3.66))
            pelvis=.037*pulse+base*(1-seated)+seated*(.231+.072*sin(pi*ease(b,5.68,6.37)))
            yaw=-out*(.167+.215*release+.088*sin(pi*b/2)*(1-settle))
            yaw+=out*.194*sin(2*pi*b+.31)*accent
            if spinning:yaw+=tau*twirl-.21*sin(pi*ease(b,2.36,3.48))
            if miss and not lead:yaw*=1-seated
            tilt=.046*beat+(.085*surprise if lead else -.28*surprise-.105*seated)
            for s in (-1,1):
                foot=step(b,s,out,spinning,miss)+Vector((out*.884,0,0))
                hip=Vector((x+s*.18*cos(yaw),y+s*.18*sin(yaw),pelvis))
                leg(v,look,skin,hip,foot,yaw,s,seated)
            with v.place(x,y,pelvis,yaw,1,tilt), v.place(0,0,-.90):
                v.rod(skin,(0,0,1.547),(0,0,1.94),.199,.213)
                if lead:
                    dress(Swirl(v,flare if spinning else 0),look,skin,'hold')
                else:
                    shirt(v,look,skin)
                    v.ball(look[4],0,.04,.91,.80,.68,.461,20)
                for s in (-1,1):
                    outer=s==out
                    # Invert the body transform for the shared handhold.
                    dx,dy,dz=out*.071-x,-.34-y,1.36+.118*beat-pelvis
                    front=-sin(yaw)*dx+cos(yaw)*dy
                    grip=Vector((cos(yaw)*dx+sin(yaw)*dy,front*cos(tilt)+dz*sin(tilt),
                                 .90-front*sin(tilt)+dz*cos(tilt)))
                    if outer:
                        hand=Vector((s*.832,-.263,1.34+.19*sin(pi*b/2)+.666*settle))
                    else:
                        hand=grip
                    if miss:
                        if lead:
                            target=(s*.58,-.573,1.73) if outer else (s*.82,-.275,1.165)
                        else:
                            target=(s*.86,-.18,1.69+.36*surprise)
                            if outer:
                                target=Vector(target).lerp(Vector((.622,-.40,1.988)),settle)
                            else:
                                target=Vector(target).lerp(Vector((-.672,.14,.887)),seated)
                    else:
                        target=(s*.827,-.23,1.432+.58*flare) if outer else (
                            s*.82,-.241,1.72+.407*sin(pi*ease(b,2.32,4.42)))
                    hand=hand.lerp(Vector(target),release)
                    if miss and lead:
                        # Look down at the slip. Then face front with a hand by her cheek.
                        react=ease(b,4.1,5.35)
                        face=ease(b,5.98,7.04)
                        if outer:
                            hand=hand.lerp(Vector((-.48,-.47,1.87)),react)
                            hand=hand.lerp(Vector((-.60,-.39,1.82) if not alternate else (-.75,-.3,1.72)),face)
                        else:
                            hand=hand.lerp(Vector((.526,-.454,1.33) if not alternate else (.757,-.38,1.64)),face)
                    if not miss and outer and alternate:
                        hand=hand.lerp(Vector((s*.68,-.24,1.16)),settle)
                    if outer:hand.z+=.133*pulse
                    arm(v,look,skin,s,hand,-.102 if hand.z>1.35 else .042)
                glance=-out*(.17+.30*release)*(1-settle)
                if spinning:glance+=.40*sin(tau*twirl)
                nod=.119+.045*beat-.225*surprise*(1 if lead else -1)
                expression='slip' if surprise>.36 else 'retry' if miss and seated else 'hold'
                if miss and lead:
                    audience=ease(b,5.94,7.08)
                    glance=glance*(1-audience)-yaw*audience
                    nod=nod*(1-audience)+(-.127+.151*sin(pi*audience))*audience
                    if b>=6.0:
                        expression='startled' if alternate or b<6.82 else 'shy'
                elif not miss and settle:
                    glance-=(yaw-(tau if spinning else 0))*settle
                    nod-=.307*settle+.067*pulse
                    if 7.05<=b<7.47:expression='jump'
                with v.place(0,0,2.064,glance,1,nod):
                    head(v,skin,look[2],lead,expression,look)



def solos(v,t,join=False):
    """Separate four-count shines. Periodic poses, shared clock optional."""
    # The last two counts of the second solo can close into the pair.
    # Work in model coordinates, with two separate foot plants and a
    # shared grip computed in each dancer's local frame.
    ujoin=(t-.5)*2 if join else 0
    blend=ease(ujoin,.04,.93)
    reach=ease(ujoin,.13,.94)
    phase=tau*t
    with v.place(0,-2.05,0,0,1.135):
        for out in (-1,1):
            lead=out<0
            look=LOOKS['festival' if lead else 'linen']
            skin='ce7847' if lead else 'ac5c37'
            p=phase if lead else phase+.27
            wave=sin(p)
            yaw=out*.37*sin(p-.74)+.135*sin(4*p)
            center=out*1.255
            x=center+.183*wave+.047*sin(4*p-.21)
            pelvis=.862+.059*cos(4*p-.43)
            tilt=.05*cos(2*p)*(1-blend)
            yaw=yaw*(1-blend)-out*.167*blend
            x=x*(1-blend)+out*.884*blend
            pelvis=pelvis*(1-blend)+.902*blend-.045*sin(pi*ujoin*2)**2
            for s in (-1,1):
                # Caleña-inspired toe, heel, kick and replace. Plant the
                # opposite leg while the free shoe changes edge on half beats.
                u=(p*2/pi+(2 if s>0 else 0))%4
                toe=sin(pi*u)**2 if u<1 else 0
                heel=sin(pi*(u-.5))**2 if .5<u<1.5 else 0
                kick=sin(pi*(u-1))**2 if 1<u<2 else 0
                pitch=.53*toe-.42*heel-.38*kick
                foot=Vector((center+s*(.223+.206*toe-.094*heel+.26*kick),
                             .04*s-.18*toe-.55*heel-.598*kick,
                             .157*toe+.074*heel+.289*kick))
                if join:
                    # Both inside feet step in, then outside feet collect.
                    inner=s!=out
                    shift=ease(ujoin,.01,.48) if inner else ease(ujoin,.49,.975)
                    if not inner:
                        plant=ease(ujoin,.0,.21)
                        foot=foot.lerp(Vector((center+s*.223,.04*s,0)),plant)
                        pitch*=1-plant
                    foot=foot.lerp(Vector((out*.884+s*.27,.08*s,0)),shift)
                    foot.z+=.119*sin(pi*shift)
                    pitch*=1-shift
                hip=Vector((x+s*.18*cos(yaw),s*.18*sin(yaw),pelvis))
                leg(v,look,skin,hip,foot,yaw+s*(.41*toe-.38*heel)*(1-blend),s,0,pitch)
            with v.place(x,0,pelvis,yaw,1,tilt),v.place(0,0,-.9):
                v.rod(skin,(0,0,1.547),(0,0,1.94),.199,.213)
                if lead:
                    dress(Swirl(v,(.61+.26*sin(2*p-.61))*(1-blend)),look,skin,'hold')
                else:
                    shirt(v,look,skin)
                    v.ball(look[4],0,.04,.91,.80,.68,.461,20)
                for s in (-1,1):
                    if lead:
                        hand=Vector((s*(.779+.069*cos(p)),-.25,1.578+.529*s*cos(p)))
                    else:
                        hand=Vector((s*(.543+.228*s*wave),-.51,1.385+.277*s*wave+.13*sin(2*p)))
                    if join:
                        if s==out:
                            goal=Vector((s*.832,-.263,1.34))
                        else:
                            dx=out*(.071-.884)
                            angle=-out*.167
                            goal=Vector((cos(angle)*dx-.34*sin(angle),-sin(angle)*dx-.34*cos(angle),1.358))
                        hand=hand.lerp(goal,reach)
                        hand.z+=.105*sin(pi*reach)
                    arm(v,look,skin,s,hand,-.15*(1-reach)+.042*reach)
                with v.place(0,0,2.064,(-.47*yaw+.13*wave)*(1-blend)-out*.17*blend,1,.119+.066*sin(2*p)*(1-blend)):
                    head(v,skin,look[2],lead,'hold',look)
