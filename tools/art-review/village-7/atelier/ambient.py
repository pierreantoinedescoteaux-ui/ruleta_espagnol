"""Cartagena ambient study. Render the bare hoist and two looping pose strips."""
from math import cos, sin, tau
from pathlib import Path
from runpy import run_path
from shutil import copyfile,copytree
from types import SimpleNamespace
import sys
import bpy

HERE=Path(__file__).resolve().parent
WORK=HERE.parent/'.work/atelier/ambient'
SOURCE=HERE.parents[3]/'scripts'
sys.path.insert(0,str(HERE))
sys.dont_write_bytecode=True
import plaza


def bare_tower(v):
    """Keep the original mast and all the masonry. Omit just the tricolor."""
    tower=v.tower
    namespace=tower.__globals__
    box=namespace['box']
    def static_box(c,x,y,z,w,d,h,*args):
        if (x,w,d)!=(.376,.75,.065):
            box(c,x,y,z,w,d,h,*args)
    def build(*args):
        namespace['box']=static_box
        try:
            tower(*args)
        finally:
            namespace['box']=box
    v.tower=build


def flag(v,phase):
    # Fabric is fixed at u=0. As wind moves down the fly, the folds
    # shorten its projected length and lift the trailing edge.
    def vertex(u,h):
        a=tau*u-phase
        return (.848*u-.041*u*sin(2*a),.156*u*sin(a),
                .195-h+u*(.125*sin(a+.61)+.032*sin(2*a-h)))
    for color,top,bottom in [('ffca16',0,.218),('095ad5',.218,.327),('e42038',.327,.436)]:
        points=[vertex(i/32,h) for i in range(33) for h in (top,bottom)]
        v.mesh(color,points,[(i,i+1,i+3,i+2) for i in range(0,64,2)],smooth=True)


def gull(v,phase):
    # White gull, charcoal primaries. Bend each wing at the wrist with
    # slight lag across the span, retracing a narrower arc on recovery.
    white='fffced'
    with v.place(0,0,0,-.48):
        v.ball(white,-.031,0,0,1.17,.43,.432,24)
        v.ball(white,.368,0,.106,.446,.451,.447,24)
        v.rod('ff9610',(.522,0,.09),(.827,0,.059),.099,.017,n=16)
        v.rod(white,(-.396,0,.014),(-.789,0,.127),.144,.052,n=12)
        for s in [-1,1]:
            v.ball(v.ink,.446,s*.204,.142,.074,.076,.082,16)
            rows=[]
            for i in range(25):
                u=i/24
                stroke=phase-.72*u
                y=s*(.08+u*(.91-.18*sin(stroke)**2))
                z=.08+u*(.28+.65*sin(stroke))-.23*u**3
                x=.02+.107*sin(u*3.14)-.534*u**3
                r=.029+.24*(1-u**2)**.65
                rows.append([(x+r*cos(j*tau/16),y,z-s*r*.28*sin(j*tau/16)) for j in range(16)])
            v.rings('e4edf9' if s<0 else 'b2c9e4',rows[:18],16)
            v.rings('394563',rows[17:],16)


def render(jobs):
    # Isolate scripts whose original entry points create an output directory.
    scripts=WORK/'scripts'
    scripts.mkdir(exist_ok=True,parents=True)
    (WORK/'assets').mkdir(exist_ok=True)
    for name in ['render-cities.py','topics.py']:
        copyfile(SOURCE/name,scripts/name)
    copytree(SOURCE/'kit',scripts/'kit',dirs_exist_ok=True)
    t=SimpleNamespace(**run_path(str(scripts/'topics.py')))
    assert t.cities.root==WORK
    v=SimpleNamespace(**run_path(str(SOURCE/'render-rumbo.py')))
    bare_tower(v)
    for name in jobs:
        def compose():
            sc=bpy.context.scene
            v.colors.clear()
            v.groups.clear()
            v.rng.seed(42)
            v.finish.__globals__['scene']=v.scene=sc
            if name in ('bay','sail'):
                w,h=plaza.concert(v,t,name)
            else:
                n,width,h,unit,offset,model={
                    'flag':(20,96,80,1,.46,flag),
                    'gull':(14,128,112,2.4,0,gull)
                }[name]
                w=n*width
                t.frame(0,0,0,0,.15,unit*n)
                light=next(o for o in sc.objects if o.type=='LIGHT')
                light.location=(-14,-33,39)
                light.data.size=27
                light.data.energy=26300
                light.rotation_euler=(-light.location).to_track_quat('-Z','Y').to_euler()
                for i in range(n):
                    with v.place((i-(n-1)/2)*unit-offset,0,0):
                        model(v,tau*i/n)
            v.finish()
            sc.render.resolution_x,sc.render.resolution_y=w,h
            sc.cycles.samples=22
            sc.cycles.seed=7
            sc.cycles.device='CPU'
            sc.cycles.use_adaptive_sampling=False
            sc.render.threads_mode='FIXED'
            sc.render.threads=4
        compose.__name__=name
        t.cities.render(compose,destination=HERE/'motion',quality=96)


if __name__=='__main__':
    jobs=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    assert set(jobs)<={'bay','sail','flag','gull'}
    render(jobs or ['bay','flag','gull'])
