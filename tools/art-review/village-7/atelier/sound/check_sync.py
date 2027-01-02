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
