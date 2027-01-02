"""Capture the gallery at beat-accurate times with the original review cue."""
import array,sys,base64,json,subprocess,math
from performance import package,WORK,M,embed,which,sync_playwright

# One bar of free steps twice, one turn and one comic ending.
FPS=30
SECONDS=24*60/100+4.4+1.2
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
        pcm=page.evaluate("""async sec=>{
          ctx=new OfflineAudioContext(1,Math.round(sec*24000),24000)
          for(const [k,b] of Object.entries(wav)){
            const raw=Uint8Array.from(atob(b),x=>x.charCodeAt(0))
            samples.set(k,await ctx.decodeAudioData(raw.buffer))
          }
          const bus=ctx.createGain()
          bus.connect(ctx.destination)
          score(ctx,bus,0,beatMs,16*beatMs,true,4)
          score(ctx,bus,16*beatMs/1000+4.4,beatMs,impactBeat*beatMs,false,2)
          const buf=(await ctx.startRendering()).getChannelData(0)
          const out=new Uint8Array(buf.buffer)
          let raw=''
          for(let i=0;i<out.length;i+=8192)raw+=String.fromCharCode(...out.subarray(i,i+8192))
          return btoa(raw)
        }""",N/FPS)
        audio=WORK/'choreo'/'salsa.f32'
        audio.parent.mkdir(exist_ok=True)
        audio.write_bytes(base64.b64decode(pcm))
        data=array.array('f',audio.read_bytes())
        def peak(a,b):
            return max(map(abs,data[round(a*24000):round(b*24000)]))
        for start,end in [(0,4.8),(4.8,9.6),(9.6,13.4),(13.6,14),(14,17.45),(17.45,20)]:
            clip=data[round(start*24000):round(end*24000)]
            print(start,end,'peak',round(peak(start,end),4),'rms',round(math.sqrt(sum(x*x for x in clip)/len(clip)),4))
        assert peak(13.6,14)==peak(17.45,20)==0
        assert .05<peak(0,9.6)<1 and .05<peak(9.6,13.4)<1
        gain=.9/peak(0,20)
        if '--audio' in sys.argv:
            br.close()
            return
        spec=json.loads((M/'boat.json').read_text())
        files={k:embed(M/spec[k],'image/webp') for k in ['base','flag','bird','layer']}
        page.evaluate("""async ({files,s})=>{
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
            const retry=16*beatMs+4400
            const seg=ms<8*beatMs?0:ms<retry?1:2
            by('cue').value=['solos','turn','stumble'][seg]
            paint(ms-[0,8*beatMs,retry][seg])
            c.drawImage(canvas,0,0,1080,648)
            return out.toDataURL('image/jpeg',.96).split(',')[1]
          }
        }""",dict(files=files,s=spec))
        target=WORK/'Salsa-V2.mp4'
        args=['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate',str(FPS),'-vcodec','mjpeg','-i','-',
              '-f','f32le','-ac','1','-ar','24000','-i',str(audio),'-c:v','libx264','-threads','4',
              '-pix_fmt','yuv420p','-preset','fast','-crf','17','-af',f'volume={gain}','-c:a','aac','-b:a','96k','-movflags','+faststart',str(target)]
        with subprocess.Popen(args,stdin=subprocess.PIPE) as proc:
            for frame in range(N):
                image=base64.b64decode(page.evaluate('t=>capture(t)',frame*1000/FPS))
                if frame in [0,10,22,82,130,196,209,245,287,310,349,405,451,520,565]:
                    (WORK/f'capture-{frame}.jpg').write_bytes(image)
                proc.stdin.write(image)
            proc.stdin.close()
            if proc.wait(): raise RuntimeError('FFmpeg failed')
        br.close()
    print(target,target.stat().st_size,N,'frames')


if __name__=='__main__':
    main()
