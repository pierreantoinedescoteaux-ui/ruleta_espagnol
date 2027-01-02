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
        if key in ('hands','pulse'):
            # Keep the same two-bar groove before and after the bassist enters.
            j=length+length//2
            groove=seam(raw[j:2*length],raw[j-1920:j])
            y=np.tile(groove,(2,1))
        # Use a seekable output so the MP3 carries gapless trim information.
        path=dest/(key+'.mp3')
        subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','2','-i','-',
                        '-b:a','112k',str(path)],input=y.astype('<f4').tobytes(),check=True)
        spec['parts'][key]=dict(file=path.name,bytes=path.stat().st_size,
           kind='two-bar repeated estimate' if key in ('pulse','hands') else 'estimate')
    from keyboard import rebuild
    rebuild(work,dest,spec)
    from bass import rebuild_bass
    rebuild_bass(work,dest,spec)
    (dest/'loop.json').write_text(json.dumps(spec,indent=2)+'\n')


def b64(data):
    return base64.b64encode(data).decode()


def demo():
    """Exercise each threshold, replacing only the active layer gains."""
    work.mkdir(parents=True,exist_ok=True)
    stage=json.loads((here.parent/'motion/staging.json').read_text())
    beats=stage['arrivalBeats']
    beat=stage['beatMs']/1000
    assert beat==.6 and stage['finishBeat']%16==0
    loops=stage['finishBeat']//16
    x=np.zeros((loops*460800,2),'f')
    for i,key in enumerate(order):
        path=dest/(key+'.mp3')
        raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-f','f32le','-'])
        buf=np.frombuffer(raw,dtype='<f4').reshape(-1,2)
        assert len(buf)==460800
        start=round(beats[max(i-1,0)]*beat*rate)
        age=(np.arange(len(x))-start)/rate
        gain=np.clip(age/.012,0,1)*(.56+.44*np.clip(age/.46,0,1))
        part=np.tile(buf,(loops,1))*gain[:,None]
        assert not part[:start].any() and part[start:start+rate].std()>.005,key
        x+=part
    assert not x[:round(beats[0]*beat*rate)].any()
    tail=round(.84*rate)
    x[-tail:]*=np.cos(np.linspace(0,np.pi/2,tail))[:,None]**2
    assert np.max(np.abs(x))<1
    wavfile.write(work/'Orquesta-layers.wav',rate,x)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(work/'Orquesta-layers.wav'),
                    '-b:a','192k',str(work/'Orquesta-layers.mp3')],check=True)
    return x


def backdrops(motion):
    """Each cities.json key names an opaque art/<id>.webp with the plaza camera."""
    from io import BytesIO
    from PIL import Image
    spec=json.loads((motion/'cities.json').read_text())
    assert spec['cities'][spec['fallback']]['floor']=='wood'
    size=tuple(json.loads((motion/'staging.json').read_text())['stage'])
    plates={}
    for key in spec['cities']:
        assert key.isascii() and key.isalnum() and spec['cities'][key]['floor'] in spec['floors']
        with Image.open(motion.parent/'art'/(key+'.webp')) as src:
            assert src.size==(1080,648) and src.mode=='RGB',key
            assert src.width*size[1]==src.height*size[0]
            out=BytesIO()
            src.resize(size,Image.Resampling.LANCZOS).save(out,'WEBP',quality=90,method=5)
            plates[key]=out.getvalue()
    # The wings include the deck behind each player's feet. The five
    # related images must agree on dimensions and always change as a unit.
    floors={}
    sizes={'deck':size,'band':(1728,740),'keys':(1728,740),'rest':(3456,148),'raise':(3456,148)}
    for name,folder in spec['floors'].items():
        family={}
        for role,dims in sizes.items():
            path=motion/folder/('ritmo.webp' if role=='band' else role+'.webp')
            if not path.exists() and name!='wood':
                print('Incomplete floor, using wood:',name)
                break
            with Image.open(path) as img:
                assert img.size==dims and img.mode=='RGBA',path
            family[role]=path.read_bytes()
        else:
            floors[name]=family
    return spec,plates,floors


def urls(images):
    return {k:'data:image/webp;base64,'+b64(v) for k,v in images.items()}


def package(compact=False):
    spec=json.loads((dest/'loop.json').read_text())
    assert list(spec['parts'])==order
    bank={bpm:[] for bpm in ([100] if compact else bpms)}
    render=work/'tempos'
    render.mkdir(parents=True,exist_ok=True)
    for key in order:
        path=dest/(key+'.mp3')
        assert path.stat().st_size==spec['parts'][key]['bytes']
        raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-f','f32le','-'])
        x=np.frombuffer(raw,dtype='<f4').reshape(-1,2)
        assert len(x)==spec['frames']
        for bpm in bank:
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
    motion=here.parent/'motion'
    assets={k:motion/(k+'.webp') for k in ['solos','join','turn','stumble']}
    cities,plates,floors=backdrops(motion)
    images={k:v.read_bytes() for k,v in assets.items()}
    if compact:
        # Resize each cell separately to avoid contamination from neighboring poses.
        from PIL import Image
        from io import BytesIO
        for name in ['solos','join','turn','stumble']:
            src=Image.open(assets[name]).convert('RGBA')
            cols,rows=src.width//312,src.height//218
            small=Image.new('RGBA',(cols*188,rows*132))
            for y in range(rows):
                for x in range(cols):
                    cell=src.crop((312*x,218*y,312*(x+1),218*(y+1)))
                    small.paste(cell.resize((188,132),Image.Resampling.LANCZOS),(188*x,132*y))
            out=BytesIO()
            small.save(out,'WEBP',quality=89,method=5)
            images[name]=out.getvalue()
    cheers={k:b64((here/(k+'.mp3')).read_bytes()) for k in ['bravo','ole','crowd']}
    depth={name:(motion/(name+'.webp')).read_bytes() for name in ('harbor','apron')}
    page=(here/'mixer.html.in').read_text().replace('/*BANK*/',json.dumps(bank))
    page=page.replace('/*DEPTH*/',json.dumps(urls(depth)))
    page=page.replace('/*PICTURES*/',json.dumps(urls(images))).replace('/*CITIES*/',json.dumps(cities))
    page=page.replace('/*PLATES*/',json.dumps(urls(plates))).replace('/*FLOORS*/',
        json.dumps({name:urls(family) for name,family in floors.items()}))
    page=page.replace('/*STAGING*/',(motion/'staging.json').read_text())
    page=page.replace('/*BAND*/',(motion/'band.js').read_text())
    page=page.replace('/*ENDING*/',(motion/'ending.js').read_text()).replace('/*CHEERS*/',json.dumps(cheers))
    if compact:
        page=page.replace('<option>90</option>','').replace('<option>110</option>','')
        print('compact WebP bytes',sum(len(v) for bank in (images,plates,depth,*floors.values()) for v in bank.values()))
    (work/('Orquesta-Mobile.html' if compact else 'Orquesta.html')).write_text(page)
    return page


if __name__=='__main__':
    if '--export' in sys.argv:
        export()
    demo()
    if '--only-export' not in sys.argv:
        package('--mobile' in sys.argv)
