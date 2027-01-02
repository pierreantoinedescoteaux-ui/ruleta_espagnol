"""Export a common 16-beat loop. Use --export only when replacing the review source."""
from pathlib import Path
from scipy.io import wavfile
import sys, subprocess, json, base64
import numpy as np

here=Path(__file__).resolve().parent
work=here.parents[1]/'.work/atelier'
dest=here/'loop'
rate=48000
bpms=[90,100,110]
order=['pulse','hands','upright','keys','brass']


def seam(section,previous):
    # Lead into the same pickup on every pass, keeping the attack itself.
    y=section.copy()
    n=len(previous)
    w=np.sin(np.linspace(0,np.pi/2,n))[:,None]**2
    y[-n:]=section[-n:]*(1-w)+previous*w
    return y


def export():
    dest.mkdir(exist_ok=True)
    length=460800
    spec=dict(version=1,bpm=100,beats=16,rate=rate,frames=length,entryScores=[0,5,11,18,26],
              sourceOffset=9.6,fadeInSamples=0,pickupBlendSamples=1920,
              source='Orquesta, original Sound audition. Live Sprint unchanged.',parts={})
    for key in order:
        sr,raw=wavfile.read(work/'Orquesta-parts'/(key+'.wav'))
        assert sr==rate and raw.shape==(length*3,2)
        y=seam(raw[length:2*length],raw[length-1920:length])
        assert np.allclose(y[-1],raw[length-1],atol=1e-6)
        # Use a seekable output so the MP3 carries gapless trim information.
        path=dest/(key+'.mp3')
        subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','2','-i','-',
                        '-b:a','112k',str(path)],input=y.astype('<f4').tobytes(),check=True)
        spec['parts'][key]=dict(file=path.name,bytes=path.stat().st_size,
           kind='estimate')
    (dest/'loop.json').write_text(json.dumps(spec,indent=2)+'\n')


def b64(data):
    return base64.b64encode(data).decode()


def demo():
    """Exercise each threshold, replacing only the active layer gains."""
    work.mkdir(parents=True,exist_ok=True)
    x=np.zeros((1382400,2),'f')
    for i,key in enumerate(order):
        path=dest/(key+'.mp3')
        raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-f','f32le','-'])
        buf=np.frombuffer(raw,dtype='<f4').reshape(-1,2)
        assert len(buf)==460800
        start=round(i*4.8*rate)
        gain=np.clip((np.arange(len(x))-start)/(.035*rate),0,1)
        if not i:
            gain*=.32+.68*np.clip((np.arange(len(x))-4.8*rate)/(.035*rate),0,1)
        x+=np.tile(buf,(3,1))*gain[:,None]
    x[-9600:]*=np.linspace(1,0,9600)[:,None]
    assert np.max(np.abs(x))<1
    wavfile.write(work/'Orquesta-layers.wav',rate,x)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(work/'Orquesta-layers.wav'),
                    '-b:a','192k',str(work/'Orquesta-layers.mp3')],check=True)
    return x


def package():
    spec=json.loads((dest/'loop.json').read_text())
    assert list(spec['parts'])==order
    bank={bpm:[] for bpm in bpms}
    render=work/'tempos'
    render.mkdir(parents=True,exist_ok=True)
    for key in order:
        path=dest/(key+'.mp3')
        assert path.stat().st_size==spec['parts'][key]['bytes']
        raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-f','f32le','-'])
        x=np.frombuffer(raw,dtype='<f4').reshape(-1,2)
        assert len(x)==spec['frames']
        for bpm in bpms:
            target=path
            if bpm!=100:
                target=render/(str(bpm)+'-'+path.name)
                if not target.exists() or target.stat().st_mtime<max(path.stat().st_mtime,Path(__file__).stat().st_mtime):
                    # Context on both sides keeps the downbeat away from the stretch boundaries.
                    buf=np.concatenate((x[-96000:],x,x[:96000]))
                    stretched=subprocess.check_output(['ffmpeg','-loglevel','error','-f','f32le','-ar',str(rate),
                        '-ac','2','-i','-','-af',f'rubberband=tempo={bpm/100}:channels=together','-f','f32le','-'],input=buf.tobytes())
                    a=np.frombuffer(stretched,dtype='<f4').reshape(-1,2)
                    j=round(96000*100/bpm)
                    n=round(rate*960/bpm)
                    y=seam(a[j:j+n],a[j-1920:j])
                    assert len(y)==n
                    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','2','-i','-',
                        '-b:a','112k',str(target)],input=y.astype('<f4').tobytes(),check=True)
            bank[bpm].append(b64(target.read_bytes()))
        print(key,flush=True)
    assets={'keys':here.parent/'motion/keys.webp','city':here.parent/'art/cartagena.webp','band':here.parent/'motion/ritmo.webp','deck':here.parent/'motion/deck.webp'}
    page=(here/'mixer.html.in').read_text().replace('/*BANK*/',json.dumps(bank)).replace('/*PICTURES*/',
        json.dumps({k:'data:image/webp;base64,'+b64(v.read_bytes()) for k,v in assets.items()}))
    (work/'Orquesta.html').write_text(page)
    return page


if __name__=='__main__':
    if '--export' in sys.argv:
        export()
    demo()
    if '--only-export' not in sys.argv:
        package()
