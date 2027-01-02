"""Two independent layers for an opt-in Cartagena depth proof."""
from pathlib import Path
import sys
import bpy

here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
sys.argv=['depth','--']
sys.dont_write_bytecode=True
import studio,plaza,cast,platforms

out=here/'motion'
assert out.resolve().parent==here


def render(name):
    def compose():
        v=studio.village
        v.colors.clear()
        v.groups.clear()
        v.rng.seed(42)
        sc=bpy.context.scene
        v.finish.__globals__['scene']=sc
        v.scene=sc
        plaza.camera(v,studio.topics)
        if name=='apron':
            cast.fill_light()
            platforms.timber(v,apron=True)
        else:
            plaza.scenery(v,studio.topics,'cartagena',quiet=True)
        v.finish()
        sc.render.resolution_x,sc.render.resolution_y=600,360
        sc.cycles.samples=22
        sc.cycles.seed=7
        sc.cycles.max_bounces=2
        sc.cycles.device='CPU'
    compose.__name__=name
    studio.city.render(compose,destination=out,quality=95)


render('apron')
render('harbor')
