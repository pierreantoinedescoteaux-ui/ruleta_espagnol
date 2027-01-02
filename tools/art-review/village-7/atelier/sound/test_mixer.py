"""Verify score-independent beat scheduling, actual loops, media and transport."""
from loops import package, work
from playwright.sync_api import sync_playwright
from shutil import which


def run():
    html=package()
    with sync_playwright() as pw:
        br=pw.chromium.launch(executable_path=which('chromium'))
        p=br.new_page(offline=True,viewport={'width':320,'height':660})
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_content(html)
        p.wait_for_function('!$("#play").disabled')
        p.click('#play')
        p.wait_for_function('running')
        assert p.evaluate('level===0 && active.gains.every(x=>x.gain.value===0)')
        assert p.evaluate('knobs.every((k,j)=>[0,1,2,3,4].every(n=>gainFor(j,n)===(n&&j<=n?1:0)))')
        p.click('#stop')
        p.click('nav button:nth-child(3)')
        p.click('#play')
        p.wait_for_function('running || $("#state").textContent.includes("indisponible")')
        print(p.locator('#state').inner_text(),flush=True)
        assert p.evaluate('running && level===2 && active.players.every(x=>x.loop)')
        assert p.evaluate("""()=>{
          for(const key of [90,100,110]){
            if(decoded[key].length!==5)return false
            for(const b of decoded[key]){
              if(Math.abs(b.duration-960/key)>.00006)return false
            }
          }
          window.oldPlayer=active.players[1]
          return gainFor(3,level)===0&&gainFor(4,level)===0
        }""")
        p.wait_for_function('position(active,ctx.currentTime)>32.05',timeout=45000)
        assert p.evaluate('level===2 && oldPlayer===active.players[1] && !scheduled')
        print('Two full cycles at bass without promotion or restart',flush=True)
        assert p.evaluate("""()=>{
          requestLevel(3)
          const b=position(active,scheduled.at)
          return Math.abs(Math.round(b)-b)<.00001&&scheduled.at>ctx.currentTime&&level===2
        }""")
        p.wait_for_function('level===3')
        assert p.evaluate('oldPlayer===active.players[1]&&gainFor(4,level)===0')
        p.select_option('#tempo','110')
        p.wait_for_function('active.bpm===110')
        p.click('nav button:last-child')
        p.wait_for_function('level===4')
        assert p.evaluate('''()=>{
          if(duoAge(fullAt+15)>=0||duoAge(fullAt+16)!==0)return false
          paint(fullAt+12)
          const a=canvas.toDataURL()
          paint(fullAt+28)
          const b=canvas.toDataURL()
          $('#duet').value='off'
          paint(fullAt+28)
          $('#duet').value='16'
          return a!==b&&a===canvas.toDataURL()
        }''')
        p.click('#stop')
        for w,h in [(320,660),(412,915)]:
            p.set_viewport_size(dict(width=w,height=h))
            for theme in ['light','dark']:
                p.emulate_media(color_scheme=theme)
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
                p.screenshot(path=work/f'mix-{w}-{theme}.png',full_page=True)
        p.select_option('#tempo','90')
        p.select_option('#mode','45')
        p.click('#play')
        p.wait_for_function('running&&active.bpm===90')
        assert p.evaluate('deadline-active.when===45')
        for i in range(5):
            p.locator('.track button').nth(i).click()
            assert p.evaluate('i=>solo===i && knobs.every((k,j)=>gainFor(j,level)===(j===i?1:0))',i)
        p.locator('.track button').last.click()
        p.emulate_media(reduced_motion='reduce')
        p.wait_for_function('document.querySelector("progress").value===0')
        assert p.evaluate('running&&solo<0')
        p.select_option('#tempo','100')
        p.wait_for_function('active.bpm===100')
        assert p.evaluate('deadline>ctx.currentTime')
        p.wait_for_function('!running',timeout=55000)
        assert p.evaluate('!active&&!next&&!scheduled&&$("#state").textContent.includes("Fin")')
        assert not errors,errors
        br.close()
    print('PASS · free and timed · 90/100/110 · 5 gains · two phones and themes · reduced motion')


if __name__=='__main__':
    run()
