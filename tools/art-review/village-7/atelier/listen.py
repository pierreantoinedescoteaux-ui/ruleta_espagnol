"""Three blind-friendly, level-matched audition clips from the local review kit."""
from performance import template, HERE, WORK, which, sync_playwright
import base64, json, subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import fftconvolve, butter, sosfilt

rate=48000
seconds=10.1
variants=('plaza','patio','teatro')


def room(x):
    # Keep the direct sound centered. Short, asymmetric reflections add
    # a small room. Reduce low-frequency wash and audition the fold-down.
    y=sosfilt(butter(2,[185,7300],fs=rate,btype='bandpass',output='sos'),x)
    rng=np.random.default_rng(427)
    t=np.arange(round(.38*rate))/rate
    channels=[]
    for gap in (.013,.019):
        ir=rng.standard_normal(len(t))*np.exp(-t*16)
        ir[t<.029]=0
        ir*=.102/np.linalg.norm(ir)
        ir[round(rate*gap)]=.099
        ir[round(rate*gap*2.45)]=.052
        channels.append(x+fftconvolve(y,ir)[:len(x)])
    mix=np.stack(channels,axis=-1)
    mix[-4800:]*=np.linspace(1,0,4800)[:,None]
    return mix


def main():
    html=template().replace('/*CFG*/',json.dumps(dict(bars=4,bpm=100,cue='band',first=0,last=8,offsets=[0]*6)))
    with sync_playwright() as pw:
        br=pw.chromium.launch(executable_path=which('chromium'))
        p=br.new_page(offline=True)
        p.set_content(html)
        p.add_script_tag(content=(HERE/'sound/choices.js').read_text())
        p.evaluate("""async ()=>{
          ctx=new OfflineAudioContext(1,48000,48000)
          for(const [k,b] of Object.entries(wav)){
            if(k.startsWith('nylon')||['bravo','ole','crowd'].includes(k))continue
            samples.set(k,await ctx.decodeAudioData(Uint8Array.from(atob(b),x=>x.charCodeAt(0)).buffer))
          }
        }""")
        tracks=[]
        for name in variants:
            audio=p.evaluate("""name=>{
              ctx=new OfflineAudioContext(1,484800,48000)
              const bus=ctx.createGain()
              bus.gain.value=.60
              bus.connect(ctx.destination)
              choice(name,bus,0,600,4)
              bus.gain.setValueAtTime(.60,9.54)
              bus.gain.linearRampToValueAtTime(0,9.68)
              return ctx.startRendering().then(buf=>{
                const bytes=new Uint8Array(buf.getChannelData(0).buffer)
                let s=''
                for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
                return btoa(s)
              })
            }""",name)
            x=np.frombuffer(base64.b64decode(audio),dtype='<f4')
            assert len(x)==round(rate*seconds) and np.isfinite(x).all() and np.max(np.abs(x))>.01
            mix=room(x)
            tracks.append(mix/np.sqrt(np.mean(mix**2)))
        br.close()
    gain=min(.15,.905/max(np.max(np.abs(x)) for x in tracks))
    combined=[]
    for name,y in zip(variants,tracks):
        out=np.rint(gain*y*32767).astype('<i2')
        print(name,'rms',round(gain,3),'peak',round(np.max(np.abs(y))*gain,3),flush=True)
        assert np.max(np.abs(out))<30000
        assert np.corrcoef(out.T)[0,1]>.75
        wavfile.write(WORK/(name+'.wav'),rate,out)
        combined.append(out)
    wavfile.write(WORK/'Salsa-ABC.wav',rate,np.concatenate(combined))
    for name in (*variants,'Salsa-ABC'):
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(WORK/(name+'.wav')),
                        '-b:a','192k',str(WORK/(name+'.mp3'))],check=True)


if __name__=='__main__':
    main()
