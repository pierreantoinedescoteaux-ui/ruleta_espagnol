"""Blender 4.3. Reuse the home village studio. From the project root run
blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/render-postcards.py -- salento
Choose salento, medellin, cartagena or velitas. Append preview for a small test.
"""
import runpy
from pathlib import Path
import sys

studio = runpy.run_path(str(Path(__file__).with_name('render-rumbo.py')))
globals().update({key:value for key,value in studio.items() if not key.startswith('_')})


def gradient(bottom, middle, top):
    nodes = colors['87dfff'].node_tree.nodes
    ramp = next(n for n in nodes if n.type=='VALTORGB')
    for stop,c in zip(ramp.color_ramp.elements,[bottom,middle,top]):
        stop.color=linear(c)


def glow(c,power):
    mat = colors[c]
    mat.use_nodes=True
    bs=mat.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Emission Color'].default_value=linear(c)
    bs.inputs['Emission Strength'].default_value=power


def jeep():
    # The climbing jeeps of the coffee region, ready for a coffee harvest.
    with place(1.08,-3.74,ground(-3.74)+.08,-.73,1.34):
        for side in (-1,1):
            for i in (-1,1):
                for edge,r,c in [(.794,.397,ink),(.81,.242,cream),(.828,.143,red),(.84,.075,'bed5d6')]:
                    rod(c,(i*.94,side*.55,.4),(i*.94,side*edge,.4),r,n=28)
                box(red,i*.94,.58*side,.86,1.07,.54,.125,.044)
            box(red,.04,.61*side,.68,.91,.18,.47)
            box(cream,.03,.67*side,.509,.98,.33,.091)
            ball(yellow,0,.71*side,.71,.214,.04,.214,20)
            box(red,-1,.547*side,.989,1,.154,.54)
            for z in (1.28,1.45):
                box('a74d24',-.967,.572*side,z,1.08,.07,.108,.018)
            for x in (-1.4,-.55):
                box(wood,x,.6*side,1.29,.091,.094,.58,.012)
        box(red,0,0,.626,2.91,1.25,.63,.083)
        box('f63128',1.006,0,.967,1.07,1.226,.49,.082)
        box(cream,1.586,0,.47,.17,1.74,.137)
        box(ink,1.543,0,.884,.06,.76,.479)
        for i in range(-3,4):
            box(red,1.58,i*.103,.885,.05,.054,.43,.019)
        for s in (-1,1):
            rod(cream,(1.51,s*.493,.973),(1.59,s*.493,.973),.102,n=20)
            rod(yellow,(1.49,s*.635,.87),(1.55,s*.635,.87),.073)
            box(red,.415,s*.317,1.5,.12,.666,.85,.03,(0,-.18,0))
            box('68dbeb',.463,s*.313,1.51,.129,.54,.645,.021,(0,-.18,0))
            box(cream,.571,s*.304,1.51,.041,.05,.65,.011,(.39,-.18,0))
            box(wood,-.36,s*.32,1.12,.264,.45,.62)
            rod(ink,(-.432,s*.58,1.17),(-.484,s*.58,1.91),.033)
        box(cream,-.096,0,1.929,1.066,1.48,.15,.068)
        rod(ink,(-1.42,0,.97),(-1.78,0,.97),.401,n=24)
        for x,y,z in [(-.76,-.263,1.567),(-.86,.214,1.51),(-1.2,-.15,1.486),(-1,0,1.943)]:
            ball('dda453',x,y,z,.55,.58,.805,18)
            rod('ffc273',(x,y,z+.269),(x,y,z+.49),.075,.165)
            rod(wood,(x,y,z+.325),(x,y,z+.376),.113)


def salento():
    highlands()
    gradient('ffeeb8','9cedf5','26b5ed')
    valley()
    hillside()
    for x,y,w in [(-7,4.1,1.1),(-4.67,5.63,.78),(4.66,5.12,.83),(8.18,3,1.21)]:
        ball('76d040',x,y,.74,5.8*w,4.79*w,3.3*w,32)
    for x,y,h,l in [(-10,2,6.23,.38),(-8.22,2.8,7.63,.39),(-6.81,3.2,5.61,-.45),
                    (-4.41,4.96,4.1,-.31),(-2.33,5.66,3.19,.2),(3.5,4.3,5.4,.12),
                    (6.65,4.18,6.77,-.25),(7.36,3.8,5.62,.4),(10,.56,6.8,-.4)]:
        palm(x,y,.53,h,l,.96)
    for j in range(4):
        for k in range(11):
            x=4.66+(k-5)*.456
            y=4.9-j*.82+.22*sin(k*.65)
            h=.74+1.997*max(0,1-((x-4.66)/3.509)**2-((y-5.12)/2.899)**2)**.5
            ball(pick(['1c9448','21963e','0a7f39']),x,y,h,.54,.49,.489)
    house(.43,3.7,.791,cream,blue,.16,1)
    house(-3.89,-.1,1.48,cream,teal,.21,2,True)
    with place(-3.87,-1.73,4.46,.23):
        rod(wood,(0,0,-1),(0,0,.04),.071)
        ball('feab1b',0,0,0,2,.94,.19,24)
        rod(cream,(0,0,.072),(0,0,.855),.48,.73,32)
        rod('63261c',(0,0,.855),(0,0,.866),.61,n=32)
        rod('e23133',(0,0,.47),(0,0,.599),.627,.673,32)
        line(cream,[(.664+.309*cos(i*pi/20),0,.526+.26*sin(i*pi/20)) for i in range(-12,12)],.094)
    bridge()
    jeep()
    for i in range(4):
        for j in range(8):
            x=3.49+j*.85+i*.18
            y=-1.48-i*.994+j*.212
            z=ground(y)
            bush(x,y,z,1.14)
            for k in range(5):
                a=tau*k/5
                leaf(pick(leaves[:2]),x,y,z+.72,.63,.19,.28,.45,a)
                ball(pick([red,coral,'ee2543']),x+.31*cos(a),y+.31*sin(a),z+.64,.21,.22,.23)
    gardens()
    for x,y in [(-1.57,-3.94),(4.92,-4.67),(6.61,-4.59)]:
        with place(x,y,ground(y)):
            rod('cb6316',(0,0,0),(0,0,.984),.54,.72,24)
            for i in range(6):
                r=.58+i*.028
                rod('ffb326',(0,0,.2+i*.158),(0,0,.272+i*.158),r,r+.01,24)
            for i in range(88):
                a=rnd(0,tau)
                r=rnd(.045,.598)
                ball(pick([red,coral,'e21734','b31542']),r*cos(a),r*sin(a),1.225-.35*r,.215,.211,.214)


def runner():
    # Forward left foot on the boardwalk, opposite arm leads.
    with place(1.11,-3.12,ground(-3.12)+.057,.32,1.32):
        skin,hair='c66036','341b2f'
        def limb(c,a,b,r):
            rod(c,a,b,r,n=16)
            ball(c,*b,2*r,2*r,2*r,16)
        for i,foot,knee,elbow,hand in [
                (1,(.237,-.53,.216),(.211,-.379,.681),(.572,.219,1.28),(.717,-.13,1.13)),
                (-1,(-.212,.813,.545),(-.19,.23,.58),(-.553,-.294,1.28),(-.396,-.63,1.551))]:
            hip=(i*.188,.01,.923)
            limb(skin,hip,knee,.136)
            limb(skin,knee,foot,.122)
            limb(ink,hip,Vector(hip).lerp(Vector(knee),.35),.174)
            rod(cream,foot,Vector(foot).lerp(Vector(knee),.39),.134)
            with place(*foot,0):
                ball(cream,0,-.104,-.148,.381,.589,.189)
                ball(red,0,-.114,-.035,.375,.57,.315)
                for j in range(2):
                    box(yellow,0,-.202-j*.08,.092-j*.026,.18,.042,.048,.013)
            shoulder=(.283*i,-.09,1.604)
            limb(skin,shoulder,elbow,.13)
            limb(skin,elbow,hand,.106)
            ball(skin,*hand,.287,.302,.29,16)
            limb(teal,shoulder,Vector(shoulder).lerp(Vector(elbow),.44),.167)
            rod(yellow,Vector(hand).lerp(Vector(elbow),.34),Vector(hand).lerp(Vector(elbow),.53),.127)
        ball(ink,0,0,1,.733,.626,.465,24)
        ball(teal,0,-.086,1.419,.872,.72,.958,24)
        box(cream,0,-.433,1.39,.51,.056,.323)
        for x in (-.085,.074):
            box(ink,x,-.468,1.39,.064,.028,.21,.01)
        with place(0,-.163,2.228,tilt_head=-.38), place(0,.163,-2.228):

            ball(skin,0,-.163,2.228,1.124,1.038,1.126,32)
            for side in (-1,1):
                ball(skin,side*.544,-.158,2.14,.184,.205,.263)
                ball(hair,side*.228,-.645,2.217,.096,.076,.151,16)
            line(hair,[(i*.024,-.642,2.027+i*i*.0016) for i in range(-5,6)],.021)
            ball(hair,0,.005,2.468,1.198,1.043,.99,24)
            for i in range(14):
                a=tau*i/14
                ball(hair,.468*cos(a),.49*sin(a)-.037,2.52+.169*cos(3*a),.445,.442,.456,16)
            ball(hair,-.02,.433,2.995,.768,.736,.724,24)
            rod(yellow,(0,-.1,2.401),(0,-.1,2.586),.624,.632,40)
            ball(yellow,.011,-.584,2.436,1.14,1.022,.121,28)


def medellin():
    highlands()
    gradient('ffd693','ffaf86','5488df')
    # Homes step up the valley behind an outdoor athletics track.
    band(lambda y:0,lambda y:37,grass,0)
    for k in range(3):
        for i in range(-6,7):
            x=i*1.84+.89*(k%2)
            y=7.2-k*1.7
            z=(.17+abs(x)*.126)*(1.86-k*.7)
            box('468954',x,y,z/2,1.95,1.84,z,.07)
            house(x,y,rnd(.538,.64),pick(['c75430','d54e23','f67537','ec8646','ffd158']),pick([cream,sea,'ffcc30']),rnd(-.23,.23),pick([2,2,1]),z=z)
    for i in (-1,1):
        for j in range(4):
            if i==1 and j<2:continue
            x=i*(1.48+j*1.84)
            y=2.25+rnd(0,.78)
            h=rnd(1.68,2.51)
            house(x,y,.742,pick([cream,'ffdd32',sea,'fddfa2',pink]),pick([teal,red,berry,blue]),rnd(-.26,.26),2)
            tree(x+.87,y-.51,ground(y),h)
    course=lambda y:1.51+(.044*(y+4)**2 if y>-4 else -.178*(y+4)**2)
    for w,c,r in [(6.2,cream,0),(5.85,'fa5d36',.01),(5.43,cream,.02),(5.32,'fe6043',.03),(3.57,cream,.04),(3.46,'fa6448',.05)]:
        band(course,lambda y:w,c,.01+r)
    with place(-4.466,-.744,.211,.246,1.31):
        box('00bdb2',0,0,1.166,3.87,2.31,2.403,.112)
        box('ffecb7',0,0,2.342,4.032,2.46,.312,.064)
        for x in (-1.158,0,1.158):
            box(ink,x,-1.171,.918,1.024,.114,1.836,.044)
            for j in (-1,1):
                box('81e8f6',x+j*.233,-1.242,.987,.404,.036,1.515,.012)
                box(cream,x+j*.233,-1.269,1.314,.043,.04,.453,.007,(0,.435,0))
            box('ffc022',x,-1.197,1.907,1.019,.132,.158,.024)
        rod(ink,(-1.2,0,3.083),(1.2,0,3.083),.132,n=20)
        for i in (-1,1):
            for x,r,c in [(.8,.588,red),(1.06,.523,berry),(1.33,.348,ink)]:
                rod(c,(i*(x-.13),0,3.083),(i*(x+.13),0,3.083),r,n=32)
    for x,y,h in [(-9,-1,5.4),(-7.65,-2,4.11),(6.8,-1.1,4.62),(9,-2.8,6.07),(-1.1,.67,3.71)]:
        palm(x,y,ground(y),h,.13*x,1.52)
    for i in range(54):
        y=rnd(-6,2.46)
        x=course(y)+pick([-1,1])*rnd(3.61,7.61)
        bush(x,y,ground(y),rnd(.56,1.38))
    for x,y in [(-2.65,-3.4),(-3.7,-3.6),(5.1,-3.28),(6.3,-2.9),(-1.8,-4.8)]:
        bouquet(x,y,1.136)
    for x in (-10,-8,-6,-4,-2,4,6,8,10):
        bouquet(x,-6.75,2.45)
    with place(*screen(0,.21,-6.98)):
        cable()
    runner()




def sailboat(x,y,z,angle,size,color):
    with place(x,y,z,angle,size):
        for c,a,b,w,t in [(blue,0,.28,.68,.932),(cream,.28,.43,.932,1),(color,.43,.59,1,1.04)]:
            rings(c,[[(r*1.55*cos(tau*j/30),.674*r*sin(tau*j/30),h) for j in range(30)]
                     for h,r in [(a,w),(b,t)]],30)
        rod(wood,(0,0,.58),(0,0,3.89),.052)
        for i in (-1,1):
            for k in range(8):
                def point(t,j):
                    return (.086*i+i*(1-t)*1.266*j,-.18*sin(pi*j)*(1-t),.768+t*(2.811 if i==1 else 2.29))
                mesh(color if i<0 and k in (2,3,6) else cream,
                     [point(t/8,j/8) for t in (k,k+1) for j in range(9)],
                     [(j,j+1,j+10,j+9) for j in range(8)])
        mesh(red,[(0,0,3.92),(.815,0,3.74),(0,0,3.56)],[(0,1,2)])


def cartagena():
    sky()
    gradient('fffbd3','93f3ff','228ced')
    for x,v,w in [(-9,7.55,5.4),(-4.5,6.42,2.23),(5.36,6.68,3.51),(10,7.8,5.35)]:
        cloud(x,v,w)
    # The bay and the ramparts, a view imagined from the water.
    for c,y,d in [('0096c6',8,12),('00c0cc',-2,8),('0ed6d3',-9,6)]:
        box(c,0,y,-.126,31,d,.22,.0)
    for i in range(264):
        x,y=rnd(-12,12),rnd(-9,12)
        ball(pick(['74edf6','b1fff5','5bbcea']),x,y,.001,rnd(.16,.953),.082,.019,8)
    for i in range(13):
        x=i*.76-1.89
        h=rnd(.91,2.115)
        box(pick(['6fc5db','9cd3e4','b3edeb']),x,10,h*.5,.634,.783,h)
        box('bcf0fb',x,10,h,.553,.698,.19)
    sailboat(7.56,6,0,-.42,.53,coral)
    sailboat(5.62,3,0,.1,.731,yellow)
    with place(-4,1.72,0,-.048):
        box('e8a455',-1,.76,.564,15.54,9,1.148,.29)
        for j in range(2):
            for i in range(-8,6):
                box(pick(['df9643','ffb451','f8bf69']),i+j*.49,-3.724,.243+j*.495,.995,.256,.492,.038)
        box('ffdc82',-1,.76,1.091,15.54,9.107,.195,.09)
        for x,y,size,c,trim,a in [(-5,-.89,1.379,'ffca23','276aa7',.12),(-2.11,-1.4,1.14,'ff6180',cream,.04),
                                  (-.53,2.09,1.38,cream,red,.11),(2,2.49,1.26,'e9405a',cream,.15),
                                  (4.79,2.81,1.17,sea,cream,-.28),(4.88,-.39,.884,yellow,berry,-.11)]:
            house(x,y,size,c,trim,a,z=1.17)
        with place(1.61,-1.73,.865,.15):
            tower(0,0,1.015)
        for x in [-4.48,-3.64,-2.95,-1.41,3.21,5.86]:
            palm(x,-2.88,1.19,rnd(1.87,2.84),.32,.91)
            bush(x,-2.88,1.26,1.08)
        for x in [-5.7,-4.66,-2.31,-1.53,-.92,3.27,4.71]:
            for i in range(31):
                ball(pick([pink,berry,'d81483']),x+rnd(-.62,.62),-2.956,2.785+rnd(-.36,.21),.255,.32,.285)
    sailboat(2.144,-4.26,.013,-.32,1.332,'ff3d36')
    for x,y in [(-9.83,-4.66),(9.61,-4.71)]:
        palm(x,y,.12,7.91,-x*.173,2.19)
        for i in range(6):
            bouquet(x*.99+rnd(-2,2),rnd(-6.9,-4.01),1.86)
    for x in [-6.1,-4.9,-3.2,-1.46]:
        bouquet(x,-7.01,2.12)
    for x,v,w in [(2.9,6.14,.676),(4.19,6.39,.94),(4.81,5.84,.462)]:
        for side in [-1,1]:
            line(ink,[screen(x+side*k*.051*w,v+(.7*k-.055*k*k)*.086*w,19) for k in range(11)],.027)


def velitas():
    pueblo()
    gradient('ec5470','5f42a5','131855')
    # On December 7 families light little candles and lanterns along the street.
    flame,core='ff941a','fff5ab'
    for j in range(108):
        x,v=rnd(-11,11),rnd(5.6,9.81)
        r=pick([.034,.058,.078,.093])
        ball(core,*screen(x,v,29),r,r,r,8)
    ball('fff1cd',*screen(4.41,7.38,26),1.41,1.41,1.41,40)
    for i in [-1,1]:
        for k in range(22):
            y=3.79-k*.529
            x=road(y)+i*(street_width(y)/2+.048)
            h=rnd(.23,.535)
            r=.105 if k<10 else .154
            with place(x,y,ground(y)+.046):
                rod(pick(['ff3979','36ffec','ffdc56','ffeecc']),(0,0,0),(0,0,h),r,r,16)
                ball(flame,0,0,h+.116,r*1.27,r*1.27,.276)
                ball(core,0,-.071,h+.091,r*.742,r*.812,.161)
    for x,y,w,z,sag in [(-9.4,-3.28,6.77,4.79,.85),(-2.67,-1.88,5.43,3.015,.729),
                         (3,-1.34,6.14,4.25,.78),(-9.65,-4.39,19.61,7.62,1.94)]:
        def festoon(t):
            return x+w*t,y,z-4*sag*t*(1-t)
        line(ink,[festoon(j/56) for j in range(57)],.022)
        count=round(w*1.491)
        for j in range(count):
            x1,y1,z1=festoon((j+.5)/count)
            with place(x1,y1,z1):
                rod(ink,(0,0,0),(0,0,-.159),.043)
                ball([flame,'ff3979',core,'36ffec'][j%4],0,0,-.292,.229,.224,.306,16)
    for c,b in [(core,3.6),(flame,3.35),('ff3979',1.52),('36ffec',1.2),('ffdc56',1.72),('ffeecc',1.59),('fff1cd',1.9)]:
        glow(c,b)
    for x,y,z in [(-2.53,-4.85,1.887),(3.98,-4,2.062),(.01,.19,1.65),(-2.09,1.27,3.716),(6.53,-2.54,2.729),
                  (-7.24,-4.226,2.237),(-4.28,-4.622,2.077)]:
        bpy.ops.object.light_add(type='POINT',location=(x,y,z))
        lamp=bpy.context.object.data
        lamp.color=(1,.354,.096)
        lamp.energy=95
        lamp.shadow_soft_size=.625


destinations={'salento':salento,'medellin':medellin,'cartagena':cartagena,'velitas':velitas}
name=sys.argv[sys.argv.index('--')+1]
destinations[name]()
render(name,night=name=='velitas')
