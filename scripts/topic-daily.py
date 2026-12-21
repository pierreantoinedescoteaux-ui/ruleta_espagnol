"""Bake the neighbourhood tile in the shared Blender studio."""
from pathlib import Path
from runpy import run_path
from types import SimpleNamespace

t = SimpleNamespace(**run_path(str(Path(__file__).with_name('topics.py'))))
box,ball = t.box,t.ball
c=t.cities


def daily():
    t.frame(0,0,1.35,.37,.36,5.55)
    box('91394A',0,0,-.13,4.26,2.42,.29,.14)
    box(c.cream,0,0,0,4.34,2.54,.24,.12)
    for x,z,w,wall,accent in [(-.83,2.92,1.94,c.mango,c.mint),(.99,1.93,1.64,c.mint,c.berry)]:
        box(wall,x,.18,z/2,w,1.53,z,.10)
        box(accent,x,.18,.22,w+.04,1.56,.27,.07)
        box(c.cream,x,.18,z,w+.14,1.64,.25,.09)
        box('E84245',x,.18,z+.16,w+.24,1.86,.26,.10)
        for side in [-1,1]:
            xx=x+side*.36
            box(c.cream,xx,-.60,.9,.61,.13,1.06,.06)
            box(c.ink,xx,-.66,.9,.43,.14,.85,.05)
            box(accent,xx,-.72,.7,.49,.12,.57,.04)
            ball(c.mango,xx+.13,-.79,.80,.10,.09,.10)
        box(c.cream,x,-.72,.22,w*.83,.41,.19,.07)
        if z>2:
            for xx in [x-.36,x+.36]:
                box(c.cream,xx,-.61,2.25,.60,.13,.86,.06)
                box(c.ink,xx,-.67,2.25,.43,.14,.72,.05)
            box(accent,x,-.73,1.76,w+.1,.57,.17,.06)
            for i in range(8):
                box(accent,x-.87+i*.25,-.99,2,.09,.12,.46,.03)
            box(accent,x,-.99,2.18,w+.09,.19,.13)
            for i in range(8):
                ball(c.berry if i%3 else 'FF636B',x-.77+.22*i,-1,2.34+.09*(i%2),.33,.33,.32)
        else:
            box(c.cream,x+w/2,.2,1,.15,.79,.75,.06)
            box(c.ink,x+w/2+.06,.2,1,.14,.61,.59,.04)
    for i in range(4):
        ball(c.emerald if i%2 else c.lime,1.34+.18*i,-.90,.32,.4,.48,.55+.11*i)
    t.sparkle(1.68,2.97,.34)
    t.sparkle(1.02,3.37,.15)


if __name__=='__main__':
    c.render(daily,destination=c.root/'assets/topics',quality=88)
