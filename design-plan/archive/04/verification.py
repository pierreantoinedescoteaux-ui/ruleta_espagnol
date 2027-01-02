"""Contrôles facultatifs. Python, Playwright et Chromium. Aucun accès à l'application."""
from pathlib import Path
import functools, threading, http.server, shutil, sys
from playwright.sync_api import sync_playwright
here=Path(__file__).resolve().parent
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(here.parents[2])))
threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}/design-plan/archive/04/index.html'
errors=[]
def click(action):
    p.locator('#app :not(.behind *)[data-act="'+action+'"]').first.click()
def visit(k):
    p.wait_for_url('**/#'+k if base.endswith('/') else '**#'+k)
    p.wait_for_function('k=>screen===k',arg=k)
def check(k):
    over=p.evaluate('''()=>[...document.querySelectorAll('#app *')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&(b.left<-1||b.right>innerWidth+1)&&!e.closest('.behind')}).map(e=>e.className+' '+e.tagName).slice(0,3)''')
    if over or p.evaluate('document.documentElement.scrollWidth>innerWidth'): errors.append([k,over])
def ready():
    p.evaluate('document.fonts.ready')
    p.evaluate('Promise.all([...document.images].map(i=>i.decode().catch(()=>false)))')
def setup():
    p.set_default_timeout(3000)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    p.goto(base)
    ready()
def paths():
    click('flow.day');click('start');visit('exercise')
    click('translate');assert p.locator('.translation').is_visible()
    click('translate');click('hint')
    p.fill('#draft','Soy Ana de Lima')
    p.reload();assert p.input_value('#draft')=='Soy Ana de Lima'
    click('verify');visit('wrong');click('retry');visit('exercise')
    p.fill('#draft','Me llamo Ana y soy de Cali.')
    click('verify');visit('finish');assert 'Avec aide' in p.inner_text('main')
    p.locator('#panel [data-act=index]').click()
    click('flow.library');p.fill('#query','banco')
    assert p.locator('#results .row').count()==2
    click('word.1');click('bulk');click('confirm');click('delay1');click('commit');visit('word')
    assert '30 jours' in p.inner_text('main') and p.evaluate('S.marks')==[1]
    click('undo');assert p.evaluate('S.marks')==[]
    p.go_back();visit('lex');assert p.input_value('#query')=='banco'
    p.locator('#panel [data-act=index]').click()
    click('flow.route');click('trail');click('unit');click('start');visit('bulk');click('skip')
    p.fill('#draft','Me llamo Ana');click('mode1');click('token.3');click('mode0')
    assert p.input_value('#draft')=='Me llamo Ana'
    p.reload();p.go_back();visit('unit');click('back');visit('trail');click('back');visit('map')
    click('home');click('start');visit('exercise');assert p.input_value('#draft')=='Me llamo Ana'
    click('hide')
    assert p.evaluate('S.hide||!!S.audioMsg')
    p.evaluate("window.speechSynthesis.getVoices=()=>[{lang:'es-CO',localService:true}];S.hide=false")
    click('hide');assert p.locator('.bubble h2').count()==0
    click('hide');assert p.locator('.bubble h2').count()==1
    p.locator('#jump').select_option('unit');click('start');click('pick.8');click('confirm');click('commit');visit('exercise')
    click('undo');assert p.evaluate('S.marks')==[]
    p.go_back();visit('unit')
    print('3 parcours + lot unité OK',flush=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    for width,height in [(412,915),(320,660)]:
        p=browser.new_page(viewport={'width':width,'height':height},locale='fr-FR',reduced_motion='reduce')
        setup()
        keys=p.evaluate("Object.keys(states).concat(['help','tools','challenge'])")
        print(len(keys),p.evaluate("catalogue().length"),p.evaluate("catalogue().reduce((a,r)=>a+Object.keys(r[5]).length,0)"),flush=True)
        if 'export' in sys.argv:
            if width==320:break
            p.goto(base+'?raw#home')
            for dark in [False,True]:
                for k in keys:
                    p.evaluate('([k,d])=>{dark=d;fresh(k)}',[k,dark])
                    ready()
                    h=p.evaluate('document.documentElement.scrollHeight')
                    if h>height:
                        print(k,h,flush=True)
                        p.set_viewport_size({'width':width,'height':h})
                    p.screenshot(path=str(here/'vues'/(k+('-nuit' if dark else '')+'.png')),full_page=True)
                    if h>height:p.set_viewport_size({'width':width,'height':height})
            break
        paths()
        for zoom in [1,2]:
            p.evaluate('z=>document.documentElement.style.fontSize=z*16+"px"',zoom)
            for d in [False,True]:
                for k in keys+['gallery','index']:
                    p.evaluate('([k,d])=>{dark=d;fresh(k)}',[k,d])
                    ready()
                    check([width,zoom,d,k])
        p.evaluate("fresh('lex');words.splice(1);paint()")
        assert p.locator('#results .row').count()==1
        p.evaluate("""for(let i=0;i<200;i++)words.push(['la conversación','Réorganiser exceptionnellement le rendez-vous de la semaine prochaine','Una conversación','Une conversation']);S.more=true;paint()""")
        assert p.locator('#results .row').count()==201
        check('201 mots')
        p.fill('#query','zzzzzz')
        assert 'Aucun mot' in p.inner_text('#results')
        p.set_viewport_size({'width':width,'height':height-360})
        for z in [1,2]:
            p.evaluate("z=>{document.documentElement.style.fontSize=z*16+'px';fresh('exercise')}",z)
            p.fill('#draft','Me llamo Ana')
            p.locator('#draft').evaluate("e=>e.scrollIntoView({block:'center'})")
            assert p.locator('#draft').evaluate('e=>e.getBoundingClientRect().top>=0&&e.getBoundingClientRect().bottom<=innerHeight')
            check([width,z,'clavier'])
            p.press('#draft','Enter');visit('wrong')
        print(width,'OK',flush=True)
        p.close()
    browser.close()
srv.shutdown()
print('Erreurs',len(errors),str(errors[:40]),flush=True)
assert not errors
