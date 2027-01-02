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
        if cue=='band':
            cast.deck(v)
            band(v,i/4)
        else:
            from duet import dancers,solos
            if cue=="solos":
                solos(v,i/32)
            else:
                dancers(v,cue,i/64)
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
        if cue!='band':
            sc.render.use_border=True
            sc.render.border_min_x=.20
            sc.render.border_max_x=.80
            sc.render.border_min_y=.06
            sc.render.border_max_y=.90
    compose.__name__=cue+str(i).zfill(2)
    studio.city.render(compose,destination=dest,quality=95)


for cue in args:
    assert cue in ('band','turn','stumble','solos')
    count=32 if cue in ('band','solos') else 65
    for i in dict.fromkeys([0,count//2,count-1,*range(count)]):
        frame(cue,i)
