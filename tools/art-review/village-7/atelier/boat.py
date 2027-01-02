"""Package the local Cartagena animation and check all three loops offline."""
from check import HERE,WORK,embed,sync_playwright,which,Image,json

FOLDER=HERE/'motion'
PROOF=WORK/'ambient'


def package(lab=False):
    spec=json.loads((FOLDER/'boat.json').read_text())
    assert spec['version']==2 and 0<spec['crossingMs']*2<spec['birdMs']
    assets={}
    for k,expected in [('fallback','../art/cartagena.webp'),('base','bay.webp'),
                       ('layer','sail.webp'),('flag','flag.webp'),('bird','gull.webp')]:
        assert spec[k]==expected
        p=FOLDER/expected
        assert p.resolve().is_relative_to(HERE)
        im=Image.open(p)
        assert im.format=='WEBP'
        a=im.convert('RGBA').getchannel('A')
        if k in ('bird','flag'):
            n=spec[k+'Frames']
            width=im.width//n
            assert n*width==im.width
            for i in range(n):
                l,t,r,b=a.crop((i*width,0,(i+1)*width,im.height)).getbbox()
                assert min(l,t,width-r,im.height-b)>0
        else:
            assert list(im.size)==spec['size']==[1080,648]
            if k=='layer':
                l,t,r,b=a.getbbox()
                assert l<spec['pivotPx'][0]<r and t<spec['pivotPx'][1]<b
                for span in (spec,spec['phone']):
                    assert min(l,1080-r)>span['travelPx']+12 and min(t,648-b)>span['bobPx']+12
            else:
                assert a.getextrema()==(255,255)
        assets[k]=embed(p,'image/webp')
    cfg=json.dumps(spec)
    if lab:
        cfg='Object.assign('+cfg+',/*CFG*/)'
    tpl=(FOLDER/'boat.html.in').read_text().replace('/*DATA*/',cfg)
    return tpl.replace('/*FILES*/',json.dumps(assets))


def verify(page_html):
    PROOF.mkdir(exist_ok=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        page=browser.new_page(offline=True,viewport={'width':960,'height':800})
        page.set_default_timeout(6000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_content(page_html)
        page.wait_for_selector('#boat',state='visible')
        page.click('#toggle')
        first=page.evaluate('motion.currentTime')
        page.wait_for_timeout(80)
        assert first==page.evaluate('motion.currentTime')
        assert page.evaluate("tracks.length===6 && tracks.every(a=>a.playState==='paused')")
        page.select_option('#speed','2')
        assert page.evaluate('tracks.every(a=>a.playbackRate===2)')
        page.click('#toggle')
        assert page.evaluate("motion.playState=='running'")
        page.evaluate("""()=>{
          Object.defineProperty(document,'hidden',{configurable:true,value:true})
          document.dispatchEvent(new Event('visibilitychange'))
        }""")
        assert page.evaluate("tracks.every(a=>a.playState==='paused')")
        page.evaluate("delete document.hidden; document.dispatchEvent(new Event('visibilitychange'))")
        assert page.evaluate("tracks.every(a=>a.playState==='running')")
        page.click('#toggle')

        def sample(ms):
            return page.evaluate("""ms=>{
              tracks.forEach(a=>a.currentTime=ms)
              const m=id=>new DOMMatrixReadOnly(getComputedStyle($(id)).transform)
              const b=$('gull').getBoundingClientRect(),box=document.querySelector('figure').getBoundingClientRect()
              return [m('float').e,m('swell').f,m('boat').b,m('flag').e,m('bird').e,
                      (b.left-box.left)/box.width,$('cloth').getBoundingClientRect().left]
            }""",ms)
        for i in [1,3]:
            sample(i*1700)
            page.locator('figure').screenshot(path=PROOF/f'bay-{i}.png')
        for width,height in [(320,660),(412,915)]:
            page.set_viewport_size({'width':width,'height':height})
            for mode in ['dark','light']:
                page.emulate_media(color_scheme=mode,reduced_motion='reduce')
                page.wait_for_selector('#still',state='visible')
                assert page.evaluate('!document.getAnimations().length && document.documentElement.scrollWidth<=innerWidth')
                page.emulate_media(reduced_motion='no-preference')
                page.wait_for_selector('#boat',state='visible')
                poses=[sample(i*160) for i in range(51)]
                dx,dy,angle,cloth,wings,x,hoist=[max(col)-min(col) for col in zip(*poses)]
                assert dx<2 and dy>4 and angle>.15,(width,dx,dy,angle)
                assert cloth>150 and wings>200 and x>1 and hoist==0
                assert sample(3050)[4]==sample(3650)[4]
                assert sample(9800)[5]>=1 and sample(26000)[5]>=1
                assert abs(sample(26500)[5]-sample(0)[5])<.002
                print(width,mode,'travel/bob peak to peak in CSS px',round(dx,2),round(dy,2))
                sample(3350 if mode=='light' else 5090)
                page.screenshot(path=PROOF/f'bay-phone-{width}-{mode}.png')
        for k in ['layer','base','flag','bird']:
            page.evaluate("""async k=>{
              const src=images[k]
              images[k]='data:image/webp;base64,AAAA'
              await setup()
              images[k]=src
            }""",k)
            assert page.locator('#still').is_visible() and page.locator('#toggle').is_disabled()
            assert page.evaluate('!document.getAnimations().length')
        assert not errors,errors
        browser.close()
    print('Passed three loops, rate, pause, visibility, missing art and reduced motion.')


if __name__=='__main__':
    html=package()
    (WORK/'Bay.html').write_text(html)
    verify(html)
