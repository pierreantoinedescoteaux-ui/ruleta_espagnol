"""One organic footprint for the timber and meadow stage families."""
from math import sin, cos, tau, copysign


def pad(v,x,y,w,d,z,h,color,seed,power=.43):
    # Flat contact plane with undulating edges. Rounded superellipse sections
    # roll over the lip and taper towards the base.
    n=96
    def shape(t):
        return copysign(abs(t)**power,t)
    rows=[]
    for scale,height in [(.92,0),(.977,.06),(1,.30),(1,.61),(.992,.83),(.968,.97),(.912,1),(.55,1)]:
        row=[]
        for i in range(n):
            a=tau*i/n
            r=scale*(1+.014*sin(5*a+seed)+.009*sin(9*a-2*seed))
            row.append((x+w*r*shape(cos(a)),y+d*r*shape(sin(a)),z+h*(height-1)))
        rows.append(row)
    v.rings(color,rows,n)
    return rows[6]


def cut(points, y, side):
    """Clip one board to a constant-width course within the curved lip."""
    board=[]
    for i,(x1,y1,z) in enumerate(points):
        x0,y0,_=points[i-1]
        inside=side*(y1-y)>=0
        if inside != (side*(y0-y)>=0):
            board.append((x0+(x1-x0)*(y-y0)/(y1-y0),y,z))
        if inside:
            board.append((x1,y1,z))
    return board


def timber(v,apron=False):
    if apron:
        # A low oval extension in front of the band. Its rear overlaps the
        # supporting deck below shoe level, leaving a flat front contact plane.
        pad(v,0,-2.09,3.52,2.10,-.12,.22,'8b3325',5,.77)
        pad(v,0,-2.09,3.59,2.16,-.06,.155,'00a89c',5,.77)
        pad(v,0,-2.09,3.60,2.16,0,.145,'ffbb36',5,.77)
        pad(v,0,-2.09,3.47,2.05,.008,.078,'ffba6d',5,.77)
        return
    pad(v,0,-.5,5.66,3.39,-.19,.34,'8b3325',2)
    pad(v,0,-.5,5.76,3.46,-.09,.25,'00a89c',2)
    rim=pad(v,0,-.5,5.75,3.47,-.035,.17,'ffbb36',2)
    # Keep the top of every plank exactly at the dancers' contact plane.
    for i in range(13):
        y=-.5+(i-6)*.51
        plank=cut(cut(rim,y-.251,1),y+.251,-1)
        n=len(plank)
        assert n>=4
        vertices=[(x,b,z) for z in (-.055,0) for x,b,_ in plank]
        faces=[tuple(reversed(range(n))),tuple(range(n,2*n))]
        for j in range(n):
            k=(j+1)%n
            faces.append((j,k,k+n,j+n))
        v.mesh(['e99852','f8b25f','ffbd69'][i%3],vertices,faces,.016)
    for sign in (-1,1):
        x=sign*3.63
        pad(v,x,.03,2.07,1.41,.211,.30,'a6432e',sign)
        pad(v,x,.03,2.05,1.397,.248,.14,'ffbb16',sign)
        pad(v,x,.03,2.03,1.38,.325,.132,'ffcf80',sign)
