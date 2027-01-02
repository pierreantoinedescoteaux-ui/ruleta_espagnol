"""Build an offline motion playground without invoking Blender or a server."""
import json
from pathlib import Path
import check,boat,performance
from check import HERE,WORK,ROOT,embed,which,sync_playwright

M=HERE/'motion'
PRESETS=json.loads((M/'presets.json').read_text())


def package():
    # Only trusted, checked-in templates and a fixed allowlist of local images.
    assert PRESETS['version']==1
    for group in ('ambient','activation','performance'):
        for settings in PRESETS[group].values():
            for key,value in settings.items():
                if key=='cue':
                    assert group=='performance' and value in ['turn','stumble','solos','band','her','him']
                elif key=='offsets':
                    assert group=='performance' and len(value)==6 and all(-150<=v<=150 for v in value)
                elif key=='phone' and group=='ambient':
                    assert set(value)=={'travelPx','bobPx','rollDeg'}
                    assert settings['travelPx']<value['travelPx']<=70
                    assert settings['bobPx']<value['bobPx']<=11
                    assert settings['rollDeg']<value['rollDeg']<=6
                elif key=='easing':
                    assert value in ('linear','smooth')
                else:
                    assert type(value) in (float,int) and -90<=value<=60000
                    if key.endswith('Ms') and key not in ('delayMs','accentMs','staggerMs'):
                        assert value>0
    for p in PRESETS['performance'].values():
        assert 76<=p['bpm']<=140 and p['bars'] in (1,2,4,8) and 0<=p['first']<p['last']<=8
    for p in PRESETS['ambient'].values():
        assert 0<=p['travelPx']<=3 and 0<=p['bobPx']<=10 and 0<=p['rollDeg']<=5
        assert p['birdMs']>p['crossingMs']*2
    ambient=boat.package(lab=True)
    stage=performance.template()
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
    templates={'ambient':ambient,'performance':stage,'activation':cabinet}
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
        page.set_default_timeout(18000)
        for key,selector in [('ambient','#boat'),('performance','canvas'),('activation','#machine')]:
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
                    assert f.locator('body').evaluate('(el,n)=>tracks.length===6 && spec.durationMs===n',spec['durationMs'])
                elif key=='activation':
                    f.locator('#spin').click()
                    assert f.locator('body').evaluate('(el,p)=>seekReelDraw(1)>=p.reelMs && Number(document.getElementById("speed").value)===p.rate',spec)
                    f.locator('body').evaluate('()=>seekReelDraw(8000)')
                else:
                    assert f.locator('body').evaluate('(el,p)=>ready && cfg.cue===p.cue && cfg.bpm===p.bpm',spec)
                    f.locator('#sound').uncheck()
                    f.locator('#start').click()
                    f.locator('#stop').click()
                    assert f.locator('body').evaluate('()=>!running && paint(total)[4]<=64 && paint(60)[0]<32')
                if not i:
                    page.screenshot(path=WORK/f'{key}.png')
            page.set_viewport_size({'width':320,'height':660})
            assert page.evaluate('document.documentElement.scrollWidth<=320')
            assert f.locator('body').evaluate('()=>document.documentElement.scrollWidth<=innerWidth')
            page.emulate_media(reduced_motion='reduce')
            if key=='performance':
                f.locator('#start:disabled').wait_for()
                assert f.locator('canvas').is_visible()
            if key=='ambient':
                f.locator('#still').wait_for(state='visible')
            if key=='activation':
                f.locator('#spin').click()
                assert f.locator('body').evaluate('()=>!document.getAnimations().length')
            page.emulate_media(reduced_motion='no-preference')
            page.set_viewport_size({'width':820,'height':960})
        assert not errors,errors
        browser.close()
    print('Passed all twelve motion presets, compact layout, cancellation and reduced motion.')


if __name__=='__main__':
    verify(package())
