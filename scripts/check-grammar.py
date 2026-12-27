"""Check the complete grammar catalogue in a narrow offline-independent profile.

Run from the root with python3 -B scripts/check-grammar.py. Use a fresh
browser and synthetic answers. The separate smoke suite covers navigation.
"""
from http.server import ThreadingHTTPServer
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright
from smoke import QuietHandler


with ThreadingHTTPServer(('127.0.0.1', 0), QuietHandler) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--disable-gpu'])
    p = browser.new_page(viewport={'width': 320, 'height': 699}, is_mobile=True, has_touch=True,
                         reduced_motion='reduce', locale='fr-CA', service_workers='block')
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(f'http://127.0.0.1:{server.server_port}/')
    p.evaluate("""localStorage['ruleta.v1']=JSON.stringify({settings:{
        autoMic:false,autoplay:false,advanceSeconds:0}})""")
    p.reload()
    # Open the production UI with a fresh state per mode. A completed
    # exercise cannot advance the starting state of the next exercise.
    result=p.evaluate("""async()=>{
  const {lessons}=await import('./js/rule-data.js');
  const {openRules}=await import('./js/rules.js');
  const {adaptiveRule,registerRule,conversationTask}=await import('./js/rule-engine.js');
  const {load,exportData,importData}=await import('./js/store.js');
  const errors=[],counts={};
  const day=new Date().toISOString().slice(0,10);
  for(const l of lessons){
    for(const mode of ['guided','recall',...(adaptiveRule(l)?['exchange','later']:[])]){
     const st=load()
     if(mode==='later')registerRule(st,conversationTask(st,l,'2000-01-01'),'exact',{day:'2000-01-01'})
     const m=openRules(st,()=>{},l.id,null,mode==='later'?'exchange':mode)
     const check=(ok,msg)=>{if(!ok)errors.push(l.id+' '+mode+' '+msg)}
     const size=mode==='guided'||mode==='recall'?5:1
     for(let i=0;i<size;i++){
       check(m.scrollWidth<=m.clientWidth+1,'overflow on prompt')
       const state=importData(exportData(st))
       const row=state.settings.ruleSession.tasks[i]
       const item=l.items.find(t=>t.id===row[1]) || conversationTask(st,l,day).item
       if(mode==='guided'){
         const answer=[...m.querySelectorAll('.quiz-choices button')].find(el=>el.textContent===item.answer);
         check(!!answer,'missing choice')
         if(!answer)break;
         answer.click()
       }else{
         const input=m.querySelector('.rule-form input')
         check(!!input,'missing recall')
         if(!input)break;
         if(mode==='later')check(item.id.endsWith('-rappel'),'wrong exchange')
         input.value=item.es
         m.querySelector('.rule-check').click()
       }
       const progress=st.ruleProgress?.[l.id]?.[item.id]
       check(progress?.[mode==='guided'?'guided':'solo']===1,'score '+item.id)
       check(m.scrollWidth<=m.clientWidth+1,'overflow on response')
       const next=m.querySelector('button.quiz-next')
       if(!next){check(false,'missing continue');break}
       counts[mode]=(counts[mode] || 0)+1
       next.click()
     }
     m.close()
     await new Promise(resolve=>setTimeout(resolve,5))
    }
  }
  return {errors,counts,total:lessons.length,adaptive:lessons.filter(adaptiveRule).length}
 }""")
    browser.close()
    assert not errors, errors
    assert not result['errors'], result['errors']
    lessons = result['total']
    adaptive = result['adaptive']
    assert lessons > 0 and adaptive > 0
    assert result['counts'] == dict(guided=5*lessons, recall=5*lessons, exchange=adaptive, later=adaptive)
    print(f"{lessons} lessons, {adaptive} adaptive. Turns checked", result['counts'])
