"""Street lunch in a Rumbo storefront. Static review scene, no lettering."""
from math import tau


def awning(v):
    """Centered on the Rumbo house footprint, posts at floor level."""
    # Adapt the market canopy with broader scallops and leave the pavement
    # clear for a lunch table in place of the market's two produce crates.
    for i in range(-4,5):
        c=v.cream if i%2 else v.red
        x=.275*i
        v.box(c,x,-1.42,1.052,.278,.94,.064,.014,(.32,0,0))
        v.rod(c,(x,-1.81,.899),(x,-1.90,.899),.139,n=24)
    for s in [-1,1]:
        v.rod(v.wood,(s*1.12,-1.80,0),(s*1.12,-1.80,.909),.033)


def chair(v):
    """Feet at floor level, seat facing negative Y."""
    for side in [-.15,.15]:
        for y in [-.13,.13]:
            v.box(v.teal,side,y,.13,.058,.055,.26,.011)
        v.box(v.teal,side,.13,.403,.058,.055,.32,.011)
    v.box(v.sea,0,.13,.541,.376,.063,.132,.023)
    v.box(v.sea,0,0,.236,.39,.364,.071,.027)


def table(v):
    """Pedestal at the origin, top surface at Z = .451."""
    v.rod(v.wood,(0,0,0),(0,0,.059),.21,n=32)
    v.rod(v.wood,(0,0,.05),(0,0,.411),.078)
    v.rod('e16932',(0,0,.36),(0,0,.405),.419,n=48)
    v.rod(v.cream,(0,0,.403),(0,0,.451),.431,n=48)


def bowl(v):
    """Soup with corn, base centered at (0, -.083, .451) in table coordinates."""
    v.rod(v.teal,(0,-.083,.451),(0,-.083,.568),.10,.185,n=36)
    v.rod(v.cream,(0,-.083,.566),(0,-.083,.59),.188,n=36)
    v.rod('f69316',(0,-.083,.589),(0,-.083,.592),.158,n=36)
    v.ball(v.yellow,-.037,-.06,.60,.148,.089,.087)
    v.ball('86b720',.079,-.117,.595,.059,.087,.036)


def drink(v):
    """Glass with base at (.216, .103, .451) in table coordinates."""
    v.rod(v.coral,(.216,.103,.451),(.216,.103,.655),.061,.08,n=24)


def planter(v):
    """Flowerpot centered at the origin, base at floor level."""
    v.rod(v.clay,(0,0,0),(0,0,.263),.122,.191,n=28)
    v.rod('f45b32',(0,0,.222),(0,0,.295),.211,n=28)
    for j in range(7):
        v.leaf(v.leaves[j%3],0,0,.273,.31,.109,.91,.78 if j%2 else .51,j*tau/7)
    for i in [-1,0,1]:
        bud=(i*.119,-.045,.703-abs(i)*.10)
        v.rod(v.leaves[0],(0,0,.29),bud,.015)
        v.flower(*bud,.169,v.pink if i else v.berry)


def build(v,t,recipe):
    t.frame(0,-.86,.78,.23,.275,4.51)
    v.box('df9655',0,-1.01,-.095,3.1,4.04,.19,.09)
    v.box('ffcf84',0,-1.01,-.026,3.1,4.04,.082,.038)
    v.house(0,0,1,'ffbf29',v.teal,levels=1,z=.018)
    awning(v)

    # Turn painted chairs towards the same table, leaving the door visible.
    with v.place(-.34,-2.39,.014,0,1.19):
        for s in [-1,1]:
            with v.place(s*.59,.087,0,-s*1.21):
                chair(v)
        table(v)
        bowl(v)
        drink(v)

    with v.place(1.074,-2.36,.014,0,1.22):
        planter(v)
