"""Optional whole-catalogue calendar link check. Run from the project root.

This tests navigation against the configured mapping, not its teaching quality.
smoke.plan_calendar separately uses real taps and independent expected titles.
"""
from threading import Thread

from smoke import QuietHandler, ThreadingHTTPServer, sync_playwright, which


def check(page, url):
    page.goto(url)
    page.wait_for_selector('[data-started]', state='attached')
    # Synthetic completed slots allow every initial and transfer situation to
    # appear. Batch them to exercise the real agenda and calendar renderers.
    expected = page.evaluate("""async()=>{
      const {load}=await import('./js/store.js');
      const {today}=await import('./js/goal-calendar.js');
      const {mapTopics}=await import('./js/topics.js');
      const {sections,companionTopic}=await import('./js/trip-sections.js');
      const {addDays,draftTrip}=await import('./js/trip-plan.js');
      const {editGoal}=await import('./js/goal-ui.js');
      const st=load(), day=today();
      const plan=st.settings.learningGoal=draftTrip(st,{by:addDays(day,90),groups:sections.map(g=>g.id)});
      const names=new Map(mapTopics(st).map(t=>[t.id,t.title]));
      const cases=sections.flatMap(g=>g.goals).flatMap(pair=>[pair.first,pair.other]);
      const slots=cases.map(t=>({id:t.id,review:!!t.goal,day,done:day,via:t.id}));
      window.mountBatch=([i,n])=>{
        plan.slots=slots.slice(i,i+n);
        editGoal(st,()=>true,()=>{});
        document.querySelector('.daily-editor .calendar-open').click();
        return document.querySelectorAll('.plan-calendar .plan-title').length;
      };
      return cases.map(t=>[t.id,companionTopic(t),names.get(companionTopic(t))]);
    }""")
    assert expected
    batch_size = 12
    for i in range(0, len(expected), batch_size):
        batch = expected[i:i+batch_size]
        assert page.evaluate('args=>window.mountBatch(args)', [i,len(batch)]) == len(batch)
        for j, (task, topic, title) in enumerate(batch):
            assert topic and title, task
            # Programmatic activation is quick even for rows below the fold.
            result = page.evaluate("""async j=>{
              const row=document.querySelectorAll('.calendar-detail .plan-item')[j];
              const label=row.querySelector('.plan-title').textContent;
              row.querySelector(j%2===0?'.plan-title':'img').click();
              await new Promise(requestAnimationFrame);
              const lobby=document.querySelector('.subject-home[open]');
              if(!lobby || document.querySelector('#objectives[open]'))return [label,null];
              const title=lobby.ariaLabel;
              lobby.querySelector('.shell-back').click();
              await new Promise(requestAnimationFrame);
              const back=document.querySelector('.plan-calendar[open] [aria-current=date][aria-pressed=true]');
              return [label,title,!!back && !document.querySelector('.subject-home[open]')];
            }""", j)
            assert result == [title,title,True], (task,topic,title,result)
        page.evaluate("document.querySelector('.plan-calendar[open]').close()")
        page.wait_for_selector('.daily-editor[open]')
        page.evaluate("document.querySelector('.daily-editor[open]').close()")
        page.wait_for_selector('.daily-editor',state='detached')
    print(len(expected),'assignments reached',len({topic for _,topic,_ in expected}),'units and returned')


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),QuietHandler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
        page=browser.new_page(viewport={'width':412,'height':915},is_mobile=True,
                              has_touch=True,reduced_motion='reduce',service_workers='block')
        page.clock.set_fixed_time('2026-07-15T12:00:00Z')
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        check(page,f'http://127.0.0.1:{server.server_port}/')
        assert not errors,errors
