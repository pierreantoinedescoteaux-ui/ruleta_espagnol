"""Build an editable city offline from the two local inventories."""
import base64,json
from shutil import which
from playwright.sync_api import sync_playwright
from cutouts import HERE,CAST,OUT,WORK
from inventory import collections

KIT=HERE/'motion/extracted'


def editor(kit):
    sources={}
    ids={x[0] for x in kit['scenery'].values()}|set(CAST)
    ids.discard('terrace')
    for folder,catalog in collections():
        if folder not in (OUT,KIT):continue
        for entry in catalog['entries']:
            key=entry['id'].split('/')[-1]
            if key in ids:
                assert key not in sources
                sources[key]=(folder/entry['src']).read_bytes()
    assert set(sources)==ids
    print(len(ids),'distinct images',sum(map(len,sources.values())),'bytes')
    images={k:'data:image/webp;base64,'+base64.b64encode(v).decode() for k,v in sources.items()}
    return (HERE/'cutouts.html.in').read_text().replace('/*PLINTH*/',(OUT/'plinth.js').read_text()).replace(
        '/*KIT*/',json.dumps(kit)).replace('/*SOURCES*/',json.dumps(images))


def check():
    WORK.mkdir(exist_ok=True,parents=True)
    kit=json.loads((KIT/'medellin.json').read_text())
    html=editor(kit)
    (WORK.parent/'Medellin.html').write_text(html)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        p=browser.new_page(offline=True)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_content(html)
        for width in (600,412,320):
            p.set_viewport_size(dict(width=width,height=930))
            for mode in ('wide','tall'):
                p.select_option('#layout',mode)
                p.evaluate('Promise.all([...document.images].map(i=>i.decode()))')
                assert p.evaluate("""()=>{
                  const r=stage.getBoundingClientRect()
                  const all=[...stage.querySelectorAll('[data-key]')].filter(n=>!n.hidden)
                  const cast=all.filter(n=>n.classList.contains('person')).map(n=>n.getBoundingClientRect())
                  return layoutOf(JSON.parse($('#positions').value))===picker.value&&
                  cast.length===6&&all.length===Object.keys(kit.scenery).length+9&&
                  document.documentElement.scrollWidth<=innerWidth&&
                  all.map(n=>n.getBoundingClientRect()).every(a=>a.top>=r.top-1&&a.left>=r.left-1&&a.right<=r.right+1&&a.bottom<=r.bottom+1)&&
                  cast.every((a,i)=>cast.slice(i+1).every(b=>a.right<=b.left||a.left>=b.right||a.top>=b.bottom||a.bottom<=b.top))
                }"""),(mode,width)
                for theme in ['light','dark']:
                    p.emulate_media(color_scheme=theme)
                    p.locator('#stage').screenshot(path=WORK/f'medellin-{mode}-{width}-{theme}.png')
                p.click('#water')
                assert p.locator('[data-key=gondolas]').is_hidden()
                p.click('#scene')
                assert not p.locator('#skyline div:visible').count()
                p.click('#reset')
                p.locator('[data-key=upper]').press('ArrowLeft')
                assert p.evaluate("data.parts.upper[0]===kit[picker.value].parts.upper[0]-2 && data.parts.lower[0]===kit[picker.value].parts.lower[0]")
                positions=p.locator('#positions').input_value()
                p.click('#reset')
                p.evaluate('v=>restore(v)',positions)
                assert p.locator('#positions').input_value()==positions
                p.click('#reset')
        assert not errors,errors
        browser.close()
    print('Medellin fits both themes and formats at 320, 412 and 600. Independent instances and restore OK.')


if __name__=='__main__':check()
