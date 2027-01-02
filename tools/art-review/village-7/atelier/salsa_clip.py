"""Capture the gallery at beat-accurate times with the original review cue."""
import array,sys,base64,json,subprocess,math
from performance import package,WORK,M,embed,which,sync_playwright

# One bar of free steps twice, one turn and one comic ending.
FPS=30
BUILD="--band" in sys.argv
stage=json.loads((M/'staging.json').read_text())
finish=stage['finishBeat']*stage['beatMs']/1000
SECONDS=finish+7.2 if BUILD else 24*60/100+7.2+1.2
N=round(SECONDS*FPS)


def main():
    html=package()
    with sync_playwright() as pw:
        br=pw.chromium.launch(executable_path=which('chromium'))
        page=br.new_page(offline=True)
        page.on('pageerror',lambda e:print('Page error',e))
        page.set_content(html)
        page.wait_for_function('ready && by("city").complete')
        assert page.evaluate('beatMs===600')
        pcm=page.evaluate("""async ([sec,build,end])=>{
          ctx=new OfflineAudioContext(1,Math.round(sec*24000),24000)
          for(const [k,b] of Object.entries(wav)){
            const raw=Uint8Array.from(atob(b),x=>x.charCodeAt(0))
            samples.set(k,await ctx.decodeAudioData(raw.buffer))
          }
          const bus=ctx.createGain()
          bus.connect(ctx.destination)
          if(build){
            const room=ctx.createGain()
            room.connect(bus)
            room.gain.setValueAtTime(0,end)
            room.gain.linearRampToValueAtTime(.62,end+.58)
            applause(room,end+.04)
          }
          else score(ctx,bus,0,beatMs,16*beatMs,true,4)
          if(!build)score(ctx,bus,16*beatMs/1000+7.2,beatMs,impactBeat*beatMs,false,2)
          const buf=(await ctx.startRendering()).getChannelData(0)
          const out=new Uint8Array(buf.buffer)
          let raw=''
          for(let i=0;i<out.length;i+=8192)raw+=String.fromCharCode(...out.subarray(i,i+8192))
          return btoa(raw)
        }""",[N/FPS,BUILD,finish])
        audio=WORK/'choreo'/('orquesta.f32' if BUILD else 'salsa-v5.f32')
        audio.parent.mkdir(exist_ok=True)
        audio.write_bytes(base64.b64decode(pcm))
        data=array.array('f',audio.read_bytes())
        if BUILD:
            import numpy as np
            from scipy.io import wavfile
            sys.path.insert(0,str(M.parent/'sound'))
            from loops import demo
            y=demo()
            rate=48000
            assert rate==48000 and len(y)==finish*rate
            crowd=np.frombuffer(data,dtype='f')
            assert np.max(abs(crowd[:len(y)//2]))==0 and np.max(abs(crowd[-9600:]))==0
            stereo=np.repeat(crowd,2)[:,None]*np.ones((1,2),'f')
            stereo[:len(y)]=y
            stereo.tofile(audio)
        def peak(a,b):
            return max(map(abs,data[round(a*24000):round(b*24000)]))
        if BUILD:
            gain=.9/np.max(abs(stereo))
        else:
            for start,end in [(0,4.8),(4.8,9.6),(9.6,16.2),(16.4,16.8),(16.8,20.25),(20.25,22.8)]:
                clip=data[round(start*24000):round(end*24000)]
                print(start,end,'peak',round(peak(start,end),4),'rms',round(math.sqrt(sum(x*x for x in clip)/len(clip)),4))
            assert peak(16.4,16.8)==peak(20.25,22.8)==0
            assert .05<peak(0,9.6)<1 and .05<peak(9.6,16.2)<1
            gain=.9/peak(0,22.8)
        if '--audio' in sys.argv:
            br.close()
            return
        spec=json.loads((M/'boat.json').read_text())
        files={k:embed(M/spec[k],'image/webp') for k in ['base','flag','bird','layer']}
        if BUILD:
            files['ritmo']=embed(M/'ritmo.webp','image/webp')
            files['raise']=embed(M/'raise.webp','image/webp')
            files['keys']=embed(M/'keys.webp','image/webp')
        page.evaluate("""async ({files,s,build})=>{
          const out=document.createElement('canvas')
          out.width=1080;out.height=648
          const c=out.getContext('2d')
          c.imageSmoothingQuality='high'
          const im={}
          for(const [name,url] of Object.entries(files)){
            const pic=im[name]=new Image()
            pic.src=url
            await pic.decode()
          }
          function strip(name,n,index,x,y,w){
            const p=im[name], cw=p.width/n
            c.drawImage(p,index*cw,0,cw,p.height,x,y,w,w*p.height/cw)
          }
          window.capture=ms=>{
            const wave=k=>2*Math.PI*ms/s[k]
            c.drawImage(im.base,0,0)
            c.save()
            const [x,y]=s.pivotPx
            c.translate(x+s.travelPx*Math.sin(wave('durationMs')),y+s.bobPx*Math.sin(wave('bobMs')))
            c.rotate(s.rollDeg*Math.PI/180*Math.sin(wave('rollMs')+.48))
            c.drawImage(im.layer,-x,-y)
            c.restore()
            strip('flag',s.flagFrames,Math.floor(ms/s.flagMs*s.flagFrames)%s.flagFrames,
              s.hoistPx[0]-.04*51,s.hoistPx[1]-.224*51,51)
            const u=ms%s.birdMs/s.crossingMs
            if(u<=1){
              let frame=2
              for(const [a,b] of [[.085,.248],[.536,.709],[.835,.989]]){
                if(u>=a&&u<=b)frame=(frame+Math.floor(2*s.birdFrames*(u-a)/(b-a)))%s.birdFrames
              }
              strip('bird',s.birdFrames,frame,1170*u-90,
                79-33*Math.cos(2*Math.PI*(u-.06))+9*Math.sin(4*Math.PI*u)-39.375,90)
            }
            if(build){
              const beat=ms/staging.beatMs
              const duo=beat>=staging.duetBeat
              by('layers').value=0
              by('cue').value=duo?'suite':'band'
              bars=4
              im.band=im.ritmo
              im.deck=images.deck
              window.paintWings=()=>drawBand(g,im,beat,{win:true,hit:staging.finishBeat},staging.arrivalBeats,false)
              paint(duo?ms-staging.duetBeat*staging.beatMs:ms)
            }else{
            const retry=16*beatMs+7200
            by('cue').value=ms<retry?'suite':'stumble'
            bars=ms<retry?4:2
            paint(ms<retry?ms:ms-retry)
            }
            c.drawImage(canvas,0,0,1080,648)
            return out.toDataURL('image/jpeg',.94).split(',')[1]
          }
        }""",dict(files=files,s=spec,build=BUILD))
        target=WORK/('Orquesta-Sprint-7.mp4' if BUILD else 'Salsa-V5.mp4')
        samples=[0,45,65,292,355,596,871,940,1166,1260,1320,1390,1431,1436,1439,1440,1470]
        if '--proof' in sys.argv:
            for frame in samples:
                (WORK/f'seven-{frame}.jpg').write_bytes(base64.b64decode(page.evaluate('t=>capture(t)',frame*1000/FPS)))
            br.close()
            return
        args=['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate',str(FPS),'-vcodec','mjpeg','-i','-',
              '-f','f32le','-ac','2' if BUILD else '1','-ar','48000' if BUILD else '24000','-i',str(audio),'-c:v','libx264','-threads','4',
              '-pix_fmt','yuv420p','-preset','fast','-crf','17','-af',f'volume={gain}','-c:a','aac','-b:a','192k' if BUILD else '96k','-movflags','+faststart',str(target)]
        with subprocess.Popen(args,stdin=subprocess.PIPE) as proc:
            for frame in range(N):
                image=base64.b64decode(page.evaluate('t=>capture(t)',frame*1000/FPS))
                if BUILD and frame in samples:
                    (WORK/f'seven-{frame}.jpg').write_bytes(image)
                if not BUILD and frame in [0,10,22,82,107,108,118,130,138,143,144,145,196,209,245,287,310,349,405,451,520,600,647,673]:
                    (WORK/f'capture-{frame}.jpg').write_bytes(image)
                proc.stdin.write(image)
            proc.stdin.close()
            if proc.wait(): raise RuntimeError('FFmpeg failed')
        br.close()
    print(target,target.stat().st_size,N,'frames')


if __name__=='__main__':
    main()
