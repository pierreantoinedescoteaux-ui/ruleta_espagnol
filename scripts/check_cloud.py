"""Phone-sized integration test against the local Firebase Auth and Firestore emulators.
Run from the repository root with a demo-ruleta emulator project, never a live one.
"""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
from shutil import which
from uuid import uuid4
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'

    def log_message(self,*args):
        pass

    def do_GET(self):
        # Isolate SDK test wiring from deployable files and real credentials.
        if self.path=='/js/cloud-config.js':
            data="""export const firebaseConfig={apiKey:'demo-only',projectId:'demo-ruleta',
              appId:'1:000:web:000',authDomain:'demo-ruleta.firebaseapp.com'};
              export const appleEnabled=true;"""
        elif self.path=='/js/cloud-provider.js':
            data="""import {connectAuthEmulator} from '../vendor/firebase/firebase-auth.js';
import {connectFirestoreEmulator} from '../vendor/firebase/firebase-firestore-lite.js';
"""+Path('js/cloud-provider.js').read_text().replace('const db=getFirestore(app);',"""const db=getFirestore(app);
    connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});
    connectFirestoreEmulator(db,'127.0.0.1',8088);window.test={app,db,auth};""")
        else:
            return super().do_GET()
        out=data.encode()
        self.send_response(200)
        self.send_header('Content-type','text/javascript')
        self.send_header('Content-length',str(len(out)))
        self.end_headers()
        self.wfile.write(out)

def login(page,address,provider='google'):
    with page.expect_popup() as window:
        page.click('#cloud-'+provider)
    pop=window.value
    pop.wait_for_load_state()
    if address in pop.inner_text('body'):
        pop.get_by_text(address,exact=True).first.click()
    else:
        pop.get_by_text('Add new account',exact=False).last.click()
        pop.fill('#email-input',address)
        pop.fill('#display-name-input','Test')
        pop.click('#sign-in')
    page.wait_for_selector('#cloud-connected')
    page.wait_for_function("!document.querySelector('#cloud-out').disabled")

def status(page,text):
    page.wait_for_function("s=>document.getElementById('cloud-status').textContent.includes(s)",arg=text)

def learner(browser,url,xp=0):
    p=browser.new_page(viewport={'width':375,'height':780},is_mobile=True,has_touch=True,service_workers='block')
    p.set_default_timeout(25000)
    p.on('dialog',lambda d:d.accept() if p.accept_restore else d.dismiss())
    p.accept_restore=True
    p.goto(url+'#reglages')
    if xp:
        p.evaluate("""async xp=>{
          const {load,save,grade}=await import('./js/store.js');
          const st=load();
          st.xp=xp;
          grade(st,'dar|pret|3',0);
          if(xp===93)st.settings.wordThemes=['theme-21'];
          if(!save(st))throw Error('Write failed');
        }""",xp)
        p.reload()
    p.click('#cloud-panel summary')
    p.wait_for_selector('#cloud-google')
    return p

def boundaries(p,uid,doc):
    result=p.evaluate("""async ([uid,id])=>{
      const {doc,getDoc,setDoc,deleteDoc}=await import('./vendor/firebase/firebase-firestore-lite.js');
      const root=doc(test.db,'ruleta',uid),copy=doc(root,'snapshots',id);
      const commands=[()=>getDoc(root),()=>getDoc(copy),()=>setDoc(root,{entries:[{}]}),()=>deleteDoc(copy)];
      const results=[];
      for(const c of commands)try{await c();results.push('allowed')}catch(e){results.push(e.code)}
      return results;
    }""",[uid,doc])
    assert result==['permission-denied']*4,result

def check(browser,url):
    address='test-'+uuid4().hex[:10]+'@example.org'
    phone=learner(browser,url,260)
    login(phone,address)
    phone.click('#cloud-keep')
    status(phone,'À jour')
    uid=phone.evaluate('test.auth.currentUser.uid')
    doc=phone.evaluate("""()=>JSON.parse(localStorage['ruleta.backup.demo-ruleta.'+test.auth.currentUser.uid]).id""")
    print('Verified Google emulator save')
    phone.accept_restore=False
    phone.click('#cloud-history summary')
    phone.locator('#cloud-list button').first.click()
    status(phone,'À jour')
    assert phone.is_visible('#cloud-save')
    phone.context.set_offline(True)
    phone.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const st=load(); st.xp=350; if(!save(st))throw Error('Save failed');
    }""")
    status(phone,'en attente')
    phone.context.set_offline(False)
    status(phone,'À jour')
    assert phone.locator('#cloud-list button').count()==2
    phone.reload()
    status(phone,'À jour')
    print('Reconnect, automatic backup and persistent sign-in passed')
    fresh=learner(browser,url)
    boundaries(fresh,uid,doc)
    login(fresh,address)
    status(fresh,'Choisis')
    assert not fresh.is_visible('#cloud-keep')
    assert '350 XP' in fresh.locator('#cloud-list button').first.inner_text()
    fresh.locator('#cloud-list button').first.click()
    status(fresh,'Copie restaurée')
    assert fresh.evaluate("JSON.parse(localStorage['ruleta.v1']).xp===350")
    assert fresh.locator('#cloud-list button').count()==2
    old=learner(browser,url,93)
    login(old,address)
    old.locator('#cloud-list button').last.click()
    status(old,'Copie restaurée')
    assert old.evaluate("""()=>{const st=JSON.parse(localStorage['ruleta.v1']);
      return st.xp===260 && !st.settings.autoMic && !st.settings.wordThemes && !!st.items['dar|pret|3']}""")
    assert old.locator('#cloud-list button').count()==2
    print('Clean and existing phone restores, no merge or duplicate upload')
    other=learner(browser,url)
    login(other,'second-'+address,'apple')
    boundaries(other,uid,doc)
    other.click('#cloud-keep')
    status(other,'première séance')
    assert 'Invalid Date' not in other.inner_text('#cloud-panel')
    other.click('#cloud-out')
    other.wait_for_selector('#cloud-google')
    phone.click('#cloud-panel summary')
    phone.click('#cloud-save')
    status(phone,'À jour')
    assert phone.locator('#cloud-list button').count()==2
    old.evaluate('''async()=>{
      const {load,save}=await import('./js/store.js');
      const st=load();st.xp=290;save(st);
    }''')
    old.click('#cloud-panel summary')
    old.click('#cloud-save')
    status(old,'À jour')
    phone.click('#cloud-save')
    status(phone,'Choisis')
    assert phone.evaluate("JSON.parse(localStorage['ruleta.v1']).xp===350")
    print('Older device unable to overwrite a later version')
    print('Apple emulator, anonymous and cross-user reads, writes and deletes denied')
    for p in (phone,fresh,old,other):
        p.close()

if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server,sync_playwright() as w:
        Thread(target=server.serve_forever,daemon=True).start()
        b=w.chromium.launch(executable_path=which('chromium'))
        check(b,'http://127.0.0.1:%d/'%server.server_port)
        b.close()
