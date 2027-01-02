"""Package and test a browser-only scene from trusted local review layers."""
from pathlib import Path
from check import HERE,WORK,embed,sync_playwright,which,Image,json

FOLDER=HERE/'motion'
spec=json.loads((FOLDER/'boat.json').read_text())
assets={}
for k,expected in [('fallback','../art/cartagena.webp'),('base','bay.webp'),('layer','sail.webp')]:
    assert spec[k]==expected
    p=FOLDER/expected
    assert p.resolve().is_relative_to(HERE)
    im=Image.open(p)
    assert im.format=='WEBP' and list(im.size)==spec['size']==[1080,648]
    a=im.convert('RGBA').getchannel('A')
    if k=='layer':
        l,t,r,b=a.getbbox()
        assert l<spec['pivotPx'][0]<r and t<spec['pivotPx'][1]<b
        for span in (spec,spec['phone']):
            assert min(l,1080-r)>span['travelPx']+12 and min(t,648-b)>span['bobPx']+12
    else:
        assert a.getextrema()==(255,255)
    assets[k]=embed(p,'image/webp')
    print(k,p.stat().st_size)
tpl=(FOLDER/'boat.html.in').read_text().replace('/*DATA*/',json.dumps(spec))
page_html=tpl.replace('/*FILES*/',json.dumps(assets))
(WORK/'Bay.html').write_text(page_html)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(offline=True,viewport={'width':960,'height':800})
    page.set_content(page_html)
    page.wait_for_selector('#boat',state='visible')
    page.click('#toggle')
    first=page.evaluate('motion.currentTime')
    page.wait_for_timeout(80)
    assert first==page.evaluate('motion.currentTime')
    assert page.evaluate("tracks.length===3 && tracks.every(a=>a.playState==='paused')")
    page.select_option('#speed','2')
    assert page.evaluate('tracks.every(a=>a.playbackRate===2)')
    page.click('#toggle')
    assert page.evaluate("motion.playState=='running'")
    page.evaluate('tracks.forEach(a=>a.pause())')
    for i in [1,3]:
        page.evaluate('i=>motion.currentTime=spec.durationMs*i/4',i)
        page.locator('figure').screenshot(path=WORK/f'bay-{i}.png')
    for width,height in [(320,660),(412,915)]:
        page.set_viewport_size({'width':width,'height':height})
        for mode in ['dark','light']:
            page.emulate_media(color_scheme=mode,reduced_motion='reduce')
            page.wait_for_selector('#still',state='visible')
            assert page.evaluate('!document.getAnimations().length && document.documentElement.scrollWidth<=innerWidth')
            page.emulate_media(reduced_motion='no-preference')
            page.wait_for_selector('#boat',state='visible')
            page.evaluate('tracks.forEach(a=>a.pause())')
            def offsets(fraction):
                return page.evaluate('''f=>{
                  tracks.forEach(a=>a.currentTime=a.effect.getTiming().duration*f)
                  return ['float','swell'].map((id,i)=>{
                    const m=new DOMMatrixReadOnly(getComputedStyle(document.getElementById(id)).transform)
                    return i?m.f:m.e
                  })
                }''',fraction)
            dx,dy=[hi-lo for hi,lo in zip(offsets(.25),offsets(.75))]
            assert dx>21 and dy>2.5,(width,dx,dy)
            print(width,mode,'travel/bob peak to peak in CSS px',round(dx,2),round(dy,2))
            page.locator('figure').screenshot(path=WORK/f'bay-phone-{width}.png')
    page.evaluate("images.layer='data:image/webp;base64,AAAA';setup()")
    assert page.locator('#still').is_visible() and page.locator('#toggle').is_disabled()
    browser.close()
print('Passed position, scale, rate, pause, missing art and reduced motion checks.')
