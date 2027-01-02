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
        p.click('#start')
        p.wait_for_function('running && audioClock && ctx.currentTime > startAt + .15')
        assert p.evaluate('samples.size===33 && ctx.state==="running"')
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
                for cue in ['turn','stumble','solos','her','him','band']:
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
    print('Passed both arrangements, cheer count, win pulse, silent landing timeline, alternate hold, audio start, replay, cancel, all six views on both phones and themes, tempo, crop, band loops, uneven beats, offsets, reduced motion and missing sheet.')


if __name__=='__main__':
    verify()
