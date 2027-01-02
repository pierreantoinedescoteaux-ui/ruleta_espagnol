"""Exercise the compact player and its editable exits from a fresh page."""
from loops import package, work
from playwright.sync_api import sync_playwright
from shutil import which


def run():
    html=package(compact=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        p=browser.new_page(offline=True,viewport=dict(width=320,height=660))
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_content(html)
        p.wait_for_function('!$("#play").disabled')
        assert p.evaluate('''()=>{
          if(document.documentElement.scrollWidth>320||art.turn.width!==1692)return false
          for(const bpm of [90,100,110]){
            for(const win of [true,false]){
              for(let b=0;b<40;b+=.125){
                const end=planEnding(win,b,4,60/bpm)
                if(end.join<=b||end.join%4!==2||end.turn!==end.join+2)return false
                if(pairCell(end.join-4,end.join,end,false).join()!=='join,0')return false
                if(pairCell(end.turn-4,end.turn,end,false)[1]!==0)return false
                if(!planEnding(win,b,4,60/bpm,.05).compact)return false
              }
            }
          }
          return true
        }''')
        p.click('nav button:last-child')
        p.select_option('#duet','4')
        p.select_option('#light','cast')
        for action in ['win','miss','cancel','reduced']:
            if action=='reduced':p.emulate_media(reduced_motion='reduce')
            p.click('#play')
            p.wait_for_function('running&&active&&ctx.currentTime>active.when+.05')
            p.click('#miss' if action=='miss' else '#win')
            assert p.evaluate('ending&&$("#win").disabled&&$("#miss").disabled')
            assert p.evaluate('()=>{const e=ending;finish(!e.win);return ending===e&&audience.length===(e.win?3:0)}')
            if action=='reduced':assert p.evaluate('ending.compact')
            if action!='cancel':
                p.wait_for_function('position(active,ctx.currentTime)>ending.hit+2.5',timeout=20000)
                assert p.evaluate('active.sum.gain.value<.0001&&$("#state").textContent.length>0')
                p.locator('canvas').screenshot(path=work/('mobile-'+action+'.png'))
            p.click('#stop')
            assert p.evaluate('!active&&!ending&&!audience.length&&!resultBus&&!running')
            print(action,'passed',flush=True)
        assert not errors,errors
        browser.close()


if __name__=='__main__':
    run()
