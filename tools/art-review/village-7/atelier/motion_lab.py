"""Build an offline motion playground without invoking Blender or a server."""
import json
from pathlib import Path
import check
from check import HERE,WORK,ROOT,embed,which,sync_playwright

M=HERE/'motion'
PRESETS=json.loads((M/'presets.json').read_text())


def package():
    # Only trusted, checked-in templates and a fixed allowlist of local images.
    assert PRESETS['version']==1
    for group in ('ambient','activation','performance'):
        for settings in PRESETS[group].values():
            for key,value in settings.items():
                if key=='phone' and group=='ambient':
                    assert set(value)=={'travelPx','bobPx','rollDeg'}
                    assert settings['travelPx']<value['travelPx']<=70
                    assert settings['bobPx']<value['bobPx']<=6
                    assert settings['rollDeg']<value['rollDeg']<=4
                elif key=='easing':
                    assert value in ('linear','smooth')
                else:
                    assert type(value) in (float,int) and -90<=value<=60000
                    if key.endswith('Ms') and key not in ('delayMs','accentMs','staggerMs'):
                        assert value>0
    for p in PRESETS['performance'].values():
        assert p['column'] in (0,1,2) and 0<=p['hold']<16
        assert p['bandLoops']>0 and p['pairLoops']>0
    for p in PRESETS['ambient'].values():
        assert 0<=p['travelPx']<=70 and 0<=p['bobPx']<=6 and 0<=p['rollDeg']<=4
    spec=json.loads((M/'boat.json').read_text())
    src={'fallback':embed(HERE/'art/cartagena.webp','image/webp'),
         'base':embed(M/'bay.webp','image/webp'),'layer':embed(M/'sail.webp','image/webp')}
    boat=(M/'boat.html.in').read_text().replace('/*FILES*/',json.dumps(src))
    boat=boat.replace('/*DATA*/','Object.assign('+json.dumps(spec)+',/*CFG*/)')
    cast={'band':embed(ROOT/'assets/band.png','image/png'),
          'pair':embed(ROOT/'assets/pair.webp','image/webp'),
          'stage':embed(HERE.parent/'pack/stage.webp','image/webp')}
    cast.update({key:embed(HERE/'art'/f'{key}.webp','image/webp')
                 for key in ('hold','jump','slip','cartagena')})
    stage=(M/'stage.html.in').read_text().replace('/*SRC*/',json.dumps(cast))
    # Generate the cabinet from the same source, without touching a user's gallery.
    check.WORK=WORK/'lab'
    check.WORK.mkdir(exist_ok=True)
    try:
        cabinet=check.package()
    finally:
        check.WORK=WORK
    assert 'setReelMotion' in cabinet
    cabinet=cabinet.replace('</style>','header,footer,section+section{display:none} main{grid-template-columns:1fr}body{padding:4px}</style>')
    cabinet=cabinet.replace('</script>','\nsetReelMotion(/*CFG*/)\n</script>')
    templates={'ambient':boat,'performance':stage,'activation':cabinet}
    lab=(M/'lab.html.in').read_text().replace('/*PRESETS*/',json.dumps(PRESETS))
    lab=lab.replace('/*TEMPLATES*/',json.dumps(templates).replace('<',r'\u003c'))
    (WORK/'Motion.html').write_text(lab)
    return lab


def verify(lab):
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        page=browser.new_page(offline=True,viewport={'width':820,'height':960})
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_content(lab)
        page.set_default_timeout(8000)
        for key,selector in [('ambient','#boat'),('performance','#ensemble'),('activation','#machine')]:
            page.evaluate('window.scrollTo(0,0)')
            page.click('#'+key)
            assert page.locator('#'+key).get_attribute('aria-pressed')=='true', key
            for i,(name,spec) in enumerate(PRESETS[key].items()):
                print('Checking',key,name,flush=True)
                if i:
                    page.evaluate('window.scrollTo(0,0)')
                    page.select_option('#choice',name)
                else:
                    assert page.locator('#choice').input_value()==name
                f=page.frame_locator('iframe')
                f.locator(selector).wait_for(state='visible')
                if key=='ambient':
                    f.locator('#toggle').click()
                    assert f.locator('body').evaluate('(el,n)=>tracks.length===3 && spec.durationMs===n',spec['durationMs'])
                elif key=='activation':
                    f.locator('#spin').click()
                    assert f.locator('body').evaluate('(el,p)=>seekReelDraw(1)>=p.reelMs && Number(document.getElementById("speed").value)===p.rate',spec)
                    f.locator('body').evaluate('()=>seekReelDraw(8000)')
                else:
                    assert f.locator('#ensemble').evaluate('''async (el,shot)=>{
                        await Promise.all([el.decode(),by('city').decode()])
                        return el.naturalWidth===1080 && el.src===src[shot] &&
                            by('city').src===src.cartagena && !by('legacy').open
                    }''',name if name in ('jump','slip') else 'hold')
                    if not i:
                        page.screenshot(path=WORK/'performance.png')
                    f.locator('summary').click()
                    f.locator('#start').click()
                    f.locator('#stop').click()
                    assert f.locator('body').evaluate('(el,p)=>!running && paint(total)[1]===p.hold && paint(60)[0]<8',spec)
                if not i and key!='performance':
                    page.screenshot(path=WORK/f'{key}.png')
            page.set_viewport_size({'width':320,'height':660})
            assert page.evaluate('document.documentElement.scrollWidth<=320')
            assert f.locator('body').evaluate('()=>document.documentElement.scrollWidth<=innerWidth')
            page.emulate_media(reduced_motion='reduce')
            if key=='performance':
                f.locator('#start:disabled').wait_for()
                f.locator('summary').click()
                f.locator('#stage').wait_for(state='hidden')
                assert f.locator('#ensemble').is_visible()
            if key=='ambient':
                f.locator('#still').wait_for(state='visible')
            if key=='activation':
                f.locator('#spin').click()
                assert f.locator('body').evaluate('()=>!document.getAnimations().length')
            page.emulate_media(reduced_motion='no-preference')
            page.set_viewport_size({'width':820,'height':960})
        assert not errors,errors
        browser.close()
    print('Passed all ten motion presets, compact layout, cancellation and reduced motion.')


if __name__=='__main__':
    verify(package())
