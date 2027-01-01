"""Disposable mobile journeys. Run with python3 -B scripts/check_journeys187.py.
Screenshots are optional, e.g. --shots /tmp/ruleta-journeys. No live account.
"""
import re
from pathlib import Path
from functools import partial
from tempfile import TemporaryDirectory
from shutil import copy2,copytree
from offline_integrity import refresh
from argparse import ArgumentParser
from smoke import QuietHandler, ThreadingHTTPServer, Thread, which, sync_playwright, practice_filter, choose_scenario, enter_dialogue


def capture(page,name):
    if shots:
        page.screenshot(path=shots/f"{page.viewport_size['width']}-{name}.png")
    assert page.evaluate("""!Array.from(document.querySelectorAll('dialog[open]')).some(
      d=>d.scrollWidth>d.clientWidth+1) && document.documentElement.scrollWidth<=innerWidth+1""")


def colours(page,url):
    page.goto(url)
    page.wait_for_selector('[data-started]',state='attached')
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const {uniqueCards}=await import('./js/catalog.js');
      const {observe,setDifficult}=await import('./js/review.js');
      const st=load();
      Object.assign(st.settings,{advanceSeconds:0,autoMic:false,autoplay:false,sound:false,mode:'type'});
      for(const name of ['morado','anaranjado','correr','verde']){
        const c=uniqueCards.find(c=>c.es===name);
        observe(st,c,'shown');
        if(name!=='verde')setDifficult(st,c,true);
      }
      save(st);
    }""")
    page.reload()
    page.click('#memory-play')
    practice_filter(page,'word-unit','theme-25',root='.word-home')
    page.click('.word-more>summary')
    assert '2' in page.inner_text('.word-flags')
    capture(page,'colours')
    page.click('.word-flags')
    page.wait_for_selector('.free-round')
    capture(page,'recall')
    assert '0 / 2' in page.inner_text('.free-round')
    assert page.inner_text('.free-round h2') in ('violet','orange')
    page.click('.free-round .shell-back')
    assert 'couleurs' in page.inner_text('.word-current')
    page.click('.word-more>summary')
    page.click('.word-library')
    assert 'Les couleurs' in page.inner_text('.words-active')
    assert '13 mots'==page.inner_text('.words-total strong')
    page.click('.words-options')
    for mode in ['learn','words','recall']:
        page.click('.express-open')
        page.click('.express-'+mode)
        page.click('.free-round .shell-back')
        assert 'Les couleurs' in page.inner_text('.words-active')
        assert '13 mots'==page.inner_text('.words-total strong')
    page.click('.words-toggle')
    practice_filter(page,'words-scope','difficult')
    page.click('.words-toggle')
    assert '2 mots'==page.inner_text('.words-total strong')
    capture(page,'flags')
    page.fill('.words-find input','mora')
    assert '1 mot'==page.inner_text('.words-total strong')
    page.click('.words-actions [aria-label="Pratiquer ces mots"]')
    page.wait_for_selector('.free-round')
    assert '0 / 1' in page.inner_text('.free-round')
    assert page.inner_text('.free-round h2')=='violet'
    page.keyboard.press('Escape')
    page.wait_for_selector('.my-words')
    assert page.input_value('.words-find input')=='mora'
    assert '1 mot'==page.inner_text('.words-total strong')
    assert 'Les couleurs' in page.inner_text('.words-active')
    assert 'Mots difficiles' in page.inner_text('.words-active')
    page.fill('.words-find input','')
    page.click('.words-actions [aria-label="Pratiquer ces mots"]')
    targets={'violet':'morado','orange':'anaranjado'}
    for _ in range(2):
        page.wait_for_selector('.free-round [data-task=recall] input')
        cue=page.inner_text('.free-round h2')
        page.fill('.free-say input',targets.pop(cue))
        page.click('.free-say [type=submit]')
        page.click('.free-round .quiz-next')
    assert not targets
    page.wait_for_selector('.round-summary')
    assert '2 / 2' in page.inner_text('.round-summary')
    capture(page,'recall-done')
    page.locator('.round-summary').get_by_text('Terminer',exact=True).click()
    assert '2 mots'==page.inner_text('.words-total strong')
    page.locator('.words-list summary').first.click()
    page.click('.words-list .word-difficult')
    assert '1 mot'==page.inner_text('.words-total strong')
    page.click('[aria-label="Retirer · Les couleurs"]')
    assert '2 mots'==page.inner_text('.words-total strong')
    assert 'correr' in page.inner_text('.words-list')
    page.click('.my-words .shell-back')
    assert 'couleurs' in page.inner_text('.word-current')
    page.wait_for_timeout(5100)
    assert not page.is_visible('.free-round')


def schedule(page,url,late):
    page.goto(url)
    page.wait_for_selector('[data-started]',state='attached')
    days=page.evaluate("""async late=>{
      const {load,save}=await import('./js/store.js');
      const {today}=await import('./js/goal-calendar.js');
      const {defaultSections}=await import('./js/trip-sections.js');
      const {addDays,draftTrip}=await import('./js/trip-plan.js');
      const st=load(), start=addDays(today(),-late);
      st.settings.learningGoal=draftTrip(st,{by:addDays(start,60),groups:defaultSections},null,start);
      save(st);
      return [today(),addDays(today(),1),start]
    }""",late)
    page.reload()
    return days


def answer(root):
    for name in ['J’ai répondu à voix haute','Objectif atteint','Résultats']:
        root.get_by_text(name,exact=True).click()


def daily(page,url):
    day,tomorrow,_=schedule(page,url,0)
    capture(page,'daily-home')
    page.click('#next-step')
    root=page.locator('#objectives')
    root.wait_for()
    capture(page,'daily-start')
    answer(root)
    root.locator('.day-prize').wait_for()
    capture(page,'daily-won')
    root.locator('.goals-body .start').click()
    answer(root)
    assert not root.locator('.day-prize').count()
    root.get_by_text('Arrêter ici',exact=True).click()
    page.reload()
    assert page.inner_text('#goal-fire')=='1'
    page.click('#goal-open')
    page.click('.calendar-open')
    date=lambda d:page.locator(f'.plan-calendar [data-day="{d}"]')
    assert 'practised' in date(day).get_attribute('class') and 'won' in date(day).get_attribute('class')
    if day[:7]!=tomorrow[:7]:
        page.locator('.plan-calendar .calendar-month button').last.click()
    date(tomorrow).click()
    assert 'practised' not in date(tomorrow).get_attribute('class')
    assert 'won' in date(tomorrow).get_attribute('class')
    capture(page,'tomorrow')


def catchup(page,url):
    day,_,yesterday=schedule(page,url,1)
    page.click('#goal-open')
    page.click('.plan-late summary')
    capture(page,'overdue')
    page.locator('.plan-late button.plan-challenge').first.click()
    root=page.locator('#objectives')
    answer(root)
    assert '1 / 1' in root.inner_text()
    page.reload()
    page.click('#goal-open')
    page.click('.calendar-open')
    date=lambda d:page.locator(f'.plan-calendar [data-day="{d}"]')
    assert 'practised' in date(day).get_attribute('class')
    if day[:7]!=yesterday[:7]:
        page.locator('.plan-calendar .calendar-month button').first.click()
    assert 'won' in date(yesterday).get_attribute('class')
    assert 'practised' not in date(yesterday).get_attribute('class')
    capture(page,'caught-up')


def dialogue(page,url):
    page.add_init_script("if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({settings:{mode:'type',autoMic:false,sound:false,autoplay:false,advanceSeconds:0}})")
    page.goto(url)
    page.click('#speaking')
    assert not page.is_visible('.talk-continue')
    page.click('.talk-links [data-say="theme-26"]')
    choose_scenario(page,'theme-26-task-compromise')
    def turn():
        return [page.inner_text('.exchange-current .exchange-prompt'),page.inner_text('.exchange-goal')]
    def pick(i):
        page.click('.exchange-choices-toggle')
        page.locator('.exchange-options .exchange-option').nth(i).click()
    capture(page,'first-turn')
    pick(0)
    current=turn()
    assert 'Luis' in current[0]
    page.click('.free-round .shell-back')
    page.wait_for_selector('.subject-home')
    page.click('.subject-home .shell-back')
    page.click('#memory-play')
    page.click('.word-home .shell-back')
    ctx=page.context
    page.evaluate("navigator.serviceWorker.register('sw.js').then(()=>true)")
    page.wait_for_function("!!navigator.serviceWorker.controller",timeout=90000)
    page.wait_for_function("document.querySelector('#offline-kit').dataset.state==='ready'",timeout=90000)
    page.close()
    ctx.set_offline(True)
    page=ctx.new_page()
    page.set_default_timeout(10000)
    page.goto(url)
    page.click('#speaking')
    assert 'Réplique 2' in page.inner_text('.talk-continue')
    capture(page,'shortcut')
    page.click('.talk-continue')
    assert turn()==current
    assert not page.is_visible('.dialogue-prep')
    page.locator('.exchange-input').first.click()
    full=page.viewport_size
    page.set_viewport_size({'width':full['width'],'height':full['height']-250})
    page.wait_for_function('''()=>{
      const box=document.querySelector('.exchange-input').getBoundingClientRect();
      const modal=document.querySelector('.free-round');
      return document.activeElement.matches('.exchange-input') &&
        box.top>=modal.querySelector('header').getBoundingClientRect().bottom &&
        box.bottom<=Math.min(innerHeight,modal.getBoundingClientRect().bottom);
    }''')
    capture(page,'keyboard')
    page.set_viewport_size(full)
    ctx.set_offline(False)
    page.keyboard.press('Escape')
    page.wait_for_selector('#speech-shelf')
    page.wait_for_timeout(5100)
    assert not page.is_visible('.free-round') and not page.is_visible('.subject-modes')
    page.click('.talk-continue')
    assert turn()==current
    pick(1)
    pick(0)
    assert 'Ana' in turn()[0]
    pick(1)
    page.wait_for_selector('.exchange-reply')
    capture(page,'last-turn')
    assert progress(page,'manualScenes','theme-26') is None
    saved=score(page)
    page.reload()
    assert score(page)==saved
    page.click('#speaking')
    assert not page.is_visible('.talk-continue')



def progress(page,mode,topic):
    return page.evaluate("([mode,id])=>JSON.parse(localStorage['ruleta.v1']).settings[mode]?.[id]",[mode,topic])


def score(page):
    return page.evaluate('''()=>{
      const {xp,dayCount,settings}=JSON.parse(localStorage['ruleta.v1']);
      return [xp,dayCount,settings.scenarioProgress || {}]
    }''')


def double_next(page):
    page.wait_for_selector('.exchange-next')
    after=score(page)
    page.locator('.exchange-next').evaluate('el=>{el.click();el.click()}')
    assert score(page)==after


def prepare(page,url):
    page.add_init_script("if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({settings:{mode:'type',autoMic:false,sound:false,autoplay:false,advanceSeconds:0}})")
    page.goto(url)


def word_form(page,url):
    prepare(page,url)
    page.click('#more-paths > summary')
    page.click('#my-words')
    page.click('.words-view [data-view=all]')
    page.fill('.words-find input','la confirmación')
    page.locator('.words-list summary').first.click()
    page.click('.words-list .word-difficult')
    page.click('.words-toggle')
    practice_filter(page,'words-scope','difficult')
    page.click('.words-toggle')
    assert '1 mot'==page.inner_text('.words-total strong')
    page.click('.words-actions [aria-label="Pratiquer ces mots"]')
    page.wait_for_selector('.free-round [data-task=recall] input')
    assert 'confirmar' in page.inner_text('.free-round h2')
    page.fill('.free-say input','la confirmación')
    page.click('.free-say [type=submit]')
    page.click('.free-round .quiz-next')
    assert '1 / 1' in page.inner_text('.round-summary')


def guided(page,url):
    prepare(page,url)
    # Synthetic bookmark where Home is due to continue a particular
    # guided exchange. Starting here must not replace manual drafts.
    page.evaluate('''async()=>{
      const {load,save}=await import('./js/store.js');
      const {dialogueList,openScenario}=await import('./js/topic-study.js');
      const {topicEntry}=await import('./js/topics.js');
      const {progression}=await import('./js/levels.js');
      const st=load(),id='theme-53',{topic}=topicEntry(id,st);
      const defs=dialogueList(topic,progression(topic,st));
      const def=defs.find(d=>d.task==='arrival');
      openScenario(st,def,0,false,()=>{},false);
      const manual=openScenario(st,defs.find(d=>d.task==='meeting'),1,false,()=>{},true);
      manual.choose(0);
      manual.checkpoint(0,{});
      st.settings.lastGoal={kind:'topic',id,mode:'talk',guided:true,linear:true};
      save(st);
    }''')
    page.reload()
    before=progress(page,'manualScenes','theme-53')
    page.click('#other-step')
    enter_dialogue(page)
    assert 'theme-53-task-arrival'==progress(page,'sceneBookmarks','theme-53')['id']
    for i in range(2):
        page.click('.exchange-choices-toggle')
        page.locator('.exchange-options .exchange-option').first.click()
        if i==0:
            expected=page.inner_text('.exchange-current .exchange-prompt')
            page.reload()
            page.click('#other-step')
            assert expected==page.inner_text('.exchange-current .exchange-prompt')
    double_next(page)
    assert progress(page,'sceneBookmarks','theme-53') is None
    assert progress(page,'manualScenes','theme-53')==before
    page.wait_for_selector('.round-summary')
    capture(page,'guided-result')
    page.reload()
    page.click('#speaking')
    page.click('.talk-continue')
    assert page.locator('.exchange-earlier .exchange-prompt').count()==1
    assert progress(page,'manualScenes','theme-53')['path']==[0]
    capture(page,'new-resume')


def meeting(page,url):
    prepare(page,url)
    page.click('#speaking')
    page.click('#meeting-start')
    page.check('.meeting input[value="3"]')
    page.click('.meeting .meeting-start')
    enter_dialogue(page)
    initial=score(page)
    def prompt():
        return page.inner_text('.exchange-current .exchange-prompt [lang=es]')
    def say(answer):
        page.fill('.exchange-input',answer)
        page.click('.exchange-submit')
    day=re.search('el (jueves|viernes|sábado|domingo)',prompt())[0]
    say('Sí, '+day+' puedo')
    hour=re.search('a las (tres|cuatro|cinco|seis)',prompt())[0]
    say('Sí, '+hour+' me sirve')
    say('Sí, nos vemos allí')
    page.wait_for_selector('.exchange-next')
    assert score(page)[1]==initial[1]+1
    capture(page,'meeting-finished')
    double_next(page)
    assert page.locator('.meeting .meeting-start').count()==1
    page.reload()
    assert score(page)[1]==initial[1]+1


def returns(page,url):
    prepare(page,url)
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const {uniqueCards}=await import('./js/catalog.js');
      const {recordWord}=await import('./js/review.js');
      const {sprintPool}=await import('./js/sprint-plan.js');
      const st=load();
      for(const c of sprintPool(uniqueCards.filter(c=>!c.base && c.example && c.es.split(' ').length<=2)).slice(0,100))
        recordWord(st,c,'recalled');
      save(st);
    }""")
    page.reload()
    page.click('#more-paths > summary')
    page.click('#my-words')
    page.click('.words-more')
    before=page.locator('.words-list details').count()
    assert before>40
    page.click('.words-options')
    page.click('.words-sprint')
    page.click('.sprint header [aria-label="Fermer le sprint"]')
    assert page.locator('.words-list details').count()==before
    page.click('.words-view [data-view=unseen]')
    page.click('.words-quick')
    page.click('.sort-shown')
    page.click('.sort-practice')
    page.click('.free-round .shell-back')
    assert page.get_attribute('.words-view [data-view=unseen]','aria-pressed')=='true'


def server_for(root):
    # Keep offline hashes in the test copy. Never mutate a checked-out build.
    app=Path(root)
    for folder in ('assets','js','css','vendor','checker'):copytree(folder,app/folder)
    for name in ('index.html','sw.js','manifest.webmanifest'):copy2(name,app/name)
    refresh(app)
    return ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=app))


def run(browser,width,journey,url):
    ctx=browser.new_context(viewport={'width':width,'height':670 if width==320 else 805},
             is_mobile=True,has_touch=True,reduced_motion='reduce',service_workers='allow' if journey==dialogue else 'block')
    page=ctx.new_page()
    page.set_default_timeout(10000)
    errors=[]
    ctx.on('weberror',lambda e:errors.append(e.error))
    try:
        journey(page,url)
        assert not errors,errors
        print(journey.__name__,width,'OK')
    except Exception:
        page=ctx.pages[-1]
        print('ERROR',page.url,errors)
        if shots:page.screenshot(path=shots/'failure.png')
        print(page.locator('body').inner_text()[-220:])
        raise
    finally:
        ctx.close()


if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('--shots',type=Path)
    parser.add_argument('--widths',nargs='+',type=int,default=[320,390,412])
    parser.add_argument('--only',nargs='+')
    args=parser.parse_args()
    shots=args.shots
    if shots:shots.mkdir(exist_ok=True,parents=True)
    with TemporaryDirectory() as root,server_for(root) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=which('chromium'))
        url=f'http://127.0.0.1:{server.server_port}/'
        for journey in (colours,daily,catchup,dialogue,word_form,guided,meeting,returns):
            if not args.only or journey.__name__ in args.only:
                for width in args.widths:run(browser,width,journey,url)
        browser.close()
