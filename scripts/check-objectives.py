"""Exercise every objective with the author model at 320 and 412 px. No user data."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright
class H(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
with ThreadingHTTPServer(('127.0.0.1',0),H) as server, sync_playwright() as p:
    Thread(target=server.serve_forever,daemon=True).start()
    b=p.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    for width in (320,412):
        page=b.new_page(viewport={'width':width,'height':740},is_mobile=True,has_touch=True,reduced_motion='reduce')
        page.set_default_timeout(10000)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto('http://127.0.0.1:%s/'%server.server_port)
        page.click('#goal-open')
        page.click('.level-report')
        page.wait_for_selector('#objectives .shell-back')
        result=page.evaluate("""async()=>{
          const {allSituations}=await import('./js/independent-cases.js');
          const {uses}=await import('./js/verb-uses.js');
          const root=document.querySelector('#objectives');
          const q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)];
          const back=()=>q('.shell-back').click();
          const tested=new Set(),failures=[];
          function check(stage){
            const x=root.lastElementChild;
            if(x.scrollWidth>x.clientWidth+1||root.scrollWidth>root.clientWidth+1)failures.push(stage);
          }
          function answer(t){
            if(q('.goals-body').dataset.task!==t.id)throw Error(t.id);
            check(t.id);
            if(t.skill==='listen'&&root.innerText.includes(t.input))throw Error('spoiler '+t.id);
            const input=q('textarea,input');
            input.value=t.model;
            input.dispatchEvent(new Event('input'));
            q('.start').click();
            if(!q('.comparison')?.innerText.includes('Correct'))throw Error('wrong mark '+t.id);
            check(t.id+' result');
            tested.add(t.id);
          }
          for(const tab of ['A1','A2','B1']){
            all('.goal-tabs button').find(b=>b.innerText===tab).click();
            for(let s=0;s<5;s++){
              all('.goal-row')[s].click();
              for(const n of (tab==='B1'?[1]:[1,2])){
                if(tab!=='B1')q('[data-set="'+n+'"]').click();
                const ids=all('[data-item]').map(b=>b.dataset.item);
                check(tab+' list '+s);
                for(const id of ids){
                  const t=allSituations.find(t=>t.id===id);
                  if(!!t.goal!==(n===2))throw Error('wrong set '+id);
                  q('[data-item="'+id+'"]').click();
                  answer(t);
                  back();
                }
              }
              back();
            }
          }
          all('button').find(b=>b.textContent.includes('Verbes en contexte')).click();
          check('uses');
          for(const u of uses){
            q('[data-use="'+u.id+'"]').click();
            check(u.id+' lesson');
            q('.start').click();
            for(const t of u.tasks){
              answer(t);
              q('.start').click();
            }
            back();
          }
          return {seen:tested.size,failures};}""")
        page.reload()
        stored=page.evaluate("Object.values(JSON.parse(localStorage['ruleta.v1']).settings.objectives).filter(t=>t.solo===1).length")
        print(width,result,'stored',stored,'errors',errors)
        assert result['seen']==stored==164 and not errors and not result['failures']
        # Upgrade an existing profile, then do the suggested changed situation
        # a day later. The objective count stays at one after both successes.
        page.evaluate("""()=>{
          const st=JSON.parse(localStorage['ruleta.v1']);
          st.settings.objectives={'a1-famille':{solo:1,last:Date.now()-86400000}};
          localStorage['ruleta.v1']=JSON.stringify(st);
        }""")
        page.reload()
        page.click('#goal-open')
        page.click('.level-report')
        page.click('#objectives .start')
        page.wait_for_selector('#objectives [data-task="a1-famille-bis"]')
        page.locator('#objectives .goals-body :is(textarea,input)').fill('chez sa grand-mère')
        page.click('#objectives .start')
        page.wait_for_selector('#objectives .comparison')
        page.reload()
        page.click('#goal-open')
        page.click('.level-report')
        hub=page.locator('#objectives .goals-body').inner_text()
        assert 'Sans aide · 1 / 26' in hub and 'Deux situations sur deux jours · 1 / 26' in hub,hub
        assert not errors,errors
        print(width,'legacy profile + changed situation on another day OK')
        page.close()
    b.close()
