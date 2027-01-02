"""Validate and package the art study. No server or product runtime."""
import base64
import json
import re
from pathlib import Path
from shutil import which
from subprocess import run

from io import BytesIO
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
WORK = HERE.parent/'.work/atelier'
WORK.mkdir(parents=True, exist_ok=True)
template = (HERE/'review.html').read_text()
cfg = json.loads(re.search(r'const settings=(.*?)\nconst urls=',template,re.S)[1])


def embed(path,kind):
    return 'data:'+kind+';base64,'+base64.b64encode(path.read_bytes()).decode()


def drum_contrast(image, windows):
    # Sample the live text area on the actual WebP, including the edge falloff.
    def linear(c):
        s=c/255
        return s/12.92 if s<=.04045 else ((s+.055)/1.055)**2.4
    def luminance(rgb):
        return sum(k*linear(c) for k,c in zip((.2126,.7152,.0722),rgb))
    ink=luminance((9,30,49))
    assert '#091e31' in template
    for x,y,w,h in windows:
        for i in range(-47,48,2):
            for j in range(-19,47,2):
                u=int(image.width*(x+w*i/100)/100)
                v=int(image.height*(y+h*j/100)/100)
                ratio=(.05+luminance(image.getpixel((u,v))))/(.05+ink)
                assert ratio>=4.5,(u,v,ratio)
        # Live labels sit on a separate stationary enamel plate.
        for i in range(-32,33,2):
            u=int(image.width*(x+w*i/100)/100)
            for dy in (-11,0,11):
                v=int(image.height*(y-.48*h)/100+.022*image.width*w*i/10000+dy)
                ratio=1.05/(.05+luminance(image.getpixel((u,v))))
                assert ratio>=4.5,('label',u,v,ratio)


def package():
    sources = {}
    sizes = {}
    expected = {layout['image']:layout['size'] for layout in cfg['layouts']}
    expected['angle']=[1072,744]
    handle=cfg['handle']
    for key in handle['layers']:
        expected[key]=handle['size']
    x0,y0=handle['pivot']
    x1,y1=handle['tip']
    for key in [*cfg['poses'],*cfg['cities']]:
        expected[key]=cfg['stageSize']
    assert len(expected)==17 and {p.name for p in (HERE/'art').iterdir()}=={k+'.webp' for k in expected}
    for key,size in expected.items():
        p=HERE/'art'/(key+'.webp')
        assert p.resolve().parent==HERE/'art'
        im=Image.open(p)
        assert im.format=='WEBP' and list(im.size)==size and im.n_frames==1
        a=im.convert('RGBA').getchannel('A')
        if key in cfg['cities']:
            assert a.getextrema()==(255,255)
        else:
            x,y,r,b=a.getbbox()
            assert a.getextrema()==(0,255) and x>0 and y>0 and r<size[0] and b<size[1],(key,a.getbbox())
        for layout in cfg['layouts']:
            if layout['image']==key:
                drum_contrast(im,layout['windows'])
                dy=(size[1]-handle['size'][1])//2
                assert a.getpixel((x0,y0+dy))==255
                assert a.getpixel((x1,y1+dy))==0
                assert a.getpixel(((x0+x1)//2,(y0+y1)//2+dy))==0
        if key=='lever':
            assert a.getpixel((x0,y0))==255
        if key=='knob':
            assert a.getpixel((x1,y1))==255
        if key in cfg['poses']:
            assert a.getpixel((540,540))==255
        sources[key]=embed(p,'image/webp')
        sizes[key]=p.stat().st_size
    print('Art bytes',sum(sizes.values()),sizes,flush=True)
    html=template.replace('/*IMAGES*/{}',json.dumps(sources))
    for font in ['baloo-2','nunito']:
        path='vendor/'+font+'.woff2'
        html=html.replace('../../../../'+path,embed(ROOT/path,'font/woff2'))
        license=(ROOT/path.replace('.woff2','.LICENSE')).read_text()
        html+='\n<!-- '+license.replace('--','–')+' -->'
    (WORK/'Village-7.html').write_text(html)
    return html


def check(page):
    page.evaluate("""async()=>{await document.fonts.ready
        await Promise.all(Array.from(document.images,i=>i.decode()))}""")
    assert page.evaluate("""()=>{
      const box=e=>e.getBoundingClientRect()
      return document.documentElement.scrollWidth<=innerWidth &&
        [...document.querySelectorAll('.face')].every(e=>{
          const d=box(e.parentNode), f=box(e)
          return e.scrollHeight<=e.clientHeight+1 && e.scrollWidth<=e.clientWidth+1 && f.top>=d.top-1 && f.bottom<=d.bottom+1
        })
    }"""),page.evaluate("[innerWidth,count,step,document.documentElement.scrollWidth]")


def check_motion(page):
    # A frame halfway between words exposes both the outgoing and incoming faces.
    # Compare the fixed captions themselves, including location, before and during.
    labels = '''()=>[...document.querySelectorAll('.drum small')].map(e=>
        [e.textContent,e.getBoundingClientRect().toJSON()])'''
    fixed=page.evaluate(labels)
    page.evaluate('''()=>{
        document.getElementById('spin').click()
        seekReelDraw(215)
    }''')
    assert page.evaluate(labels)==fixed and len(fixed)==3
    assert page.evaluate('''()=>[...document.querySelectorAll('.drum')].every(slot=>{
        const track=slot.querySelector('.track'), label=slot.querySelector('small')
        const faces=[...track.children]
        const visible=faces.filter(f=>Number(getComputedStyle(f).opacity)>0)
        const tilt=visible.map(f=>new DOMMatrix(getComputedStyle(f).transform).m23)
        return !track.contains(label) && !label.getAnimations().length &&
            faces.at(-1).textContent!==faces.at(-2).textContent &&
            visible.length===2 && Math.min(...tilt)<-.15 && Math.max(...tilt)>.15
    })''')
    assert page.evaluate('rolling.drums.length===3 && document.querySelectorAll(".face").length===6')
    check_pull(page)


def check_pull(page):
    # At 215 ms the shaft has foreshortened and the knob is near the axle.
    assert page.evaluate('''()=>{
        const lever=document.getElementById('lever'), knob=document.getElementById('knob')
        const stem=new DOMMatrix(getComputedStyle(lever).transform)
        const tip=new DOMMatrix(getComputedStyle(knob).transform)
        return lever.getAnimations().length===1 && knob.getAnimations().length===1 &&
            stem.d>0 && stem.d<.35 && tip.f>knob.clientHeight*.19 &&
            document.documentElement.scrollWidth<=innerWidth
    }''')


def check_controls(page):
    for n,speed in [(1,.5),(2,1.5),(4,2),(3,1)]:
        page.click(f'#counts button[data-key="{n}"]')
        page.select_option('#speed',str(speed))
        page.evaluate('document.images[0].decode()')
        assert page.evaluate("""rate=>{
            document.getElementById('spin').click()
            const duration=seekReelDraw(215)
            return motion.rate===rate && duration===1800+300*(count-1) &&
                rolling.handleAnimations.every(a=>a.effect.getTiming().duration===680) &&
                rolling.drums.every(d=>d.track.children.length===2)
        }""",speed)
        check_pull(page)
        if n==4:
            page.locator('#machine').screenshot(path=WORK/'four-pull.png')
    # An interrupted draw starts from the current pose and springs back.
    # A live rate update extends the remaining travel without moving deadlines.
    assert page.evaluate("""()=>{
        const knob=document.getElementById('knob')
        const y=()=>new DOMMatrix(getComputedStyle(knob).transform).f
        const before=y()
        document.getElementById('spin').click()
        seekReelDraw(0)
        if(Math.abs(y()-before)>1)return false
        seekReelDraw(80)
        if(y()>=before*.5)return false
        seekReelDraw(215)
        if(y()<before*.9)return false
        const d=rolling.drums[0], old=d.sectors, position=d.position, handle=y()
        setReelSpeed(1.25)
        seekReelDraw(215)
        if(d.sectors<=old || d.duration!==1800 || Math.abs(position-d.position)>.005 ||
           y()!==handle)return false
        seekReelDraw(motion.handleMs)
        if(y()!==0 || !d.track.classList.contains('rolling'))return false
        seekReelDraw(2400)
        return !rolling && document.querySelectorAll('.face').length===3
    }""")
    def sample(rate,duration,handle):
        page.select_option('#speed',str(rate))
        page.select_option('#duration',str(duration))
        page.select_option('#handleDuration',str(handle))
        return page.evaluate("""()=>{
            document.getElementById('spin').click()
            const end=seekReelDraw(500), d=rolling.drums[0]
            const data=[d.sectors,d.position,d.duration,rolling.handleAnimations[0].effect.getTiming().duration,end]
            seekReelDraw(end)
            return data
        }""")
    standard=sample(1,1800,680)
    faster=sample(2,1800,680)
    longer=sample(2,2600,680)
    lever=sample(2,2600,400)
    assert standard[0]<faster[0]<longer[0] and standard[1]<faster[1]
    assert abs(longer[1]-faster[1])<.3 and longer[:3]==lever[:3]
    assert standard[2:]==faster[2:]==[1800,680,2400]
    assert longer[2:]==[2600,680,3200] and lever[2:]==[2600,400,3200]
    assert page.evaluate("""()=>{
        const draw=()=>{
          document.getElementById('spin').click()
          const end=seekReelDraw(200)
          const sectors=rolling.drums[0].sectors
          if(document.querySelectorAll('.face').length!==6 || end!==8000)return NaN
          seekReelDraw(end)
          return sectors
        }
        setReelMotion({rate:4,reelMs:6000,staggerMs:1000,easing:'linear',extraTurns:0})
        const base=draw()
        setReelMotion({extraTurns:8})
        if(draw()!==base+48 || rolling)return false
        for(const patch of [{rate:NaN},{handleMs:0},{reelMs:Infinity},{extraTurns:.5},{easing:'unknown'}]){
            try{setReelMotion(patch);return false}catch(e){if(!(e instanceof RangeError))return false}
        }
        setReelMotion(settings.motion)
        return document.querySelectorAll('.face').length===3
    }""")
    page.click('#counts button[data-key="3"]')


def test():
    html=package()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        page=browser.new_page(viewport={'width':1360,'height':800},offline=True)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_content(html)
        check(page)
        page.screenshot(path=WORK/'preview.png',full_page=True)
        # Verify actual intermediate text motion, interruption and unique settlement.
        check_motion(page)
        page.locator('#machine').screenshot(path=WORK/'rolling.png')
        page.click('#spin')
        page.wait_for_function('!rolling',timeout=5000)
        check(page)
        assert page.locator('.face').count()==3 and 'desconectarse' in page.inner_text('#summary')
        page.click('#angle')
        check(page)
        assert not page.locator('#words').is_visible() and not page.locator('#handle').is_visible()
        page.click('#angle')
        check_controls(page)
        page.emulate_media(reduced_motion='reduce')
        for width,height in [(320,660),(412,915)]:
            page.set_viewport_size({'width':width,'height':height})
            for dark in (False,True):
                for n in (1,2,4,3):
                    page.click('#counts button:nth-child('+str(n)+')')
                    for i in range(4):
                        check(page)
                        assert page.locator('.face').count()==n
                        page.click('#spin')
                        assert page.evaluate('!rolling && !document.getAnimations().length')
                page.screenshot(path=WORK/f'phone-{width}-{int(dark)}.png',full_page=True)
                page.emulate_media(reduced_motion='no-preference')
                check_motion(page)
                page.locator('#machine').screenshot(path=WORK/f'rolling-{width}-{int(dark)}.png')
                page.emulate_media(reduced_motion='reduce')
                page.click('#spin')
                check(page)
                assert page.locator('.face').count()==3 and not page.evaluate('document.getAnimations().length')
                page.click('#theme')
        page.set_viewport_size({'width':320,'height':660})
        page.click('#counts button[data-key="3"]')
        page.evaluate("document.documentElement.style.fontSize='200%'")
        page.click('#spin')
        page.click('#spin')
        check(page)
        assert 'desconectarse' in page.inner_text('#summary')
        page.evaluate("document.documentElement.style.fontSize='100%'")
        page.set_viewport_size({'width':1850,'height':940})
        page.add_style_tag(content='body{max-width:none}')
        for city in cfg['cities']:
            page.select_option('#city',city)
            page.evaluate("document.querySelector('#cast').style.visibility='hidden'")
            check(page)
            backdrop=Image.open(BytesIO(page.locator('#scene').screenshot()))
            for pose in cfg['poses']:
                page.click(f'button[data-key="{pose}"]')
                check(page)
                assert page.locator('#cast').is_visible()
                full=Image.open(BytesIO(page.locator('#scene').screenshot(path=WORK/f'{city}-{pose}.png')))
                delta=ImageChops.difference(full,backdrop).convert('L')
                # Cast silhouettes above the floor must change real screen pixels.
                mid=delta.crop((int(.28*delta.width),int(.44*delta.height),
                                int(.72*delta.width),int(.63*delta.height)))
                assert sum(mid.histogram()[20:])>mid.width*mid.height*.25, (city,pose,'cast hidden')
        page.evaluate("document.querySelector('#knob').src='data:image/webp;base64,AAAA'")
        page.wait_for_selector('#handle',state='hidden')
        page.emulate_media(reduced_motion='no-preference')
        page.click('#spin')
        assert page.locator('#summary').is_visible() and page.locator('.rolling').count()==3
        assert page.evaluate("document.querySelector('#handle').getAnimations({subtree:true}).length===0")
        page.evaluate("document.querySelector('#cast').src='data:image/webp;base64,AAAA'")
        page.wait_for_selector('#cast',state='hidden')
        assert page.locator('#result').is_visible() and not errors,errors
        page.evaluate("document.querySelector('#shell').src='data:image/webp;base64,AAAA'")
        page.wait_for_selector('#machine.fallback')
        assert page.locator('#summary').is_visible()
        browser.close()
    run(['montage',*[str(WORK/f'{k}-{cfg["poses"][i%4]}.png') for i,k in enumerate(cfg['cities'])],
         '-tile','2x3','-geometry','640x384+8+8','-background','#fff9eb',
         str(WORK/'cities.jpg')],check=True)
    print('Passed all 24 combinations, 64 settled text cases, redraw, handle, speeds and missing art.')


if __name__=='__main__':
    test()
