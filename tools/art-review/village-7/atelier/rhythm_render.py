"""Render the stage wing with Blender, then run via python3 -B rhythm_render.py pack."""
import sys
from pathlib import Path

HERE=Path(__file__).resolve().parent
WORK=HERE.parent/'.work/atelier/ritmo2'
sys.dont_write_bytecode=True
LEFT=[('conga',-5.17,-.29,.17),('maracas',-3.84,.60,.01),('bass',-2.47,-.23,.05)]
SHAKER=('overshirt','wave','763dc0','ffbc10','143e69','fff6de')


def render(indices):
    import bpy
    sys.path.insert(0,str(HERE))
    sys.argv=['ritmo','--']
    import studio,plaza,cast
    from ensemble_bass import LOOKS,bassist,percussion
    # A different silhouette and shirt keep the shaker player distinct from keys.
    LOOKS['maracas']=SHAKER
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
            frame=index if index<32 else 0
            joy,pulse=int(index>=32),max(0,(index-32)/7)
            for part,x,y,angle in LEFT:
                with v.place(x,y,.325,angle,.611):
                    if part=='bass':
                        bassist(v,'603527',frame,joy,pulse)
                    else:
                        percussion(v,part,frame,joy,pulse)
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
        for x in (74,145):
            assert not cell.crop((x-1,0,x+1,96)).getbbox(),('split',x,i)
        assert not im.crop((215,132,219,228)).getbbox(),('bass neck',i)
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
