"""Interchangeable costume pieces. Dimensions use the local plaza figure scale."""
from math import pi, sin, cos, tau

# Garment, head styling, main, contrast, lower garment, shoe.
LOOKS = {
    'festival': ('flounce','loose','ffbf08','ed262a','1249b1','c42139'),
    'linen': ('linen','wave','fff9ea','d9def2','583430','321f2b'),
    'conga': ('varsity','cap','0448b8','feb909','232340','fff5d5'),
    'bass': ('biker','puff','00ac95','ff572d','372652','ffe690'),
    'maracas': ('overshirt','coils','ee2664','42dece','1c4167','ffecda'),
    'bongo': ('varsity','braids','ff9814','8834ac','196677','fff9ed')
}


def cloth(v,color,profile,rx=1,ry=1,fold=0,phase=0,sweep=0,center=(0,0)):
    """Hem to waist rings with asymmetric drape and a rolled lip."""
    rings=[]
    for z,r,amount in profile:
        loop=[]
        for i in range(96):
            a=tau*i/96
            flute=sin(13*a+phase+1.3*z)+.35*sin(22*a+phase)
            radius=r+amount*fold*flute
            lift=amount*(sweep*(.51-.49*cos(a+.34))+.036*flute if fold else 0)
            loop.append((center[0]+rx*radius*cos(a),center[1]+ry*radius*sin(a),z+lift))
        rings.append(loop)
    v.rings(color,rings,96)


def dress(v,look,skin,pose):
    # Asymmetric lifted hem. The colors follow the tricolor reference.
    _,_,yellow,red,blue,_=look
    v.ball(skin,0,0,1.22,.711,.573,.75,24)
    flare={'jump':.28,'hold':.20,'slip':.125,'retry':.07}[pose]
    for j,(color,z,r) in enumerate([(red,.335,.908),(blue,.49,.855),
                                     (yellow,.636,.782),(yellow,.774,.663)]):
        cloth(v,color,[(z,r-.041,1),(z+.03,r,1),(z+.089,r-.02,.98),
                       (z+.182,r-.136,.67),(1.083,.345,0)],ry=.84,fold=.053,
              phase=.51*j,sweep=flare)
    cloth(v,red,[(.981,.414,0),(1.02,.423,0),(1.087,.381,0)],ry=.81)
    cloth(v,yellow,[(1.17,.382,0),(1.30,.406,0),(1.48,.417,0)],ry=.84)
    for z,r,c in [(1.277,.493,red),(1.344,.524,yellow)]:
        cloth(v,c,[(z,r-.02,1),(z+.02,r,1),(z+.122,r-.054,.81),
                   (1.557,.311,.2)],ry=.81,fold=.041,phase=z*6)
    for s in [-1,1]:
        cloth(v,yellow,[(1.312,.24,1),(1.345,.249,1),(1.524,.162,.31)],
              fold=.025,center=(s*.435,0))


def shirt(v,look,skin):
    cut,_,main,accent,pants,_=look
    linen=cut=='linen'
    offwhite='fff9ee'
    cloth(v,main,[(.89,.364,0),(1.031,.437,0),(1.12,.449,.3),
                  (1.44,.47,.3),(1.553,.414,0),(1.645,.226,0)],ry=.762,
          fold=.017 if linen else 0)
    if linen:
        for s in [-1,1]:
            v.box(main,s*.147,-.382,1.46,.126,.083,.421,.025,(0,s*.46,0))
            v.box('dfd7cb',s*.24,-.238,1.214,.019,.026,.284,.008,(0,s*.22,0))
        # Exposed V meets the first fastened button above the belt.
        v.mesh(skin,[(-.223,-.36,1.642),(0,-.391,1.283),(.223,-.36,1.642),
                     (0,-.167,1.743)],[(0,1,2),(2,3,0)])
        v.box(accent,0,-.344,1.156,.031,.025,.229,.012)
        for j in range(2):
            v.ball('c0a38b',0,-.369,1.116+j*.11,.04,.031,.04)
        cloth(v,pants,[(.798,.392,0),(.979,.424,0),(1.047,.422,0)],ry=.854)
        cloth(v,'392329',[(.965,.435,0),(1.027,.432,0)],ry=.876)
        v.box('e2b267',0,-.386,.997,.108,.041,.072,.011)
    else:
        # Open street jacket over an inset tee, contrasting ribbing and patch.
        v.box(offwhite,0,-.319,1.246,.345,.081,.62,.035)
        for s in [-1,1]:
            v.box(main,s*.271,-.268,1.236,.207,.19,.69,.072,(0,-s*.095,0))
            v.box(accent,s*.183,-.37,1.228,.031,.031,.588,.014,(0,-s*.095,0))
        v.box(accent,-.30,-.38,1.369,.136,.033,.102,.018,(0,.2,0))
        cloth(v,accent,[(.85,.436,0),(.937,.443,0)],ry=.805)
        if cut=='biker':
            v.line('ffd03f',[(-.18,-.376,1.522),(0,-.405,1.34),(.18,-.376,1.522)],.025)
        if cut=='overshirt':
            for j in range(3):
                v.box(accent,0,-.371,1.118+.093*j,.286,.024,.041,.01)


def limb(v,look,s,foot,hip):
    cut,_,_,accent,pants,shoe=look
    x,y,z=foot
    if cut!='flounce':
        # Interpolate trouser tubes around moving ankles. One cuff per shoe.
        loops=[]
        for t,r in [(0,.177),(.05,.202),(.14,.193),(.52,.191),(.85,.223),(1,.213)]:
            radius=r if cut=='linen' else .88*r
            loops.append([(x+(hip-x)*t+radius*cos(i*pi/16), y*(1-t)+radius*sin(i*pi/16),
                           z+.178+(.77 if z<.2 else .70)*t) for i in range(32)])
        v.rings(pants,loops,32)
    with v.place(x,y,z,s*.20):
        v.ball('25162a',0,-.078,.07,.345,.511,.132,20)
        v.ball(shoe,0,-.088,.123,.343,.523,.206,20)
        if cut!='linen':
            v.box(accent,0,-.157,.20,.232,.071,.043,.018)


def hair(v,look):
    _,style,main,accent,_,_=look
    dark='311b28'
    if style=='loose':
        # Side part. Taper a few continuous waves against the head and shoulder.
        for s in (-1,1):
            for strand in range(3):
                loops=[]
                for j in range(29):
                    t=j/28
                    a=min(t*2.95,1)*1.55
                    x=-.131*cos(a)+s*(.504+.03*strand)*sin(a)
                    y=.172-.189*strand+.035*sin(10*t)
                    z=.561*cos(a)+.068-.046*strand
                    if t>.338:
                        u=(t-.338)/.662
                        z-=u*(.957-.083*strand+.064*s)
                        x+=s*(.055*sin(10*u+.63*strand)+.025*u)
                        y+=.19*u
                    r=(.109+.021*cos(6*t))*(1-.92*t**9)
                    loops.append([(x+r*cos(phi)*s*sin(a),y+.142*sin(phi)*(1-.87*t**8),
                                   z+r*cos(phi)*cos(a)) for phi in (tau*i/16 for i in range(16))])
                if s==-1:
                    loops=[loop[::-1] for loop in loops]
                v.rings('482331' if strand==1 else dark,loops,16)
        v.ball(dark,0,.277,-.16,1.032,.491,1.407,24)
        for j in range(6):
            a=pi*j/3
            v.ball('ef353b',.46+.098*cos(a),-.314,.327+.098*sin(a),.15,.144,.15,16)
        v.ball('ffbb16',.46,-.389,.327,.13,.124,.13,16)
    elif style=='cap':
        v.ball(main,0,.017,.379,1.205,1.08,.625,24)
        v.ball(accent,-.114,-.456,.316,1.133,.748,.125,24)
        v.ball(accent,0,.02,.686,.112,.115,.09)
        v.box('ffedad',-.062,-.506,.477,.227,.042,.104,.015,(0,-.25,0))
    elif style=='puff':
        for i in range(18):
            a=i*tau/18
            v.ball(dark,.451*cos(a),.133+.413*sin(a),.402+.114*sin(3*a),.431,.421,.48,18)
        v.ball(dark,.028,.206,.513,.97,.98,.76,24)
        v.ball(accent,0,.012,.365,1.247,1.081,.14,24)
    elif style=='braids':
        for s in [-1,1]:
            for i in range(6):
                v.ball(dark,s*.49,.147,.333-i*.115,.269,.291,.293)
            v.ball(accent,.49*s,.14,-.253,.267,.287,.104)
        for j in range(7):
            v.ball(dark,(j-3)*.143,0,.481-abs(j-3)*.05,.249,.846,.328,18)
    elif style in ('wave','coils'):
        for i in range(16):
            a=tau*i/16
            r=.295+.051*cos(5*a)
            v.ball(dark if i%3 else '432532',.422*cos(a),.059+.397*sin(a),
                   .358+.057*cos(3*a),r,r,r*1.13,20)
        if style=='wave':
            for i in range(5):
                v.ball('39232a',-.335+i*.146,-.208,.446+.08*sin(i),
                       .413,.556,.328,20)
        else:
            for i in range(13):
                v.ball(dark,.343*cos(i*2.4),.308*sin(i*2.4),.515+.077*cos(i),.32,.318,.32,18)
