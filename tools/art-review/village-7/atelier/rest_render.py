"""Five Orquesta players release to rest, or lift into frame 32 of the win.
blender -b -t 2 --factory-startup --python-exit-code 1 -P rest_render.py --
python3 -B rest_render.py pack
"""
from collections import defaultdict
from contextlib import contextmanager
from math import pi,sin
from pathlib import Path
import sys
from types import SimpleNamespace

HERE=Path(__file__).resolve().parent
sys.dont_write_bytecode=True
sys.path.insert(0,str(HERE))
import rhythm_render
WORK=rhythm_render.WORK.parent/'rest'
COUNT=8


class Pose:
    """Record primitive placements. Interpolate the joints before meshing."""
    def __init__(self):
        self.calls=[]
        self.colors=defaultdict(SimpleNamespace)

    @contextmanager
    def place(self,*args):
        self.calls.append(('place',args,{}))
        yield
        self.calls.append(('end',(),{}))

    def __getattr__(self,name):
        return lambda *args,**kw:self.calls.append((name,args,kw))


def capture(part,action):
    import ensemble_bass,ensemble_keys
    # Keep face construction out of the pose interpolation. Rebuild the
    # expression at its animated head mount using the usual cast builder.
    module=ensemble_keys if part in ('keys','horn') else ensemble_bass
    p=Pose()
    step={'before_rest':7,'before_raise':6}.get(action,0)
    rest=action=='rest'
    joy=action=='raise'
    original=module.head
    module.head=lambda actor,*a:actor.face(*a)
    try:
        if part=='bass':
            ensemble_bass.bassist(p,'603527',0,joy,rest=rest)
        elif part in ('keys','horn'):
            piano=part=='keys'
            ensemble_keys.musician(p,2 if piano else 3,'dc8852' if piano else '754032',
                                   -.17 if piano and rest else step,joy,rest or action=='quiet')
            # The open keyboard hand closes around a single thumb when raised.
            if piano and joy:
                name,args,kw=p.calls[-1]
                assert name=='ball'
                p.calls.extend([(name,(*args[:4],.01,.01,.01),kw)]*2)
        else:
            ensemble_bass.percussion(p,part,0,joy,rest=rest)
    finally:
        module.head=original
    if rest:
        for i,(name,args,kw) in enumerate(p.calls):
            if name=='place' and args[2]==2.064:
                # Look in at the stopped couple. Both sets of players are
                # slightly turned on their risers already.
                gaze={'conga':.42,'maracas':.53,'bass':.265,'keys':-.531,'horn':-.55}[part]
                p.calls[i]=(name,(*args[:3],gaze,1,.245),kw)
            if name=='face':
                p.calls[i]=(name,(*args[:3],'retry',args[4]),kw)
    return p.calls


def tween(x,y,u):
    if isinstance(x,(int,float)):
        return x if x==y else x+(y-x)*u
    if isinstance(x,str):
        return y if u>=.44 else x
    return tuple(tween(i,j,u) for i,j in zip(x,y,strict=True))


def replay(v,cast,start,finish,t):
    stack=[]
    for (name,args,kw),(other,target,options) in zip(start,finish,strict=True):
        assert name==other and kw==options,(name,other)
        # Arms settle first, then a small sympathetic nod follows the stop.
        u=t
        if name=='place' and args[2]==2.064:
            u=max(0,(t-.12)/.88)
        u=u*u*(3-2*u)
        values=tween(args,target,u)
        if name=='place':
            if args[2]==2.064:
                values=(*values[:-1],values[-1]+.113*sin(pi*u))
            scope=v.place(*values)
            scope.__enter__()
            stack.append(scope)
        elif name=='end':
            stack.pop().__exit__(None,None,None)
        elif name=='face':
            cast.head(v,*values)
        else:
            getattr(v,name)(*values,**kw)
    assert not stack


def render():
    import bpy
    actions=sys.argv[sys.argv.index('--')+1:] or ['rest','raise']
    assert set(actions)<=set(['rest','raise'])
    sys.argv=['rest','--']
    import studio,plaza,cast
    WORK.mkdir(exist_ok=True)
    assert WORK.resolve().parent==studio.WORK
    v=studio.village
    parts=rhythm_render.LEFT+[('keys',3.10,.072,-.075),('horn',4.47,.072,-.19)]
    poses={}
    for part,*_ in parts:
        # The maracas player and pianist share a base outfit name, but use
        # distinct fabric colors in the two production studies.
        original=cast.LOOKS['maracas']
        if part=='maracas':
            cast.LOOKS['maracas']=rhythm_render.SHAKER
        try:
            if part=='horn':
                poses[part,'quiet']=capture(part,'quiet')
            for action in ('before_rest','before_raise','rest','raise'):
                poses[part,action]=capture(part,action)
        finally:
            cast.LOOKS['maracas']=original
    def frame(action,index):
        def compose():
            v.colors.clear()
            v.groups.clear()
            v.rng.seed(42)
            sc=bpy.context.scene
            v.finish.__globals__['scene']=sc
            v.scene=sc
            plaza.camera(v,studio.topics)
            cast.fill_light()
            cast.deck(v)
            for part,x,y,angle in parts:
                with v.place(x,y,.325,angle,.611):
                    start='quiet' if part=='horn' and action=='raise' else 'before_'+action
                    replay(v,cast,poses[part,start],poses[part,action],index/(COUNT-1))
            from ensemble_keys import BRASS,SUN,SHADE
            for c in (BRASS,SUN,SHADE):
                v.colors[c].metallic=.43
                v.colors[c].roughness=.235
            v.finish()
            sc.render.resolution_x,sc.render.resolution_y=600,360
            sc.render.threads_mode='FIXED'
            sc.render.threads=2
            sc.cycles.samples=10
            sc.cycles.seed=7
            sc.cycles.device='CPU'
            sc.cycles.max_bounces=2
            sc.render.use_border=True
            sc.render.border_min_y=.18
            sc.render.border_max_y=.658
        compose.__name__=f'{action}{index}'
        studio.city.render(compose,destination=WORK,quality=95)
    for i in [0,7,4,1,2,3,5,6]:
        for action in actions:
            frame(action,i)


def pack():
    from PIL import Image,ImageChops
    for action in ('rest','raise'):
        sheet=Image.new('RGBA',(432*COUNT,148))
        cells=[]
        for i in range(COUNT):
            source=Image.open(WORK/f'{action}{i}.webp').convert('RGBA')
            assert source.size==(600,360)
            cell=Image.new('RGBA',(432,148))
            for pos,left in [(0,0),(216,384)]:
                cell.paste(source.crop((left,132,left+216,280)),(pos,0))
            for x in [74,145,216,328]:
                assert not cell.crop((x-1,0,x+1,96)).getbbox(),(action,i,x)
            cells.append(cell)
            sheet.paste(cell,(i*432,0))
        for left,right in [(0,74),(74,145),(145,216),(216,328),(328,432)]:
            delta=ImageChops.difference(cells[0],cells[-1]).crop((left,0,right,132)).convert('L')
            assert sum(delta.histogram()[20:])>120,(action,left)
        path=HERE/'motion'/f'{action}.webp'
        sheet.save(path,quality=90,method=5)
        print(action,sheet.size,path.stat().st_size)


if __name__=='__main__':
    if sys.argv[1:]==['pack']:
        pack()
    else:
        render()
