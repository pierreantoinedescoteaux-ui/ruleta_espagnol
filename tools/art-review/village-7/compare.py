"""Offline art comparison against Village 7. All requests resolve from an allowlist."""
import re
import subprocess
import sys
from io import BytesIO
from pathlib import Path
from shutil import which
from urllib.parse import urlsplit

from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

from verify import HERE, MANIFEST, PACK, ROOT, check

WORK = HERE/'.work'
REVIEW = HERE/'review'
PIN = '0051ccf13e2df36732e8cc99d30d056103d656f0'
PLAN = Path(sys.argv[1]).resolve()
VILLAGE = PLAN/'design-plan/village'
ORIGIN = 'http://localhost'
CSS = """
#glass main{min-height:100dvh;overflow:visible}
#glass .uMachine{position:relative}
#glass .framed{border-color:transparent;box-shadow:none}
.framed:after{content:"";position:absolute;pointer-events:none;inset:-2px -2px -7px;
  border:32px solid transparent;border-image:var(--art) var(--cuts) stretch}
#glass .uReels{align-items:stretch}
#glass .uReel{min-width:0;overflow-wrap:anywhere}
#glass .uReel h2{color:#09364c}
#glass .uMachine>.flex{flex-wrap:wrap;row-gap:8px}
#glass .uMachine>.flex>b{margin-left:auto}
.zoom #glass .uReel small{text-transform:none;letter-spacing:0}
.zoom #glass .uReel h2{letter-spacing:-.035em;text-wrap:wrap}
.zoom #glass .uReel:nth-child(2){flex:1.08}
.zoom #glass .uReel{padding-inline:1px}
#glass .stress{background:var(--paper);min-height:100dvh;align-content:start;display:grid;gap:18px;padding:20px var(--pad)}
#glass .stress p{font-size:1rem;line-height:1.25}
#glass .stress input{width:100%;border:2px solid var(--green);background:var(--card);
  border-radius:14px;padding:8px}
@media(max-height:690px){
 #glass .content{gap:7px;padding-block:6px}
 #glass .actions{padding-block:4px 9px}
 #glass .uDock{gap:7px}
 #glass .uSentence:not(.plain5){padding-block:8px}
 #glass .content:has(.n4)>.eyebrow{display:none}
}
#glass .split>.flex:has(b){flex:none;white-space:nowrap}
#glass .uPeople{pointer-events:none}
#glass .still .uDancers{transform:none;background-position-y:0%}
#glass .still .encore{background-position-y:100%}
"""
SETUP = """([key,theme,zoom])=>{
  const root=document.documentElement
  root.className=theme
  root.style.fontSize=zoom+'%'
  const src=id=>document.getElementById('p'+id).content.cloneNode(true)
  const view=src(key==='stress'?'46':key).querySelector('#glass')
  view.removeAttribute('inert')
  if(key==='C4') view.querySelector('.n3').remove()
  if(key==='stress'){
    const frame=view.querySelector('.uMachine')
    view.innerHTML='<div class="stress"><p>Hier, nous nous sommes déconnectés.</p>'+
      '<input lang="es-CO" aria-label="Réponse" value="Ayer nos"></div>'
    frame.querySelector('h2').textContent='des­co­nec­tar­se'
    frame.querySelectorAll('h2')[1].textContent='Passé sim­ple'
    frame.querySelectorAll('h2')[2].textContent='no­so­tros'
    frame.querySelectorAll('h2').forEach((e,i)=>e.lang=i===1?'fr':'es-CO')
    view.querySelector('p').before(frame)
  }
  view.querySelectorAll('.uPeople').forEach(el=>el.setAttribute('aria-hidden','true'))
  const story=document.querySelector('#story')
  story.replaceChildren(view)
  window.scrollTo(0,0)
  const input=view.querySelector('input')||view.querySelector('button')
  if(input) input.focus({preventScroll:true})
  window.beforeFocus=document.activeElement
  root.classList.toggle('zoom',zoom>100)
  return document.fonts.ready.then(()=>true)
}"""
MEASURE = """()=>{
  const all=s=>[...document.querySelectorAll('#glass '+s)]
  const rect=e=>e.getBoundingClientRect()
  const check=(ok,msg)=>{if(!ok) throw Error(msg)}
  const rgb=color=>color.match(/[0-9.]+/g).slice(0,3).map(Number)
  const lum=c=>rgb(c).reduce((n,v,i)=>{
    v/=255
    return n+[.2126,.7152,.0722][i]*(v<.04045?v/12.92:((v+.055)/1.055)**2.4)
  },0)
  let ratio=99
  for(const el of all(':is(.uReel small,.uReel h2,.uLvl,.uMachine>.flex>b,.res6)')){
    const r=rect(el),card=el.closest('.uReel')||el.closest('.uMachine')||el
    const box=rect(card)
    check(r.x>=box.x && r.right<=box.right+.5 && r.y>=box.y && r.bottom<=box.bottom+.5,
      'label escaped '+el.textContent)
    check(el.scrollWidth<=el.clientWidth+1,'overflow '+el.textContent)
    const bg=el.matches('.uLvl')?el:card
    const a=lum(getComputedStyle(el).color),b=lum(getComputedStyle(bg).backgroundColor)
    ratio=Math.min(ratio,(Math.max(a,b)+.05)/(Math.min(a,b)+.05))
  }
  check(ratio>=4.5,'contrast '+ratio)
  for(const m of all('.uMachine')){
    const reels=[...m.querySelectorAll('.uReel')].map(rect)
    check(new Set(reels.map(r=>r.top)).size===(reels.length===4?2:1),'rows')
    check(new Set(reels.map(r=>r.x)).size===(reels.length===4?2:reels.length),'columns')
    check(getComputedStyle(m,':after').pointerEvents==='none'||!m.matches('.framed'),'pointer')
  }
  const stage=all('.uStage')[0]
  let clearance=null
  if(stage){
    for(const t of all('.split>.flex b')) check(rect(t).height<30,'wrapped timer')
    const r=rect(stage), figures=all(':is(.uDancers,.uPeople i)').map(rect)
    clearance=Math.min(...figures.map(f=>Math.min(f.top-r.top,r.bottom-f.bottom,
      f.left-r.left,r.right-f.right)))
    const dancers=stage.querySelector('.uDancers')
    const pose=getComputedStyle(dancers)
    const expected=stage.matches('.finale')?[100,100]:[50,stage.closest('.slip')?73.3333:40]
    check(Math.abs(parseFloat(pose.backgroundPositionX)-expected[0])<.001 &&
      Math.abs(parseFloat(pose.backgroundPositionY)-expected[1])<.001,'wrong duo cell')
    const band=all('.uPeople i')
    check(band.length===(stage.matches('.finale')?4:3) && band.every((e,i)=>
      Math.abs(parseFloat(getComputedStyle(e).backgroundPositionX)-i*100/3)<.001),'band columns')
    check(clearance>=0,'stage clips sheet cell '+clearance)
    for(const el of all(':is(.res6,.actions,.uProgress,.uSentence,.skip6,.uScore)')){
      const e=rect(el)
      check(e.top>=r.bottom||e.bottom<=r.top,'stage collision')
    }
  }
  check(document.documentElement.scrollWidth<=innerWidth,'page overflow')
  return {ratio,clearance,boxes:all(':is(button,input,h2,.uReel,small,.uStage,.uPeople i,.uDancers,.uMachine,.res6,.actions)').map(
    el=>{const r=rect(el);return [r.x,r.y,r.width,r.height]}),
    route:location.href,focus:document.activeElement===window.beforeFocus,
    draft:document.querySelector('input')?.value,
    timer:all('.split b').map(el=>el.textContent),events:window.count,
    selected:all('.good6').map(el=>el.textContent)}
}"""


def prepare(page):
    local = {e['src']:PACK/e['src'] for e in MANIFEST['entries']}
    local.update({'roof.webp':WORK/'roof.webp', 'rumbo.webp':ROOT/'assets/rumbo.webp',
                  'cali.webp':ROOT/'assets/cities/cali.webp', 'pair.webp':ROOT/'assets/pair.webp',
                  'band.png':ROOT/'assets/band.png'})
    files = {'/pack/'+k:v for k,v in local.items()}
    for name in ['assets/topics/verbs.webp','assets/band.png','assets/pair.webp',
                 'vendor/baloo-2.woff2','vendor/nunito.woff2']:
        files['/'+name] = ROOT/name
    for name in ['fondations.css','bibliotheque.css']:
        files['/design-plan/village/'+name] = VILLAGE/name
    index = (VILLAGE/'index.html').read_text()
    markup = '<!doctype html><html lang="fr"><meta charset="utf-8">'+''.join(
        f'<link rel="stylesheet" href="{n}">' for n in files if n.endswith('.css'))
    markup += '<style>'+CSS+'</style><body><div id="story"></div>'
    for key in ('C4','46','48','49','45r','72d','72e','72f'):
        markup += re.search(f'<template id="p{key}">.*?</template>',index,re.S)[0]

    def serve(route):
        url = urlsplit(route.request.url)
        if url.scheme!='http' or url.netloc!='localhost':
            return route.abort()
        if url.path=='/design-plan/village/review':
            return route.fulfill(body=markup,content_type='text/html; charset=utf-8')
        if url.path in files:
            return route.fulfill(path=files[url.path])
        return route.fulfill(status=404,body='')

    page.route('**/*',serve)
    page.goto(ORIGIN+'/design-plan/village/review')
    page.evaluate((HERE/'fixture.js').read_text(),
                  dict(manifest=MANIFEST, allowed=[*local,'missing.webp']))
    page.evaluate("""()=>{window.count=0;for(const k of ['click','input','submit','change'])
        document.addEventListener(k,()=>window.count++)}""")


def montage(names, dest, columns, gap=4):
    subprocess.run(['montage', *[str(WORK/(n+'.png')) for n in names],
                    '-tile',f'{columns}x','-geometry',f'+{gap}+{gap}',
                    '-background','#d7e1df','-quality','90',str(REVIEW/(dest+'.webp'))],check=True)


def save(page, name, selector=None, extra=0):
    options = {}
    if selector:
        box=page.locator(selector).bounding_box()
        box['height']+=extra
        options['clip']=box
    # Repaint the full plate so accumulated layer rounding cannot bias comparison.
    page.evaluate("""async()=>{const s=document.querySelector('#story')
        s.style.opacity='0'
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
        s.style.opacity=''}""")
    data=page.screenshot(caret='hide',animations='disabled',**options)
    (WORK/(name+'.png')).write_bytes(data)
    return data

def pilot(page,width,height,theme):
    page.set_viewport_size(dict(width=width,height=height))
    pair, details, reduced = [], [], []
    ratios, margins = [], []
    for key in ('46','C4','stress','72e','72f','72d','48','49','45r'):
        print(width,theme,key,flush=True)
        page.evaluate(SETUP,[key,theme,200 if key=='stress' else 100])
        page.evaluate("document.fonts.ready.then(()=>true)")
        page.evaluate("Promise.all(Array.from(document.images,i=>i.decode()))")
        def swap(mode,ok):
            results=page.evaluate('p=>swap(...p)',[mode,theme])
            assert results and all(v==ok for v in results), (mode,results)
        swap('baseline',False)
        host=page.locator('#glass')
        original=page.evaluate(MEASURE)
        aria=host.aria_snapshot()
        assert original['events']==0 and original['focus']
        ratios.append(original['ratio'])
        if original['clearance'] is not None:
            margins.append(original['clearance'])
        if key=='72e':
            page.evaluate('theme=>exercise(theme)',theme)
            swap('baseline',False)
        if key=='46' and width==320:
            for mode in ['baseline','candidate','roof']:
                swap(mode,mode!='baseline')
                save(page,mode+theme,'.uMachine',6)
            swap('baseline',False)
        capture=key not in ('48','49','45r')
        if capture:
            before=save(page,key+'-css')
            pair.append(key+'-css')
            assert Image.open(BytesIO(before)).size==(width,height)
            assert page.locator('.uMachine,.uStage').last.evaluate(
                'e=>e.getBoundingClientRect().bottom<=innerHeight-5'), 'cropped art'
        swap('candidate',True)
        now=page.evaluate(MEASURE)
        assert original==now, {k:(v,now[k]) for k,v in original.items() if v!=now[k]}
        assert aria==host.aria_snapshot(), (aria,host.aria_snapshot())
        if capture:
            after=save(page,key+'-pack')
            assert after!=before
            assert page.locator('.actions,input,.uMachine').last.evaluate(
                'el=>el.getBoundingClientRect().bottom<=innerHeight+1'), 'controls below fold'
            pair.append(key+'-pack')
            if key in ('46','72e','72f','72d'):
                selector='.uMachine' if key=='46' else '.uStage'
                for label in ('pack','baseline'):
                    swap('candidate' if label=='pack' else label,label=='pack')
                    save(page,key+theme+label,selector,6 if key=='46' else 0)
                details.extend([key+theme+'baseline',key+theme+'pack'])
        swap('missing',False)
        assert original==page.evaluate(MEASURE) and aria==host.aria_snapshot()
        if capture:
            missing=save(page,key+'-missing')
            # Chromium may round antialiased corner channels by one on repaint.
            delta=ImageChops.difference(Image.open(BytesIO(missing)),Image.open(BytesIO(before)))
            assert max(high for low,high in delta.getextrema())<=1, (key,delta.getbbox())
            assert sum(sum(ch.histogram()[1:]) for ch in delta.split())<100
        if key in ('72e','72f','72d'):
            page.emulate_media(reduced_motion='reduce')
            page.locator('.uStage').evaluate("e=>e.classList.add('still')")
            swap('candidate',True)
            assert page.locator('.uDancers').evaluate(
                "e=>getComputedStyle(e).transform==='none'")
            save(page,key+'-still','.content')
            reduced.append(key+'-still')
            if key!='72d':
                page.locator('.uPeople').evaluate("el=>el.style.visibility='hidden'")
                assert page.locator('.res6').is_visible()
                if key=='72f':
                    save(page,'no-cast','.content')
                    reduced.append('no-cast')
            page.emulate_media(reduced_motion='no-preference')
    montage(pair,f'{width}-{theme}',6)
    print('Minimum contrast',min(ratios),'cell clearance',min(margins))
    return details,reduced


def stress(page,theme):
    for key,scale in [('C4',200),('stress',100)]:
        page.evaluate(SETUP,[key,theme,scale])
        if key=='C4':
            page.evaluate("""()=>document.querySelectorAll('.uReel h2').forEach(
              (e,i)=>e.textContent=['Barranquilla','rápidamente','Adverbe','Medellín',
              'Mercredi','Après-midi','Natation'][i])""")
        baseline=page.evaluate(MEASURE)
        assert all(page.evaluate("theme=>swap('candidate',theme)",theme))
        assert baseline==page.evaluate(MEASURE)
        for el in page.locator('.uMachine').all():
            el.scroll_into_view_if_needed()
            assert el.evaluate('e=>e.getBoundingClientRect().height<innerHeight')
        if key=='stress':
            page.locator('input').press('End')
            page.locator('input').press('s')
            assert page.locator('input').input_value()=='Ayer noss'
            page.locator('input').press('Backspace')
            assert page.evaluate('count')==2
            page.evaluate('count=0')


def contact(page, columns):
    """Editorial labels live only on this sheet. No asset contains type."""
    import base64
    rows = ['Roulette · Trois rouleaux', 'Sprint · Réussite', 'Sprint · Faux pas',
            'Sprint · Pose finale']
    html = """<div id="sheet"><style>
    #sheet{width:1656px;background:#fff9ed;color:#09364c;padding:38px 48px 44px}
    #sheet header{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:24px}
    #sheet h1{font:800 46px/1 Baloo}
    #sheet small{font:900 18px Nunito;color:#00675d;letter-spacing:.09em}
    #sheet article{display:grid;grid-template-columns:repeat(4,372px);gap:0 24px}
    #sheet b{font:900 20px Nunito}
    #sheet b:nth-child(even){color:#00675d}
    #sheet h2{grid-column:1/-1;border-top:1px solid #b6d2cc;margin:16px 0 12px;
      padding-top:12px;font:800 23px Baloo}
    #sheet img{border-radius:20px}
    #sheet img:nth-last-child(-n+4){border-radius:0}
    </style><header><h1>Ruleta · Village 7</h1>
    <small>ÉTUDE BLENDER &nbsp; / &nbsp; 412 PX &nbsp; / &nbsp; À EXAMINER</small></header>
    <article><b>Référence · Clair</b><b>Proposition · Clair</b>
    <b>Référence · Sombre</b><b>Proposition · Sombre</b>"""
    for i,title in enumerate(rows):
        html+=f'<h2>{title}</h2>'
        for col in columns:
            for name in col[2*i:2*i+2]:
                data=base64.b64encode((WORK/(name+'.png')).read_bytes()).decode()
                html+=f'<img alt="" src="data:image/png;base64,{data}">'
    page.set_viewport_size(dict(width=1656,height=1300))
    page.evaluate("""html=>{
      document.documentElement.className=''
      document.documentElement.style.fontSize='100%'
      document.querySelector('#story').innerHTML=html
      return Promise.all([...document.images].map(i=>i.decode()))
    }""",html+'</article></div>')
    page.locator('#sheet').screenshot(path=WORK/'contact.png')
    montage(['contact'],'contact',1,0)


def edges(page):
    page.set_viewport_size(dict(width=840,height=400))
    page.evaluate("""()=>{
      const story=document.querySelector('#story')
      story.innerHTML='<div style="background:repeating-conic-gradient(#c5d8dd 0 25%,#fafafa 0 50%) 0 0/24px 24px;height:400px;display:flex;align-items:center;justify-content:space-evenly">'+
      '<img alt="" width="372" src="/pack/three.webp">'+
      '<div style="overflow:hidden;width:360px;height:360px"><img alt="" src="/pack/three.webp" style="width:2976px;max-width:none;image-rendering:pixelated"></div></div>'
      return Promise.all(Array.from(document.images,i=>i.decode()))
    }""")
    save(page,'edge')
    montage(['edge'],'alpha',1,0)


def main():
    check()
    assert subprocess.check_output(['git','-C',str(PLAN),'rev-parse','HEAD'],text=True).strip()==PIN
    assert not subprocess.check_output(['git','-C',str(PLAN),'status','--porcelain'])
    assert (WORK/'roof.webp').is_file(), 'Run Blender job roof first'
    REVIEW.mkdir(exist_ok=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        page=browser.new_page(service_workers='block')
        prepare(page)
        overview=[]
        for width,height in ((320,660),(412,915)):
            for theme in ('light','dark'):
                details,reduced=pilot(page,width,height,theme)
                if width==412:
                    overview.append(details)
                stress(page,theme)
        contact(page,overview)
        montage(reduced,'static',4)
        montage([mode+theme for theme in ('light','dark') for mode in ('baseline','candidate','roof')],
                'trim',3)
        edges(page)
        browser.close()
    print('Verified local v1 comparison matrix.')


if __name__=='__main__':
    main()
