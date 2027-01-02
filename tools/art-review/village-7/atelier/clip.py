from playwright.sync_api import sync_playwright
from subprocess import Popen, PIPE
from pathlib import Path
from shutil import which

WORK = Path(__file__).resolve().parent.parent / '.work/atelier'

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(viewport={'width':1360,'height':880},offline=True)
    page.set_content((WORK/'Village-7.html').read_text())
    page.evaluate('document.fonts.ready')
    page.evaluate('Promise.all([...document.images].map(i=>i.decode()))')
    encoder=Popen(['ffmpeg','-loglevel','error','-y','-r','24','-f','image2pipe','-i','-','-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-preset','veryfast','-movflags','+faststart','-an',str(WORK/'Village-7.mp4')],stdin=PIPE)
    def frame(n=1):
        data=page.screenshot()
        for i in range(n): encoder.stdin.write(data)
    frame(27)
    for i,city in enumerate(['medellin','salento','cali','bogota','leticia','cartagena']):
        if i==3:
            page.click('#angle')
            page.evaluate('document.images[0].decode()')
            frame(31)
            page.click('#angle')
            page.evaluate('document.images[0].decode()')
        page.select_option('#city',city)
        page.evaluate('''poseKey=>{pose(poseKey);return Promise.all([...document.images].map(i=>i.decode()))}''',['jump','slip','retry','hold'][i%4])
        if i!=5:
            page.evaluate("""()=>{document.querySelector('#spin').click();window.anim=document.getAnimations();anim.forEach(a=>a.pause())}""")
            for k in range(38):
                page.evaluate('ms=>window.anim.forEach(a=>a.currentTime=ms)',k*1000/24)
                frame()
            # Complete each paused animation so the still shows the settled reel.
            page.evaluate("anim.forEach(a=>a.finish())")
            page.wait_for_function("!document.querySelector('.rolling')")
        frame(15 if i!=5 else 30)
    encoder.stdin.close()
    assert encoder.wait()==0
    browser.close()
