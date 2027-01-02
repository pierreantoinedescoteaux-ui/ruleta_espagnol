"""Meadow for Orquesta. The risers and band must be changed together.

Use the original Blender players and rig, redirecting the isolated render jobs
and their packers to a second family. No production output or downloads.
"""
from math import sin, cos, tau
from pathlib import Path
from random import Random
import sys

HERE=Path(__file__).resolve().parent
WORK=HERE.parent/'.work/atelier'
OUT=HERE/'motion/meadow'
sys.path.insert(0,str(HERE))
sys.dont_write_bytecode=True
from platforms import pad


def meadow(v):
    rng=Random(33)
    pad(v,0,-.5,5.66,3.39,-.19,.34,'754634',2)
    pad(v,0,-.5,5.76,3.46,-.09,.25,'367646',2)
    pad(v,0,-.5,5.75,3.47,0,.205,'91c641',2)
    for sign in (-1,1):
        x=sign*3.63
        pad(v,x,.03,2.07,1.41,.211,.30,'358043',sign)
        pad(v,x,.03,2.03,1.38,.325,.214,'7aba38',sign)
    # Keep the front dancing lane and the rear instrument contact patches bare.
    for x,y,r in [(-5.22,-1.68,.51),(-4.81,-1.84,.31),(-5.02,-2.05,.35),
                  (5.16,-1.88,.64),(4.67,-1.79,.42),(4.93,-2.2,.37),
                  (-3.76,-3.13,.34),(3.46,-3.44,.25),(.53,2.17,.22)]:
        v.ball('58a640',x,y,-.025,1.52*r,1.25*r,.71*r)
        for i in range(7):
            a=tau*i/7
            v.leaf(['388a44','91cb31','b3da36'][i%3],x,y,.04,.9*r,.18*r,
                   r*rng.uniform(1,1.38),r*.64,a)
        if r>.38:
            for dx,dy in [(-.08,.04),(.14,-.12)]:
                with v.place(x+dx,y+dy,.58*r,0,1,.85):
                    for i in range(5):
                        a=tau*i/5
                        v.ball('fff2cb' if dx<0 else 'ffba17',.074*cos(a),.074*sin(a),0,.112,.112,.072,8)
                    v.ball('ff8f10',0,0,.038,.101,.101,.071,8)
    for i in range(33):
        x=rng.uniform(2.14,4.78)*rng.choice([-1,1])
        y=rng.uniform(-3.04,-1.72)
        for a in (.1,2.64):
            v.leaf(rng.choice(['c2de49','66ab32']),x,y,-.012,.092,.031,.15,.071,a)
    for i in range(13):
        x=rng.uniform(-1.3,1.3)
        y=rng.uniform(.25,2.04)
        v.ball('a6d540',x,y,-.015,.26,.27,.071,8)


def jobs():
    import rhythm_render, keys_render, rest_render
    modules=(rhythm_render,keys_render,rest_render)
    for mod,name in zip(modules,('meadow-left','meadow-right','meadow-release')):
        mod.WORK=WORK/name
        mod.WORK.mkdir(exist_ok=True)
        assert mod.WORK.resolve().parent==WORK
    return modules


def render(args):
    import bpy
    sys.argv=['meadow','--']
    import studio, plaza, cast
    def deck():
        v=studio.village
        v.colors.clear()
        v.groups.clear()
        v.rng.seed(42)
        sc=bpy.context.scene
        v.finish.__globals__['scene']=sc
        v.scene=sc
        plaza.camera(v,studio.topics)
        cast.fill_light()
        meadow(v)
        v.finish()
        sc.render.resolution_x,sc.render.resolution_y=600,360
        sc.cycles.samples=24
        sc.cycles.seed=7
        sc.cycles.max_bounces=2
    left,right,release=jobs()
    wanted=set(args or ('deck','ritmo','keys','release'))
    assert wanted<={'deck','ritmo','keys','release'}
    if 'deck' in wanted:
        studio.city.render(deck,destination=release.WORK,quality=95)
    # The original band scripts call cast.deck for the shared ground.
    original=cast.deck
    shirt=cast.LOOKS['maracas']
    try:
        cast.deck=meadow
        if 'ritmo' in wanted:
            left.render(range(40))
            cast.LOOKS['maracas']=shirt
        if 'keys' in wanted:
            right.render(range(40))
        if 'release' in wanted:
            release.render()
    finally:
        cast.deck=original
        cast.LOOKS['maracas']=shirt


def pack():
    from shutil import copyfile
    left,right,release=jobs()
    # Reuse all the original packers and their crop/split checks. Stage their
    # files under scratch before publishing any of the alternate family.
    root=WORK/'meadow-pack'
    stage=root/'motion'
    stage.mkdir(parents=True,exist_ok=True)
    assert stage.resolve().parent.parent==WORK
    for mod in (left,right,release):
        mod.HERE=root
        mod.pack()
    copyfile(release.WORK/'deck.webp',stage/'deck.webp')
    check(stage)
    OUT.mkdir(exist_ok=True)
    assert OUT.resolve().parent==HERE/'motion'
    for name in ('deck','ritmo','keys','rest','raise'):
        copyfile(stage/(name+'.webp'),OUT/(name+'.webp'))


def check(path=OUT):
    from PIL import Image
    import numpy as np
    import json
    motion=HERE/'motion'
    rig=json.loads((motion/'staging.json').read_text())
    meta=json.loads((motion/'dance.json').read_text())
    base=Image.open(path/'deck.webp').convert('RGBA')
    assert base.size==tuple(rig['stage'])
    l,t,r,b=base.getbbox()
    assert l>0 and r<600 and t>=228 and b<360
    turf=np.asarray(base).astype(int)
    # Check every wing and finish against its original clear-air silhouette.
    # At the lower edge a mismatch would leave an orange band or cut a foot.
    seams=[]
    poses=0
    for name in ('ritmo','keys','rest','raise'):
        old=Image.open(motion/(name+'.webp'))
        current=Image.open(path/(name+'.webp'))
        assert current.size==old.size
        w=current.width//8
        for i in range((current.height//148)*8):
            x,y=i%8*w,i//8*148
            cell=np.asarray(current.crop((x,y,x+w,y+148))).astype(int)
            silhouette=np.asarray(old.crop((x,y,x+w,y+96)))[:,:,3]
            assert np.array_equal(silhouette,cell[:96,:,3]),(name,i)
            for start in range(0,w,216):
                dest=384 if start or name=='keys' else 0
                strip=cell[-3:,start:start+216,:3]
                seams.append(abs(strip-turf[277:280,dest:dest+216,:3]).mean())
            poses+=1
    assert poses==96 and max(seams)<10,(poses,max(seams))
    # Every dancer's lowest contact column must land on opaque green turf,
    # including alternate turns, slips and the last frame of each handoff.
    contacts=[]
    for key in ('solos','join','turn','stumble'):
        d=meta[key]
        sheet=Image.open(motion/(key+'.webp')).getchannel('A')
        for i in range(d['count']):
            w,h=d['w'],d['h']
            x,y=i%d['cols']*w,i//d['cols']*h
            ys,xs=np.nonzero(np.asarray(sheet.crop((x,y,x+w,y+h)))>190)
            near=ys>=ys.max()-2
            coords=np.stack((xs[near]+d['x'],ys[near]+d['y']),axis=1)
            xx,yy=np.rint((coords-rig['sourceFeet'])*rig['frontZoom']+rig['frontFeet']).astype(int).T
            colors=turf[yy,xx]
            assert (colors[:,3]==255).all() and (colors[:,1]>colors[:,0]).all(),(key,i)
            contacts.append(yy.max())
    print(f'{poses} matching rear silhouettes, worst mean floor seam {max(seams):.2f}/255. '
          f'{len(contacts)} front poses land on grass at y={min(contacts)}–{max(contacts)}.')


if __name__=='__main__':
    if sys.argv[1:]==['pack']:
        pack()
    elif sys.argv[1:]==['check']:
        check()
    else:
        render(sys.argv[sys.argv.index('--')+1:])
