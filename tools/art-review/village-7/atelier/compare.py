"""Offline editorial comparison. Use the original Sprint strip and the checked v7 movie."""
from pathlib import Path
import base64, json, re, subprocess as sp, sys
from check import ROOT, WORK, which, sync_playwright
import numpy as np
from scipy.io import wavfile

A=Path(__file__).resolve().parent
OUT=WORK/'compare'
OUT.mkdir(exist_ok=True)
FPS=30
STAGE=json.loads((A/'motion/staging.json').read_text())
AT=[x*STAGE['beatMs']/1000 for x in STAGE['arrivalBeats']]
FIN=STAGE['finishBeat']*STAGE['beatMs']/1000
OLD=52
NEW=55.2
FILM=WORK/'Orquesta-Sprint-7.mp4'
assert AT==[1.2,9.6,19.2,28.8] and FIN==48


def source(name):
    return (ROOT/name).read_text()


def url(path,mime):
    return 'data:'+mime+';base64,'+base64.b64encode((ROOT/path).read_bytes()).decode()


def fonts():
    return ''.join('@font-face{font-family:"%s";font-weight:400 900;src:url(%s)}'%
                   (name,url('vendor/'+file+'.woff2','font/woff2'))
                   for name,file in [('Baloo 2','baloo-2'),('Nunito','nunito')])


def classic(page):
    audio=source('js/audio.js')
    def block(start,end):
        return audio[audio.index(start):audio.index(end,audio.index(start))]
    notes=re.search(r'const notes = (\[.*?\]);',audio)[1]
    bank=['conga','bongo','clave','muted','maracas']+['nylon'+str(x) for x in json.loads(notes)]
    clips={k:base64.b64encode((ROOT/f'assets/sounds/{k}.wav').read_bytes()).decode() for k in bank}
    assert '96 + 4 * track.points' in audio and 'sprintGuitar: false' in source('js/store.js')
    code=block('function play(','function cue(')+block('function finale(','// The alternate timed theme')
    js=r"""async ({clips,at,seconds,end})=>{
      const ctx=new OfflineAudioContext(1,seconds*48000,48000),samples=new Map()
      for(const [k,v] of Object.entries(clips)){
        samples.set(k,await ctx.decodeAudioData(Uint8Array.from(atob(v),c=>c.charCodeAt(0)).buffer))
      }
      const output=ctx.createGain()
      output.gain.value=.6
      output.connect(ctx.destination)
      const clearEffects=()=>{}
      const cue=(...list)=>list.forEach(([d,n,v,len])=>play(ctx.destination,end+d,n,v,len))
      const notes=NOTES
      CODE
      let time=.055,index=0
      while(time<seconds){
        const points=at.filter(t=>time>=t).length
        arrange({output,mode:'sprint',points,index},time)
        index=(index+1)%128
        time+=30/(96+4*points)
      }
      finale(false)
      const pcm=new Uint8Array((await ctx.startRendering()).getChannelData(0).buffer)
      let raw=''
      for(let i=0;i<pcm.length;i+=8192)raw+=String.fromCharCode(...pcm.subarray(i,i+8192))
      return btoa(raw)
    }"""
    result=page.evaluate(js.replace('NOTES',notes).replace('CODE',code),dict(clips=clips,at=AT,seconds=OLD,end=FIN))
    y=np.frombuffer(base64.b64decode(result),dtype='<f4')
    assert len(y)==OLD*48000 and np.isfinite(y).all() and y.std()>.001
    wavfile.write(OUT/'classic.wav',48000,y)
    css=source('css/style.css').split('html{')[0]+source('css/sprint.css')
    for path,mime in [('band.png','image/png'),('pair.webp','image/webp')]:
        css=css.replace('../assets/'+path,url('assets/'+path,mime))
    plan=source('js/sprint-plan.js')
    players=plan[plan.index('export const players'):plan.index('const label')].replace('export ','')
    sprint=source('js/sprint.js')
    conduct=sprint[sprint.index('function conduct('):sprint.index('function freeze(')]
    page.set_content("""<!doctype html><html data-theme=light><style>"""+fonts()+css+"""
      body{margin:0;width:360px;height:216px;display:grid;align-items:center;background:var(--cream)}
    </style><div class=sprint-band><span></span><i></i><i></i><i></i><i></i><div class=sprint-pair></div></div>
    <script>
    const band=document.querySelector('.sprint-band'),caption=band.firstElementChild
    const musicians=[...document.querySelectorAll('i')],audible=()=>false
    """+players+conduct+"""
    const starts="""+json.dumps(AT)+"""
    window.seek=t=>{
      let i=starts.filter(x=>t>=x).length, score=i?players[i-1].at:0
      if(i<4){
        const from=starts[i-1]||0
        score+=Math.floor((players[i].at-score)*(t-from)/(starts[i]-from))
      }
      conduct(score)
      const done=t>=48
      if(done)band.classList.add('encore')
      const key=[i,caption.textContent,done]
      for(const a of document.getAnimations()){
        const k=musicians.indexOf(a.effect.target)
        a.pause()
        a.currentTime=1000*(t-(k>=0?starts[k]:done?48:starts[1]))
        key.push(a.effect.getComputedTiming().progress)
      }
      return JSON.stringify(key)
    }
    </script>""")
    page.evaluate('document.fonts.ready')
    for t in [0,2,11,21,32,50]:
        page.evaluate('seek',t)
        page.screenshot(path=OUT/f'original-{t}.png')
    if '--proof' in sys.argv:return
    # The CSS repeats many step poses. Reuse only equal rendered states.
    cache={}
    args=['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','-',
          '-an','-c:v','libx264','-preset','veryfast','-crf','14','-threads','3','-pix_fmt','yuv420p',str(OUT/'original.mp4')]
    with sp.Popen(args,stdin=sp.PIPE) as writer:
        for f in range(OLD*FPS):
            key=page.evaluate('seek',f/FPS)
            if key not in cache:
                cache[key]=page.screenshot(type='jpeg',quality=97)
            writer.stdin.write(cache[key])
            if f%300==0:print(f,len(cache),flush=True)
        writer.stdin.close()
        assert writer.wait()==0


def cards(page):
    page.set_content('<!doctype html><meta charset=utf-8><style>'+fonts()+"""
    body{margin:0;background:#392039;font:800 35px Nunito;color:#fff8e9}
    header,footer{position:absolute;left:0;width:100%;box-sizing:border-box;height:216px;display:flex;
     align-items:center;justify-content:space-between;padding:0 60px}
    header{background:linear-gradient(125deg,#431e3c,#612448)}
    h1{font:800 87px/1 "Baloo 2";margin:0;letter-spacing:-2px}
    h1 b{color:#ffcf4e} h1 i{font-style:normal;color:#d896ac;font-size:60px;vertical-align:8px}
    strong{font:900 38px Nunito;letter-spacing:3px;text-transform:uppercase;border-radius:68px;
      padding:15px 36px;color:#392039;background:#fff8e9}
    .after strong{background:#ffcf4e}
    footer{bottom:0;background:linear-gradient(#40203c,#321c35);gap:24px}
    section{display:flex;flex:1;flex-direction:column;align-items:center;gap:23px;
      color:#d6b8c8;font-weight:800;text-align:center}
    section:before{content:"";display:block;width:100%;height:13px;border-radius:10px;background:#79556d}
    .live{color:#fff8e9}.live:before{background:#ffcb42}
    .latest{color:#ffcf4e}
    #mark{position:absolute;left:64px;top:158px;width:197px;height:9px;border-radius:5px;
      background:linear-gradient(90deg,#ffcb42 50%,#5a9bec 50% 75%,#ff5972 75%)}
    </style><header><h1><b>Ruleta</b> <i>·</i> Sprint</h1><strong></strong></header>
    <div id=mark></div><footer></footer>""")
    for side,titles in enumerate([['Conga','Basse','Maracas','Bongó'],['Rythme','Basse','Piano','Cuivres']]):
        for layer in range(5):
            page.evaluate("""async ([side,titles,layer])=>{
              document.body.classList.toggle('after',!!side)
              document.querySelector('strong').textContent=side?'Après':'Avant'
              document.querySelector('footer').replaceChildren(...titles.map((t,i)=>{
                const e=document.createElement('section')
                e.classList.toggle('live',i<layer)
                e.classList.toggle('latest',i+1===layer)
                e.textContent=t
                return e
              }))
              await document.fonts.ready
            }""",[side,titles,layer])
            page.screenshot(path=OUT/f'card-{side}-{layer}.png')


def edit():
    # Both titles use the same elapsed score milestones. Only the musical
    # clocks differ. Normalize the listening level and keep the two mixes apart.
    lines=['ffconcat version 1.0']
    for side,end in enumerate([OLD,NEW]):
        for i,(a,b) in enumerate(zip([0,*AT],[*AT,end])):
            lines += [f'file card-{side}-{i}.png','option framerate 30',f'duration {b-a:.6f}']
    lines+=['file card-1-4.png','option framerate 30']
    (OUT/'cards.txt').write_text('\n'.join(lines)+'\n')
    movie=WORK/'Sprint-Avant-Apres.mp4'
    command=['ffmpeg','-y','-v','error','-filter_complex_threads','2','-i',str(OUT/'original.mp4'),
       '-i',str(OUT/'classic.wav'),'-i',str(FILM),'-f','concat','-safe','0','-i',str(OUT/'cards.txt')]
    filters="""[0:v]setsar=1,setpts=PTS-STARTPTS[v0];
    [2:v]setsar=1,setpts=PTS-STARTPTS[v1];
    [v0][v1]concat=n=2:v=1:a=0,fps=30[strip];
    [3:v]fps=30,format=yuv420p[frame];
    [frame][strip]overlay=0:216:shortest=1,fade=t=out:st=51.54:d=0.46:enable='lt(t,52)',
    fade=t=in:st=52:d=0.45:enable='gte(t,52)',
    fade=t=out:st=106.65:d=0.55[v];
    [1:a]pan=stereo|c0=c0|c1=c0,loudnorm=I=-17.5:TP=-1.7:LRA=12,aresample=48000,
    afade=t=out:st=51.12:d=0.78,atrim=end=52,asetpts=PTS-STARTPTS[a0];
    [2:a]volume=-2dB,atrim=end=55.2,asetpts=PTS-STARTPTS[a1];
    [a0][a1]concat=n=2:v=0:a=1[a]"""
    opts=['-map','[v]','-map','[a]','-c:v','libx264','-threads','3','-preset','superfast','-crf','16',
          '-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart']
    sp.run(command+['-filter_complex',filters]+opts+[str(movie)],check=True)
    # Same final 9.6 seconds of performance in each cut. The soundtrack is unbroken
    # within each excerpt. Retain the original transition and audience tail.
    clips="""[0:v]trim=start=38.4:end=52,setpts=PTS-STARTPTS[v0];
    [0:v]trim=start=90.4,setpts=PTS-STARTPTS[v1];
    [0:a]atrim=start=38.4:end=52,asetpts=PTS-STARTPTS,afade=t=in:d=0.10[a0];
    [0:a]atrim=start=90.4:end=107.2,asetpts=PTS-STARTPTS,afade=t=in:d=0.10[a1];
    [v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]"""
    sp.run(['ffmpeg','-y','-v','error','-filter_complex_threads','2','-i',str(movie),'-filter_complex',clips]
           +opts+[str(WORK/'Sprint-Finales.mp4')],check=True)


def verify():
    def audio(path):
        return np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(path),
            '-ar','12000','-ac','1','-f','f32le','-']),'<f4')
    classic_sound,new_sound=audio(OUT/'classic.wav'),audio(FILM)
    for path,start in [(WORK/'Sprint-Avant-Apres.mp4',0),(WORK/'Sprint-Finales.mp4',38.4)]:
        duration=OLD+NEW-2*start
        split=OLD-start
        info=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(path)]))
        video,sound=info['streams']
        assert (video['width'],video['height'])==(1080,1080)
        assert int(video['nb_frames'])==round(duration*FPS)
        assert abs(float(sound['duration'])-duration)<.045
        y=audio(path)
        # Compare each soundtrack to its own original on the same sample grid.
        for t,original in [(0,classic_sound),(split,new_sound)]:
            a=round((t+2)*12000)
            b=round((start+2)*12000)
            rms=np.corrcoef(y[a:a+72000],original[b:b+72000])[0,1]
            print(path.name,t,'audio correlation',round(rms,3))
            assert rms>.95
        for t in (0,split):
            # Check the four French milestone lights against the real cut times.
            for level,at in enumerate([.6,3,12,22,42]):
                if at<start:continue
                frame=sp.check_output(['ffmpeg','-v','error','-ss',str(t+at-start),'-i',str(path),
                    '-frames:v','1','-pix_fmt','rgb24','-f','rawvideo','-'])
                square=np.frombuffer(frame,np.uint8).reshape(1080,1080,3)
                footer=square[864:]
                assert square[216:864].mean()>65 and square[:216].std()>25,('dark export',at)
                lights=[(footer[:96,x,0]>216).sum()>=8 for x in (170,415,660,905)]
                assert sum(lights)==level,(level,lights)
        print(path.name,'duration',duration,'frames',video['nb_frames'])


if __name__=='__main__':
    if '--verify' in sys.argv:
        verify()
        sys.exit(0)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        if '--reuse' not in sys.argv:
            p=browser.new_page(viewport=dict(width=360,height=216),device_scale_factor=3,offline=True)
            errors=[]
            p.on('pageerror',lambda e:errors.append(str(e)))
            classic(p)
            assert not errors,errors
        cards(browser.new_page(viewport=dict(width=1080,height=1080),offline=True))
        browser.close()
    if '--proof' not in sys.argv:
        edit()
        verify()
