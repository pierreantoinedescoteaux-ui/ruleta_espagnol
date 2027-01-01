"""Opt-in real clicks on repeated navigation entries in an isolated, synthetic browser."""
import argparse
import json
from threading import Thread
from action_audit import Trace,BASE
from qa_run import app_id
from smoke import ThreadingHTTPServer,QuietHandler,which,sync_playwright

def credit(page):
    return page.evaluate("""async()=>{
      const {load}=await import('./js/store.js'), s=load();
      return [s.xp,s.dayCount,s.evidence,s.wordReview,s.items,s.ruleProgress];
    }""")

def tabs(p):
    entries=p.locator('#tabs [data-v]').evaluate_all('els=>els.map(e=>e.dataset.v)')
    assert len(entries)==len(set(entries))>=5
    for name in [x for x in entries if x!='home']+['home']:
        p.locator(f'#tabs [data-v="{name}"]').click()
        p.wait_for_selector('#v-'+name)
        assert p.locator('section.view:visible').count()==1
        if name=='settings':
            toggles=p.locator('#v-settings .pref-toggle')
            for button in toggles.all():
                target=button.get_attribute('aria-controls')
                assert target
                before=p.is_visible('#'+target)
                for state in (not before,before):
                    button.click()
                    p.wait_for_selector('#'+target,state='visible' if state else 'hidden')
    return dict(tabs=len(entries),settings=p.locator("#v-settings .pref-toggle").count())

def menus(p,only):
    expected=p.evaluate("""async()=>{
      const {load}=await import('./js/store.js');
      const {conversationShelves}=await import('./js/word-home.js');
      const {adaptiveRule}=await import('./js/rule-engine.js');
      const {grammarPath}=await import('./js/grammar-order.js');
      return {topics:Object.fromEntries(conversationShelves(load()).map(r=>[r.id,{title:r.title,ids:r.defs.map(d=>d.id).sort()}])),
        rules:Object.fromEntries(grammarPath.filter(adaptiveRule).map(r=>[r.id,r.title]))};
    }""")
    def open_topic(host,key):
        row=expected['topics'][key]
        p.click(f'{host} [data-say="{key}"]')
        dialog=p.locator('dialog.scenario-list[open]')
        dialog.wait_for()
        title=dialog.get_attribute('aria-label')
        assert title=='Dialogues · '+row['title'],(key,title,row['title'])
        actual=dialog.locator('.scenario-entry').evaluate_all('els=>els.map(el=>el.dataset.scenario).sort()')
        assert actual and actual==row['ids'],key
        dialog.locator('header [aria-label=Fermer]').click()
        dialog.wait_for(state='detached')
        assert not p.is_visible('.subject-home[open]'),key
        assert p.is_visible(host) and p.evaluate('document.activeElement.dataset.say')==key,key
    def open_rule(host,key):
        p.click(f'{host} [data-rule="{key}"]')
        assert p.inner_text('.rule-room .rule-heading h2')==expected['rules'][key],key
        p.click('.rule-room header [aria-label=Fermer]')
        p.wait_for_selector('.rule-room',state='detached')
    p.click('#speaking')
    p.wait_for_selector('.talk-links [data-say]')
    shortcuts=p.locator('.talk-links [data-say]').evaluate_all('els=>els.map(e=>e.dataset.say)')
    assert shortcuts
    for key in shortcuts:
        open_topic('.talk-links',key)
    open_rule('.talk-links','questions')
    p.click('#speech-shelf a[href="#plaza"]')
    p.wait_for_selector('#talk-search')
    for key,attr in [('topics','say'),('rules','rule')]:
        actual=p.locator(f'.all-talk [data-{attr}]').evaluate_all(f'els=>els.map(e=>e.dataset.{attr})')
        assert sorted(actual)==sorted(expected[key]),key
    if only and set(only)-set(expected['rules'])-set(expected['topics']):
        raise ValueError('Unknown menu entry')
    for key in expected['topics']:
        if only and key not in only:continue
        open_topic('.all-talk',key)
        assert p.is_visible('#talk-search')
    for key,title in expected['rules'].items():
        if only and key not in only:continue
        button=p.locator(f'.all-talk [data-rule="{key}"]')
        p.fill('#talk-search',button.text_content())
        open_rule('.all-talk',key)
        assert p.is_visible('#talk-search')
    return dict(shortcuts=len(shortcuts)+1,topics=sum(not only or k in only for k in expected['topics']),
                rules=sum(not only or k in only for k in expected['rules']))

def recovery(p):
    # All data stays in the disposable browser. Block the OS clipboard.
    p.evaluate("""()=>Object.defineProperty(navigator,'clipboard',{value:{
        writeText:async text=>{window.syntheticCopy=text}
    }})""")
    p.click('#app-search')
    p.fill('#global-query','hors ligne')
    p.locator('.find-result[data-kind=page]').first.click()
    assert p.is_visible('#offline-kit[open]')
    p.click('#results-back')
    p.wait_for_selector('#global-query')
    assert p.input_value('#global-query')=='hors ligne'
    p.click('#search-back')
    p.wait_for_selector('#v-home')
    p.evaluate("location.hash='#compte'")
    p.wait_for_selector('#join-settings')
    assert p.is_hidden('#backup-files') and p.is_visible('#join-install #offline-install')
    p.click('#join-settings')
    p.wait_for_selector('#backup-files #btn-export')
    assert p.is_hidden('#join-settings') and p.locator('#offline-kit #offline-install').count()==1
    assert p.is_visible('#file-warning') and p.is_visible('#btn-copy')
    p.click('#btn-copy')
    p.wait_for_function("!!window.syntheticCopy")
    with p.expect_download() as download:p.click('#btn-export')
    payload=download.value.path().read_bytes()
    exported, copied=json.loads(payload), json.loads(p.evaluate('window.syntheticCopy'))
    assert exported.pop('at') and copied.pop('at')
    assert exported==copied
    with p.expect_file_chooser() as choose:p.click('#imp')
    choose.value.set_files(dict(name='invalid.json',mimeType='application/json',buffer=b'{}'))
    p.wait_for_selector('#save-msg:text("Ce fichier")')
    p.set_input_files('#imp',dict(name='test.json',mimeType='application/json',buffer=payload))
    p.wait_for_selector('#save-msg:text("Progression importée")')
    return dict(resultsBack=1,invitationSettings=1,copy=1,download=1,rejected=1,restored=1)

def linked_unit(p):
    # The daily agenda and month view share a row. Exercise the daily entry
    # independently of the calendar route in smoke.plan_calendar.
    p.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const {today}=await import('./js/goal-calendar.js');
      const {defaultSections}=await import('./js/trip-sections.js');
      const {addDays,draftTrip}=await import('./js/trip-plan.js');
      const st=load();
      st.settings.learningGoal=draftTrip(st,{by:addDays(today(),60),groups:defaultSections});
      save(st);
    }""")
    p.reload()
    p.click('#goal-open')
    item=p.locator('.plan-day .plan-item').first
    initial=item.inner_text()
    p.locator('.plan-day .plan-unit').first.click()
    p.wait_for_selector('.subject-home[open]')
    assert p.get_attribute('.subject-home','aria-label')=='Se présenter'
    p.click('.subject-home .library-help')
    assert 'Bronze' in p.inner_text('#word-lookup .lookup-hint')
    p.click('#word-lookup .lookup-head button')
    p.click('.subject-home .shell-back')
    p.wait_for_selector('.daily-editor[open]')
    assert item.inner_text()==initial
    assert p.locator('dialog[open]').count()==1
    return dict(agendaUnit=1,medalExplanation=1)

def lessons(p):
    p.click('#topic-link')
    p.wait_for_selector('.subject-home .lobby-start')
    p.click('.subject-home .shell-back')
    p.click('#speaking')
    p.click('#speech-shelf a[href="#plaza"]')
    for button,dest in [('btn-cafe','.cafe-lesson'),('stories','#journey')]:
        p.click('#'+button)
        p.click(dest+'[open] header button')
        p.wait_for_selector(dest,state='hidden')
        assert p.is_visible('#talk-search')
    p.click('#tabs [data-v=home]')
    p.click('#more-paths > summary')
    p.click('#btn-play')
    p.wait_for_selector('#btn-hint:enabled')
    guide=p.locator('#btn-guide')
    start=guide.get_attribute('aria-pressed')
    guide.click()
    assert guide.get_attribute('aria-pressed')!=start
    guide.click()
    assert guide.get_attribute('aria-pressed')==start
    p.click('#btn-hint')
    assert p.is_visible('#hint') and p.inner_text('#hint').strip()
    p.click('#input-swap')
    assert p.is_visible('#btn-show')
    p.click('#input-swap')
    assert p.is_visible('#type-ask')
    p.click('#input-swap')
    p.click('#btn-show')
    p.wait_for_selector('#reveal')
    assert p.inner_text('#ans-form').strip()
    p.evaluate('''()=>{window.testSpeech=[];window.speechSynthesis.speak=u=>testSpeech.push(u.text)}''')
    p.click('#ex')
    assert p.evaluate('testSpeech.at(-1)')==p.inner_text('#ex-txt').strip()
    p.click('#btn-quit')
    p.wait_for_selector('#v-home')
    return dict(topic=1,stories=1,cafe=1,guide=2,hint=1,input=3,show=1,example=1)

# Replace the provider boundary itself. No account, platform prompt or remote storage.
PROVIDER="""
export function provider(){
  let listener,round=0,sequence=0,history=[];
  const store=new Map();
  const vault={
    list:async()=>history, newId:()=>String(++sequence).padStart(20,'0'),
    put:async(id,doc)=>store.set(id,doc),get:async id=>store.get(id),drop:async id=>store.delete(id),
    commit:async(expected,next)=>{
      if(expected!==(history[0]?.id||null))throw Error('stale');
      history=next;
    }
  };
  window.testCopies=()=>[history.length,store.size];
  return {listen(fn){listener=fn;fn(null)},signOut(){listener(null)},vault:()=>vault,
    signIn(_,fail,withdraw){
      if(withdraw)return withdraw(true);
      if(!round++)return fail({code:'waitlisted',position:3});
      listener({uid:'synthetic',grant:'synthetic',email:'test@example.invalid'});
    }};
}
"""

def account(p):
    p.click('#tabs [data-v=settings]')
    if not p.is_visible('#cloud-google'):p.click('#cloud-panel summary')
    assert p.evaluate("typeof testCopies==='function'")
    p.click('#cloud-google')
    p.wait_for_selector('#cloud-withdraw')
    assert 'nº 3' in p.inner_text('#cloud-status')
    p.click('#cloud-withdraw')
    assert 'annulée' in p.inner_text('#cloud-status')
    p.click('#cloud-google')
    p.wait_for_selector('#cloud-keep')
    assert p.evaluate('testCopies()')==[0,0]
    p.click('#cloud-keep')
    p.wait_for_selector('#cloud-save:enabled')
    assert 'À jour' in p.inner_text('#cloud-status'),p.inner_text('#cloud-panel')
    assert p.evaluate('testCopies()')==[1,1]
    p.click('#cloud-save')
    p.wait_for_selector('#cloud-save:enabled')
    assert 'À jour' in p.inner_text('#cloud-status') and p.evaluate('testCopies()')==[1,1]
    if not p.is_visible('#cloud-list button'):p.click('#cloud-history summary')
    # Decline a restore and a logout before confirming logout.
    choices=[False,False,True]
    messages=[]
    def answer(dialog):
        messages.append(dialog.message)
        if choices.pop(0):dialog.accept()
        else:dialog.dismiss()
    p.on('dialog',answer)
    p.click('#cloud-list button')
    p.wait_for_selector('#cloud-out:enabled')
    p.click('#cloud-out')
    assert p.is_visible('#cloud-out')
    p.click('#cloud-out')
    p.wait_for_selector('#cloud-google')
    assert len(messages)==3 and messages[0].startswith('Restaurer') and messages[1]==messages[2]
    assert p.evaluate('testCopies()')==[1,1]
    return dict(withdraw=1,consent=1,save=1,canceledRestore=1,signOut=2)

def preferences(p):
    p.click('#tabs [data-v=settings]')
    p.click('#v-settings [aria-controls=prefs-learning]')
    def set_value(key,direction):
        first=p.input_value(key)
        p.press(key,direction)
        value=p.input_value(key)
        assert first!=value,(key,first,direction)
        return value
    set_value('#learning-mix','Home')
    if not p.is_visible('#pace-low'):p.click('.pace-options summary')
    low=set_value('#pace-low','ArrowDown')
    high=set_value('#pace-high','ArrowUp')
    assert p.evaluate("JSON.parse(localStorage['ruleta.v1']).settings.paceBand")==low+'-'+high
    p.click('#learning-undo')
    assert p.input_value('#pace-high')!=high
    p.click('#v-settings [aria-controls=prefs-voice]')
    p.evaluate('''()=>{window.testSpeech=[];window.speechSynthesis.speak=u=>testSpeech.push(u.text)}''')
    p.click('#btn-test-voice')
    assert 'Hola' in p.evaluate('testSpeech.at(-1)')
    if not p.is_visible('#device-speech'):p.click('#offline-kit > summary')
    if not p.is_visible('#pack-language'):p.click('#device-speech > summary')
    set_value('#pack-language','ArrowDown')
    assert set_value('#pack-language','ArrowUp')=='es-CO'
    p.evaluate("""()=>{window.dispatchEvent(Object.assign(new Event('beforeinstallprompt'),{
        prompt:async()=>{window.mockInstall=true}
    }))}""")
    p.click('#install-app')
    assert p.evaluate('window.mockInstall') and not p.is_visible('#install-app')
    return dict(pace=2,mix=1,undo=1,voice=1,language=2,install=1)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument('--settings',action='store_true',help='Local provider, install and settings tests')
    mode.add_argument('--only',nargs='+',help='Limit the directory to these topic or rule IDs')
    mode.add_argument('--extras',action='store_true',help='Test lesson and file controls only')
    args=parser.parse_args()
    data=dict(app=app_id(),runs={},counts={})
    with ThreadingHTTPServer(('127.0.0.1',0),QuietHandler) as host,sync_playwright() as pw:
        Thread(target=host.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
        try:
            options=[('file_controls',recovery),('lesson_controls',lessons),('agenda_controls',linked_unit)] if args.extras else [('tabs_and_preferences',tabs),('situation_menus',lambda p:menus(p,args.only))]
            if args.settings:options=[('account_controls',account),('settings_controls',preferences)]
            for name,fn in options:
                p=browser.new_page(viewport=dict(width=360,height=740),reduced_motion='reduce',
                     service_workers='block',has_touch=True,is_mobile=True,
                     proxy={'server':'http://127.0.0.1:1','bypass':'127.0.0.1'})
                errors=[]
                p.on('pageerror',lambda e:errors.append(str(e)))
                trace=Trace(p)
                p.set_default_timeout(15000)
                p.set_default_navigation_timeout(90000)
                p.add_init_script("""localStorage['ruleta.guide.v1']='1';
                  if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({xp:17,items:{},settings:{mode:'type',sound:false,autoMic:false,autoplay:false,advanceSeconds:0}})""")
                if name=='account_controls':
                    p.route('**/js/cloudflare-provider.js*',lambda r:r.fulfill(content_type='text/javascript',body=PROVIDER))
                p.goto(f'http://127.0.0.1:{host.server_port}/',wait_until='domcontentloaded')
                p.wait_for_selector('[data-started]',state='attached')
                before=credit(p)
                data['counts'][name]=fn(p)
                after=credit(p)
                # A hint or revealed sentence can legitimately mark words as shown.
                # No answers, mastery, XP or ratings may be gained by leaving it.
                if name=='lesson_controls':
                    assert before[2]=={} and all(v in ({'shown':True},{'shown':True,'incidental':True}) for v in after[2].values()),after[2]
                    after[2]={}
                assert before==after,[(i,str(x)[:120],str(y)[:120]) for i,(x,y) in enumerate(zip(before,after)) if x!=y]
                assert not errors,errors
                data['runs'][name]=trace.report(True)
                print(name,data['counts'][name],flush=True)
                p.close()
        finally:
            browser.close()
            host.shutdown()
    BASE.mkdir(exist_ok=True)
    assert data['app']==app_id()
    dest=BASE/('navigation-settings.json' if args.settings else 'navigation-extras.json' if args.extras else 'navigation-focused.json' if args.only else 'navigation.json')
    dest.write_text(json.dumps(data,ensure_ascii=False))
    print(dest)
if __name__=='__main__':main()
