"""Create two aligned five-channel arrangements for isolated review."""
from pathlib import Path
from scipy import signal,ndimage
from scipy.io import wavfile
import numpy as np
import hashlib,json,subprocess,math

HERE=Path(__file__).resolve().parent
work=HERE.parents[1]/'.work/atelier'
root=HERE.parents[4]
out=work/'Orquesta-parts'
out.mkdir(exist_ok=True)
sr=48000
R=sr//100*15
n=192*R
names=['bed','conga','bass','shaker','bongo']
gates=[0,5,11,18,26]


def load(name):
    y=np.load(work/'separation'/(name+'.npy'))
    return signal.resample_poly(y,160,147,axis=0)[:n]


def split(y):
    # Three soft estimates from the separated drum bus. Use broad, overlapping
    # frequency weights and contact priors. The sum must recover the drum bus.
    kw=dict(fs=sr,nperseg=1536,noverlap=1152)
    f,t,z=signal.stft(y.T,**kw)
    i=(t/.15)%8
    def near(hits):
        return np.exp(-np.min([((i-j+4)%8-4)**2 for j in hits],axis=0)/.24)
    f=f[:,None]
    body=1/(1+(f/770)**1.9)
    air=1/(1+(4500/(f+1))**3)
    mid=1-body-air
    c=(body+.36*mid+.07*air)*(.52+1.3*near([0,2,6,7]))
    b=(.20*body+.50*mid+.09*air)*(.30+2.2*near([1,4]))
    s=.014*body+.105*mid+.89*air
    def layer(weight):
        mask=ndimage.gaussian_filter(weight/(c+b+s),(.6,1.1))
        return signal.istft(z*mask,**kw)[1].T[:n]
    first=layer(c)
    fourth=layer(b)
    return first,y-first-fourth,fourth


def dry():
    # These three parts are individual CC0 recordings. Keep all attacks
    # referenced to the same 150 ms subdivision used by ensemble.py.
    bank={}
    for key in ['conga','muted','bongo','maracas']:
        rate,x=wavfile.read(root/'assets/sounds'/(key+'.wav'))
        assert rate==24000
        bank[key]=x.astype('f')/32768
    rng=np.random.default_rng(28)
    tracks=np.zeros((3,n,2),'f')
    def hit(part,key,at,amp,pitch,pan):
        count=round(2*len(bank[key])/pitch)
        x=signal.resample(bank[key],count)
        x[-360:]*=np.linspace(1,0,360)
        j=round(at*sr)
        # Wrap the tails at the edge of the loop.
        idx=np.arange(j,j+len(x))%n
        tracks[part,idx]+=x[:,None]*np.array([1-pan,1+pan])*amp*rng.uniform(.89,1.07)
    for k in range(192):
        t=k*.15+rng.uniform(-.004,.004)
        i=k%8
        if i in [0,2]:
            hit(0,'muted',t,.14 if i==2 else .073,.98 if i==0 else 1.075,-.12)
        if i in [6,7]:
            hit(0,'conga',t-.011,.195 if i==6 else .14,.94 if i==6 else 1.08,-.12)
        if i in [1,4]:
            hit(2,'bongo',t-.006,.115 if i==1 else .155,1.24 if i==1 else .92,.12)
        hit(1,'maracas',t-.028,.071 if i%2 else .038,[.91,1.04,.97,1.08][i%4],.08)
    return tracks


def build():
    path=work/'Orquesta.wav'
    assert hashlib.sha256(path.read_bytes()).hexdigest()=='677782bd3dc824dfea94021fe64847f9b10caa8481c7f00d9719f1921f29ff93'
    rate,x=wavfile.read(path)
    assert rate==sr and x.shape==(n,2)
    x=x.astype('f')/32768
    bass=load('bass')
    drums=load('drums')
    bed=x-drums-bass
    c,s,b=split(drums)
    # The model distributed the rolling keyboard line over two labels.
    # Keep both together. Assign the remaining music to the horn section.
    keys=load('piano')+load('guitar')
    groups={'pulse':s,'hands':c+b,'upright':bass,'keys':keys,'brass':bed-keys}
    assert np.max(np.abs(sum(groups.values())-x))<1e-5
    for key,y in groups.items():
        wavfile.write(out/(key+'.wav'),sr,y.astype('<f4'))
    original=[bed,c,bass,s,b]
    error=float(np.max(abs(sum(original)-x)))
    assert error<1e-5
    print('original residual',error,flush=True)
    replacements=dry()
    stems=dict(zip(names,original))
    for key,v in zip(('conga','shaker','bongo'),replacements):
        stems[key+'-dry']=v
    info=dict(version=1,bpm=100,sampleRate=sr,frames=n,beats=48,thresholds=gates,order=names,
              approval='Review only. Full-band musical direction liked. Separation pending.',
              sourceSHA256=hashlib.sha256(path.read_bytes()).hexdigest(),maxError=error,tracks={})
    for key,y in stems.items():
        assert y.shape==x.shape and np.max(abs(y))<1.5 and np.std(y)>.0001
        print(key,'rms',round(float(np.std(y)),4),'peak',round(float(np.max(abs(y))),4),flush=True)
        wavfile.write(out/(key+'.wav'),sr,y.astype('<f4'))
        file=out/(key+'.mp3')
        subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(out/(key+'.wav')),'-b:a','128k',str(file)],check=True)
        info['tracks'][key]=dict(file=file.name,bytes=file.stat().st_size,source='CC0 one shots' if key.endswith('-dry') else 'estimate')
    (out/'parts.json').write_text(json.dumps(info,indent=2)+'\n')
    for mode in ('original','rebuilt'):
        mix=np.zeros_like(x)
        for i,name in enumerate(names):
            track=stems[name+('-dry' if mode=='rebuilt' and i in [1,3,4] else '')]
            start=i*32*R
            ramp=np.clip((np.arange(n)-start)/(.045*sr),0,1)
            mix+=track*ramp[:,None]
        mix[-sr:]*=np.linspace(1,0,sr)[:,None]
        mix*=min(.91/np.max(abs(mix)),1.25)
        wavfile.write(out/(mode+'-build.wav'),sr,mix)
        subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(out/(mode+'-build.wav')),
                        '-b:a','192k',str(work/(mode+'-build.mp3'))],check=True)


if __name__=='__main__':
    build()
