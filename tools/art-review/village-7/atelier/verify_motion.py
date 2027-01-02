"""Check actual gesture playback and clock changes in the offline choreography."""
from performance import package,WORK,M,which,sync_playwright
from PIL import Image
import json,re


def verify():
    for key,s in json.loads((M/'dance.json').read_text()).items():
        sheet=Image.open(M/(key+'.webp'))
        assert sheet.size==(s['cols']*s['w'],((s['count']+s['cols']-1)//s['cols'])*s['h'])
        for i in range(s['count']):
            x=i%s['cols']*s['w']
            y=i//s['cols']*s['h']
            cell=sheet.crop((x,y,x+s['w'],y+s['h']))
            assert cell.getchannel('A').getextrema()==(0,255)
    html=package()
    with sync_playwright() as pw:
        br=pw.chromium.launch(executable_path=which('chromium'))
        p=br.new_page(offline=True,viewport={'width':320,'height':660})
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_content(html)
        p.wait_for_function('ready')
        p.evaluate('''()=>{
          window.cheers=0
          const original=applause
          applause=(...args)=>{window.cheers++;return original(...args)}
        }''')
        # A fresh deck has no baked musicians. Each new threshold should
        # introduce exactly its own player and the matching instrument.
        assert p.evaluate('''()=>{
          const orig=play, seen=[], screens=new Set()
          by('cue').value='band'
          by('mix').value='salsa'
          try{
            play=(bus,time,name)=>{seen.push([name,time]);return null}
            for(let n=0;n<=4;n++){
              by('layers').value=n
              paint(0)
              screens.add(canvas.toDataURL('image/png'))
              seen.length=0
              salsa(null,0,600,Infinity,2,false)
              const has=s=>seen.some(([name])=>name.startsWith(s))
              if(n===0&&seen.length)return false
              if(has('wood')!==(n>0)||has('clave')||has('lead')!==(n===4))return false
              if(n===4&&!seen.some(([k,t])=>k.startsWith('lead')&&t<.01))return false
              for(const [i,k] of ['conga','bass','maracas','bongo'].entries())
                if(has(k)!==(i<n))return false
            }
            seen.length=0
            applause(null,0)
            if(seen.map(x=>x[0]).join()!=='bravo,ole,crowd')return false
            by('calls').checked=false
            seen.length=0
            applause(null,0)
            return screens.size===5&&seen.length===1&&seen[0][0]==='crowd'
          }finally{
            play=orig
            by('cue').value='turn'
            by('mix').value='short'
            by('layers').value=4
            by('calls').checked=true
            window.cheers=0
          }
        }''')
        p.click('#start')
        p.wait_for_function('running && audioClock && ctx.currentTime > startAt + .15')
        assert p.evaluate('samples.size===40 && ctx.state==="running"')
        p.click('#start')
        p.wait_for_function('running && audioClock')
        p.click('#stop')
        assert p.evaluate('!running && !output && frames(total)[4]===64')
        # The crowd is scheduled once per full win, never by animation frames.
        assert p.evaluate('window.cheers===2')
        p.click('#start')
        p.wait_for_function('running && audioClock && ctx.currentTime>startAt+total/1000+.5')
        assert p.evaluate('''()=>{
          const t=victory()
          if(t!==total||frames(t)[0]!==45||frames(t+900)[0]!==53)return false
          const pixels=ms=>{paint(ms);return g.getImageData(145,125,310,196).data.join()}
          const end=pixels(t)
          if(end===pixels(t+1060)||end!==pixels(t+2120))return false
          by('ending').value=1
          if(end===pixels(t))return false
          return window.cheers===3&&by('result').textContent.includes('Bravo')
        }''')
        p.click('#stop')
        p.select_option('#cue','stumble')
        p.click('#start')
        p.wait_for_function('running && audioClock && ctx.currentTime>startAt+.25')
        assert p.evaluate('window.cheers===3 && frames(landing()-1)[0]<32 && frames(total)[0]===39')
        p.click('#stop')
        p.select_option('#cue','suite')
        assert p.evaluate('''()=>{
          if(total!==16*beatMs||victory()!==total||!by('bars').disabled)return false
          const test=[[0,'solos',0],[5.875,'solos',15],[6,'join',0],[7,'join',16],
                      [7.9375,'join',31],[8,'turn',0],[16,'turn',64]]
          return test.every(([t,k,n])=>{
            const ms=t*beatMs
            return sequence(ms)[0]===k&&paint(ms)[4]===n
          })
        }''')
        p.select_option('#cue','turn')
        assert p.evaluate('!by("bars").disabled&&bars===2')
        p.select_option('#mix','classic')
        p.select_option('#cue','turn')
        p.uncheck('#crowd')
        p.click('#start')
        p.wait_for_function('running && audioClock')
        assert p.evaluate('window.cheers===3')
        p.click('#stop')
        for w,h in [(320,660),(412,915)]:
            p.set_viewport_size({'width':w,'height':h})
            for theme in ['dark','light']:
                p.emulate_media(color_scheme=theme)
                for cue in ['suite','turn','stumble','solos','her','him','band']:
                    p.select_option('#cue',cue)
                    p.evaluate('paint(beatMs*4.85)')
                    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
                    if theme=='light' and w==320:
                        p.screenshot(path=WORK/f'{cue}-phone.png')
        assert p.evaluate("""()=>{
          by('cue').value='turn'
          for(const rate of [76,96,112,140]){
            by('bpm').value=rate
            settings()
            if(frames(4*beatMs)[4]!==32||frames(3*beatMs)[0]!==24)return false
          }
          by('bars').value=4
          by('first').value=2
          by('last').value=6
          settings()
          if(frames(0)[4]!==16||frames(5*beatMs)[4]!==48||frames(11*beatMs)[1]!==24)return false
          by('cue').value='solos'
          by('first').value=0
          by('last').value=8
          by('bars').value=2
          const ts=[0,520,1080,1560,2260,2720,3110,3730,4230]
          setBeatMap(ts)
          if(!ts.every((v,i)=>frames(v)[5]===8*i%32)||total!==ts[8])return false
          controls[1].value=150
          controls[4].value=-120
          settings()
          const f=frames(ts[3])
          if(f[0]===f[1]||f[4]===f[5])return false
          let rejected=0
          for(const bad of [[],[0,0,...ts.slice(2)],ts.slice(1)]){
            try{setBeatMap(bad)}catch{rejected++}
          }
          setBeatMap(null)
          return rejected===3
        }""")
        p.click('#start')
        p.emulate_media(reduced_motion='reduce')
        p.wait_for_function('!running && !output && by("start").disabled')
        p.emulate_media(reduced_motion='no-preference')
        assert not errors,errors
        p.close()
        p=br.new_page(offline=True)
        p.on('pageerror',lambda e:errors.append(str(e)))
        missing,n=re.subn(r'"turn": "data:image/webp;base64,[^"]+"','"turn": "data:image/webp;base64,AAAA"',html)
        assert n==1
        p.set_content(missing)
        p.wait_for_function("by('result').textContent.includes('indisponible')")
        assert p.locator('#still').is_visible() and p.locator('#start').is_disabled()
        assert not errors,errors
        br.close()
    print('Passed five layers, opening horns, Spanish audience calls, both arrangements, cheer count, win pulse, silent landing timeline, alternate hold, audio start, replay, cancel, joined suite and six views on both phones and themes, tempo, crop, band loops, uneven beats, offsets, reduced motion and missing sheet.')


if __name__=='__main__':
    verify()
