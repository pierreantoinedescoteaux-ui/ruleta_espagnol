"""Offline cabinet walkthrough at 48 fps, using the same clock as the review."""
from math import ceil
from pathlib import Path
from shutil import which
from subprocess import Popen, PIPE
from playwright.sync_api import sync_playwright

WORK=Path(__file__).resolve().parent.parent / '.work/atelier'
FPS=48
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(viewport={'width':680,'height':900},offline=True)
    page.set_content((WORK/'Village-7.html').read_text())
    page.evaluate('document.fonts.ready')
    page.evaluate('Promise.all([...document.images].map(i=>i.decode()))')
    # Crop the actual gallery to just the cabinet and its controls.
    box=page.locator('main section').first.bounding_box()
    clip=dict(x=0,y=int(box['y'])-14,width=680,height=2*ceil(box['height']/2)+30)
    encoder=Popen(['ffmpeg','-loglevel','error','-y','-r',str(FPS),'-f','image2pipe','-i','-',
                   '-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-preset','veryfast',
                   '-movflags','+faststart','-an',str(WORK/'Village-7.mp4')],stdin=PIPE)

    def frame(n=1):
        data=page.screenshot(type='jpeg',quality=96,clip=clip)
        for _ in range(n):
            encoder.stdin.write(data)

    try:
        # Default, faster and longer with the same lever, then a slow lever.
        for rate,reel,handle in [(1,1800,680),(1.5,2600,680),(1.5,1200,1400)]:
            page.evaluate('opts=>setReelMotion(opts)',dict(rate=rate,reelMs=reel,handleMs=handle))
            frame(28)
            duration=page.evaluate("""()=>{
                document.getElementById('spin').click()
                return seekReelDraw(0)
            }""")
            assert duration==reel+600
            for k in range(ceil(duration*FPS/1000)):
                page.evaluate('ms=>seekReelDraw(ms)',k*1000/FPS)
                frame()
            page.evaluate('ms=>seekReelDraw(ms)',duration)
            assert page.locator('.rolling').count()==0
            frame(30)
    finally:
        encoder.stdin.close()
        code=encoder.wait()
        browser.close()
    assert code==0
