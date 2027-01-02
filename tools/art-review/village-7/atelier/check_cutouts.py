"""Portable, offline layout proof. No Blender runtime needed."""
from shutil import which
import base64,json
from PIL import Image
from playwright.sync_api import sync_playwright
from cutouts import OUT,WORK,HERE,CAST,PLACES

def check_tint(p):
    """Compare truly opaque regions alone and over contrasting rear objects."""
    from io import BytesIO
    p.set_viewport_size(dict(width=596,height=915))
    p.select_option('#layout','wide')
    p.evaluate("Promise.all([...document.images].map(i=>i.decode()))")
    p.evaluate("""()=>{
        data.parts.shore=[300,200,256]
        data.parts.woodL=[300,275,223]
        data.parts.woodC=[300,275,229]
        data.bases.woodL.surface='grass'
        update()
    }""")
    def sample(keys):
        p.evaluate("""keys=>{
          for(const e of stage.querySelectorAll('[data-key]'))
            e.style.visibility=keys.includes(e.dataset.key)?'visible':'hidden'
        }""",keys)
        im=Image.open(BytesIO(p.locator('#stage').screenshot())).convert('RGB')
        return [im.getpixel((round(im.width*x/600),round(im.height*y/358)))
                for x,y in [(300,182),(300,250),(0,0)]]
    front=['shore','woodC']
    rear=['water','woodL']
    for theme in ('light','dark'):
        p.emulate_media(color_scheme=theme)
        p.evaluate("$('#veil').value=$('#grain').value=0;tint()")
        original=sample(front)
        behind=sample(rear)
        p.evaluate("$('#veil').value=$('#grain').value=60;tint()")
        solo=sample(front)
        over=sample(front+rear)
        for i in (0,1):
            assert behind[i]!=original[2] and behind[i]!=original[i]
            assert max(abs(a-b) for a,b in zip(solo[i],over[i]))<=2,(theme,solo,over)
            expected=[.4*a+.6*b for a,b in zip(original[i],original[2])]
            assert max(abs(a-b) for a,b in zip(expected,solo[i]))<=3,(theme,original,solo)
        assert original[2]==solo[2]==over[2]
    p.click('#reset')
    p.emulate_media(color_scheme='light')


def check_positions(p):
    """The previous editor emitted an unwrapped Positions object."""
    p.select_option('#layout','tall')
    p.select_option('#style','each')
    p.select_option('#choose','wood_keys')
    p.select_option('#material','grass')
    p.click('#water')
    p.locator('[data-key=keys]').press('ArrowRight')
    p.evaluate("$('#duo').value=104;$('#veil').value=46;tint();update()")
    positions=p.locator('#positions').input_value()
    with p.expect_download() as received:
        p.click('#save')
    downloaded=received.value
    assert downloaded.suggested_filename=='Cartagena-tall.json'
    assert downloaded.path().read_text()==positions
    p.click('#reset')
    p.select_option('#layout','wide')
    p.set_input_files('#file',downloaded.path())
    p.wait_for_function("picker.value==='tall' && $('#style').value==='each'")
    assert p.locator('#positions').input_value()==positions
    p.click('#reset')
    p.click('summary')
    p.fill('#paste',positions)
    p.click('#apply')
    assert p.locator('#positions').input_value()==positions
    for value in ['{','{}',positions.replace('"size"', '"__proto__"'),
                  positions.replace('"grass"','"unknown"'),
                  positions.replace('"duoPercent": 104','"duoPercent": 1140')]:
        p.fill('#paste',value)
        p.click('#apply')
        assert 'invalides' in p.inner_text('#result')
        assert p.locator('#positions').input_value()==positions
    p.click('summary')
    p.click('#reset')


def main():
    WORK.mkdir(exist_ok=True,parents=True)
    from inventory import records
    assert records(OUT)==json.loads((OUT/'catalog.json').read_text())
    data=json.loads((OUT/'layouts.json').read_text())
    images={}
    size=0
    for name in CAST+PLACES:
        src=OUT/(name+'.webp')
        im=Image.open(src)
        assert im.format=='WEBP' and im.mode=='RGBA'
        assert im.getbbox()==(2,2,im.width-2,im.height-2)
        images[name]='data:image/webp;base64,'+base64.b64encode(src.read_bytes()).decode()
        size+=src.stat().st_size
    del images['wood']  # The live study draws platforms procedurally.
    html=(HERE/'cutouts.html.in').read_text().replace('/*KIT*/',json.dumps(data)).replace('/*SOURCES*/',json.dumps(images))
    html=html.replace('/*PLINTH*/',(OUT/'plinth.js').read_text())
    path=WORK.parent/'Cartagena.html'
    path.write_text(html)
    print(len(images)+1,'files',size,'bytes',path.stat().st_size,'embedded',flush=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        p=browser.new_page(offline=True)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_content(html)
        check_tint(p)
        check_positions(p)
        for width in [412,320]:
            p.set_viewport_size(dict(width=width,height=915))
            for mode in ('wide','tall'):
                p.select_option('#layout',mode)
                p.evaluate('Promise.all([...document.images].map(i=>i.decode()))')
                assert p.evaluate("""()=>{
                  const r=stage.getBoundingClientRect()
                  const all=[...stage.querySelectorAll('[data-key]')].filter(n=>!n.hidden).map(n=>n.getBoundingClientRect())
                  const cast=all.slice(8)
                  return all.length===14&&document.documentElement.scrollWidth<=innerWidth&&
                    all.every(a=>a.top>=r.top-1&&a.left>=r.left-1&&a.right<=r.right+1&&a.bottom<=r.bottom+1)&&
                    cast.every((a,i)=>cast.slice(i+1).every(b=>a.right<=b.left||a.left>=b.right||a.top>=b.bottom||a.bottom<=b.top))
                }"""),(width,mode)
                for option in ('base','water','wood','scene'):
                    if option!='base':p.click('#'+option)
                    assert p.evaluate('document.querySelectorAll("#stage div:not([hidden])").length')==dict(base=14,water=13,wood=10,scene=6)[option]
                    p.locator('#stage').screenshot(path=WORK/f'{mode}-{width}-{option}.png')
                p.click('#reset')
                p.select_option('#style','each')
                p.select_option('#choose','wood_bass')
                p.click('#circle')
                assert p.evaluate("current().width===current().depth && current().roundness===100")
                p.select_option('#material','grass')
                assert p.evaluate("current().surface==='grass' && data.bases.wood_keys.surface==='wood'")
                p.locator('#stage').screenshot(path=WORK/f'{mode}-{width}-solo.png')
                p.locator('[data-key=bass]').press('ArrowLeft')
                assert p.evaluate('''()=>{
                  const x=k=>{const r=stage.querySelector('[data-key="'+k+'"]').getBoundingClientRect();return r.x+r.width/2}
                  return Math.abs(x('wood_bass')-x('bass'))<1
                }''')
                p.click('#oval')
                assert p.evaluate("current().width>current().depth")
                p.select_option('#material','none')
                assert p.evaluate("document.querySelector('[data-key=wood_bass]').hidden")
                p.click('#reset')
                p.locator('[data-key=cloud]').press('ArrowLeft')
                assert p.evaluate('data.parts.cloud[0]===kit[picker.value].parts.cloud[0]-2')
                p.click('#reset')
        p.emulate_media(color_scheme='dark')
        p.locator('#stage').screenshot(path=WORK/'dark.png')
        p.emulate_media(color_scheme='light')
        p.set_viewport_size(dict(width=596,height=915))
        for key in ('wide','tall'):
            p.select_option('#layout',key)
            p.evaluate('Promise.all([...document.images].map(i=>i.decode()))')
            p.locator('#stage').screenshot(path=WORK/f'{key}.png')
        assert not errors,errors
        browser.close()
    print('Passed two widths and both layouts, light and dark occlusion, saved layouts, independent controls, bounds and cast clearance.')

if __name__=='__main__':
    main()
