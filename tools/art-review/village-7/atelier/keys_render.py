"""Render the stage wing with Blender, then run via python3 -B keys_render.py pack."""
import sys
from pathlib import Path

HERE=Path(__file__).resolve().parent
WORK=HERE.parent/'.work/atelier/keys'
sys.dont_write_bytecode=True


def render(indices):
    import bpy
    sys.path.insert(0,str(HERE))
    sys.argv=['keys','--']
    import studio,plaza,cast
    from ensemble_keys import band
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
            rest=1 if index==33 else (index-33)/7 if index>33 else 0
            band(v,index/4 if index<32 else 0,joy=index==32,silent=rest)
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
            sc.render.border_min_x=.625
            sc.render.border_max_x=1
            sc.render.border_min_y=.18
            sc.render.border_max_y=.658
        compose.__name__=f'band{index:02d}'
        studio.city.render(compose,destination=WORK,quality=95)


def pack():
    from PIL import Image, ImageChops
    sheet=Image.new('RGBA',(216*8,148*5))
    cells=[]
    for i in range(40):
        im=Image.open(WORK/f'band{i:02d}.webp').convert('RGBA')
        assert im.size==(600,360)
        cell=im.crop((384,132,600,280))
        assert not cell.crop((0,0,216,4)).getbbox()
        # Keep the column used as an independent animation split clear.
        assert not cell.crop((111,0,113,96)).getbbox(),('split',i)
        sheet.paste(cell,((i%8)*216,(i//8)*148))
        cells.append(cell)
    for l,r in [(0,112),(112,216)]:
        def diff(i,j):
            delta=ImageChops.difference(cells[i],cells[j]).crop((l,0,r,148)).convert('L')
            return sum(delta.histogram()[12:])
        assert all(diff(i,(i+1)%32)>70 for i in range(32))
        assert diff(32,33)>160
    dest=HERE/'motion/keys.webp'
    sheet.save(dest,quality=90,method=5)
    print(dest,sheet.size,dest.stat().st_size)


if __name__=='__main__':
    if sys.argv[1:]==['pack']:
        pack()
    else:
        args=sys.argv[sys.argv.index('--')+1:]
        frames=list(map(int,args)) if args else [0,4,32,33,*range(40)]
        assert all(0<=i<40 for i in frames)
        render(dict.fromkeys(frames))
