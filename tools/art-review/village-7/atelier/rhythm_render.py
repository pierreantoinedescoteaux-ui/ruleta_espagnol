"""Render the stage wing with Blender, then run via python3 -B rhythm_render.py pack."""
import sys
from pathlib import Path

HERE=Path(__file__).resolve().parent
WORK=HERE.parent/'.work/atelier/ritmo2'
sys.dont_write_bytecode=True


def render(indices):
    import bpy
    sys.path.insert(0,str(HERE))
    sys.argv=['ritmo','--']
    import studio,plaza,cast
    from ensemble import play,LOOKS
    # A different silhouette and shirt keep the shaker player distinct from keys.
    LOOKS['maracas']=('overshirt','wave','763dc0','ffbc10','143e69','fff6de')
    WORK.mkdir(exist_ok=True)
    assert WORK.resolve().parent==studio.WORK
    v=studio.village
    for index in indices:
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
            for x,y,angle,skin,lead,part,k in [
                (-5.05,-.29,.17,'f8c498',False,'conga',0),
                (-3.95,.60,.01,'a7522d',False,'maracas',2),
                (-2.47,-.23,.05,'603527',True,'bass',1)]:
                with v.place(x,y,.325,angle,.611):
                    play(v,skin,lead,part,0 if index>=32 else index/4,k,0,int(index>=32),max(0,(index-32)/7))
            v.finish()
            sc.render.resolution_x,sc.render.resolution_y=600,360
            sc.render.threads_mode='FIXED'
            sc.render.threads=2
            sc.cycles.samples=10
            sc.cycles.seed=7
            sc.cycles.device='CPU'
            sc.cycles.max_bounces=2
            # The same camera and stage as dance_render, with a few pixels
            # of guard space around the two active silhouettes.
            sc.render.use_border=True
            sc.render.border_min_x=0
            sc.render.border_max_x=.375
            sc.render.border_min_y=.18
            sc.render.border_max_y=.658
        compose.__name__=f'band{index:02d}'
        studio.city.render(compose,destination=WORK,quality=95)


def pack():
    from PIL import Image
    sheet=Image.new('RGBA',(216*8,148*5))
    for i in range(40):
        im=Image.open(WORK/f'band{i:02d}.webp').convert('RGBA')
        assert im.size==(600,360)
        cell=im.crop((0,132,216,280))
        assert not cell.crop((0,0,216,4)).getbbox()
        assert not cell.crop((144,0,146,96)).getbbox(),('split',i)
        sheet.paste(cell,((i%8)*216,(i//8)*148))
    dest=HERE/'motion/ritmo.webp'
    sheet.save(dest,quality=90,method=5)
    print(dest,sheet.size,dest.stat().st_size)


if __name__=='__main__':
    if sys.argv[1:]==['pack']:
        pack()
    else:
        args=sys.argv[sys.argv.index('--')+1:]
        render(dict.fromkeys(list(map(int,args)) if args else [0,4,32,39,*range(40)]))
