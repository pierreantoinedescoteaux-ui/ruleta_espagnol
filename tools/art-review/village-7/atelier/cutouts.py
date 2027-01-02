"""Cartagena still kit. Render with Blender, then pack via plain Python."""
from pathlib import Path
import sys

HERE=Path(__file__).resolve().parent
WORK=HERE.parent/'.work/atelier/cutouts'
OUT=HERE/'motion/cutouts'
CAST=('conga','maracas','bass','keys','horn','couple')
PLACES=('shore','water','palm','cloud','sail','wood')
sys.path.insert(0,str(HERE))
sys.dont_write_bytecode=True


def model(name,v):
    import plaza,platforms,cast
    from platforms import pad
    if name in CAST:
        cast.fill_light()
        from ensemble_bass import percussion,bassist
        from ensemble_keys import musician
        from rhythm_render import SHAKER
        from duet import dancers
        if name=='couple':
            with v.place(0,1.805,0,0,.88):
                dancers(v,'turn',.17)
            return
        with v.place(0,0,0,[.17,.01,.05,-.075,-.19][CAST.index(name)]):
            if name in ('conga','maracas'):
                old=cast.LOOKS['maracas']
                cast.LOOKS['maracas']=SHAKER
                percussion(v,name,5)
                cast.LOOKS['maracas']=old
            elif name=='bass':
                bassist(v,'603527',16)
            else:
                musician(v,2 if name=='keys' else 3,'dc8852' if name=='keys' else '754032',1,False,False)
    elif name=='shore':
        pad(v,0,0,3.26,1.31,.30,.41,'c87639',2,.63)
        pad(v,0,0,3.30,1.35,.49,.27,'ffcf75',2,.63)
        for x,c,trim,rz in [(-1.61,'ff9b21','205f9a',.08),(-.42,'ff6973',v.cream,-.07)]:
            v.house(x,.26,.451,c,trim,rz,2,z=.49)
        with v.place(.96,-.18,.242,.055):
            v.tower(0,0,.423)
        v.palm(-2.51,-.11,.49,1.87,.22,.82)
        v.palm(2.27,.09,.49,1.54,-.28,.59)
        for x in (-2.32,1.65,2.05):
            v.bush(x,-.64,.49,.66)
    elif name=='water':
        pad(v,0,0,5.36,3.24,-.065,.122,'068eae',13,.82)
        pad(v,0,0,5.37,3.24,0,.116,'10cada',13,.82)
        for x,y,r in [(-4,0,.41),(-3.25,-.42,.28),(-1.6,-1.45,.72),(-1,-1.65,.26),
                      (.66,1.6,.47),(1.1,1.85,.20),(2.9,-.26,.47),(3.49,-.55,.22),(4.25,.35,.36)]:
            v.ball('a2f6e5',x,y,.01,r,.091,.045)
    elif name=='palm':
        pad(v,0,0,1.51,.95,.23,.34,'e9a458',8,.84)
        pad(v,0,0,1.53,.97,.38,.23,'ffe595',8,.84)
        v.palm(.18,0,.38,2.71,-.57,1.21)
        for x in (-.58,-.26,.55):
            v.bush(x,-.17,.38,.78)
    elif name=='sail':
        plaza.sailboat(v)(0,0,0,-.32,.75,v.coral)
    elif name=='cloud':
        for x,z,r in [(-.85,.05,.81),(-.28,.21,1.25),(.41,.11,.93),(.98,0,.61)]:
            v.ball('fffdf6',x,0,z+.42,r,.78,r*.87,28)
        v.ball('fffdf6',0,0,.32,2.62,.84,.56,28)
    elif name=='wood':
        cast.fill_light()
        platforms.timber(v,apron=True)


def render(names):
    import bpy
    sys.argv=['cutouts','--']
    import studio,plaza
    WORK.mkdir(exist_ok=True)
    assert WORK.resolve().parent==studio.WORK
    for name in names or PLACES+CAST:
        assert name in PLACES+CAST
        def compose():
            v=studio.village
            v.colors.clear()
            v.groups.clear()
            v.rng.seed(42)
            sc=bpy.context.scene
            v.finish.__globals__['scene']=sc
            v.scene=sc
            plaza.camera(v,studio.topics)
            size,z,w,h={
                'shore':(7.4,1.62,640,384),'water':(12,0,840,232),
                'palm':(5,1.65,272,272),'cloud':(3.32,.59,208,106),
                'sail':(4,1.46,196,196),'wood':(8,-.68,560,168),
                'couple':(5.3,1.5,372,304),
                'conga':(3.8,1.32,260,306),'keys':(3.8,1.32,260,306),
                'horn':(4.48,1.47,306,306)
            }.get(name,(3.4,1.47,232,274))
            studio.topics.frame(0,0,z,0,plaza.ANGLE,size)
            model(name,v)
            v.finish()
            sc.render.resolution_x,sc.render.resolution_y=w,h
            sc.cycles.samples=18
            sc.cycles.seed=7
            sc.cycles.max_bounces=2
            sc.cycles.device='CPU'
        compose.__name__=name
        studio.city.render(compose,destination=WORK,quality=96)


def pack(names=()):
    import json
    from PIL import Image
    OUT.mkdir(exist_ok=True)
    assert OUT.resolve().parent==HERE/'motion'
    for name in names or PLACES+CAST:
        if name not in PLACES+CAST:raise ValueError(name)
        im=Image.open(WORK/(name+'.webp'))
        l,t,r,b=im.getbbox()
        assert min(l,t,im.width-r,im.height-b)>=2,(name,im.size,im.getbbox())
        cropped=im.crop((l-2,t-2,r+2,b+2))
        path=OUT/(name+'.webp')
        cropped.save(path,quality=92,method=5)
        print(name,cropped.size,path.stat().st_size)
    from inventory import records
    rows=records(OUT)
    (OUT/'catalog.json').write_text(json.dumps(rows,indent=2)+'\n')


if __name__=='__main__':
    if sys.argv[1:2]==['pack']:pack(sys.argv[2:])
    else:render(sys.argv[sys.argv.index('--')+1:])
