"""Render bounded review sequences into ignored scratch space only."""
import sys
from pathlib import Path
import bpy

here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
sys.dont_write_bytecode=True
args=sys.argv[sys.argv.index('--')+1:]
sys.argv=['dance','--']
import studio,plaza,cast
from ensemble import band
dest=studio.WORK/'choreo'
dest.mkdir(exist_ok=True)
assert dest.resolve().parent==studio.WORK
v=studio.village


def frame(cue,i):
    def compose():
        v.colors.clear()
        v.groups.clear()
        v.rng.seed(42)
        sc=bpy.context.scene
        v.finish.__globals__['scene']=sc
        v.scene=sc
        plaza.camera(v,studio.topics)
        cast.fill_light()
        if cue in ('band','rest','applause','deck'):
            cast.deck(v)
            if cue=='deck':
                pass
            elif cue=='applause':
                band(v,0,joy=min(1,(i+1)/6),pulse=max(0,(i-5)/8))
            elif cue=='rest':
                band(v,3.5,i/7)
            else:
                band(v,i/4)
        else:
            from duet import dancers,solos
            if cue.startswith("cheer"):
                dancers(v,'turn',1,cue.endswith('_alt'),(i+1)/6)
            elif cue=="join":
                solos(v,.5+i/64,True)
            elif cue=="solos":
                solos(v,i/32)
            else:
                dancers(v,cue.split('_')[0],i/64,cue.endswith('_alt'))
            bpy.ops.mesh.primitive_plane_add(size=9,location=(0,-2.05,0))
            bpy.context.object.is_shadow_catcher=True
        v.finish()
        sc.render.resolution_x,sc.render.resolution_y=600,360
        sc.render.threads_mode='FIXED'
        sc.render.threads=4
        sc.cycles.samples=10
        sc.cycles.seed=7
        sc.cycles.device='CPU'
        sc.cycles.max_bounces=2
        if cue not in ('band','rest','applause','deck'):
            sc.render.use_border=True
            sc.render.border_min_x=.20
            sc.render.border_max_x=.80
            sc.render.border_min_y=.06
            sc.render.border_max_y=.90
    compose.__name__=cue+str(i).zfill(2)
    studio.city.render(compose,destination=dest,quality=95)


for arg in args:
    cue,_,subset=arg.partition(':')
    assert cue in ('band','turn','stumble','solos','turn_alt','stumble_alt','rest','applause','deck','join','cheer','cheer_alt')
    start=49 if cue in ('turn_alt','stumble_alt') else 0
    count=1 if cue=="deck" else 14 if cue=="applause" else 6 if cue.startswith("cheer") else 8 if cue=='rest' else 32 if cue in ('band','solos','join') else 65
    frames=list(range(start,count))
    if subset:
        subset={int(k) for k in subset.split(',')}
        assert subset.issubset(frames)
        frames=sorted(subset)
    for i in dict.fromkeys([frames[-1],frames[0],frames[len(frames)//2],*frames]):
        frame(cue,i)
