"""Inspect audible attacks and match the filmed hands to their authored contact poses."""
from pathlib import Path
from scipy import signal
from PIL import Image
import json, subprocess, sys
import numpy as np
from bass import decode

A=Path(__file__).resolve().parents[1]
M=A/'motion'
W=A.parent/'.work/atelier'
S=json.loads((M/'staging.json').read_text())
L=A/'sound/loop'
spec=json.loads((L/'loop.json').read_text())


def pluck_offsets(y,sr,contacts):
    # The low strings ring through rests. Locate the brighter pick attack
    # relative to each note's own peak. Include the seam at step zero.
    filt=signal.butter(3,(1200,5100),fs=sr,btype='bandpass',output='sos')
    detail=signal.sosfilt(filt,y)
    bins=detail.reshape(-1,sr//200).std(axis=1)  # 5 ms
    offsets=np.arange(-40,40)  # ±200 ms, shorter than the closest pluck spacing
    centers=np.asarray(contacts)*len(bins)//64
    windows=bins[(centers[:,None]+offsets)%len(bins)]
    rise=windows>=.5*windows.max(axis=1,keepdims=True)
    return 5*offsets[rise.argmax(axis=1)]


def late_or_early(contacts,delay):
    return {step:int(ms) for step,ms in zip(contacts,delay) if abs(ms)>1000/30}


def check_controls(y,sr,contacts):
    # Move one well-separated attack without clicks at the edit boundaries.
    step=max(contacts[1:-1],key=lambda s:min(abs(s-t) for t in contacts if t!=s))
    center=step*len(y)//64
    start,stop=center-sr//20,center+sr//4
    note=y[start:stop].copy()
    fade=sr//50
    ramps=np.hanning(2*fade)
    note[:fade]*=ramps[:fade]
    note[-fade:]*=ramps[fade:]
    for lag in (None,80,150):
        altered=y.copy()
        altered[start:stop]-=note
        if lag is not None:
            shift=lag*sr//1000
            altered[start+shift:stop+shift]+=note
        errors=late_or_early(contacts,pluck_offsets(altered,sr,contacts))
        assert set(errors)=={step},('expected one bass fault',step,lag,errors)
    print('Bass controls rejected a missing pluck and 80/150 ms delays at step',step)


def check_sound():
    assert spec['parts']['upright']['pluckSteps']==S['contacts'][2]
    assert spec['parts']['upright']['stepsPerBeat']==4
    assert spec['bpm']*S['beatMs']==60000
    for i,(name,band) in enumerate([('hands',(140,850)),('pulse',(5200,15000)),('upright',(265,5100))]):
        y=decode(L/(name+'.mp3')).mean(axis=1)
        sr=spec['rate']
        assert len(y)==spec['frames']
        if i<2:
            a,b=np.split(y,2)
            assert np.corrcoef(a,b)[0,1]>.98,'Backing pattern changed during the unlock'
        env=signal.sosfilt(signal.butter(3,band,fs=sr,btype='bandpass',output='sos'),y)
        # 5 ms windows. Search around each nominal sixteenth for a local accent.
        levels=np.roll(env,int(.05*sr)).reshape(64,30,-1).std(axis=2)
        contacts=S['contacts'][i]
        assert sorted(set(contacts))==contacts and contacts[0]==0
        assert i==2 or len(contacts)%2==0
        strengths=levels[contacts,:23].max(axis=1)/levels.max()
        assert strengths.min()>.09,(name,strengths)
        print(name,len(contacts),'contacts, weakest local accent',round(strengths.min(),3))
        if i==2:
            delay=pluck_offsets(y,sr,contacts)
            errors=late_or_early(contacts,delay)
            assert not errors,('missing or mistimed upright attack (step, ms)',errors)
            print('Upright attack offsets (ms)',delay.min(),'to',delay.max())
            if '--controls' in sys.argv:
                check_controls(y,sr,contacts)
        if '--inspect' in sys.argv:
            # Advice for another take. The artist selects the foreground gestures.
            print('grid strengths (%)',np.rint(100*levels.max(axis=1)/levels.max()).astype(int).tolist())


def check_film():
    path=W/'Orquesta-Sprint-7.mp4'
    start=S['arrivalBeats'][1]*S['beatMs']/1000
    assert start==9.6
    # Check a complete phrase before the piano joins, independently of the JS player.
    stream=subprocess.check_output(['ffmpeg','-v','error','-ss',str(start),'-t','9.6','-i',str(path),
        '-vf','scale=600:360,crop=216:148:0:132','-pix_fmt','rgb24','-f','rawvideo','-'])
    video=np.frombuffer(stream,np.uint8).reshape(288,148,216,3)
    atlas=np.asarray(Image.open(M/'ritmo.webp').convert('RGB'))
    library=atlas.reshape(5,148,8,216,3).transpose(0,2,1,3,4).reshape(40,148,216,3)[:32]
    # Hand, instrument and cuff windows exclude most of the face and the deck.
    for i,(name,l,r,t,b) in enumerate([('conga',13,71,74,111),('shakers',75,143,47,102),('bass',145,206,75,128)]):
        models=library[:,t:b,l:r].astype(float)
        moving=models.std(0).mean(axis=-1)>18
        assert moving.sum()>50
        refs=models[:,moving]
        frames=video[:,t:b,l:r][:,moving].astype(float)
        found=[]
        for j,step in enumerate(S['contacts'][i]):
            index=step*4.5
            around=np.arange(max(0,int(index)-1),min(288,int(index)+3))
            distances=abs(frames[around,None]-refs[None]).mean(axis=(2,3))
            best=distances.argmin(axis=1)
            target=16 if i==2 else j%2*16
            phase=abs((best-target+16)%32-16)
            ok=(phase<=2)&(abs(around-index)<=1.01)
            if ok.any():found.append(step)
            elif '--inspect' in sys.argv:print('inspect',name,step,best.tolist())
        print(name,len(found),'of',len(S['contacts'][i]),'contacts within one video frame and two pose cells')
        assert len(found)>=.9*len(S['contacts'][i]),name


if __name__=='__main__':
    check_sound()
    if '--film' in sys.argv:check_film()
