"""Références des maquettes sur profils synthétiques, avec Playwright et Chromium."""
import json
import shutil
import re
from base64 import b64encode
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
SHOTS = HERE.parent / 'references'
PILOT = ['01', '15', '26a', '32a', '41e']
SIZES = [(320, 660), (412, 915)]
ROLES = ['paper','card','ink','soft','line','green','mint','red','pink','honey','lav',
         'sun','blue','sea','sky','deep','faint','shade','shell5','edge5','sun6','cream6',
         'stamp6','err6','bad6','exception7','onException7']
MEASURE = """() => {
 const el = document.querySelector('#glass')
 const result = {}
 for (const [key, selector] of Object.entries({
  titre:'h1', rubrique:'h2', contexte:'small', corps:'main', principal:'.primary',
  nav:'.nav button', reponse:'.uSentence', saisie:'.uInput', commande:'.round',
  option:'.uOption', micro:'.uMainMic', correction:'.solution6', classement:'.uSelect'
 })) {
  const node = el.querySelector(selector)
  if (!node) continue
  const s = getComputedStyle(node)
  result[key] = Object.fromEntries(['fontFamily','fontSize','fontWeight','lineHeight','color',
    'backgroundColor','minHeight','borderRadius','padding','boxShadow'].map(k => [k,s[k]]))
 }
 return result
}"""

def standalone(source):
    # Les maquettes emploient uniquement des ressources du dépôt.
    html=source.read_text()
    def css(m):
        return '<style>'+(source.parent/m[1]).read_text()+'</style>'
    def data(m):
        file=source.parent/m[0]
        mime={'.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'}[file.suffix]
        return 'data:'+mime+';base64,'+b64encode(file.read_bytes()).decode()
    html=re.sub(r'<link rel="stylesheet" href="(.*?)">',css,html)
    return re.sub(r'\.\./\.\./(?:assets|vendor)/[a-z0-9/-]+\.(?:webp|woff2|png)',data,html)

def collect(browser, html, dest, batch=False):
    dest.mkdir(exist_ok=True, parents=True)
    tokens = {}
    for width, height in SIZES:
        page = browser.new_page(viewport=dict(width=width, height=height), locale="fr-FR",
                                reduced_motion='reduce', device_scale_factor=1)
        page.set_content(html)
        page.add_style_tag(content="""#review,aside{display:none!important}
          #desk{padding:0!important;margin:0!important;display:block!important}
          #glass{margin:0!important;border-radius:0!important;box-shadow:none!important}
          #glass main{min-height:100dvh}""")
        for theme in ['clair','sombre']:
            page.evaluate("dark=>document.documentElement.classList.toggle('dark',dark)",theme=='sombre')
            for n in PILOT:
                key = 'home' if n=='01' else 'p'+n
                page.evaluate("k=>{location.hash=k;openPlate()}",key)
                page.wait_for_function("k=>document.querySelector('#choose').value===k",arg=key)
                page.evaluate("document.fonts.ready")
                page.evaluate("Promise.all([...document.images].map(i=>i.decode()))")
                glass = page.locator('#glass')
                name = f'{n}-{width}-{theme}'
                assert glass.evaluate("el=>el.scrollWidth<=el.clientWidth+1"),name
                glass.screenshot(path=dest/(name+'.png'), animations='disabled')
                bucket=tokens.setdefault(f'{width}-{theme}',{})
                if 'roles' not in bucket:
                    bucket['roles']=glass.evaluate("""(el,names)=>Object.fromEntries(names.map(
                        k=>[k,getComputedStyle(el).getPropertyValue('--'+k).trim()]))""", ROLES)
                    assert all(bucket['roles'].values()),bucket
                bucket[n]=page.evaluate(MEASURE)
            if batch:
                problems=page.evaluate("""async()=>{
                 const root=document.querySelector('#desk')
                 root.replaceChildren(...Array.from(document.querySelectorAll('template'), t=>{
                   const element=t.content.firstElementChild.cloneNode(true)
                   element.dataset.key=t.id
                   return element
                 }))
                 await document.fonts.ready
                 await Promise.all([...document.images].map(i=>i.decode()))
                 return [...root.children].filter(el=>el.scrollWidth>el.clientWidth+1||
                    el.querySelector('main').scrollWidth>el.clientWidth+1).map(el=>el.dataset.key)
                }""")
                assert not problems,(width,theme,problems)
        page.close()
    (dest/'mesures.json').write_text(json.dumps(tokens,ensure_ascii=False,indent=2)+'\n')
    print('20 vues et mesures',dest,flush=True)

if __name__ == '__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium') or None)
        collect(browser, standalone(HERE/'index.html'), SHOTS, True)
        print('Chromium',browser.version)
        browser.close()
