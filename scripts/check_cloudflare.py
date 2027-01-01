"""Synthetic mobile backup. Run from repo root after npm ci --prefix worker.
No live OAuth client, Google script, learner data or remote backend is used.
"""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from subprocess import Popen
from pathlib import Path
from tempfile import TemporaryDirectory
from functools import partial
from shutil import copy2, copytree
from offline_integrity import refresh
import re
import sys
from threading import Thread
from shutil import which
from socket import create_connection
from time import sleep
from playwright.sync_api import sync_playwright
from check_cloud import learner, status

URL='http://127.0.0.1:8790/'
API='http://127.0.0.1:8791'
GIS='https://accounts.google.com/gsi/client'
CONFIG="""export const firebaseConfig=null,appleEnabled=false,cloudflareConfig={
  endpoint:'http://127.0.0.1:8791',clientId:'123456-demo.apps.googleusercontent.com'};"""
BUTTON="""window.google={accounts:{id:{
  initialize(options){
    if(!/^[a-f0-9]{64}$/.test(options.nonce)||options.auto_select!==false||
       options.client_id!=='123456-demo.apps.googleusercontent.com')throw Error('Bad GIS options');
    this.done=options.callback;
  },
  renderButton(target,settings){
    if(settings.locale!=='fr')throw Error('Missing French button');
    for(const name of ['alice','bob']){
      const button=document.createElement('button');
      button.textContent=name;
      button.onclick=()=>this.done({credential:'test-'+name});
      target.append(button);
    }
  }
}}};"""

class Handler(SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'

    def log_message(self,*args):
        pass

def sign_in(p,name='alice'):
    p.click('#cloud-google')
    p.locator('#cloud-gis button',has_text=name).click()
    p.wait_for_selector('#cloud-connected')
    p.wait_for_function("!document.querySelector('#cloud-out').disabled")

def open_panel(p):
    if not p.locator('#cloud-panel').evaluate('el=>el.open'):
        p.click('#cloud-panel summary')

def save(p,xp):
    p.evaluate("""async xp=>{
        const {load,save}=await import('./js/store.js');
        const s=load();s.xp=xp;if(!save(s))throw Error('Write failed');
    }""",xp)

def check_installed(browser):
    # The service worker must be able to serve the configured release offline.
    # The browser's real cache and IndexedDB survive both offline navigations.
    callbacks=[]
    class Installed:
        def new_page(self,**opts):
            opts['service_workers']='allow'
            page=browser.new_context(**opts).new_page()
            def fake(route):
                callbacks.append(1)
                route.fulfill(status=200,content_type='application/javascript',body=BUTTON)
            page.context.route(GIS,fake)
            return page

    page=learner(Installed(),URL,260)
    page.evaluate("navigator.serviceWorker.register('sw.js').then(()=>true)")
    page.wait_for_function('!!navigator.serviceWorker.controller',timeout=90000)
    page.wait_for_function("document.querySelector('#offline-kit').dataset.state==='ready'",timeout=90000)
    sign_in(page)
    status(page,'Activer')
    page.click('#cloud-keep')
    status(page,'À jour')
    page.context.set_offline(True)
    page.reload()
    save(page,350)
    status(page,'en attente')
    page.reload()
    assert page.evaluate("JSON.parse(localStorage.getItem('ruleta.v1')).xp===350")
    page.context.set_offline(False)
    status(page,'À jour')
    open_panel(page)
    page.click('#cloud-history summary')
    assert '350 XP' in page.locator('#cloud-list button').first.text_content()
    assert len(callbacks)==1
    print('Installed course, two offline reloads and automatic save after reconnect passed')

def test_server(temp):
    app=Path(temp)
    for folder in ('assets','js','css','vendor','checker'):
        copytree(folder,app/folder)
    for name in ('index.html','sw.js','manifest.webmanifest'):
        copy2(name,app/name)
    (app/'js/cloud-config.js').write_text(CONFIG)
    refresh(app)
    return ThreadingHTTPServer(('127.0.0.1',8790),partial(Handler,directory=app))

def check_waitlist(browser):
    calls=[]
    p=browser.new_page(viewport={'width':360,'height':740},is_mobile=True,has_touch=True,service_workers='block')
    def intercept(route):
        url=route.request.url
        if url==GIS:
            calls.append('gis')
            route.fulfill(status=200,content_type='application/javascript',body=BUTTON)
        elif url.startswith(API+'/v1/'):
            calls.append(url.split('/')[-1])
            route.continue_()
        else:
            route.abort()
    p.context.route(re.compile(r'^https?://(?!127\.0\.0\.1:8790/)'),intercept)
    p.goto(URL+'#compte')
    p.wait_for_selector('#cloud-google')
    assert not calls and '100 places' in p.inner_text('#cloud-terms')
    assert not p.is_visible('#cloud-apple')
    save(p,217)
    for i in range(2):
        if i:p.reload()
        p.click('#cloud-google')
        p.locator('#cloud-gis button',has_text='bob').click()
        status(p,'Liste d’attente · nº 1')
        assert p.is_visible('#cloud-practice') and not p.is_visible('#cloud-connected')
        assert p.evaluate("JSON.parse(localStorage['ruleta.v1']).xp===217")
        assert all(x in ('gis','login') for x in calls)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    p.click('#cloud-withdraw')
    status(p,'Quitter la liste')
    p.locator('#cloud-gis button',has_text='bob').click()
    status(p,'Inscription annulée')
    assert all(x in ('gis','login') for x in calls)
    p.click('#cloud-practice')
    p.wait_for_selector('#v-home')
    p.go_back()
    sign_in(p,'alice')
    status(p,'Activer')
    assert not p.is_visible('#cloud-practice') and not p.is_visible('#cloud-terms')
    assert 'put' not in calls
    print('Full beta, no upload, preserved rank on reload, local mode and owner access passed')


def check(browser):
    requests=[]
    # Install the interception before navigation in every isolated profile.
    def intercept(route):
        url=route.request.url
        if url==GIS:
            requests.append('gis')
            route.fulfill(status=200,content_type='application/javascript',body=BUTTON)
        elif url.startswith(API+'/v1/'):
            requests.append(url.split('/')[-1])
            route.continue_()
        else:
            route.abort()

    class Profiles:
        def new_page(self,**opts):
            p=browser.new_context(**opts).new_page()
            p.context.route(re.compile(r'^https?://(?!127\.0\.0\.1:8790/)'),intercept)
            return p

    profiles=Profiles()
    p=learner(profiles,URL,260)
    p.set_viewport_size({'width':320,'height':660})
    assert not requests
    # The installed app hides login offline. Test that state as well as
    # an interrupted sign-in when the network drops after the tap.
    p.context.set_offline(True)
    p.wait_for_selector('.cloud-offline')
    assert p.is_disabled('#cloud-google') and p.is_hidden('#cloud-google')
    assert not requests
    p.context.set_offline(False)
    p.wait_for_selector('#cloud-google:enabled')
    assert not p.is_visible('.cloud-offline') and not requests
    interrupted=[]
    def fail_gis(route):
        interrupted.append(route.request.url)
        route.abort('internetdisconnected')
    p.route(GIS,fail_gis,times=1)
    p.click('#cloud-google')
    status(p,'interrompue')
    assert interrupted==[GIS] and not requests and p.is_visible('#cloud-google')
    print('Offline availability, no automatic request, interrupted login and retry passed')
    sign_in(p)
    status(p,'Activer')
    assert 'put' not in requests and 'commit' not in requests
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    p.context.set_offline(True)
    p.click('#cloud-keep')
    status(p,'Connexion nécessaire')
    assert 'confirme de nouveau' in p.inner_text('#cloud-note')
    p.context.set_offline(False)
    assert requests.count('commit')==0
    p.click('#cloud-keep')
    status(p,'À jour')
    assert requests.count('commit')==1
    assert [x for x in requests if x in ('put','get','drop','commit')]==['put','get','drop','put','get','commit']
    assert p.evaluate("""()=>!Object.values(localStorage).some(x=>/test-alice|"token"|credential/.test(x))""")
    print('Explicit Google sign-in, activation and verified first copy passed')
    p.context.set_offline(True)
    save(p,350)
    status(p,'en attente')
    p.context.set_offline(False)
    status(p,'À jour')
    p.reload()
    status(p,'À jour')
    assert requests.count('gis')==1 and requests.count('commit')==2
    open_panel(p)
    p.click('#cloud-history summary')
    p.accept_restore=False
    p.locator('#cloud-list button').first.click()
    status(p,'À jour')
    p.accept_restore=True
    assert p.is_visible('#cloud-save')
    print('Offline change, automatic retry, persistence and cancellation passed')

    new=learner(profiles,URL)
    sign_in(new)
    status(new,'Choisis')
    assert not new.is_visible('#cloud-keep')
    assert '350 XP' in new.locator('#cloud-list button').first.inner_text()
    new.context.set_offline(True)
    new.locator('#cloud-list button').first.click()
    status(new,'Connexion nécessaire')
    assert 'choisis de nouveau' in new.inner_text('#cloud-note')
    new.context.set_offline(False)
    assert new.evaluate("JSON.parse(localStorage.getItem('ruleta.v1')||'{}').xp!==350")
    new.locator('#cloud-list button').first.click()
    status(new,'Copie restaurée')
    assert new.evaluate("JSON.parse(localStorage['ruleta.v1']).xp===350")
    prior=learner(profiles,URL,93)
    sign_in(prior)
    status(prior,'Choisis')
    prior.locator('#cloud-list button').last.click()
    status(prior,'Copie restaurée')
    assert prior.evaluate("""()=>{const s=JSON.parse(localStorage['ruleta.v1']);
      return s.xp===260 && !s.settings.wordThemes && !s.settings.autoMic && s.items['dar|pret|3']}""")
    assert requests.count('commit')==2
    open_panel(prior)
    save(prior,295)
    prior.click('#cloud-save')
    status(prior,'À jour')
    p.click('#cloud-save')
    status(p,'Choisis')
    assert p.evaluate("JSON.parse(localStorage['ruleta.v1']).xp===350")
    print('Fresh and rollback restores, preserved history and stale writer protection passed')

    tab=p.context.new_page()
    tab.goto(URL+'#reglages')
    status(tab,'Choisis')
    p.click('#cloud-out')
    status(tab,'Compte modifié')
    assert not tab.is_visible('#cloud-connected')
    commits=requests.count('commit')
    sign_in(p,'bob')
    status(p,'Activer')
    assert not p.is_visible('#cloud-history')
    assert commits==requests.count('commit')
    p.click('#cloud-keep')
    status(p,'À jour')
    assert p.locator('#cloud-list button').count()==1
    print('Logout in another tab and explicit activation per account passed')

    def expire(route):
        route.fulfill(status=401,json={'code':'expired'},headers={'Access-Control-Allow-Origin':URL[:-1]})
    p.route(API+'/v1/list',expire,times=1)
    p.click('#cloud-save')
    status(p,'Reconnecte-toi')
    assert p.is_visible('#cloud-google') and not p.is_visible('#cloud-connected')
    p.reload()
    status(p,'Reconnecte-toi')
    open_panel(p)
    sign_in(p,'alice')
    status(p,'Choisis')
    assert '295 XP' in p.locator('#cloud-list button').first.inner_text()
    assert requests.count('commit')==commits+1
    print('Expired bearer, reauthentication and no silent replacement passed')
    # Losing the response after the commit must not lose the published copy.
    p.click('#cloud-keep')
    status(p,'À jour')
    save(p,401)
    def lose_response(route):
        assert route.fetch().ok
        route.abort()
    p.route(API+'/v1/commit',lose_response,times=1)
    p.click('#cloud-save')
    status(p,'en attente')
    commits=requests.count('commit')
    reads=requests.count('get')
    p.reload()
    status(p,'À jour')
    assert requests.count('commit')==commits and requests.count('get')==reads+1
    assert '401 XP' in p.locator('#cloud-list button').first.text_content()
    print('Lost response recovered by verified readback without republishing')

    # A higher score from a different file is not permission to send the file.
    data=p.evaluate("""async()=>{const m=await import('./js/store.js');
      const next=m.load();next.xp=900;return m.exportData(next)}""")
    p.set_input_files('#imp',{'name':'autre.json','mimeType':'application/json','buffer':data.encode()})
    status(p,'Choisis')
    assert p.evaluate("JSON.parse(localStorage['ruleta.v1']).xp===900")
    p.reload()
    status(p,'Choisis')
    assert not p.is_visible('#cloud-save')
    assert '401 XP' in p.locator('#cloud-list button').first.text_content()
    assert requests.count('commit')==commits
    print('A manual file import pauses previous upload consent across reloads')

if __name__=='__main__':
    with TemporaryDirectory() as temp, test_server(temp) as server, sync_playwright() as w:
        Thread(target=server.serve_forever,daemon=True).start()
        worker=Popen(['node','worker/dev.mjs','--beta']+(['--full'] if '--full' in sys.argv else []))
        try:
            for i in range(500):
                if worker.poll() is not None:
                    raise RuntimeError('Cannot start the test worker')
                try:
                    with create_connection(('127.0.0.1',8791),timeout=.2):
                        break
                except OSError:
                    sleep(.1)
            else:
                raise RuntimeError('Test worker timeout')
            browser=(w.webkit.launch(executable_path=w.webkit.executable_path) if '--webkit' in sys.argv
                     else w.chromium.launch(executable_path=which('chromium')))
            try:
                if '--full' in sys.argv:
                    check_waitlist(browser)
                elif '--installed' in sys.argv:
                    check_installed(browser)
                else:
                    check(browser)
            finally:
                browser.close()
        finally:
            worker.terminate()
            worker.wait(timeout=10)
