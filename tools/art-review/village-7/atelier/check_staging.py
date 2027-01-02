"""Check the Orquesta rig, alpha envelopes and optionally the delivered film."""
from pathlib import Path
import json, subprocess, sys
import numpy as np
from PIL import Image

A=Path(__file__).resolve().parent
M=A/'motion'
W=A.parent/'.work/atelier'
S=json.loads((M/'staging.json').read_text())
D=json.loads((M/'dance.json').read_text())


def atlas(name,w,h,cols,n):
    image=np.asarray(Image.open(M/(name+'.webp')).getchannel('A'))
    assert image.shape==((n+cols-1)//cols*h,w*cols)
    return image.reshape(-1,h,cols,w).transpose(0,2,1,3).reshape(-1,h,w)[:n]


def geometry():
    assert S['stage']==[600,360]
    ratio=S['duoSourceScale']*S['frontZoom']/S['rearScale']
    assert 1.05<=ratio<=1.18,ratio
    for path in ['ensemble_keys.py','rhythm_render.py']:
        assert (','+str(S['rearScale']).lstrip('0')+'):') in (A/path).read_text()
    assert (A/'duet.py').read_text().count(','+str(S['duoSourceScale'])+'):')>=2
    edges=[]
    for key,split in [('ritmo',145),('keys',112)]:
        # Exclude the shared plinth, which crosses the atlas split below row 96.
        bank=atlas(key,216,148,8,40)[:,:96]
        assert not bank[:,:,split-1:split+1].any()
        if key=='ritmo':assert not bank[:,:,73:75].any()
        occupied=bank>190
        for l,r in ([(0,74),(74,145),(145,216)] if key=='ritmo' else [(0,112),(112,216)]):
            top=np.argmax(occupied[:32,:,l:r].any(axis=2),axis=1)+132
            assert top.min()>=162 and top.max()<=192,(key,l,top)
        xs=np.nonzero(occupied)[2]
        edges.append(xs.max()+1 if key=='ritmo' else xs.min()+384)
    for key in ['raise','rest']:
        cells=atlas(key,432,148,8,8)
        assert not cells[:,:96,214:218].any()
        assert all((frame[:96]>190).sum()>6000 for frame in cells)
    min_gap=600
    floor=[]
    for name in ['solos','join','turn','stumble']:
        d=D[name]
        poses=atlas(name,d['w'],d['h'],d['cols'],d['count'])
        for i,pose in enumerate(poses):
            y,x=np.nonzero(pose>190)
            z=S['frontZoom']
            X=S['frontFeet'][0]+z*(x+d['x']-S['sourceFeet'][0])
            Y=S['frontFeet'][1]+z*(y+d['y']-S['sourceFeet'][1])
            gap=min(X.min()-edges[0],edges[1]-(X.max()+z))
            assert gap>=S['minimumGap'],(name,i,gap)
            assert 307<=Y.max()<=331 and Y.min()>190,(name,i,Y.max())
            if name=='solos':
                assert 84<=np.ptp(Y)<=106,(i,np.ptp(Y))
            min_gap=min(min_gap,gap)
            floor.append(Y.max())
    assert min_gap*292/600>=4
    print(f'{len(floor)} foreground poses, 80 wing cells and 16 releases, ratio {ratio:.3f}, '
          f'minimum gap {min_gap:.1f}px, foot envelope {min(floor):.1f}–{max(floor):.1f}px')
    assert S['arrivalBeats']==sorted(set(S['arrivalBeats'])) and len(S['arrivalBeats'])==4
    assert 0<S['arrivalBeats'][0] and S['arrivalBeats'][-1]<S['duetBeat']==S['finishBeat']-16


def movie():
    video=W/'Orquesta-Sprint-7.mp4'
    def decode(*args):
        return subprocess.check_output(['ffmpeg','-v','error','-i',str(video),*args,'-'])
    pcm=np.frombuffer(decode('-ar','48000','-ac','2','-f','f32le'),'<f4').reshape(-1,2)
    beat=S['beatMs']/1000
    times=np.array([*S['arrivalBeats'],S['duetBeat'],S['finishBeat']])*beat
    assert not pcm[:int((times[0]-.03)*48000)].any()
    for t in times:
        assert pcm[round(t*48000):round((t+1)*48000)].std()>.005,t
    assert pcm[-12000:].std()<.0001
    expected=round((times[-1]+7.2)*30)
    frames=int(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0',
        '-show_entries','stream=nb_frames','-of','csv=p=0',str(video)]).split(b',')[0])
    assert expected==frames
    # Compare the encoded silhouettes against the empty stage on both phones.
    # Reuse identical music phase to catch the foreground covering either wing.
    for width in (320,412):
        height=round(width*.6)
        pixels=decode('-vf',f'fps=5,scale={width}:{height}','-pix_fmt','rgb24','-f','rawvideo')
        images=np.frombuffer(pixels,np.uint8).reshape(-1,height,width,3)
        def region(t,l,r,y=184,b=229):
            return images[round(t*5),round(y*width/600):round(b*width/600),
                          round(l*width/600):round(r*width/600)].astype(float)
        for t,(l,r) in zip(times,[(23,137),(151,207),(425,477),(504,565),(236,381)]):
            y,b=(239,308) if l==236 else (184,229)
            empty=region(0,l,r,y,b)
            before=abs(region(t-1,l,r,y,b)-empty).mean()
            after=abs(region(t+.8,l,r,y,b)-empty).mean()
            assert before<8 and after>23,(width,t,before,after)
        for t in np.arange(times[4],times[5]-.7,.2):
            for l,r in [(146,214),(422,492)]:
                delta=abs(region(t,l,r,168,267)-region(t-16*beat,l,r,168,267)).mean()
                assert delta<7,(t,l,delta)
        print(width,'five visible entries, bass and piano remain in view')
    # Guard against a hard cut from the end of a phrase to the trumpet salute.
    crop=decode('-ss',str(times[-1]-.4),'-t','0.6','-vf','crop=180:172:890:294',
                '-pix_fmt','gray','-f','rawvideo')
    changes=np.abs(np.diff(np.frombuffer(crop,np.uint8).reshape(-1,172,180).astype(float),axis=0))
    print('Horn lift, mean absolute change by frame',changes.mean((1,2)).round(2))
    assert changes[11].mean()<4 and (changes[:11].mean((1,2))>1).sum()>=4
    print(frames,'frames, silent opening and tail, audible entries and applause')


if __name__=='__main__':
    geometry()
    if '--film' in sys.argv:
        movie()
