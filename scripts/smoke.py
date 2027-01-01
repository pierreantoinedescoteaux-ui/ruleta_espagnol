"""Optional mobile QA. Run from the repo root with Playwright and Chromium."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *args):
        pass


def cycle_mark(button,count):
    for _ in range(count):
        button.click()


def more_activities(page):
    page.wait_for_selector('#more-paths')
    if not page.locator('#more-paths').evaluate('el=>el.open'):
        page.click('#more-paths > summary')


def guided_routes(page):
    more_activities(page)
    assert page.is_visible('#guided-routes #route-open')
    assert page.is_visible('#guided-routes #place-open')

def practice_filter(page,key,*values,root=''):
    if key in ('words-kind','words-band','words-scope','words-mark','words-gender','words-family') and page.is_visible('.more-filters:not([open])'):
        page.click('.more-filters > summary')
    if key=='verb-pool' and page.is_visible('.roulette-options:not([open])'):
        page.click('.roulette-options > summary')
    page.click(f'{root} button.verb-select[data-for="{key}"]:visible')
    sheet=page.locator('dialog.verb-choice[open]')
    sheet.locator('.clear').click()
    for value in values:
        sheet.locator(f'input[data-option="{value}"]').check()
    sheet.locator('.apply').click()
    sheet.wait_for(state='detached')


def course_turn(page, tense, correct=True):
    page.wait_for_selector('#r-subj.land')
    # The Node suites check linguistic accuracy independently of this UI check.
    answer = page.evaluate("""async tense=>{
        const {conjugate}=await import('./js/conjugate.js');
        const {VERBS,SUBJECTS}=await import('./js/verbs.js');
        const name=sel=>document.querySelector(sel+' b').textContent;
        const v=VERBS.find(v=>v.inf===name('#r-verb'));
        return conjugate(v,tense)[SUBJECTS.find(x=>x.s===name('#r-subj')).f]
    }""", tense)
    page.fill('#answer', answer if correct else 'oops')
    page.click('#type-ask [type=submit]')
    page.wait_for_selector('#continue')
    assert ('ok' in page.locator('#verdict').get_attribute('class')) == correct
    page.click('#continue')


def check_bird_book(page):
    expected=page.evaluate("""async()=> (await import('./js/taxonomy.js')).facets
        .find(f=>f.title==='Oiseaux').items.map(c=>c.es)""")
    actual=page.locator('.lex-results summary b').evaluate_all("""nodes=>nodes.map(n=>
        [n.firstChild.textContent,n.querySelector('.word-gender')?.dataset.gender])""")
    assert len(expected)>=14 and {'el águila','la gallina','el colibrí'}.issubset(expected)
    assert sorted(es for es,_ in actual)==sorted(expected)
    for es,gender in actual:
        assert gender==('f' if es.startswith('la ') or es=='el águila' else 'm'),(es,gender)


def check_body_book(page):
    expected=page.evaluate("""async()=> (await import('./js/catalog.js')).topics[19].items
      .map(c=>[c.es,c.fr])""")
    rows=page.locator('.tier-sections details summary .word-copy')
    scores=rows.locator('.word-score').all_inner_texts()
    assert len(scores)==len(expected)
    assert all(s.split(' · ')[0] in {f'{n} %' for n in range(101)} for s in scores)
    actual=[]
    for text,score in zip(rows.all_inner_texts(),scores):
        assert text.endswith('\n'+score)
        actual.append(text.removesuffix('\n'+score))
    assert len(expected)>=20 and ['la muñeca','le poignet'] in expected
    assert len(actual)==len(set(actual))==len(expected)
    assert sorted(actual)==sorted(es+'\n'+fr for es,fr in expected)


def adventure(page, url):
    page.add_init_script("""window.calls=0;
        window.SpeechRecognition=class {
            start(){calls++;setTimeout(()=>this.onerror({error:'not-allowed'}),5)}
            abort(){}
        }""")
    page.goto(url)
    page.wait_for_selector('#next-step')
    page.evaluate("""localStorage.setItem("ruleta.v1",JSON.stringify({
        xp:237,course:3,saved:["hola"],cafeBest:4,
        settings:{autoplay:false,sessionMusic:true,autoMic:true}}))""")
    page.reload()
    guided_routes(page)
    page.click('#course-book')
    page.click('#course-gate .verb-next')
    assert page.get_attribute('#course-gate', 'data-tense') == 'pret'
    page.click('#course-gate header button')
    page.click('#btn-course')
    page.wait_for_selector('#answer:visible')
    assert page.inner_text('#input-swap')=='Micro'
    assert page.evaluate("window.calls")>0
    for turn in range(5):
        course_turn(page, 'pres', turn > 0)
    page.wait_for_selector('#done-world canvas.ready')
    data = page.evaluate('JSON.parse(localStorage.getItem("ruleta.v1"))')
    assert data['course'] == 4 and data['xp'] > 237
    assert data['saved'] == ['hola'] and data['cafeBest'] == 4
    assert page.evaluate('calls') == 1
    page.click('#btn-home')
    page.wait_for_selector('#v-map:not([hidden])')
    page.click('a[data-v="home"]')
    page.wait_for_function("document.getElementById('stage').textContent.includes('Medellín')")
    page.evaluate('navigator.serviceWorker.register("sw.js").then(()=>true)')
    # Wait for the entire release to install before disconnecting, as in relief_map.
    page.wait_for_function('navigator.serviceWorker.controller !== null',timeout=90000)
    page.context.set_offline(True)
    page.reload()
    guided_routes(page)
    page.click('#place-open')
    page.click('#places a[href="#situations/gym"]')
    page.click('[data-mode=phrases]')
    page.select_option('.level-pick',index=1)
    page.fill('#variant','test')
    page.click('.context-form button')
    page.wait_for_selector('.context-result')
    page.click('a[data-v=search]')
    page.fill('#global-query','body parts')
    page.locator('.find-result').first.click()
    assert 'Parties du corps' in page.inner_text('.subject-home header')
    page.click('.lobby-all')
    page.click('.lobby-book')
    check_body_book(page)


def finish_preview(page, root='.free-round', required=False):
    # The first exposure is a separate, ungraded scene. No choice, live mic
    # or input may coexist with the Spanish model. Previously seen words
    # go straight to the question.
    scope=page.locator(root)
    ready=scope.locator('.study-ready')
    if not required and not ready.is_visible():
        return
    ready.wait_for()
    cue=scope.locator('.new-cue')
    target=cue.locator('strong').inner_text()
    assert target and cue.is_visible()
    assert not scope.locator('.quiz-choices:visible, .ctx-choices:visible, .free-say input:visible').count()
    assert not page.evaluate('!!window.rec')
    ready.click()
    assert not cue.count()
    return target


def practice(page, url):
    page.goto(url)
    guided_routes(page)
    page.click('#quick-place')
    finish_preview(page,'#v-contexts',required=True)
    page.wait_for_selector('.ctx-choices button')
    assert page.locator('.ctx-choices button').count() == 4
    word = page.inner_text('.ctx-prompt h2')
    page.click('.find-words')
    page.click('.place-book .verb-button')
    assert page.inner_text('dialog.verb-sheet h2') == 'tomar'
    page.click('.verb-next')
    assert page.get_attribute('dialog.verb-sheet','data-tense') == 'pret'
    page.click('.verb-close')
    page.click('.place-book header button')
    page.click('[data-mode=phrases]')
    page.fill('#variant','tom')
    page.click('.work .verb-button')
    box = page.locator('dialog.verb-sheet table').bounding_box()
    touch = page.context.new_cdp_session(page)
    for kind, offset in [('touchStart',200), ('touchMove',100), ('touchEnd',0)]:
        touch.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[
            dict(x=box['x']+offset,y=box['y']+60)] if offset else []))
    page.wait_for_selector('dialog.verb-sheet[data-tense=pret]')
    page.click('.verb-close')
    page.click('[data-mode=words]')
    assert page.inner_text('.ctx-prompt h2') == word
    page.click('[data-mode=phrases]')
    assert page.input_value('#variant') == 'tom'
    assert page.input_value('.tense-pick') == 'pres'
    page.click('[data-mode=words]')
    for _ in range(5):
        answer = page.evaluate("""async()=> (await import('./js/catalog.js')).places[0].rounds[0]
            .items.find(i=>i.fr===document.querySelector('.ctx-prompt h2').textContent).es""")
        finish_preview(page,'#v-contexts')
        page.locator('.ctx-choices').get_by_text(answer, exact=True).click()
        page.click('.ctx-response .ctx-go')
    assert 'Un tinto ___ azúcar' in page.inner_text('.ctx-cue')
    page.locator('.ctx-choices').get_by_text('sin',exact=True).click()
    assert '5 / 5' in page.inner_text('.ctx-score')
    page.click('.ctx-response .ctx-go')
    page.reload()
    assert page.input_value('.set-pick') == '1'
    page.locator('.ctx-more').get_by_text('Commande guidée',exact=True).click()
    page.wait_for_selector('.cafe-lesson form')
    page.click('.cafe-lesson header button')
    page.click('a[data-v=lexicon]')
    page.click('.lex-toggle')
    page.fill('#lex-query','tomar')
    group=page.locator('.lex-results details[data-lemma="tomar"]')
    group.locator(':scope > summary').click()
    group.locator('.verb-button[aria-label="Conjugaison de tomar"]').first.click()
    assert page.inner_text('dialog.verb-sheet h2')=='tomar'
    page.click('.verb-close')
    page.click('a[data-v=map]')
    page.click('.route-swap[href="#rondes"]')
    page.click('[data-book="1"]')
    page.click('#course-gate footer button')
    page.wait_for_selector('#r-subj.land')
    assert 'Famille -ER' in page.inner_text('#mission-name')
    page.click('#btn-quit')
    page.click('[data-book="0"]')
    page.click('#course-gate header button')
    page.click('[data-step="0"]')
    page.wait_for_selector('#r-subj.land')


def sprint_answer(page, cards):
    return page.evaluate("""async()=> {
        const items = """ + cards + """;
        // Stable storage labels can differ from the visible cue, e.g. los domingos.
        const {timeCue} = await import('./js/free-data.js');
        const title = document.querySelector('.sprint h2').textContent;
        const contextual = document.querySelector('.sprint .word-gap');
        const matches = items.filter(c=>(contextual ? c.translation : timeCue(c.es,c.fr)) === title);
        if (matches.length!==1) throw Error('Expected one Sprint card for '+title+', got '+matches.length);
        return matches[0].es;
    }""")


def sprint(page, url):
    page.add_init_script("""window.SpeechRecognition=class {
        start(){window.rec=this} abort(){window.rec=null}
    }""")
    page.goto(url+'#situations/cafe')
    page.click('[data-mode=sprint]')
    page.wait_for_selector('.sprint-warmup')
    page.click('.sprint header button')
    page.evaluate('''async()=> {
      const store=await import('./js/store.js');
      const {recordWord}=await import('./js/review.js');
      const st=store.load();
      for (const item of (await import('./js/cafe-data.js')).cafe.items) recordWord(st,item,'recalled');
      store.save(st);
    }''')
    page.reload()
    page.click('[data-mode=sprint]')
    page.click('.sprint .sprint-long')
    cue=page.inner_text('.sprint h2')
    page.click('.sprint .corner-help')
    page.click('#word-lookup [data-rating=up]')
    assert cue in page.inner_text('.feedback-body')
    assert 'page=sprint' in page.text_content('.feedback-meta code')
    assert 'turn=1' in page.text_content('.feedback-meta code')
    page.click('.feedback-dialog .feedback-main')
    page.click('.sprint-resume')
    assert page.inner_text('.sprint h2')==cue
    page.click('.sprint-bar button:last-child')
    page.click('.sprint-resume')
    for turn in range(30):
        answer = sprint_answer(page, "(await import('./js/cafe-data.js')).cafe.items")
        if turn == 0 and not page.locator('.sprint .word-gap').count():
            page.click('.sprint .voice-input button')
            page.evaluate("a=>rec.onresult({results:[[{transcript:a}]]})",answer)
            page.wait_for_function("document.querySelector('.sprint .quiz-label').textContent.startsWith('2 / 30')", timeout=2600)
            continue
        else:
            page.locator('.sprint .quiz-choices').get_by_text(answer, exact=True).click()
        page.wait_for_selector('.sprint .quiz-panel')
        assert page.locator('.sprint-band .on').count() == sum(turn+1>=n for n in [5,11,18,26])
        page.click('.sprint .quiz-next')
    assert '30 / 30' in page.inner_text('.sprint h2')
    assert page.is_visible('.sprint-band.encore .sprint-pair')
    rows = page.evaluate('Object.values(JSON.parse(localStorage.getItem("ruleta.v1")).wordReview)')
    assert len(rows) == 16 and all(row['level'] == 1 and not row['missed'] for row in rows)
    page.locator('.sprint').get_by_text('Rejouer',exact=True).click()
    page.click('.sprint-continuous')
    for turn in range(31):
        answer = sprint_answer(page, "(await import('./js/cafe-data.js')).cafe.items")
        page.locator('.sprint .quiz-choices').get_by_text(answer, exact=True).click()
        assert page.is_visible('.sprint .quiz-panel .quiz-back') == ((turn+1)%15==0)
        if turn>=25:
            assert page.locator('.sprint-band .on').count()==4
        page.click('.sprint .quiz-next')
    assert 'Sprint · 32' in page.text_content('.sprint .quiz-label')



def recall(page, url):
    page.add_init_script("""window.SpeechRecognition=class {
        start(){window.rec=this} abort(){window.rec=null}
    }""")
    page.goto(url+'#situations/gym')
    page.click('[data-mode=phrases]')
    practice_filter(page,'tense-pick','fut')
    assert page.inner_text('.context-fr').startswith(('Je m’entraînerai ', 'Tu t’entraîneras ', 'Nous nous entraînerons '))
    page.click('.find-words')
    gym = page.locator('.book-word').filter(has_text='el gimnasio').filter(has=page.get_by_text('el gimnasio',exact=True))
    gym.locator('summary').click()
    gym.locator('.save-word').click()
    page.reload()
    page.click('a[data-v=lexicon]')
    page.click('#lex-saved')
    assert page.locator('.lex-results details').count() == 1
    if not page.is_visible('.recall-launch'):page.click('.lex-drills > summary')
    page.click('.recall-launch')
    assert page.inner_text('.recall h2') == 'la salle de sport'
    page.wait_for_function('!!window.rec')
    page.evaluate("rec.onresult({results:[[{transcript:'no sé'}]]})")
    assert page.input_value('.recall input') == 'no sé'
    assert page.evaluate('Object.keys(JSON.parse(localStorage.getItem("ruleta.v1")).wordReview).length') == 0
    page.fill('.recall input','gimnasio')
    page.click('.recall [type=submit]')
    assert 'article' in page.inner_text('.recall .quiz-panel')
    page.click('.recall .quiz-next')
    page.click('.recall .quiz-next')
    page.click('a[data-v=errors]')
    page.wait_for_selector('#v-errors')
    assert page.is_hidden('#due-review')
    page.evaluate("""const st=JSON.parse(localStorage.getItem("ruleta.v1"));
        Object.values(st.wordReview)[0].due=1;
        localStorage.setItem("ruleta.v1",JSON.stringify(st))""")
    page.reload()
    page.click('a[data-v=errors]')
    page.click('#due-review')
    page.wait_for_function('!!window.rec')
    page.evaluate("rec.onresult({results:[[{transcript:'El gimnasio.'}]]})")
    page.wait_for_function("document.querySelector('.recall h2').innerText.includes('1 / 1')",timeout=2600)
    assert '1 / 1' in page.inner_text('.recall h2')
    page.click('.recall .quiz-next')
    page.wait_for_selector('#due-review',state='hidden')
    assert page.evaluate('Object.values(JSON.parse(localStorage.getItem("ruleta.v1")).wordReview)[0].level') == 1


def dialogue_lookup(page, url):
    page.add_init_script("""window.calls=0;
        localStorage.setItem('ruleta.v1', JSON.stringify({settings:{autoMic:true,autoplay:false}}));
        window.SpeechRecognition=class {
            start(){window.rec=this;calls++}
            abort(){window.rec=null}
        }""")
    page.goto(url+'#situations/gym')
    page.click('[data-mode=talk]')
    page.wait_for_function('!!window.rec')
    assert 'vais courir' in page.inner_text('.dialogue section')
    page.evaluate("rec.onresult({results:[[{transcript:'Hoy voy a correr.'}]]})")
    page.click('.dialogue .next')
    page.wait_for_function('!!window.rec')
    assert '2/4' in page.inner_text('.dialogue h2')
    assert page.locator('.dialogue .reply small').count()==0
    turn = page.inner_text('.dialogue section')
    assert 'caminadora' in turn
    calls = page.evaluate('calls')
    page.click('.dialogue-find')
    page.fill('#global-query','genou')
    assert page.evaluate('!window.rec')
    page.locator('.find-result').first.click()
    assert 'la rodilla' in page.inner_text('.lex-results details[open]')
    page.click('.lex-back')
    page.click('#search-back')
    page.wait_for_selector('.dialogue[open]')
    page.wait_for_timeout(650)
    assert page.evaluate('calls')==calls
    assert turn.split('Arrêter le micro')[0].strip() in page.inner_text('.dialogue section')
    page.click('.dialogue .voice-input button')
    assert page.evaluate('calls')==calls+1
    page.locator('.dialogue .reply').first.click()
    feedback = page.inner_text('.dialogue section')
    page.click('.dialogue-find')
    page.wait_for_selector('#global-query')
    page.go_back()
    assert feedback==page.inner_text('.dialogue section')
    page.click('.dialogue .next')
    assert '3/4' in page.inner_text('.dialogue h2')


def course_jumps(page, url):
    page.goto(url + '#rondes')
    page.evaluate("""localStorage.setItem('ruleta.v1',JSON.stringify({course:2,xp:237,
        settings:{mode:'type',autoMic:false,autoplay:false,advanceSeconds:0}}))""")
    page.reload()
    page.click('[data-city="3"]')
    page.click('[data-step="13"]')
    course_turn(page, 'pret')
    page.click('#btn-quit')
    page.wait_for_selector('[data-step="13"][aria-current=step]:focus')
    assert page.inner_text('.map-head strong') == '2 / 24'
    page.click('#tabs [data-v=home]')
    page.reload()
    page.wait_for_selector('#next-step:visible')
    assert 'Famille -ER au passé' in page.inner_text('#other-step')
    page.click('#other-step')
    for _ in range(5):
        course_turn(page, 'pret')
    page.click('#btn-again')
    page.wait_for_selector('#r-subj.land')
    assert 'Famille -IR au passé' in page.inner_text('#mission-name')
    page.click('#btn-quit')
    page.wait_for_selector('[data-step="14"][aria-current=step]:focus')
    assert page.locator('[data-unit="3"] .pass').count() == 1
    assert page.locator('[data-step="13"].pass').count() == 1
    page.click('#tabs [data-v=home]')
    guided_routes(page)
    page.wait_for_selector('#track i.reached:nth-child(2)')
    assert page.locator('#track i.reached').count() == 1
    page.click('#route-open')
    page.click('#map-tense')
    page.click('#drill [data-tense=cond]')
    page.click('#drill .go')
    page.wait_for_selector('#r-tense.t-cond')
    page.click('#btn-quit')
    page.wait_for_selector('#v-map:not([hidden])')
    page.click('#app-search')
    page.fill('#global-query','défi futur simple')
    page.click('.find-result[data-kind=unit]')
    page.click('#course-gate footer button')
    for _ in range(5):
        course_turn(page, 'fut')
    page.wait_for_selector('#outcome:visible')
    assert '4 / 24' in page.inner_text('#outcome')
    page.click('#btn-home')
    page.wait_for_selector('[data-step="23"].pass:focus')
    assert page.locator('[data-step].pass').count() == 4
    assert page.locator('[data-pin].visited').count() == 0
    data = page.evaluate('JSON.parse(localStorage.getItem("ruleta.v1"))')
    assert data['course'] == 2 and data['coursePassed'] == [13,23]
    page.click('#map-resume')
    page.wait_for_selector('[data-step="2"]:focus')


def relief_map(page, url):
    page.goto(url + '#rondes')
    page.wait_for_selector('.city-label')
    page.evaluate('Promise.all([...document.querySelectorAll("#v-map img")].map(img=>img.decode()))')
    assert page.locator('[data-city]').count() == 6
    assert page.locator('[data-step]').count() == 24
    assert page.locator('[data-book]').count() == 24
    page.evaluate('navigator.serviceWorker.register("sw.js").then(()=>true)')
    page.wait_for_function('navigator.serviceWorker.controller !== null',timeout=90000)
    page.context.set_offline(True)
    page.reload()
    page.wait_for_selector('.city-label')
    for w, scheme in [(320,'light'),(412,'dark')]:
        page.set_viewport_size({'width':w,'height':850})
        page.emulate_media(color_scheme=scheme)
        page.evaluate('Promise.all([...document.querySelectorAll("#v-map img")].map(img=>img.decode()))')
        assert page.evaluate('document.body.scrollWidth <= innerWidth')
        for i in range(6):
            city = page.locator(f'[data-city="{i}"]')
            box = city.bounding_box()
            assert box['width'] >= 44 and box['height'] >= 44
            assert city.locator('small').inner_text() == page.inner_text(f'[data-unit="{i}"] header b')
            assert city.locator('img').get_attribute('src') == page.get_attribute(f'[data-unit="{i}"] img','src')
            assert page.locator(f'[data-pin="{i}"] .pin-hit').evaluate("""hit => {
              const r=hit.getBoundingClientRect();
              return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).closest('[data-pin]')===hit.parentElement
            }""")
            city.locator('img' if scheme=='dark' else 'span').click()
            page.wait_for_function(f"document.activeElement.closest('[data-unit]')?.dataset.unit==='{i}'")
            page.click('#map-top')
    page.click('.atlas a[href="#plaza"]')
    page.wait_for_selector('.streets img')
    page.evaluate('Promise.all([...document.querySelectorAll(".streets img")].map(img=>img.decode()))')
    for slug in ['gym','salsa','bus','cafe']:
        page.click(f'.streets a[href="#situations/{slug}"]')
        page.wait_for_selector(f'[data-place="{slug}"] .ctx-prompt')
        page.evaluate("""async slug => {
            const img = new Image()
            img.src = 'assets/'+slug+'.webp'
            await img.decode()
        }""",slug)
        page.click('.contexts header a')
    page.click('#tabs [data-v=home]')
    guided_routes(page)
    page.wait_for_selector('#place-open img[src="assets/cities/cafe.webp"]')


def minimal_settings(page, url):
    page.goto(url)
    page.wait_for_selector('#tabs [aria-current=page]')
    for width in [412, 320]:
        page.set_viewport_size({'width':width,'height':760})
        for name in ['Accueil','Carte','Lexique','Erreurs','Réglages']:
            tab = page.get_by_role('navigation',name='Navigation principale').get_by_role('link',name=name,exact=True)
            box = tab.bounding_box()
            assert min(box['width'],box['height']) >= 48
            assert tab.inner_text().strip() == name
            assert tab.evaluate('el=>el.scrollWidth<=el.clientWidth && el.scrollHeight<=el.clientHeight')
            tab.click()
            page.wait_for_selector(f'#tabs [aria-label="{name}"][aria-current=page]')
            assert page.locator('#tabs [aria-current]').count() == 1
            assert tab.locator('svg use').evaluate("el => el.getBBox().width > 0")
        assert page.evaluate('document.body.scrollWidth <= innerWidth')
    for toggle in page.locator("#v-settings .pref-toggle").all():toggle.click()
    page.click('#goal-setting')
    page.fill('#daily-number','50')
    page.click('.daily-editor [type=submit]')
    for key,value in [('spins','15'), ('mode','type'), ('pool','40'), ('musicVolume','25'), ('rate','lent')]:
        if key=='pool':practice_filter(page,'verb-pool',value)
        else:page.select_option(f'.prefs [data-k="{key}"]',value)
    switches = page.get_by_role('switch')
    assert switches.count() == 9
    for switch in switches.all():
        state = switch.is_checked()
        switch.click()
        assert switch.is_checked() != state
    for key in ['pres','pret','irA','fut']:
        page.click(f'.prefs [data-tense="{key}"]')
    assert page.locator('.prefs [aria-pressed=true]').count() == 1
    page.reload()
    page.wait_for_selector('#v-settings .pref-toggle')
    for toggle in page.locator('#v-settings .pref-toggle').all():toggle.click()
    assert page.get_attribute('.prefs [data-tense=fut]', 'aria-pressed') == 'true'
    assert not page.get_by_role('switch', name='Micro automatique').is_checked()
    assert not page.get_by_role('switch',name='Effets sonores').is_checked()
    assert page.get_by_role('switch',name='Guitare · Sprint').is_checked()
    settings = page.evaluate("JSON.parse(localStorage.getItem('ruleta.v1')).settings")
    page.click('#voice-diagnostics')
    page.wait_for_selector('#offline-kit[open] #device-speech[open] > summary:focus')
    assert page.inner_text('#device-speech > summary')!=page.inner_text('[aria-controls=prefs-voice]')
    assert page.locator('.update-row .release + #course-update').is_visible()
    assert settings['spins']==15 and settings['goal']==50 and settings['mode']=='type'
    assert settings['pool']==40 and settings['musicVolume']==25 and settings['rate']=='lent'
    page.click('#tabs [data-v=home]')
    more_activities(page)
    page.wait_for_selector('#btn-play')
    assert '15' in page.inner_text('#btn-play') and '50' in page.inner_text('#goal-txt')


def compact_navigation(page, url):
    page.goto(url)
    page.click('#speaking')
    # All four links worked when the unstyled venue list filled the sheet.
    # Check their rendered positions and usable target sizes too.
    page.wait_for_selector('#talk-venues a')
    for width,height,rows in [(320,660,2),(412,915,1)]:
        page.set_viewport_size({'width':width,'height':height})
        tiles=page.locator('#talk-venues a:visible').evaluate_all(
            'els=>els.map(el=>[el.offsetTop,el.offsetWidth,el.offsetHeight,el.scrollWidth])')
        assert len(tiles)==4 and len({y for y,_,_,_ in tiles})==rows,tiles
        assert all(min(w,h)>=44 and content<=w for _,w,h,content in tiles),tiles
    page.click('#talk-venues a[href="#situations/cafe"] img')
    page.wait_for_selector('[data-place="cafe"] .ctx-prompt')
    page.click('.contexts header [aria-label="Retour à Parler"]')
    page.wait_for_selector('#speech-shelf[open]')
    assert page.evaluate("document.activeElement.hash")== '#situations/cafe'
    page.click('#speech-shelf a[href="#plaza"]')
    page.fill('#talk-search','gym')
    assert page.locator('.streets a:visible').count()==1
    page.click('.streets a[href="#situations/gym"] img')
    page.wait_for_selector('[data-place="gym"] .ctx-prompt')
    page.click('.contexts header a')
    page.wait_for_selector('#talk-search')
    assert page.input_value('#talk-search')=='gym'
    assert page.locator('#v-town .home-link').inner_text()=='‹ Parler'
    page.go_back()
    page.wait_for_selector('#speech-shelf[open]')
    assert not page.is_visible('#v-contexts')
    page.click('#speech-shelf a[href="#plaza"]')
    assert page.locator('.streets a:visible').count()==4
    page.click('#v-town .home-link')
    page.wait_for_selector('#speech-shelf[open]')
    page.keyboard.press('Escape')
    page.set_viewport_size({'width':320, 'height':640})
    page.goto(url)
    page.wait_for_selector('#next-step')
    assert page.locator('#tabs a').count() == 5

    def check_icon(selector):
        icon = page.locator(selector)
        box = icon.bounding_box()
        assert box and box['width'] >= 44 and box['height'] >= 44, (selector, box, page.url)
        assert box['x'] + box['width'] >= 288 and box['y'] < 80, (selector, box, page.url)
        assert icon.get_attribute('aria-label')
        assert page.evaluate('document.body.scrollWidth <= innerWidth')

    for target in [None, '#place-open', '#places a[href="#situations/gym"]',
                   '#tabs [data-v=map]', '#tabs [data-v=errors]', '#tabs [data-v=settings]']:
        if target=='#place-open':
            guided_routes(page)
        if target:
            page.click(target)
        page.wait_for_selector('#app-search')
        check_icon('#app-search')
        origin = page.url
        page.click('#app-search')
        page.wait_for_function("document.activeElement.id === 'global-query'")
        page.click('#search-back')
        page.wait_for_url(origin)
    page.click('#tabs [data-v=lexicon]')
    page.wait_for_selector('.lex-toggle')
    check_icon('.lex-toggle')
    assert page.is_hidden('#lex-query')
    page.click('.lex-toggle')
    page.fill('#lex-query','gym')
    assert page.evaluate('document.body.scrollWidth <= innerWidth')
    page.press('#lex-query','Escape')
    assert page.is_hidden('#lex-query') and page.input_value('#lex-query') == ''
    assert page.evaluate("document.activeElement.classList.contains('lex-toggle')")
    assert page.get_attribute('.add-word','aria-label') == 'Ajouter un mot'


def notebook(page, url):
    page.goto(url)
    page.click('.search-home')
    for term,word in [('feet','el pie'),('yo hago','hacer')]:
        page.fill('#global-query',term)
        page.locator('.find-result').first.click()
        assert page.inner_text('.lex-target summary b')==word
        assert page.locator('.lex-target summary').evaluate('(e)=>e.getBoundingClientRect().top >= 100 && e.getBoundingClientRect().top < innerHeight')
        if term=='feet':
            page.click('.lex-target .note-edit')
            page.fill('[name=note]','pie\npies')
            page.locator('[name=note]').select_text()
            page.click('.notebook-bullet')
            page.click('.notebook-save')
            assert page.inner_text('.lex-target .personal-note')=='• pie\n• pies'
        page.click('.lex-back')
        page.wait_for_selector('#global-query')
    page.click('a[data-v=lexicon]')
    page.click('.add-word')
    page.fill('[name=es]', '¡De una!')
    page.fill('[name=fr]', 'Carrément !')
    page.select_option('[name=pos]',label='Expression')
    page.fill('[name=category]', 'Entre amis')
    page.click('.notebook-fields summary')
    page.fill('[name=tags]', 'Gym, invitations')
    page.fill('[name=note]', 'Cali <b>sí</b>')
    page.click('.notebook-save')
    assert page.inner_text('.lex-target summary b')=='¡De una!'
    assert page.inner_text('.lex-target .personal-note')=='Cali <b>sí</b>'
    page.click('.lex-target .save-word')
    if not page.is_visible('.recall-launch'):page.click('.lex-drills > summary')
    page.click('.recall-launch')
    assert page.inner_text('.recall h2')=='Carrément !'
    page.click('.recall header button')
    page.reload()
    page.wait_for_selector('.lex-target[open]')
    page.click('.lex-target .note-edit')
    page.fill('[name=fr]','Bien sûr !')
    page.click('.notebook-save')
    assert 'Bien sûr !' in page.inner_text('.lex-target summary')
    assert page.get_attribute('.lex-target .save-word','aria-pressed')=='true'
    page.click('.add-word')
    page.click('.notebook-import')
    page.fill('.notebook-dictionary input','mochila')
    page.locator('.notebook-results button').first.click()
    assert page.input_value('[name=fr]').lower()=='sac à dos'
    assert page.input_value('[name=category]')=='Entre amis'
    page.fill('[name=category]','Mes voyages')
    page.click('.notebook-save')
    assert 'mochila' in page.inner_text('.lex-target .note-credit')
    page.click('.lex-toggle')
    page.click('.lex-global')
    page.fill('#global-query','de una')
    page.locator('.find-result').first.click()
    assert page.inner_text('.lex-target summary b')=='¡De una!'
    page.click('.lex-back')
    page.wait_for_selector('#global-query')
    page.fill('#global-query','pieds')
    page.locator('.find-result').first.click()
    assert page.inner_text('.lex-target .personal-note')=='• pie\n• pies'
    page.click('a[data-v=lexicon]')
    assert not page.locator('.personal-tile, .personal-start').count()
    page.click('.lex-toggle')
    page.fill('#lex-query','Cali')
    assert '¡De una!' in page.inner_text('.lex-results')
    page.fill('#lex-query','mochila')
    page.locator('.lex-results details:has(.personal-tag) summary').first.click()
    page.once('dialog',lambda dialog: dialog.accept())
    page.click('.lex-results details[open] .note-remove')
    assert len(page.evaluate("JSON.parse(localStorage['ruleta.v1']).notebook.cards"))==1
    assert page.evaluate('document.body.scrollWidth <= innerWidth')


def word_meanings(page,url):
    # A grouped heading opens without enrolling any of its meanings.
    page.goto(url+'#lexique')
    page.wait_for_selector('.lex-section')
    page.evaluate("""async()=>{
        const {load,save}=await import('./js/store.js');
        const {recordWord}=await import('./js/review.js');
        const {uniqueCards}=await import('./js/catalog.js');
        const st=load();
        st.settings.autoMic=false; st.settings.autoplay=false;
        const item=uniqueCards.find(c=>c.es==='la entrada' && c.fr.includes('premier plat'));
        recordWord(st,item,'recalled');
        save(st);
    }""")
    page.reload()
    def history():
        return page.evaluate("""()=>{
            const {evidence,wordReview}=JSON.parse(localStorage['ruleta.v1']);
            return {evidence,wordReview};
        }""")
    def expand(root):
        heading=page.locator(root+' > details[data-lemma="entrada"]')
        assert heading.count()==1
        assert not heading.evaluate('e=>e.open')
        heading.locator(':scope > summary b').click()
        rows=heading.locator(':scope > details')
        rows.first.wait_for()
        assert rows.count()>=3
        assert heading.evaluate('e=>e.scrollWidth<=e.clientWidth')
        assert rows.evaluate_all('rows=>rows.every(r=>r.firstElementChild.getBoundingClientRect().height>=44)')
        assert 'Non vu' in rows.filter(has_text='(lieu)').locator('summary').first.inner_text()
        known=rows.filter(has_text='premier plat').first
        score=known.locator('.grade-short').first
        assert score.is_visible() and '%' in score.inner_text()
        return heading,rows
    page.click('.lex-toggle')
    page.fill('#lex-query','la entrada')
    before=history()
    heading,rows=expand('.lex-results')
    assert history()==before
    ticket=rows.filter(has_text='le billet d’entrée').first
    ticket.locator('.place-word').click()
    assert '60%' in ticket.locator('.grade-short').inner_text()
    assert history()['wordReview']==before['wordReview']
    heading.locator(':scope > summary b').click()
    assert not heading.evaluate('e=>e.open')
    page.reload()
    page.click('.lex-owned')
    assert page.inner_text('.words-count strong')=='1 mot'
    page.fill('.words-find input','entrada')
    before=history()
    heading,rows=expand('.words-list')
    assert history()==before
    assert '60%' in rows.filter(has_text='le billet d’entrée').first.locator('.grade-short').inner_text()
    page.fill('.words-find input','premier plat')
    assert not page.locator('.words-list [data-lemma="entrada"]').count()
    assert 'la entrada' in page.inner_text('.words-list')
    page.click('.my-words header [aria-label=Fermer]')
    assert page.is_visible('.lex-owned') and history()==before
    # Reading a newly split-off meaning isn't practice. Its own card must
    # stay unscored and out of Vus, even after it has been opened.
    page.click('.lex-toggle')
    page.fill('#lex-query','el banco')
    group=page.locator('.lex-results > details[data-lemma="banco"]')
    group.locator(':scope > summary').click()
    bench=group.locator(':scope > details').filter(has_text='le banc pour')
    bench.locator(':scope > summary').click()
    bench.locator('.word-difficult').wait_for()
    assert 'Non vu' in bench.locator(':scope > summary').inner_text()
    assert history()['wordReview']==before['wordReview']
    page.click('.lex-owned')
    assert page.inner_text('.words-count strong')=='1 mot'


def quiet_search(page,url):
    page.add_init_script("""window.said=[]; speechSynthesis.speak=u=>said.push(u.text);
      if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
        settings:{autoMic:false,autoplay:true,sound:false}})""")
    page.goto(url)
    def evidence():
        return page.evaluate("JSON.parse(localStorage['ruleta.v1']).evidence || {}")
    def quiet():
        assert page.evaluate('said')==[]
        assert evidence()=={}
    page.click('.search-home')
    page.locator('#global-query').press_sequentially('feet')
    page.wait_for_selector('.find-result')
    quiet()
    page.click('#search-back')
    page.click('#tabs [data-v=lexicon]')
    page.click('.lex-owned')
    assert page.locator('.my-words').evaluate('el=>el.clientHeight===innerHeight')
    page.fill('.words-find input','nager')
    assert page.locator('.words-view [aria-pressed=true]').inner_text()=='Tous'
    assert page.locator('.words-list summary b').all_inner_texts()==['nadar']
    assert not page.is_visible('.words-select')
    page.click('.words-options')
    page.click('.words-select')
    page.locator('.words-choice input').first.check()
    page.click('.my-words .shell-back')
    assert not page.is_visible('.words-edit') and page.input_value('.words-find input')=='nager'
    page.click('.words-options')
    page.click('.words-select')
    page.keyboard.press('Escape')
    page.wait_for_selector('.words-find')
    page.fill('.words-find input','')
    assert page.locator('.words-view [aria-pressed=true]').inner_text()=='Vus'
    page.click('.words-view [data-view=all]')
    page.locator('.words-find input').press_sequentially('pie')
    page.wait_for_selector('.words-list details')
    quiet()
    page.click('.my-words header [aria-label=Fermer]')
    page.click('.lex-toggle')
    # Matches in examples expand to show context. Wait for the queued
    # toggle to attach the flag before checking speech and exposure.
    page.fill('#lex-query','foot')
    preview=page.locator('.lex-results details[open]:has(.word-difficult)').first
    preview.wait_for()
    quiet()
    page.press('#lex-query','Backspace')
    page.press('#lex-query','t')
    preview.wait_for()
    quiet()
    card=page.locator('.lex-results details').nth(preview.evaluate(
        'el=>[...document.querySelectorAll(".lex-results details")].indexOf(el)'))
    word=card.locator('summary b').evaluate('el=>el.firstChild.textContent')
    key=card.locator('.place-word').get_attribute('data-known-key')
    for count in (1,2):
        card.locator('summary b').click()
        card.locator('.lex-example').wait_for(state='hidden')
        card.locator('summary b').click()
        page.wait_for_function('n=>said.length>=n',arg=count)
        assert page.evaluate('said')==[word]*count
        assert list(evidence())==[key] and evidence()[key]['shown']
    page.reload()
    assert list(evidence())==[key] and evidence()[key]['shown']


def category_search(page, url):
    page.goto(url)
    page.click('.search-home')
    assert page.locator('.find-result').count()==4
    page.fill('#global-query','gym')
    assert page.locator('.find-result').count()==2
    assert not page.locator('.find-result[data-kind=card], .find-more').count()
    page.locator('.find-result[data-kind=collection]').click()
    page.click('.lex-toggle')
    page.fill('#lex-query','espalda')
    assert 'la espalda' in page.inner_text('.lex-results')
    page.click('.lex-back')
    page.wait_for_selector('#global-query')
    assert page.input_value('#global-query')=='gym'
    page.fill('#global-query','verbes émotions')
    assert page.locator('.find-result').count()==1
    page.click('.find-result')
    page.wait_for_selector('.lex-filter')
    assert page.locator('.lex-results details').count()>=3
    count=page.locator('.lex-results details').count()
    if not page.is_visible('.recall-launch'):page.click('.lex-drills > summary')
    page.click('.recall-launch')
    assert page.get_attribute('.recall progress','max')==str(min(count,5))
    page.click('.recall header button')
    page.click('.lex-filter')
    assert page.locator('.lex-results details').count()>=28
    page.click('.lex-toggle')
    page.fill('#lex-query','verbes')
    assert page.locator('.lex-results details').count()>=3
    count=page.locator('.lex-results details').count()
    if not page.is_visible('.recall-launch'):page.click('.lex-drills > summary')
    page.click('.recall-launch')
    assert page.get_attribute('.recall progress','max')==str(min(count,5))
    page.click('.recall header button')
    page.fill('#lex-query','')
    assert page.locator('.lex-results details').count()>=28
    page.click('.lex-back')
    page.wait_for_selector('#global-query')
    assert page.input_value('#global-query')=='verbes émotions'
    page.fill('#global-query','haltère')
    page.click('.find-result')
    assert 'la mancuerna' in page.inner_text('.lex-results details[open]')
    page.click('.lex-back')
    page.wait_for_selector('#global-query')
    page.fill('#global-query','je voudrais')
    page.click('.find-lexicon')
    assert page.input_value('#lex-query')=='je voudrais'
    assert page.locator('.lex-results details').count()>0


def search_navigation(page,url):
    page.goto(url)
    page.click('.search-home')
    def first(query):
        page.fill('#global-query',query)
        page.locator('.find-result').first.click()
    first('jim')
    assert page.input_value('.set-pick')=='2'
    page.click('[data-mode=phrases]')
    page.fill('#variant','entren')
    page.click('a[data-v=search]')
    page.fill('#global-query','yo hago')
    page.click('.find-result[data-kind=verb]')
    assert page.inner_text('.verb-sheet tr[aria-current] td') == 'hago'
    page.go_back()
    page.wait_for_selector('.verb-sheet',state='hidden')
    page.click('#search-back')
    assert page.input_value('#variant')=='entren'
    page.click('a[aria-label="Retour aux résultats"]')
    assert page.input_value('#global-query') == 'jim'
    first('irregular verbs')
    assert page.get_attribute('#drill .families button:last-child','aria-pressed')=='true'
    page.click('#drill form button')
    page.wait_for_function('history.state.layer===undefined')
    first('phrases salsa')
    page.wait_for_selector('#variant')
    assert page.get_attribute('#v-contexts','data-place')=='salsa'
    page.click('a[aria-label="Retour aux résultats"]')
    page.wait_for_selector('#global-query')
    first('dialogue gym')
    assert 'Camila' in page.inner_text('.dialogue h2')
    page.click('.dialogue [aria-label="Quitter le dialogue"]')
    page.click('a[aria-label="Retour aux résultats"]')
    page.wait_for_selector('#global-query')
    first('expression')
    page.wait_for_selector('.free-launch')
    assert page.locator('.lex-results details').count()>0
    page.click('.lex-back')
    page.wait_for_selector('#global-query')
    first('body parts')
    assert 'Parties du corps' in page.inner_text('.subject-home header')
    page.click('.lobby-all')
    page.click('.lobby-book')
    check_body_book(page)
    page.click('.tier-book header [aria-label=Fermer]')
    page.click('.subject-home header [aria-label=Fermer]')
    page.wait_for_selector('#global-query')
    first('el jaguar')
    assert 'jaguar' in page.inner_text('.lex-results details[open]')
    page.click('.lex-back')
    page.wait_for_selector('#global-query')
    first('birds')
    check_bird_book(page)
    page.click('.lex-back')
    page.wait_for_selector('#global-query')
    first('running')
    assert 'Course à pied' in page.inner_text('.subject-home header')
    page.click('.lobby-all')
    page.click('.lobby-book')
    assert page.locator('.tier-sections details').count() >= 59
    page.click('.tier-book header [aria-label=Fermer]')
    page.click('.subject-home header [aria-label=Fermer]')
    page.click('a[data-v=lexicon]')
    page.wait_for_selector('.lex-categories')
    assert page.locator('.lex-section').count()==10
    page.click('.lex-toggle')
    page.fill('#lex-query','Jim')
    page.click('.lex-global')
    page.wait_for_selector('#global-query')
    assert page.input_value('#global-query')=='Jim'
    page.click('#search-back')
    page.wait_for_selector('#lex-query')
    assert page.input_value('#lex-query')=='Jim'
    page.fill('#lex-query','')
    page.click('[data-collection=course]')
    if not page.is_visible('.lex-quiz-start'):
        page.click('.lex-drills > summary')
    page.click('.lex-quiz-start')
    page.wait_for_selector('.lex-quiz[open]')


def exit_subject(page):
    if page.is_visible('.word-home[open]'):
        page.click('.word-home[open] header [aria-label=Fermer]')
        return
    # Back now returns to the current unit first, including from search.
    if page.evaluate("Array.from(document.querySelectorAll('dialog[open]')).at(-1)?.classList.contains('subject-home') || false"):
        page.locator('.subject-home[open] header [aria-label=Fermer]').last.click()

def result_options(page):
    if page.is_visible('.round-summary .other-actions:not([open]) summary'):
        page.click('.round-summary .other-actions summary')


def enter_dialogue(page):
    page.wait_for_selector('.dialogue-prep .prep-skip:visible,.exchange-input:visible,.exchange-choices-toggle:visible')
    if page.is_visible('.dialogue-prep .prep-skip'):
        assert not page.is_visible('.exchange-input')
        page.click('.dialogue-prep .prep-skip')

def subject_mode(page, mode):
    page.locator('.subject-home[open] .lobby-modes').last.click()
    target = '.subject-advanced' if mode == 'advanced' else f'[data-mode="{mode}"]'
    page.locator('.subject-modes ' + target).last.click()
    if mode not in ('advanced','mix'):
        page.click('.subject-modes .run-formats')


def choose_scenario(page, scene=None):
    target = f'[data-scenario="{scene}"]' if scene else '.scenario-entry.suggested'
    page.click('dialog.scenario-list ' + target)
    enter_dialogue(page)
    page.wait_for_selector('.free-round .scene-title')


def flow_mode(page, mode, scene=None):
    page.click('.free-round .flow-compose')
    for box in page.locator('.free-round .flow-options input:visible').all():
        if box.is_checked():box.uncheck()
    page.check(f'.free-round .flow-options input[value="{mode}"]')
    page.click('.free-round .apply-modes')
    if mode=='talk':
        choose_scenario(page, scene)
    page.wait_for_selector(f'.free-round section[data-task="{mode}"]')


def flow_phrase(page, pack='run'):
    finish_preview(page)
    # Match both halves of the blank, even when the model is hidden in full mode.
    row = page.evaluate("""async id => {
        const {examples, variations} = await import('./js/free-engine.js');
        const panel = document.querySelector('.free-round section[data-task]');
        const fr = panel.querySelector('h2').textContent;
        const line = panel.querySelector('.free-line').textContent;
        return examples(id).concat(variations(id)).find(x =>
            x.fr===fr && x.before+'___'+x.after===line);
    }""", pack)
    assert row, (pack, page.inner_text('.free-round h2'))
    return row


def free_practice(page, url):
    mock_speech(page)
    # This fixture checks the ten-question boundary on a pre-upgrade save.
    page.add_init_script("""if(!localStorage.getItem('ruleta.v1'))
        localStorage.setItem('ruleta.v1',JSON.stringify({settings:{spins:10}}))""")
    page.goto(url)
    page.evaluate('navigator.serviceWorker.register("sw.js").then(()=>true)')
    page.wait_for_function('navigator.serviceWorker.controller !== null',timeout=90000)
    page.context.set_offline(True)
    page.reload()
    for pack, verb in [('run','buscar'), ('feel','sentir'), ('coffee','pedir')]:
        page.click(f'#free-topics [data-free="{pack}"]')
        subject_mode(page,'mix')
        flow_mode(page, 'gap')
        initial = flow_phrase(page, pack)
        page.click('.free-round .flow-book')
        assert page.locator('.free-book details').count() >= (59 if pack=='run' else 30)
        page.click('.free-book header button:not(.quick-gear)')
        assert flow_phrase(page, pack)['es'] == initial['es']

        # The filter should affect the next question, never the in-progress one.
        page.click('.free-round .quick-gear')
        page.click('#quick-settings .mode-drawer > summary')
        practice_filter(page,'flowTense','pret')
        practice_filter(page,'flowInf',verb)
        page.click('#quick-settings header button')
        assert flow_phrase(page, pack)['es'] == initial['es']
        for turn in range(10 if pack=='run' else 5):
            row = flow_phrase(page, pack)
            if turn==1:
                assert (row['tense'], row['inf']) == ('pret', verb)
                page.click('.free-grammar .verb-button')
                page.click('.verb-next')
                page.click('.verb-close')
                page.click('.free-grammar button:last-child')
                for _ in range(3):
                    page.fill('.mini-lesson input', 'test')
                    page.click('.mini-lesson .quiz-next')
                    page.click('.mini-lesson .quiz-next')
                assert flow_phrase(page, pack)['es'] == row['es']
                page.click('.free-round .flow-clear')
            choices = page.locator('.free-round .quiz-choices button')
            assert choices.count() == 4
            page.locator('.free-round .quiz-choices').get_by_text(row['answer'], exact=True).click()
            page.wait_for_selector('.free-round .quiz-panel strong')
            assert row['reply'] in page.inner_text('.free-round .quiz-panel')
            page.click('.free-round .quiz-next')
            if turn==9:
                assert '10 / 10' in page.inner_text('.round-result')
                assert 'XP' in page.inner_text('.round-result')
                assert page.locator('.round-stars span').count()==3
                assert page.is_hidden('.round-summary .advance-pause')
                assert 'Inviter à courir' in page.inner_text('.round-summary .quiz-next')
                page.locator('.round-summary').get_by_text('Continuer',exact=True).click()
            finish_preview(page)
            page.wait_for_selector('.free-round .quiz-choices button')
            assert page.is_hidden('.round-summary')
        assert not page.evaluate('document.documentElement.scrollWidth>innerWidth')
        page.click('.free-round header button:not(.quick-gear)')
        exit_subject(page)

    # Only the five unaided recalls should make these exact cards Sprint-ready.
    page.click('#free-topics [data-free=run]')
    subject_mode(page,'mix')
    flow_mode(page, 'words')
    answers = page.evaluate("""async()=>{
        const {wordCue} = await import('./js/word-cue.js');
        const {items} = (await import('./js/free-data.js')).packs.find(p=>p.id==='run');
        return Object.fromEntries(items.map(c=>[wordCue(c).prompt,c.es]));
    }""")
    assert answers['tous les dimanches'] == 'los domingos'
    studied = set()
    # Assisted choices can be repeated before the fifth distinct card.
    for _ in range(10):
        fr = page.inner_text('.free-round h2')
        studied.add(fr)
        finish_preview(page)
        page.locator('.free-round .quiz-choices').get_by_text(answers[fr], exact=True).click()
        if len(studied) == 5:
            break
        page.click('.free-round .quiz-next')
    assert len(studied)==5
    page.click('.free-round .flow-sprint')
    page.wait_for_selector('.sprint-warmup')
    page.click('.sprint header button:not(.quick-gear)')
    page.click('.free-round .flow-memory')
    for _ in range(5):
        page.wait_for_selector('.free-round section[data-task=recall] .free-say input')
        fr = page.inner_text('.free-round h2')
        studied.remove(fr)
        page.fill('.free-say input', answers[fr])
        page.click('.free-say [type=submit]')
        page.wait_for_selector('.free-round .quiz-panel')
        page.click('.free-round .quiz-next')
    page.click('.free-round .flow-sprint')
    page.wait_for_selector('.sprint-short')
    page.click('.sprint header button:not(.quick-gear)')
    page.click('.free-round header button:not(.quick-gear)')
    exit_subject(page)
    page.goto(url+'#situations/gym')
    for turn in range(5):
        answer=page.evaluate("""async()=> (await import('./js/catalog.js')).places[3]
            .rounds[document.querySelector('.set-pick').value].items
            .find(i=>i.fr===document.querySelector('.ctx-prompt h2').textContent).es""")
        finish_preview(page,'#v-contexts')
        page.locator('.ctx-choices').get_by_text(answer,exact=True).click()
        if turn<4: page.click('.ctx-go')
    page.wait_for_selector('.gym-lift')


def mock_speech(page):
    # Model transcription and playback without using the host microphone.
    page.add_init_script("""window.said=[];
        speechSynthesis.speak = u=>said.push(u.text);
        window.SpeechRecognition=class {
            start(){window.rec=this}
            abort(){window.rec=null}
        }""")


def continuous_modes(page, url):
    mock_speech(page)
    page.set_viewport_size({'width':320, 'height':640})
    # This fixture checks the ten-question boundary on a pre-upgrade save.
    page.add_init_script("""if(!localStorage.getItem('ruleta.v1'))
        localStorage.setItem('ruleta.v1',JSON.stringify({settings:{spins:10}}))""")
    page.goto(url)
    page.click('#free-topics [data-free=run]')
    subject_mode(page,'mix')
    assert page.input_value('.free-round select[data-flow-mode]') == 'mix'
    page.wait_for_selector('.free-round section[data-task=words] .new-cue')
    for control in ['.flow-compose', '.flow-book', '.flow-sprint']:
        box = page.locator('.free-round ' + control).bounding_box()
        assert min(box['width'], box['height']) >= 44, (control, box)
    # Recognize a group, retrieve it, then use it in different sentences.
    words = {}
    for _ in range(4):
        fr = page.inner_text('.free-round h2')
        word = finish_preview(page,required=True)
        words[fr] = word
        page.locator('.free-round .quiz-choices').get_by_text(word, exact=True).click()
        page.click('.free-round .quiz-next')
    assert len(words)==4
    for _ in range(4):
        page.wait_for_selector('.free-round section[data-task=recall] .free-say input')
        page.fill('.free-say input', words[page.inner_text('.free-round h2')])
        page.click('.free-say [type=submit]')
        page.wait_for_selector('.free-round .quiz-panel')
        page.click('.free-round .quiz-next')
    gaps = {}
    for turn in range(4):
        page.wait_for_selector('.free-round section[data-task=gap] .free-line')
        gap = flow_phrase(page)
        assert gap['headword'] in words.values()
        gaps[gap['headword']] = gap['es']
        page.locator('.free-round .quiz-choices').get_by_text(gap['answer'], exact=True).click()
        page.click('.free-round .quiz-next')
        if turn==1:
            assert '10 / 10' in page.inner_text('.round-result')
            assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).xp")==38
            page.locator('.round-summary').get_by_text('Continuer',exact=True).click()
    assert len(gaps)==4
    page.wait_for_selector('.free-round section[data-task=full] .free-say input')
    full = flow_phrase(page)
    assert full['es'] != gaps[full['headword']]
    page.fill('.free-say input', full['es'])
    page.click('.free-say [type=submit]')
    page.wait_for_selector('.free-round .free-line.correct')
    assert page.input_value('.free-round select[data-flow-mode]') == 'mix'

    # Optional profile fields are local and survive reopening the practice sheet.
    page.click('.free-round .quick-gear')
    page.click('#quick-settings .mode-drawer > summary')
    page.click('#quick-settings .flow-profile summary')
    page.fill('#quick-settings [name=flowName]', 'Léa')
    page.fill('#quick-settings [name=flowCity]', 'Cali')
    page.click('#quick-settings header button')
    page.wait_for_selector('#quick-settings',state='detached')
    page.reload()
    page.click('#free-topics [data-free=run]')
    subject_mode(page,'mix')
    page.click('.free-round .quick-gear')
    assert page.input_value('#quick-settings [name=flowName]') == 'Léa'
    assert page.input_value('#quick-settings [name=flowCity]') == 'Cali'
    page.click('#quick-settings header button')
    page.wait_for_selector('#quick-settings',state='detached')
    flow_mode(page, 'talk', 'run-chapter-0')

    # Grammar lookup preserves the current draft without reopening the mic.
    prompt = '.exchange-current .exchange-prompt'
    assert page.is_hidden(prompt)
    draft = 'Tengo una idea'
    page.fill('.exchange-input', draft)
    page.click('.exchange-grammar button')
    page.click('.verb-sheet .verb-close')
    assert page.input_value('.exchange-input') == draft
    assert not page.evaluate('!!window.rec')
    assert page.locator('.free-round').evaluate('el=>el.scrollWidth<=el.clientWidth')

    def choose_line(fragment):
        page.click('.exchange-choices-toggle')
        option = page.locator('.exchange-options button span', has_text=fragment).first
        es = option.inner_text()
        option.click()
        return es

    page.fill('.exchange-input', '¿Te animas a correr el domingo?')
    page.click('.exchange-submit')
    assert any(text in page.inner_text(prompt) for text in ('cansada', 'seis minutos'))
    # An unrecognized phrase has no effect on the plan until the learner chooses.
    page.fill('.exchange-input', 'Vale, corramos sin prisa.')
    page.click('.exchange-submit')
    assert page.inner_text('.exchange-submit') == 'Comparer'
    page.click('.exchange-submit')
    assert any(text in page.inner_text(prompt) for text in ('cansada', 'seis minutos'))
    pace = page.inner_text('.exchange-intents .exchange-reference span').split('vamos ')[-1].rstrip('.')
    # Editing the draft restores the same button. With no second tap the
    # comparison opens on its own, keeping the intended pace uncommitted.
    page.fill('.exchange-input', 'Vale, vamos tranquilos.')
    assert page.get_attribute('.exchange-submit','aria-label')=='Envoyer'
    page.click('.exchange-submit')
    page.wait_for_selector('.exchange-intents .exchange-continue')
    assert any(text in page.inner_text(prompt) for text in ('cansada', 'seis minutos'))
    page.click('.exchange-intents .exchange-continue')
    choose_line('¿Nos vemos')
    assert 'el domingo' in page.inner_text(prompt)
    place = choose_line('Mejor nos vemos').removeprefix('Mejor nos vemos ').rstrip('.')
    reply = page.inner_text('.exchange-current .exchange-reply')
    assert 'el domingo' in reply and place in reply and pace.replace('tu ritmo','mi ritmo') in reply
    assert page.is_hidden('.round-summary')
    page.click('.exchange-next')
    assert 'Dialogue terminé' in page.inner_text('.round-summary')
    assert page.is_hidden('.round-summary .advance-pause')
    assert page.is_hidden('.exchange-input')
    result_options(page)
    page.locator('.round-summary').get_by_text('Autre dialogue',exact=True).click()
    choose_scenario(page,'run-chapter-0')
    page.wait_for_selector('.exchange[data-turn="1"] .exchange-input')
    assert page.is_visible(prompt)
    assert page.is_hidden('.exchange-earlier')
    assert page.evaluate("JSON.parse(localStorage.getItem('ruleta.v1')).flowSkills['talk|run'].self") == 1
    choose_line('Ese día no puedo')
    assert 'Qué día' in page.inner_text(prompt)
    page.click('.free-round header button:not(.quick-gear)')
    exit_subject(page)


def voice_phrases(page, url):
    mock_speech(page)
    # Switching a gap to full production marks the line assisted. Use the
    # stable verb example for this dictation test. A displayed article
    # deliberately creates no lapse (covered separately in precision).
    page.add_init_script("Math.random=()=>0.35")
    page.goto(url)
    page.click('#app-search')
    page.fill('#global-query','générateur')
    page.click('.find-result[data-kind=free]')
    assert page.input_value('.free-round select[data-flow-mode]') == 'mix'
    flow_mode(page, 'gap')
    row = flow_phrase(page)
    page.wait_for_function('!!window.rec')
    page.evaluate("a=>rec.onresult({results:[[{transcript:'Euh… '+a}]]})",row['es'])
    page.wait_for_selector('.free-round .free-line.correct')
    assert page.evaluate('said.slice(-2)')==[row['es'],row['reply']]
    page.click('.free-round .quiz-next')
    row = flow_phrase(page)
    for mode in ('full', 'gap', 'full'):
        flow_mode(page, mode)
        assert flow_phrase(page)['es'] == row['es']
        assert page.is_hidden('.free-round .free-line') == (mode=='full')
    page.wait_for_function('!!window.rec')
    page.click('.free-round .quick-gear')
    assert not page.evaluate('!!window.rec')
    page.click('#quick-settings .pref-toggle[aria-controls=prefs-voice]')
    page.wait_for_selector('#quick-settings [data-group=voice]')
    page.click('#quick-settings header button')
    page.wait_for_selector('#quick-settings',state='detached')
    assert not page.evaluate('!!window.rec')
    assert page.inner_text('.free-round h2')==row['fr']
    page.click('.free-say .voice-input button')
    # A doubled letter is highlighted and saved only after confirmation.
    attempt=row['before']+row['answer'][0]+row['answer']+row['after']
    page.evaluate("a=>rec.onresult({results:[[{transcript:a}]]})",attempt)
    assert page.input_value('.free-say input')==attempt
    assert not page.evaluate("JSON.parse(localStorage['ruleta.v1']).repairs?.length")
    page.click('.free-say [type=submit]')
    page.wait_for_selector('.free-round .correction[data-status=close]')
    assert page.inner_text('.free-round .correction .target')==row['es']
    page.click('.free-round header button:not(.quick-gear)')
    exit_subject(page)
    page.click('#search-back')
    page.click('a[data-v=errors]')
    page.wait_for_selector('#weak-phrases .review-play')
    page.reload()
    page.click('#weak-phrases .review-play')
    page.wait_for_function('!!window.rec')
    assert '___' in page.inner_text('.recall h2')
    assert_repair_translation(page,row['fr'])
    target=page.evaluate("JSON.parse(localStorage.getItem('ruleta.v1')).repairs[0].target")
    assert target==row['answer'].split()[0]
    page.evaluate("a=>rec.onresult({results:[[{transcript:a}]]})",target)
    page.wait_for_selector('.recall .quiz-panel')
    page.click('.recall header button:not(.quick-gear)')
    page.wait_for_selector('#weak-phrases',state='hidden')
    page.click('a[data-v=home]')
    guided_routes(page)
    page.click('#course-book')
    previous=page.inner_text('.verb-sample span')
    page.click('.verb-next')
    assert previous!=page.inner_text('.verb-sample span')
    assert page.evaluate('said.at(-1)')==page.inner_text('.verb-sample b')
    page.locator('.verb-sample b').tap(position={'x':5,'y':9})
    page.wait_for_selector('.word-gloss')
    assert not page.evaluate('document.documentElement.scrollWidth>innerWidth')



def progression(page, url):
    mock_speech(page)
    page.set_viewport_size({'width':360,'height':760})
    page.goto(url)
    answer=page.evaluate("""async()=>{
        const {load,save,today}=await import('./js/store.js');
        const {progression}=await import('./js/levels.js');
        const {packs}=await import('./js/free-data.js');
        const {recordWord}=await import('./js/review.js');
        const st=load(), p=progression(packs[0],st), cards=p.scope().cards.slice();
        const last=cards.pop();
        for(const c of cards) {
            recordWord(st,c,'recalled');
            p.record({type:'recall',targets:[c],outcome:'right',day:today()});
        }
        recordWord(st,last,'seen');
        save(st);
        return last;
    }""")
    page.reload()
    home='#free-topics [data-free=run]'
    page.click(home)
    subject_mode(page,'mix')
    assert page.input_value('.flow-level')=='1'
    flow_mode(page,'recall')
    assert page.inner_text('.free-round h2')==answer['fr']
    page.fill('.free-say input',answer['es'])
    page.click('.free-say [type=submit]')
    page.wait_for_selector('.level-won.medal-moment[data-medal="1"]')
    # The award is permanent. Finish this pass at its original difficulty.
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).topicProgress.run.earned===1")
    assert page.input_value('.flow-level')=='1'
    page.click('.free-round header button:not(.quick-gear)')
    exit_subject(page)
    page.wait_for_selector('.free-round',state='detached')
    assert 'Niveau 2' in page.get_attribute(home,'aria-description')
    assert not page.locator('.topic-level').count()
    page.reload()
    page.click(home)
    subject_mode(page,'mix')
    assert page.input_value('.flow-level')=='2'
    page.click('.flow-detail summary')
    page.wait_for_selector('.level-sheet .level-counts')
    assert '21 / 41' in page.inner_text('.level-sheet')
    assert '0 / 3 jours' in page.inner_text('.level-sheet')
    page.click('.flow-detail summary')
    page.click('.flow-sprint')
    page.click('.sprint-short:not(.sprint-continuous)')
    correct = sprint_answer(page, "(await import('./js/free-data.js')).packs[0].items")
    options = page.locator('.sprint .quiz-choices button')
    next(b for b in options.all() if b.inner_text()!=correct).click()
    page.click('.sprint header button:not(.quick-gear)')
    page.wait_for_selector('.sprint',state='detached')
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).topicProgress.run.stages[1].scores.sprint.length") == 1
    page.click('.flow-detail summary')
    page.select_option('.flow-level','3')
    flow_mode(page,'talk','run-chapter-2')
    # Compare, correct the misunderstanding and share a result.
    page.click('.exchange-choices-toggle')
    choice=page.locator('.exchange-options button span').first
    result=choice.inner_text().removeprefix('¿Comparamos ').removesuffix('?')
    choice.click()
    page.fill('.exchange-input',f'No, dije {result}.')
    page.click('.exchange-submit')
    page.click('.exchange-choices-toggle')
    page.locator('.exchange-options button').first.click()
    page.click('.exchange-local summary')
    assert 'Neutre' in page.inner_text('.exchange-local')
    page.click('.flow-detail summary')
    page.select_option('.flow-level','0')
    assert page.input_value('.flow-level')=='0'
    page.click('.flow-book')
    assert page.locator('.free-book h3').count()==3
    assert page.locator('.free-book h4').count()==2
    page.click('.free-book .book-filter')
    assert page.locator('.free-book details:visible').count()==1
    assert page.inner_text('.free-book details:visible b')==correct
    page.click('.free-book .book-filter')
    page.locator('.free-book .book-extra').first.click()
    page.wait_for_selector('dialog[aria-label="Rappel de vocabulaire"]')
    page.click('dialog[aria-label="Rappel de vocabulaire"] header button:not(.quick-gear)')
    page.click('.free-book header button:not(.quick-gear)')
    page.reload()
    page.click(home)
    subject_mode(page,'mix')
    # A temporary exploration of all tiers leaves the earned level intact.
    assert page.input_value('.flow-level')=='2'
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).topicProgress.run.earned")==1


def impulso(page, url):
    mock_speech(page)
    page.set_viewport_size({'width':360,'height':740})
    page.goto(url)
    page.wait_for_selector('#free-topics [data-free=run]')
    assert page.locator('#free-topics [data-free]').count()>=30
    page.click('#free-topics [data-free=theme-21]')
    subject_mode(page,'mix')
    page.wait_for_selector('.free-round .new-cue')
    assert page.locator('.flow-mode option').count()==7
    page.click('.free-round .quick-gear')
    assert page.input_value('#quick-settings [data-k=advanceSeconds]')=='3'
    page.click('#quick-settings .mode-drawer > summary')
    page.select_option('#quick-settings [name=flowPace]','2')
    page.click('#quick-settings header button')
    page.wait_for_selector('#quick-settings',state='detached')
    target=finish_preview(page,required=True)
    options=page.locator('.free-round .quiz-choices button')
    wrong=next(c for c in options.all_inner_texts() if c!=target)
    page.locator('.free-round .quiz-choices').get_by_text(wrong, exact=True).click()
    assert page.inner_text('.choice-miss s')==wrong
    page.click('.advance-pause')
    page.wait_for_timeout(3100)
    assert page.is_visible('.choice-miss')
    page.click('.advance-pause')
    page.wait_for_selector('.free-round .study-ready, .free-round .quiz-choices button')
    finish_preview(page)
    page.wait_for_selector('.free-round .quiz-choices button')
    page.click('.free-round header button:not(.quick-gear)')
    exit_subject(page)
    page.click('a[data-v=errors]')
    assert page.inner_text('#weak-words .review-count')=='1'
    page.click('#weak-words summary')
    assert page.inner_text('#weak-words li b')==target
    page.click('#weak-words button')
    page.locator('.free-round .quiz-choices').get_by_text(target,exact=True).click()
    page.click('.free-round .quiz-next')
    page.fill('.free-say input',target)
    page.click('.free-say button[type=submit]')
    page.click('.free-round header button:not(.quick-gear)')
    page.wait_for_selector('#weak-words', state='hidden')
    assert page.is_hidden('#btn-review2')
    page.goto(url+'#accueil')
    page.reload()
    page.wait_for_selector('#free-topics [data-free=theme-21]')
    assert page.locator('#free-topics [data-free]').first.get_attribute('data-free')=='theme-21'
    page.click('#free-topics [data-free=theme-21]')
    subject_mode(page,'mix')
    page.click('.free-round .quick-gear')
    assert page.input_value('#quick-settings [name=flowPace]')=='2'
    page.click('.pref-toggle[aria-controls=prefs-voice]:visible')
    page.select_option('#quick-settings [data-k=advanceSeconds]','0')
    page.click('#quick-settings header button')
    page.click('.free-round .flow-book')
    assert page.locator('.free-book summary').count()>=8
    page.click('.free-book header button:not(.quick-gear)')
    flow_mode(page,'words')
    finish_preview(page)
    page.locator('.free-round .quiz-choices button').first.click()
    assert page.is_hidden('.advance-pause')
    page.click('.free-round header button:not(.quick-gear)')
    exit_subject(page)
    page.goto(url+'#situations/gym')
    page.click('[data-mode=phrases]')
    practice_filter(page,'tense-pick','irA')
    cue=page.inner_text('.context-fr')
    page.click('.context-skip')
    page.click('a[data-v=errors]')
    page.click('#weak-forms summary')
    page.wait_for_selector('#weak li')
    assert 'entrenar' in page.inner_text('#weak') and 'futur proche' in page.inner_text('#weak'),page.inner_text('#weak')



def mosaico(page,url):
    mock_speech(page)
    page.set_viewport_size({'width':360,'height':780})
    page.goto(url)
    page.click('#free-topics .topic-heading button')
    page.wait_for_function("""() => document.querySelectorAll('#free-topics img').length>=33 && [...document.querySelectorAll('#free-topics img')].every(i=>i.naturalWidth>0)""")
    headings=page.locator('#free-topics .topic-strip h3').all_text_contents()
    assert len(headings)==11
    assert headings[-4:]==['Au quotidien','Études et vie pratique','Loisirs et société','Thèmes croisés']
    page.click('#free-topics [data-free=theme-7]')
    subject_mode(page,'advanced')
    practice_filter(page,'ending','-IR',root='.topic-hub')
    practice_filter(page,'pattern','irregular',root='.topic-hub')
    subset=page.locator('.topic-word summary b').all_text_contents()
    assert 'salir' in subset and 'vivir' not in subset and 'tener' not in subset
    page.click('.topic-mix')
    page.click('.flow-book')
    assert sorted(page.locator('.free-book summary b').all_text_contents())==sorted(subset)
    page.locator('.free-book .word-known').first.click()
    assert page.locator('.free-book details[open]').count()==0
    assert page.locator('.free-book .word-known[aria-pressed=true]').count()==1
    page.click('.free-book header button:not(.quick-gear)')
    page.click('.free-round header button:not(.quick-gear)')
    exit_subject(page)
    assert page.input_value('.topic-hub [data-verb-filter=ending]')=='-IR'
    assert page.locator('.topic-word summary b').all_text_contents()==subset
    page.reload()
    page.click('a[data-v=lexicon]')
    page.click('.lex-section[data-section="6"]')
    page.click('.lex-topic[data-group="7"]')
    assert page.locator('.lex-results .word-known[aria-pressed=true]').count()==1
    page.click('.library-filter')
    practice_filter(page,'ending','-ER',root='#v-lexicon')
    practice_filter(page,'pattern','irregular',root='#v-lexicon')
    practice_filter(page,'tense','fut',root='#v-lexicon')
    verbs=page.locator('.lex-results summary b').all_text_contents()
    assert 'tener' in verbs and 'comer' not in verbs and all(v.endswith('er') for v in verbs)
    page.locator('.lex-results summary .verb-button').first.click()
    page.wait_for_selector('dialog[data-tense=fut]')
    for index in [16,18]:
        page.goto(url)
        page.click(f'#free-topics [data-free=theme-{index}]')
        subject_mode(page,'mix')
        page.wait_for_selector('.free-round .flow-book')
        flow_mode(page,'gap')
        page.wait_for_selector('.free-round section[data-task="gap"] .free-line')
        assert page.locator('.flow-mode option').count()==7
        flow_mode(page,'full')
        page.reload()


def encuentro(page, url):
    mock_speech(page)
    page.set_viewport_size({'width':360,'height':780})
    page.goto(url)
    page.click('#app-search')
    page.fill('#global-query','conversation gym')
    page.locator('.find-result[data-kind=free]').first.click()
    choose_scenario(page)
    enter_dialogue(page)
    page.wait_for_selector('.exchange-input')
    before=page.evaluate("JSON.parse(localStorage['ruleta.v1']).xp")
    page.fill('.exchange-input','Me tengo que ir, gracias.')
    page.click('.exchange-submit')
    page.wait_for_selector('.exchange-goodbye')
    page.click('.exchange-leave-next')
    enter_dialogue(page)
    page.wait_for_selector('.exchange-input')
    assert before==page.evaluate("JSON.parse(localStorage['ruleta.v1']).xp")
    assert page.evaluate("!JSON.parse(localStorage['ruleta.v1']).flowSkills?.['talk|theme-18']")
    for turn in range(5):
        if page.is_visible('.exchange-next'): break
        page.click('.exchange-choices-toggle')
        page.locator('.exchange-options button').first.click()
    page.click('.exchange-next')
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).flowSkills['talk|theme-18'].help===1")
    assert 'Avec aide' in page.inner_text('.round-summary')
    result_options(page)
    assert 'Nouveaux mots' in page.inner_text('.round-summary')
    assert 'Suite · ' in page.inner_text('.round-summary')
    assert page.is_hidden('.round-summary .advance-pause')
    result_options(page)
    page.locator('.round-summary').get_by_text('Autre dialogue',exact=True).click()
    choose_scenario(page)
    page.click('.exchange-leave')
    page.locator('.exchange-farewells button').first.click()
    page.click('.exchange-leave-end')
    page.wait_for_selector('.free-round',state='detached')
    page.goto(url+'#accueil')
    page.click('#free-topics [data-free=theme-17]')
    subject_mode(page,'mix')
    flow_mode(page,'talk')
    page.click('.flow-detail summary')
    page.select_option('.flow-level','3')
    enter_dialogue(page)
    page.wait_for_selector('.exchange-input')
    page.click('.exchange-choices-toggle')
    assert page.locator('.exchange-options button').count()>=2
    assert page.locator('.free-round').evaluate('el=>el.scrollWidth<=el.clientWidth')


def subject_connections(page,url):
    page.goto(url)
    page.click('[data-free=run]')
    home=page.locator('.subject-home[open]')
    gym=home.locator('[data-relation=contexts] [data-link-id="theme-18"]')
    gym.click()
    assert home.locator('[data-link-id=run]').is_visible()
    page.click('.lobby-book')
    page.locator('.book-links').get_by_role('button',name='Parties du corps',exact=True).click()
    assert '4 mots' in page.inner_text('.book-subset')
    page.click('.book-subset')
    page.wait_for_selector('.free-round .flow-compose')
    page.click('.free-round header button[aria-label=Fermer]')
    exit_subject(page)
    page.wait_for_selector('.book-subset:focus')
    page.click('.book-return')
    page.click('.tier-book header button[aria-label=Fermer]')
    body=home.locator('[data-relation=categories] [data-link-id="theme-19"]')
    body.click()
    children=home.locator('[data-relation=children] button')
    assert children.count()>=2
    children.first.click()
    home.locator('[data-relation=parents] [data-link-id="theme-19"]').click()
    page.keyboard.press('Escape')
    assert body.evaluate('b=>b===document.activeElement')
    home.locator('.subject-back').click()
    assert gym.evaluate('b=>b===document.activeElement')
    gym.click()
    home.locator('[data-link-id=run]').click()
    assert home.locator('.subject-back').count()==0
    assert page.locator('dialog[open]').count()==1
    assert home.evaluate('el=>el.scrollWidth<=el.clientWidth')


def brujula(page,url):
    page.goto(url)
    page.click('#app-search')
    page.fill('#global-query','birds')
    page.locator('.find-result').first.click()
    page.wait_for_selector('.free-launch')
    check_bird_book(page)
    page.click('.free-launch')
    subject_mode(page,'advanced')
    page.wait_for_selector('.topic-talk')
    assert page.locator('.topic-hub').evaluate('el=>el.scrollWidth<=el.clientWidth')
    page.click('.topic-talk')
    enter_dialogue(page)
    page.fill('.exchange-input','Mi respuesta')
    page.click('.free-round .lookup-open')
    page.fill('#word-lookup input','treadmill')
    page.wait_for_selector('#word-lookup .word-origin')
    assert 'caminar' in page.inner_text('#word-lookup')
    page.click('#word-lookup .lookup-head button')
    assert page.input_value('.exchange-input')=='Mi respuesta'
    flow_mode(page,'words')
    finish_preview(page)
    assert page.locator('.free-round .quiz-choices button').count()==4
    page.click('.free-round .flow-book')
    page.click('.free-book .book-parent')
    subject_mode(page,'advanced')
    page.wait_for_selector('.topic-hub')
    assert page.locator('.topic-hub .topic-word').count()==20
    page.click('.topic-hub header [aria-label=Fermer]')
    exit_subject(page)
    page.wait_for_selector('.topic-hub',state='detached')
    exit_subject(page)
    page.click('.library-filter')
    page.locator('.topic-children button').get_by_text('Insectes').click()
    page.click('.free-launch')
    subject_mode(page,'advanced')
    page.click('.topic-phrases')
    finish_preview(page)
    # Three insects now share Bronze. Keep every choice inside this tier.
    page.wait_for_selector('.free-round .quiz-choices button')
    choices=page.locator('.free-round .quiz-choices button').all_text_contents()
    assert len(choices)==3 and {w.lower().split()[-1] for w in choices}=={'mariposa','mosca','mosquito'},choices
    assert any(insect in page.inner_text('.free-round').lower() for insect in ['papillon','mouche','moustique'])
    page.click('.free-round header [aria-label^=Fermer]')
    exit_subject(page)
    page.goto(url+'#accueil')
    page.click('#app-search')
    page.fill('#global-query','conversation durée')
    page.locator('.find-result').first.click()
    choose_scenario(page,'theme-26-duration-1')
    page.wait_for_selector('.exchange-input')
    page.click('.exchange-choices-toggle')
    assert page.locator('.exchange-options button').count()==2


def agil(page,url):
    mock_speech(page)
    page.goto(url+'#situations/gym')
    page.wait_for_selector('button[data-for=set-pick]')
    # Use a stable reviewed set. The order of its five cards is random.
    goal=page.locator('.set-pick option').filter(has_text='Repérer le matériel').first.get_attribute('value')
    practice_filter(page,'set-pick',goal)
    target=finish_preview(page,'#v-contexts',required=True)
    page.wait_for_function('!!window.rec')
    page.evaluate("""target=>{
      const part=(text,isFinal)=>Object.assign([{transcript:text}],{isFinal});
      const [first,...rest]=target.split(' ');
      window.gymRec=rec;
      window.firstPart=part(first,true);
      rec.onresult({results:[firstPart,part(rest.join(' '),false)]});
    }""",target)
    page.wait_for_timeout(850)
    assert not page.is_visible('.ctx-prompt .new-cue')
    assert page.is_visible('.ctx-choices button')
    assert page.evaluate('rec===gymRec')
    # The exact final result may advance as soon as automatic playback finishes.
    page.evaluate("""target=>{
      Object.defineProperty(speechSynthesis,'speaking',{configurable:true,value:true,writable:true});
      speechSynthesis.speaking=false;
      rec.onresult({resultIndex:1,results:[firstPart,Object.assign([{transcript:target.split(' ').slice(1).join(' ')}],{isFinal:true})]});
      speechSynthesis.speaking=true;
    }""",target)
    assert page.is_visible('.ctx-go[data-advance=spoken]')
    page.wait_for_timeout(170)
    assert page.is_visible('.ctx-go')
    page.evaluate("speechSynthesis.speaking=false")
    page.wait_for_selector('.ctx-prompt .new-cue',timeout=2600)
    next_word=finish_preview(page,'#v-contexts',required=True)
    assert target!=next_word
    page.wait_for_function('!!window.rec')
    assert page.evaluate('rec!==gymRec')
    # A tap still gets the usual time to read the example.
    page.locator('.ctx-choices').get_by_text(next_word,exact=True).click()
    page.wait_for_selector('.ctx-go.advance-next')
    assert not page.get_attribute('.ctx-go','data-advance')
    page.goto(url+'#accueil')
    page.click('#free-topics [data-free=theme-21]')
    subject_mode(page,'mix')
    word=finish_preview(page,required=True)
    page.wait_for_function('!!window.rec')
    page.evaluate("w=>rec.onresult({results:[Object.assign([{transcript:w}],{isFinal:true})]})",word)
    page.wait_for_function("w=>document.querySelector('.free-round .new-cue strong')?.innerText!==w && !!document.querySelector('.free-round .new-cue')",arg=word,timeout=2600)
    page.click('.free-round .quick-gear')
    page.click('.pref-toggle[aria-controls=prefs-voice]:visible')
    page.select_option('#quick-settings [data-k=advanceSeconds]','0')
    page.click('#quick-settings header button')
    page.wait_for_selector('#quick-settings',state='detached')
    word=finish_preview(page,required=True)
    page.wait_for_function('!!window.rec')
    page.evaluate("w=>rec.onresult({results:[Object.assign([{transcript:w}],{isFinal:true})]})",word)
    page.wait_for_selector('.free-round .quiz-next[data-advance=spoken]')
    assert not page.is_visible('.free-round .advance-pause')
    assert page.is_visible('.free-round .quiz-panel')


def sonidos(page, url):
    # Verify that a real clip ends before an answer can count. No mic access.
    page.add_init_script("""const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play=function() {
        if (this.src.includes('/sounds/rr/')) window.lastModel=this.src;
        return play.call(this);
      }""")
    page.goto(url+'#lexique')
    page.click('.lex-extras > summary')
    page.click('.sound-entry')
    page.locator('.sound-models button').last.click()
    assert page.evaluate("lastModel.endsWith('/arra.wav')")
    # Reduced motion still permits deliberately stepping through the gesture.
    slider=page.locator('.gesture-controls input')
    assert slider.input_value()=='50'
    for value,phase in [(0,'Voyelle'),(25,'Contact'),(38,'Vibration'),(50,'Contact')]:
        slider.fill(str(value))
        assert page.inner_text('.gesture-caption span')==phase
    assert page.locator('.mouth').evaluate('''svg=>[...svg.querySelectorAll("text")].every(el=>{
        const {x,width}=el.getBBox();
        return x>=0 && x+width<=svg.viewBox.baseVal.width;
    })''')
    page.click('.sound-next')
    assert 'perro' in page.inner_text('.sound-cue')
    page.locator('.sound-pairs button').last.click()
    assert 'El carro es caro.' in page.inner_text('.sound-example')
    page.click('.sound-next')
    for i in range(4):
        page.wait_for_selector('.sound-answers button:enabled')
        correct=int(page.evaluate("lastModel.endsWith('/arra.wav')"))
        page.locator('.sound-answers button').nth(1-correct if i==0 else correct).click()
        assert page.locator('.sound-answers button:enabled').count()==0
        if i==0:
            assert 'C’était le' in page.inner_text('.sound-result.retry')
            page.click('.sound-listen')
            assert page.locator('.sound-answers button:enabled').count()==0
        page.click('.sound-next')
    assert '3 / 4' in page.inner_text('.sound-task')
    page.click('.sound-close')
    page.click('#tabs [data-v=home]')
    page.click('#app-search')
    page.fill('#global-query','prononciation')
    page.click('[data-kind=sounds]')
    page.wait_for_selector('.sound-lab[open]')
    page.go_back()
    page.wait_for_selector('.sound-lab',state='detached')
    assert page.input_value('#global-query')=='prononciation'


def rituales(page,url):
    # Real decoded samples and audio output clock. No device microphone.
    mock_speech(page)
    page.add_init_script("""window.voicesPlayed=[];
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        if(this.buffer.duration>=.7 && this.playbackRate.value===1)
          voicesPlayed.push({seconds:this.buffer.duration,active:!!window.rec});
        return start.apply(this,args);
      }""")
    page.goto(url+'#reglages')
    assert not page.is_checked('[data-k=spokenCheers]')
    page.click('.pref-toggle[aria-controls=prefs-voice]:visible')
    page.check('[data-k=spokenCheers]')
    buttons=page.locator('#cheer-clips button')
    assert buttons.count()>=6
    assert page.locator('#cheer-clips').evaluate('el=>el.scrollWidth<=el.clientWidth')
    for i in range(buttons.count()):
        page.evaluate('voicesPlayed.length=0')
        buttons.nth(i).click()
        page.wait_for_function('voicesPlayed.length>0')
        assert not page.evaluate('voicesPlayed[0].active')
    page.click('[data-k=sound]')
    assert buttons.first.is_disabled()
    page.click('[data-k=sound]')
    assert buttons.first.is_enabled()
    page.click('#tabs [data-v=home]')
    page.click('#free-topics [data-free=theme-21]')
    subject_mode(page,'mix')
    for turn in range(2):
        word=finish_preview(page,required=True)
        page.wait_for_function('!!window.rec')
        page.evaluate("""w=>{
          voicesPlayed.length=0;
          rec.onresult({results:[Object.assign([{transcript:w}],{isFinal:true})]});
        }""",word)
        if turn==0:
            page.wait_for_function('voicesPlayed.some(v=>v.seconds>.8 && !v.active)')
            assert page.is_visible('.free-round .cheer')
            assert page.is_visible('.free-round .quiz-panel')
        page.wait_for_function("w=>document.querySelector('.free-round .new-cue strong')?.innerText!==w && !!document.querySelector('.free-round .study-ready') && !window.rec",
                               arg=word,timeout=2600 if turn==0 else 1000)
    finish_preview(page,required=True)
    page.wait_for_function('!!window.rec')


def seleccion(page,url):
    page.goto(url+'#accueil')
    more_activities(page)
    page.click('#my-words')
    page.click('.my-words .lookup-open')
    page.fill('#word-lookup input','correr')
    page.locator('#word-lookup .place-word[aria-label^="correr ·"]').first.click()
    page.click('#word-lookup .lookup-head button')
    page.wait_for_function("document.querySelector('.words-total strong').textContent==='1 mot'")
    assert 'correr' in page.inner_text('.words-list')
    # Clear the lookup mark using the same control in Mes mots.
    estimate=page.locator('.words-list .place-word').first
    assert estimate.get_attribute('data-level')=='known'
    for level in ['mastered','retired','none']:
        estimate.click()
        assert estimate.get_attribute('data-level')==level
    assert not page.evaluate("Object.values(JSON.parse(localStorage['ruleta.v1']).evidence).some(x=>x.known)")
    page.click('.words-toggle')
    practice_filter(page,'words-kind')
    practice_filter(page,'words-pos','Nom')
    practice_filter(page,'words-theme','Musculation')
    page.click('.words-toggle')
    page.click('.words-options')
    page.click('.my-words .word-placement')
    assert '5' in page.inner_text('.word-start .words-quick')
    page.click('.words-quick')
    assert page.locator('.word-sort').evaluate('el=>el.scrollWidth<=el.clientWidth')
    first=page.locator('.word-sort h2').evaluate('el=>el.firstChild.data')
    page.click('.sort-known')
    page.click('.sort-undo')
    assert page.locator('.word-sort h2').evaluate('el=>el.firstChild.data')==first
    page.click('.sort-known')
    page.click('.sort-skip')
    page.click('.sort-shown')
    page.click('.sort-footer button:nth-child(2)')
    page.wait_for_function("document.querySelector('.words-total strong').textContent==='2 mots'")
    assert page.locator('.my-words').evaluate('el=>el.scrollWidth<=el.clientWidth')
    page.reload()
    more_activities(page)
    page.click('#my-words')
    page.click('.words-toggle')
    practice_filter(page,'words-kind')
    practice_filter(page,'words-band','known')
    assert first in page.inner_text('.words-list')
    assert page.inner_text('.words-total strong')=='1 mot'
    page.click('.words-active button')
    practice_filter(page,'words-pos','Verbe')
    page.click('.words-options')
    page.click('.my-words .word-placement')
    page.click('.words-quick')
    for i in range(10):
        page.click('.sort-known')
    assert '10 mots ajoutés' in page.inner_text('.word-sort h2')
    page.click('.sort-next')
    page.click('.sort-practice')
    page.wait_for_selector('.free-say input')
    assert page.inner_text('.free-round .flow-mode option:checked')=='De mémoire'
    assert not page.evaluate("Object.keys(JSON.parse(localStorage['ruleta.v1']).wordReview).length")
    page.click('.free-round header [aria-label=Fermer]')
    # Back returns to the filtered list. Verify the scope before leaving it.
    page.wait_for_selector('.my-words[open]')
    assert 'Verbe' in page.inner_text('.words-active')
    page.click('.my-words[open] .shell-back')
    page.wait_for_selector('.my-words[open]',state='detached')
    exit_subject(page)
    page.click('#app-search')
    page.fill('#global-query','¿Cómo la pasaste?')
    page.locator('.find-result').first.click()
    page.wait_for_selector('.verb-exchange')
    assert '¿Cómo la pasaste?' in page.inner_text('.verb-sample')
    page.click('.verb-exchange button')
    assert 'La pasé muy bien.' in page.inner_text('.verb-sample')


def assert_repair_translation(page, original):
    # Check the displayed pair against the source or one of its same-sense
    # alternatives. The stored French prompt must survive rotation intact.
    pairs=page.evaluate("""async fr=>{
      const {repairVariants}=await import('./js/repair-variants.js');
      const source=JSON.parse(localStorage['ruleta.v1']).repairs.find(r=>r.fr===fr);
      return [source,...repairVariants(source)].map(r=>[r.cue,r.fr]);
    }""",original)
    assert [page.inner_text('.recall h2'),page.inner_text('.recall .repair-meaning')] in pairs


def pistas(page,url):
    page.goto(url+'#erreurs')
    page.wait_for_selector('#review-empty')
    page.evaluate("""async()=>{
      const {load,save,grade}=await import('./js/store.js');
      const {recordWord}=await import('./js/review.js');
      const {uniqueCards}=await import('./js/catalog.js');
      const st=load();
      st.settings.autoMic=false;st.settings.autoplay=false;st.settings.advanceSeconds=0;
      for(const es of ['la máquina','correr','la casa'])recordWord(st,uniqueCards.find(c=>c.es===es),'miss');
      grade(st,'seguir|pres|3',0);
      grade(st,'trabajar|pres|2',0);
      st.repairs=[{cue:'la ___',target:'máquina'},{cue:'Quiero un ___, por favor.',target:'tinto',fr:'Je voudrais un café noir, s’il vous plaît.'},{cue:'mi ___',target:'sombrerito'}];
      save(st);
    }""")
    page.reload()
    page.wait_for_selector('#weak-phrases')
    assert page.locator('#weak-words .review-count').inner_text()=='3'
    assert page.locator('#weak-phrases .review-count').inner_text()=='2'
    assert 'seguimos' not in page.inner_text('#v-errors')
    # capture groups
    page.click('#weak-phrases .review-play')
    assert 'café noir' in page.inner_text('.recall .repair-meaning')
    assert page.inner_text('.recall h2')=='Tomo un ___.'
    # capture cue
    page.fill('.recall input','Tomo un tinto')
    page.press('.recall input','Enter')
    page.click('.recall .quiz-next')
    assert 'mi sombrerito' in page.inner_text('.recall h2')
    assert not page.is_visible('.recall input')
    page.click('.recall .quiz-next')
    page.fill('.recall input','sombrerito')
    page.press('.recall input','Enter')
    page.click('.recall header [aria-label=Fermer]')
    page.wait_for_selector('#weak-phrases',state='hidden')
    page.click('#weak-words summary')
    page.locator('#weak-words li button').filter(has_text='la machine').click()
    assert page.inner_text('.free-round h2')=='la machine'
    if page.is_visible('.free-round .quiz-choices'):
        page.get_by_role('button',name='la máquina',exact=True).click()
    else:
        page.fill('.free-say input','la maquina')
        page.press('.free-say input','Enter')
    page.click('.free-round header [aria-label=Fermer]')
    assert not page.evaluate("JSON.parse(localStorage['ruleta.v1']).repairs.length")
    page.click('#weak-forms summary')
    page.wait_for_selector('#weak li')
    page.locator('#weak-forms li button').filter(has_text='trabaja').click()
    page.wait_for_function("document.querySelector('#r-verb b').textContent==='trabajar'")
    page.click('#btn-quit')
    page.wait_for_selector('#weak-words')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')


def exercise_dialogue(page,url):
    page.goto(url+'#accueil')
    page.click('#app-search')
    page.fill('#global-query','pec deck')
    page.locator('.find-result').filter(has_text='Musculation').first.click()
    page.wait_for_selector('.free-launch')
    page.click('.free-launch')
    page.click('.lobby-talk')
    choose_scenario(page)
    enter_dialogue(page)
    page.wait_for_selector('.exchange-input')
    page.click('.exchange-choices-toggle')
    choices=page.inner_text('.exchange-options')
    assert any(term in choices for term in ['press de banca','aperturas en máquina','sentadillas','peso muerto','flexiones']),choices
    assert page.locator('.free-round').evaluate('el=>el.scrollWidth<=el.clientWidth')


def shared_talk(page,url):
    page.goto(url+'#accueil')
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const {observe}=await import('./js/review.js');
      const {uniqueCards}=await import('./js/catalog.js');
      const st=load();
      st.settings.autoMic=false;st.settings.autoplay=false;
      for(const es of ['la hermana','la madre'])observe(st,uniqueCards.find(c=>c.es===es),'shown');
      save(st);
    }""")
    page.reload()
    more_activities(page)
    page.click('#memory-open')
    page.get_by_role('button',name='Dialogue',exact=True).click()
    enter_dialogue(page)
    page.wait_for_selector('.free-round .exchange-input')
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).settings.memorySequence") == 1
    page.click('.free-round header [aria-label=Fermer]')
    page.wait_for_selector('.my-words .word-bilan[open]')
    page.click('.my-words .shell-back')
    page.click('#app-search')
    for term in ['conversation famille','conversation quartier']:
        page.fill('#global-query',term)
        page.locator('.find-result').first.click()
        if page.is_visible('.scenario-list'):
            choose_scenario(page)
        elif page.is_visible('.subject-home'):
            page.click('.lobby-talk')
            choose_scenario(page)
        else:
            enter_dialogue(page)
        page.wait_for_selector('.free-round .exchange-input')
        assert 'présent' in page.inner_text('.free-round').lower()
        page.click('.free-round header [aria-label=Fermer]')
        exit_subject(page)


def venue_forms(page,url):
    # Keep feedback visible while comparing assisted and independent
    # attempts. Automatic advancement is exercised in the timing flows.
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
        settings:{autoMic:false,autoplay:false,sound:false,advanceSeconds:0}})""")
    page.goto(url+'#situations/cafe')
    page.click('[data-mode=phrases]')
    def current():
        return page.evaluate("""async()=>{
          const {phrases}=await import('./js/situations.js');
          return phrases('cafe','pres').find(r=>r.fr===document.querySelector('.context-fr').textContent);
        }""")
    def submit(text):
        page.fill('#variant',text)
        page.press('#variant','Enter')
        page.wait_for_selector('.context-result .ctx-go')
    def state():
        return page.evaluate("JSON.parse(localStorage['ruleta.v1'])")
    row=current()
    page.click('.verb-line .verb-button')
    page.click('.verb-close')
    page.wait_for_selector('dialog.verb-sheet[open]',state='detached')
    submit(row['form'])
    assert state()['total']==0
    page.click('.context-result .ctx-go')
    row=current()
    submit(row['form'])
    assert state()['items']['tomar|pres|'+str(row['person'])]['g']==3
    page.select_option('.level-pick',label='Phrase')
    row=current()
    submit(row['es'].rsplit(' ',1)[0]+' otra.')
    assert state()['total']==1
    assert state()['repairs'][0]['target']==row['es'].split()[-1].rstrip('.')
    page.click('.context-result .ctx-go')
    row=current()
    submit(row['es'].replace(row['form'],'tomamos' if row['form']!='tomamos' else 'tomo'))
    assert state()['items']['tomar|pres|'+str(row['person'])]['g']==0
    assert state()['total']==2


def palabras(page,url):
    page.goto(url+'#accueil')
    more_activities(page)
    page.click('#my-words')
    assert page.inner_text('.words-total strong')=='0 mot'
    page.get_by_role('button', name='Voir le catalogue').click()
    assert page.locator('.words-list details').count()==40
    page.click('.words-more')
    assert page.locator('.words-list details').count()==80
    page.fill('.words-tools input','maquina')
    assert page.locator('.words-list [data-band="4"]').count()>=1
    page.click('.my-words header [aria-label=Fermer]')
    assert page.inner_text('#memory-size')=='Premiers mots'
    page.evaluate("""async()=>{
        const {load,save}=await import('./js/store.js');
        const {uniqueCards}=await import('./js/catalog.js');
        const {keyFor}=await import('./js/stars.js');
        const {recordWord}=await import('./js/review.js');
        const {createCard}=await import('./js/notebook.js');
        const st=load();
        st.settings.autoMic=false; st.settings.autoplay=false;
        const card=es=>uniqueCards.find(c=>c.es===es);
        recordWord(st,card('la máquina'),'miss');
        for(const es of ['feliz','el agua','el pie','correr'])recordWord(st,card(es),'recalled');
        st.saved.push(keyFor(card('la casa')));
        st.notebook.cards.push(createCard({es:'el girasol',fr:'le tournesol',pos:'Nom'},null,[]));
        save(st);
    }""")
    page.reload()
    page.wait_for_selector('#memory-play')
    assert page.text_content('#memory-size')=='5 mots'
    more_activities(page)
    assert page.is_visible('#memory-size')
    assert page.inner_text('#memory-size')=='5 mots'
    page.click('#my-words')
    assert page.inner_text('.words-total strong')=='5 mots'
    page.click('.words-view [data-view="all"]')
    page.click('.words-toggle')
    practice_filter(page,'words-scope','owned')
    page.click('.words-toggle')
    assert page.inner_text('.words-total strong')=='7 mots'
    assert page.locator('.words-list [data-band="4"]').count()==2
    assert page.evaluate("document.querySelector('.my-words').scrollWidth<=document.querySelector('.my-words').clientWidth")
    page.click('.words-toggle')
    practice_filter(page,'words-band','0')
    assert 'la máquina' in page.inner_text('.words-list')
    page.click('.words-practice')
    assert not page.is_visible('.words-sprint')
    page.click('[aria-label="Pratiquer ces mots"]')
    assert page.inner_text('.free-round h2')=='la machine'
    page.click('.free-round header [aria-label=Fermer]')
    # Back returns to the filtered list. Verify the scope before leaving it.
    page.wait_for_selector('.my-words[open]')
    assert 'la máquina' in page.inner_text('.words-list')
    assert page.inner_text('.words-total strong')=='1 mot'
    page.click('.my-words[open] .shell-back')
    page.wait_for_selector('.my-words[open]',state='detached')
    exit_subject(page)
    more_activities(page)
    page.click('#my-words')
    page.click('.words-view [data-view="all"]')
    page.click('.words-toggle')
    practice_filter(page,'words-scope','personal')
    page.click('.words-list summary b')
    page.wait_for_selector('.words-list [data-band="1"]')
    page.click('.my-words header [aria-label=Fermer]')
    page.wait_for_function("document.querySelector('#memory-size').textContent==='6 mots'")
    more_activities(page)
    page.click('#memory-open')
    page.locator('.memory-modes button').filter(has_text='Sprint').click()
    page.wait_for_selector('.sprint-continuous')
    page.click('.sprint header [aria-label="Fermer le sprint"]')
    page.click('#app-search')
    page.fill('#global-query','mes mots')
    page.locator('.find-result').first.click()
    page.wait_for_selector('.my-words')
    page.fill('.words-tools input','tournesol')
    assert 'el girasol' in page.inner_text('.words-list')
    page.fill('.words-tools input','')
    page.click('.words-practice')
    page.click('.words-sprint')
    page.wait_for_selector('.sprint-continuous')


def memoria(page,url):
    page.goto(url+'#accueil')
    page.click('#memory-play')
    page.click('.word-fast')
    page.wait_for_selector('.express-round .pass-preview')
    page.click('.free-round header [aria-label=Fermer]')
    exit_subject(page)
    # Simulate yesterday's mixed progress, including one error and a verb
    # encountered only through conjugation. Exercise the real saved profile.
    page.evaluate("""async()=>{
        const {load,save,grade}=await import('./js/store.js');
        const {uniqueCards}=await import('./js/catalog.js');
        const {observe,recordWord}=await import('./js/review.js');
        const st=load();
        st.evidence={}; st.wordReview={};
        st.settings.autoMic=false; st.settings.advanceSeconds=0;
        const card=es=>uniqueCards.find(c=>c.es===es);
        recordWord(st,card('la máquina'),'miss',Date.now()-86400000);
        recordWord(st,card('feliz'),'recalled');
        observe(st,card('el pie'),'shown');
        grade(st,'correr|pres|0',3);
        save(st);
    }""")
    page.reload()
    page.wait_for_selector('#memory-play')
    assert page.text_content('#memory-size')=='4 mots'
    more_activities(page)
    assert page.is_visible('#memory-size')
    assert page.inner_text('#memory-size')=='4 mots'
    page.click('#memory-play')
    page.click('.word-review')
    assert page.inner_text('.free-round h2')=='la machine'
    assert page.inner_text('.free-round .quiz-label').lower()=='mots'
    page.locator('.free-round .quiz-choices').get_by_text('la máquina',exact=True).click()
    flow_mode(page,'full')
    page.wait_for_selector('.free-say')
    page.click('.free-round header [aria-label=Fermer]')
    exit_subject(page)
    page.click('#app-search')
    page.fill('#global-query','mémoire')
    page.locator('.find-result').first.click()
    # The memory shortcut now opens the real, filterable library with its summary expanded.
    assert page.locator('.my-words .word-bilan[open]').is_visible()
    assert page.locator('.my-words .words-list details').count()==4
    page.click('.memory-groups [data-band="0"]')
    assert page.locator('.memory-groups [data-band="0"][aria-pressed=true]').is_visible()
    assert 'la máquina' in page.inner_text('.words-list')
    page.click('.words-practice')
    page.click('[aria-label="Pratiquer ces mots"]')
    # The correct recognition above now earns a recall prompt.
    page.wait_for_selector('.free-round .free-say input')
    flow_mode(page,'recall')
    page.fill('.free-say input','la máquina')
    page.press('.free-say input','Enter')
    page.wait_for_selector('.free-round .quiz-panel')
    page.click('.free-round header [aria-label=Fermer]')
    exit_subject(page)
    page.goto(url+'#accueil')
    more_activities(page)
    page.click('#memory-open')
    page.click('.words-practice')
    page.click('.words-custom')
    page.click('.format-card[data-mode=words]')
    page.click('.format-card[data-mode=recall]')
    page.click('.run-formats')
    page.wait_for_selector('.free-round .flow-compose[aria-pressed=true]')
    assert page.locator('.flow-pace').is_hidden()
    page.click('.free-round header [aria-label=Fermer]')
    page.wait_for_selector('.my-words .word-bilan[open]')
    assert page.locator('.memory-groups [data-band="0"]').is_disabled()
    assert page.evaluate("""!JSON.parse(localStorage['ruleta.v1']).topicProgress.memory""")
    page.get_by_role('button',name='Conjuguer',exact=True).click()
    page.wait_for_function("document.querySelector('#r-verb b').textContent==='correr'")


def rotacion(page,url):
    page.goto(url+'#lexique')
    page.click('.add-word')
    page.click('.notebook-import')
    page.fill('.notebook-dictionary input','hervir')
    page.locator('.notebook-results button').first.click()
    assert 'Roulette' in page.inner_text('.notebook-verb')
    page.click('.notebook-save')
    page.click('.lex-target .verb-button')
    assert 'hiervo' in page.inner_text('.verb-sheet table')
    assert 'bouillir' in page.inner_text('.verb-sheet header').lower()
    page.click('.verb-next')
    assert 'hirvió' in page.inner_text('.verb-sheet table')
    page.click('.verb-close')
    page.click('.add-word')
    page.fill('[name=es]','¡Qué más pues!')
    page.fill('[name=fr]','Alors, ça roule ?')
    page.select_option('[name=pos]',label='Expression')
    page.fill('[name=category]','Entre amis')
    page.click('.notebook-save')
    page.wait_for_selector('.lex-target[open]')
    page.reload()
    page.click('#tabs [data-v=home]')
    page.click('#app-search')
    page.fill('#global-query','expressions')
    page.locator('.find-result').first.click()
    page.click('.free-launch')
    subject_mode(page,'advanced')
    page.select_option('.topic-hub .flow-level','0')
    page.click('.topic-mix')
    assert 'Alors, ça roule ?' in page.text_content('.free-round section h2'), page.inner_text('.free-round')[:600]
    page.click('.free-round header button:not(.quick-gear)')
    exit_subject(page)
    page.click('#tabs [data-v=settings]')
    page.click('.pref-toggle[aria-controls=prefs-practice]:visible')
    practice_filter(page,'verb-pool','mine')
    page.reload()
    assert page.input_value('[data-k=pool]')=='mine'
    page.click('#tabs [data-v=home]')
    more_activities(page)
    page.click('#btn-play')
    page.wait_for_function("document.querySelector('#r-verb b').textContent==='hervir'")
    page.click('#ask-verb .verb-button')
    assert 'bouillir' in page.inner_text('.verb-sheet header').lower()
    assert 'undefined' not in page.inner_text('.verb-sheet')


def familias(page, url):
    page.goto(url+'#lexique')
    page.click('.add-word')
    page.click('.notebook-import')
    page.fill('.notebook-dictionary input','girafe')
    page.locator('.notebook-results button').first.click()
    assert page.input_value('[name=category]')=='Mammifères'
    page.click('.notebook-save')
    page.wait_for_selector('.lex-target[open]')
    page.click('.add-word')
    page.fill('[name=es]','hervir')
    page.fill('[name=fr]','bouillir')
    page.select_option('[name=pos]',label='Verbe')
    page.fill('[name=category]','Mes recettes')
    page.click('.notebook-save')
    page.wait_for_selector('.lex-target[open]')
    page.reload()
    page.click('#tabs [data-v=home]')
    page.click('#app-search')
    page.fill('#global-query','animaux')
    page.locator('.find-result').filter(has_text='Animaux de Colombie').first.click()
    assert 'jirafa' in page.inner_text('.lex-results')
    page.click('.free-launch')
    subject_mode(page,'advanced')
    page.select_option('.topic-hub .flow-level','0')
    assert 'jirafa' in page.inner_text('.topic-hub')
    page.click('.topic-hub header [aria-label=Fermer]')
    exit_subject(page)
    page.click('.lex-back')
    page.wait_for_selector('#global-query')
    page.fill('#global-query','verbes')
    page.locator('.find-result').filter(has_text='Les verbes de A à Z').first.click()
    words=page.locator('.lex-results summary b').all_text_contents()
    assert 'hervir' in words and 'beber' in words and words.index('beber')<words.index('hervir')
    page.click('.library-filter')
    practice_filter(page,'ending','-IR',root='#v-lexicon')
    assert 'hervir' in page.inner_text('.lex-results') and 'beber' not in page.inner_text('.lex-results')


def foco(page,url):
    page.goto(url)
    page.wait_for_selector('#memory-play')
    items=page.evaluate("""async ()=>{
        const {load,save}=await import('./js/store.js');
        const {lessons}=await import('./js/rule-data.js');
        const {registerRule}=await import('./js/rule-engine.js');
        const {varyRule}=await import('./js/example-rotation.js');
        const st=load(),lesson=lessons.find(l=>l.id==='llevar');
        for(const item of lesson.items)registerRule(st,{lesson,item},'exact',{day:'2026-01-01'});
        st.repairs=[{cue:'___ voy a casa.',target:'Hoy',fr:'Aujourd’hui, je rentre chez moi.'}];
        Object.assign(st.settings,{advanceSeconds:0,autoMic:false,autoplay:false,sound:false});
        save(st);
        return lesson.items.map(i=>varyRule(i,1));
    }""")
    page.reload()
    page.wait_for_selector('#memory-play')
    page.evaluate("location.hash='regles/llevar'")
    page.click('.rule-start')
    def state():
        return page.evaluate("JSON.parse(localStorage['ruleta.v1'])")
    for position in range(5):
        question=page.inner_text('.rule-question')
        item=next(i for i in items if i['prompt']==question)
        if position==0:
            before=state()
            answer=' '.join(item['es'].split()[1:])
        else:
            answer=item['answer']
        page.fill('.rule-form input',answer)
        page.click('.rule-check')
        if position==0:
            assert 'Règle juste' in page.inner_text('.rule-result')
            now=state()
            assert now['ruleProgress']==before['ruleProgress'] and now['xp']==before['xp']
            row=now['repairs'][0]
            assert row['fr']==item['fr'] and row['cue'].replace('___',row['target'])==item['es']
        page.click('.rule-room .quiz-next')
    assert page.locator('.rule-retry').count()==0
    assert page.inner_text('.review-phrases')=='Réessayer en contexte'
    page.click('.review-phrases')
    assert_repair_translation(page,row['fr'])
    page.fill('.recall input',row['target'])
    page.press('.recall input','Enter')
    page.click('.recall header button')
    page.wait_for_selector('.review-phrases',state='detached')
    assert state()['repairs']==before['repairs']


def supporting_words(page,url):
    # Start each synthetic learner with empty storage before the app reads it.
    # Clearing a live profile mid-session must trigger the save guard.
    page.add_init_script("localStorage.removeItem('ruleta.v1')")
    for mode in ['recall','placement','free']:
        page.goto(url)
        page.wait_for_selector('#memory-play')
        page.evaluate("""async mode=>{
          const {load,save}=await import('./js/store.js');
          const {recordWord}=await import('./js/review.js');
          const {uniqueCards}=await import('./js/catalog.js');
          const {openPlacement,openFree}=await import('./js/free.js');
          const {openRecall}=await import('./js/recall.js');
          const st=load(),card=uniqueCards.find(c=>c.es==='te');
          Object.assign(st.settings,{autoMic:false,autoplay:false,advanceSeconds:0,sound:false});
          recordWord(st,card,'recalled');
          window.before=JSON.stringify(st.wordReview);
          const pack=(await import('./js/memory.js')).memoryPack(st,[card]);
          if(mode==='placement')openPlacement(pack,st,()=>save(st),{},()=>{});
          if(mode==='recall')openRecall(st,()=>save(st),[card]);
          if(mode==='free')openFree('review',st,()=>save(st),'recall',pack);
        }""",mode)
        page.locator('dialog[open] input:visible').first.fill('Te encuentro en la salida')
        page.locator('dialog[open] input:visible').first.press('Enter')
        page.wait_for_selector('dialog[open] .correction')
        assert 'Mot juste' in page.inner_text('dialog[open]')
        assert page.evaluate("""()=>{
          const st=JSON.parse(localStorage['ruleta.v1']);
          const prior=JSON.parse(window.before);
          const intact=Object.keys(prior).every(k=>JSON.stringify(prior[k])===JSON.stringify(st.wordReview[k]));
          const extra=Object.keys(st.wordReview).filter(k=>!prior[k]);
          const earned=extra.every(k=>!st.wordReview[k].missed && st.evidence[k].context===1);
          return intact && earned && st.repairs.length===1 && st.repairs[0].target==='entrada' && !!st.repairs[0].fr
        }""")
        if mode!='free':
            page.click('dialog[open] .quiz-next')
            assert 'Réessayer en contexte' in page.inner_text('dialog[open]')
            page.click('.review-phrases')
            assert 'entrada' not in page.inner_text('dialog.recall[open] h2')
            assert page.inner_text('.repair-meaning')


def path_bridge(page,url):
    page.goto(url)
    page.wait_for_selector('#next-step')
    page.evaluate('''async()=>{
      const {load,save}=await import('./js/store.js');
      const st=load();
      Object.assign(st.settings,{spins:5,autoMic:false,autoplay:false,advanceSeconds:0});
      save(st);
    }''')
    page.reload()
    page.click('[data-free=run]')
    subject_mode(page,'gap')
    for _ in range(5):
        row=flow_phrase(page)
        page.locator('.free-round .quiz-choices').get_by_text(row['answer'],exact=True).click()
        page.click('.free-round .quiz-next')
    assert 'Inviter à courir' in page.inner_text('.round-summary .quiz-next')
    page.click('.round-summary .quiz-next')
    page.wait_for_selector('.cali input')
    assert 'Inviter à courir' in page.inner_text('.cali header')
    page.fill('.cali input','Yo')
    page.press('.cali input','Enter')
    page.wait_for_selector('.cali .correction')
    page.locator('.cali').get_by_text('Réessayer').click()
    page.wait_for_selector('.cali input')
    page.locator('.cali-steps').get_by_text('Blocs').click()
    assert page.locator('.cali-tray button').count()==4
    page.click('.cali header [aria-label=Fermer]')
    assert 'Course à pied' in page.inner_text('#topic-link')


def pista(page,url):
    page.set_viewport_size({'width':360,'height':780})
    page.goto(url)
    page.wait_for_selector('#next-step')
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const st=load();
      Object.assign(st.settings,{autoMic:false,autoplay:false,advanceSeconds:0,sound:false,mode:'type',spins:5});
      save(st);
    }""")
    page.reload()
    page.click('#speaking')
    page.locator('.cali-list button').nth(1).click()
    for text,hint in [('Quiero correr por el parque el viernes','querer'),('Quieres correr por el barrio el viernes','dans le parc'),('Correr quieres por el parque el viernes','ordre du modèle')]:
        if page.locator('.cali-steps').get_by_text('De mémoire').is_enabled():
            page.locator('.cali-steps').get_by_text('De mémoire').click()
        page.fill('.cali input',text)
        page.press('.cali input','Enter')
        assert hint in page.inner_text('.cali .coach-issue')
        if hint=='querer':
            page.click('.coach-issue .verb-button')
            page.click('.verb-close')
            page.locator('.cali').get_by_text('Compléter la phrase').click()
            assert '___ correr' in page.inner_text('.cali-gap')
            page.fill('.cali input','Quiero')
            page.press('.cali input','Enter')
            page.wait_for_selector('.coach-issue .verb-button')
        assert page.eval_on_selector('.cali','el=>el.scrollWidth<=el.clientWidth')
        page.locator('.cali-steps').get_by_text('Modèle').click()
    page.locator('.cali-steps').get_by_text('De mémoire').click()
    page.fill('.cali input','Quieres correr por el barrio el viernes')
    page.press('.cali input','Enter')
    page.locator('.cali').get_by_text('Compléter la phrase').click()
    page.fill('.cali input','por el parque')
    page.press('.cali input','Enter')
    assert 'Sans aide' not in page.inner_text('.cali .quiz-panel')
    page.click('.cali header [aria-label=Fermer]')
    page.click('#speech-shelf header [aria-label=Fermer]')
    page.click('[data-free=run]')
    subject_mode(page,'full')
    row=flow_phrase(page)
    bits=row['es'].split()
    page.fill('.free-say input',' '.join([bits[0]]+bits[:0:-1]))
    page.press('.free-say input','Enter')
    page.click('.coach-build')
    for bit in bits:
        page.locator('.rebuild .cali-tray button:visible').get_by_text(bit,exact=True).first.click()
    page.click('.rebuild .quiz-next')
    assert page.inner_text('.rebuild .coach-ok')==row['es']
    page.click('.rebuild .quiz-next')
    page.wait_for_selector('.coach-build')
    page.evaluate("""async()=>{
      const {load,save,itemKey,grade}=await import('./js/store.js');
      const st=load();
      for(const verb of ['hablar','tomar','tener'])grade(st,itemKey(verb,'pres',0),0);
      save(st);
    }""")
    page.reload()
    page.click('#tabs [data-v=errors]')
    page.wait_for_selector("#focus-review:visible")
    assert '2 formes' in page.inner_text('#focus-review')
    page.click('#focus-review')
    for score in (0,3):
        verbs=[]
        for _ in range(2):
            # The reel cycles through random labels until it lands.
            page.wait_for_selector('#r-subj.land')
            verbs.append(page.inner_text('#r-verb b'))
            page.click('#btn-giveup')
            page.click(f'[data-g="{score}"]')
        assert sorted(verbs)==['hablar','tomar'],verbs
        page.wait_for_selector('#btn-again')
        if not score:
            page.click('#focus-done')
    assert page.is_hidden('#focus-done')
    page.goto(url+'#erreurs')
    page.wait_for_selector('#v-errors')
    assert page.is_hidden('#focus-review')
    page.click('#review-groups section:visible summary')
    page.wait_for_selector('#review-groups li:has-text("tener")')


def advice_round(page,url):
    page.goto(url)
    page.wait_for_selector('#next-step')
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const st=load();
      Object.assign(st.settings,{autoMic:false,autoplay:false,advanceSeconds:0,sound:false,spins:5});
      save(st);
    }""")
    page.reload()
    page.click('[data-free=run]')
    subject_mode(page,'words')
    for _ in range(6):
        if page.is_visible('.round-summary'): break
        finish_preview(page)
        wrong=page.evaluate("""async()=>{
          const {packs}=await import('./js/free-data.js');
          const {wordCue}=await import('./js/word-cue.js');
          const h=document.querySelector('.free-round h2').textContent;
          const choices=[...document.querySelectorAll('.free-round .quiz-choices button')];
          return choices.findIndex(b=>!packs.find(p=>p.id==='run').items.some(c=>wordCue(c).prompt===h && b.textContent===c.es));
        }""")
        assert wrong>=0
        page.locator('.free-round .quiz-choices button').nth(wrong).click()
        page.click('.free-round .quiz-next')
    assert 'Vocabulaire' in page.inner_text('.round-summary .quiz-next')
    page.click('.round-summary .quiz-next')
    # These words have only been missed. A focused review starts with
    # recognition, using the same adaptive picker as Mémoire.
    review='.free-round[aria-label="Révision"]'
    page.wait_for_selector(review+' [data-task=words] .quiz-choices button')
    assert page.inner_text(review+' .flow-compose')=='Révision'


def hilo(page,url):
    page.set_viewport_size({'width':360,'height':780})
    page.goto(url)
    page.wait_for_selector('#next-step')
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const st=load();
      Object.assign(st.settings,{autoMic:false,advanceSeconds:0,autoplay:false,sound:false});
      save(st);
    }""")
    page.reload()
    page.click('#speaking')
    page.click('.cali-start')
    for pos in range(4):
        for turn in range(3):
            item=page.evaluate("""async ([i,t])=>(await import('./js/path.js')).pathTask(i,t)""",[pos,turn])
            assert page.inner_text('.cali h2')==item['fr']
            assert page.evaluate("document.querySelector('.cali').scrollWidth<=document.querySelector('.cali').clientWidth")
            page.wait_for_selector('.cali input')
            if turn<2:
                page.locator('.cali-steps').get_by_text('Blocs').click()
                for text in item['bits']:
                    page.locator('.cali-tray').get_by_text(text,exact=True).click()
                page.click('.cali-work .quiz-next')
            else:
                assert not page.locator('.cali-tray').count()
                page.fill('.cali input',item['es'])
                page.press('.cali input','Enter')
            assert item['es'] in page.inner_text('.cali .quiz-panel')
            if (pos,turn)==(0,0):
                page.click('.cali header [aria-label="Fermer"]')
                page.reload()
                page.click('#speaking')
                page.click('.cali-start')
            elif (pos,turn)!=(3,2):
                page.click('.cali .quiz-next')
    assert '4 / 4 sans aide' in page.inner_text('.cali .quiz-panel')
    page.click('.cali header [aria-label="Fermer"]')
    page.wait_for_selector('.cali-list i')
    assert page.locator('.cali-list i').count()==4
    page.click('#speech-shelf header [aria-label=Fermer]')
    page.click('#app-search')
    page.fill('#global-query','parcours guidé')
    page.locator('#search-content button').first.click()
    page.wait_for_selector('.cali input')
    page.click('.cali header [aria-label="Fermer"]')
    page.wait_for_selector('#global-query')
    assert page.input_value('#global-query')=='parcours guidé'


def seguir(page,url):
    page.set_viewport_size({'width':360,'height':780})
    page.goto(url+'#accueil')
    page.wait_for_selector('#next-step')
    page.click('#speaking')
    assert 'Se présenter' in page.inner_text('.cali-start')
    page.click('.cali-start')
    page.wait_for_selector('.cali input')
    page.click('.cali header [aria-label=Fermer]')
    page.wait_for_selector('.cali',state='detached')
    page.click('#speech-shelf header [aria-label=Fermer]')
    page.click('[data-free=run]')
    subject_mode(page,'words')
    finish_preview(page)
    page.locator('.free-round .quiz-choices button').first.click()
    page.wait_for_selector('.free-round .quiz-panel')
    page.click('.free-round header [aria-label=Fermer]')
    exit_subject(page)
    page.wait_for_selector('.free-round',state='detached')
    assert 'Course à pied' in page.inner_text('#topic-link')
    page.click('[data-free=feel]')
    subject_mode(page,'mix')
    page.click('.free-round header [aria-label=Fermer]')
    exit_subject(page)
    page.wait_for_selector('.free-round',state='detached')
    assert 'Course à pied' in page.inner_text('#topic-link')
    target=page.evaluate("""async()=>{
        const {recordWord}=await import('./js/review.js');
        const {load,save}=await import('./js/store.js');
        const {packs}=await import('./js/free-data.js');
        const {progression}=await import('./js/levels.js');
        const st=load();
        st.settings.autoMic=false;
        const group=packs.find(p=>p.id==='run');
        const {keyFor}=await import('./js/stars.js');
        // Seed an untouched word so the earlier random attempt cannot have
        // scheduled this fixture for tomorrow or already marked it missed.
        const card=progression(group,st).scope().cards.find(c=>!st.wordReview[keyFor(c)]);
        recordWord(st,card,'recalled',Date.now()-7*86400000);
        recordWord(st,packs.find(p=>p.id==='feel').items[0],'recalled',Date.now()-14*86400000);
        save(st);
        return card.fr;
    }""")
    page.reload()
    page.wait_for_selector('#topic-link img[src]')
    assert 'Course à pied' in page.inner_text('#topic-link')
    for width in [320,360,412]:
        page.set_viewport_size({'width':width,'height':780})
        assert page.evaluate("document.body.scrollWidth<=innerWidth")
    page.click('#other-step')
    assert page.inner_text('.free-round h2')==target
    assert 'rappel' in page.inner_text('.free-round .quiz-label').lower()
    assert page.input_value('.free-round select[data-flow-mode]')=='words'
    page.click('.free-round header [aria-label=Fermer]')
    exit_subject(page)
    more_activities(page)
    page.click('#rules-open')
    page.click('.rule-more summary')
    page.click('[data-group="context"]')
    aid=page.get_by_role('button',name='Voir les choix',exact=True)
    if aid.is_visible():
        aid.click()
    page.locator('.rule-room .quiz-choices button').first.click()
    page.wait_for_selector('.rule-room .rule-result')
    page.click('.rule-room header [aria-label=Fermer]')
    page.wait_for_selector('.rule-room',state='detached')
    assert 'Choisir en contexte' in page.inner_text('#other-step')
    page.click('#other-step')
    page.wait_for_selector('.rule-room .rule-form input')


def round_chain(page,url):
    # Keep the five targets predictable, including two matching story slots.
    page.goto(url)
    page.wait_for_selector('#next-step')
    answers=page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const {packs}=await import('./js/free-data.js');
      const {observe}=await import('./js/review.js');
      const {wordCue}=await import('./js/word-cue.js');
      const st=load();
      Object.assign(st.settings,{spins:5,autoMic:false,autoplay:false,sound:false,advanceSeconds:2});
      const cards=packs.find(p=>p.id==='run').items;
      const group=cards.filter(c=>['cerca del puente','frente al estadio','a tu ritmo','caminar','tengo sed'].includes(c.es));
      for(const card of group)observe(st,card,'miss');
      save(st);
      return Object.fromEntries(group.map(c=>[wordCue(c).prompt,c.es]));
    }""")
    page.reload()
    page.click('[data-free=run]')
    subject_mode(page,'words')
    cues=[]
    for _ in range(5):
        cue=page.inner_text('.free-round h2')
        cues.append(cue)
        page.locator('.free-round .quiz-choices').get_by_text(answers[cue],exact=True).click()
        page.click('.free-round .quiz-next')
    assert len(set(cues))==5
    # Speed changes and the 3–5 second transition share one screen.
    assert page.is_visible('.round-summary .flow-slowdown')
    assert '7 nouveaux mots' in page.inner_text('.round-summary .flow-slowdown')
    page.click('.round-summary .flow-no')
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).topicProgress.run.pace===4")
    countdown=page.inner_text('.round-summary .quiz-next')
    assert countdown in ['De mémoire · '+str(n)+' s' for n in (1,2,3)]
    assert page.locator('.round-summary').evaluate('el=>el.scrollWidth<=el.clientWidth')
    # Backgrounding pauses the gate even after the page becomes visible again.
    page.evaluate("""()=>{
        Object.defineProperty(document,'hidden',{value:true,configurable:true});
        document.dispatchEvent(new Event('visibilitychange'));
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
    }""")
    assert page.get_attribute('.round-summary .advance-pause','aria-pressed')=='true'
    assert 'Rester · Mots' in page.inner_text('.round-summary')
    page.click('.round-summary .advance-pause')
    for cue in cues:
        page.wait_for_selector('.free-round [data-task=recall] input')
        assert page.inner_text('.free-round h2')==cue
        page.fill('.free-say input',answers[cue])
        page.click('.free-say [type=submit]')
        page.click('.free-round .quiz-next')
    assert 'Dialogue' in page.inner_text('.round-summary .quiz-next')
    assert 'Rester · De mémoire' in page.inner_text('.round-summary')
    enter_dialogue(page)
    page.wait_for_selector('.exchange-input')
    assert page.input_value('.free-round .flow-mode')=='talk'
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).topicProgress.run.earned===0")
    # A manual session can resume without displacing the guided pass.
    def draft():
        return page.evaluate("JSON.parse(localStorage['ruleta.v1']).settings.manualScenes.run")
    assert draft()['kind']=='pass' and len(draft()['batch'])==5
    page.click('.exchange-choices-toggle')
    page.locator('.exchange-options .exchange-option').first.click()
    def current():
        return [page.inner_text('.exchange-current .exchange-prompt'),page.inner_text('.exchange-goal')]
    before=current()
    assert draft()['path']==[0]
    page.reload()
    page.click('[data-free=run]')
    page.click('.lobby-start')
    assert current()==before
    assert not page.is_visible('.dialogue-prep')
    assert current()==before and draft()['path']==[0]
    page.click('.free-round header [aria-label=Fermer]')
    exit_subject(page)
    page.wait_for_selector('.free-round',state='detached')
    assert page.is_hidden('.round-summary')


def rumbo(page,url):
    page.set_viewport_size({'width':360,'height':780})
    page.goto(url+'#reglages')
    page.click('.pref-toggle[aria-controls=prefs-practice]:visible')
    page.select_option('.prefs [data-k="spins"]','15')
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const {uniqueCards}=await import('./js/catalog.js');
      const {observe,recordWord}=await import('./js/review.js');
      const {sprintPool}=await import('./js/sprint-plan.js');
      const st=load();
      st.settings.advanceSeconds=0;
      st.settings.autoMic=false;
      st.settings.autoplay=false;
      const cards=sprintPool(uniqueCards.filter(c=>!c.base && c.example && c.es.split(' ').length<=2));
      for(const c of cards.slice(0,40))recordWord(st,c,'recalled');
      for(const c of cards.slice(40,65))observe(st,c,'shown');
      save(st);
    }""")
    page.goto(url+'#accueil')
    page.reload()
    page.click('#memory-play')
    page.click('.word-review')
    assert page.inner_text('.free-round .flow-progress b')=='0 / 15'
    assert page.inner_text('.flow-compose')=='Révision'
    flow_mode(page,'words')
    for n in range(15):
        assert page.inner_text('.free-round .flow-progress b')==str(n)+' / 15'
        answer=page.evaluate("""async()=>{
          const {uniqueCards}=await import('./js/catalog.js');
          const {wordCue}=await import('./js/word-cue.js');
          const h=document.querySelector('.free-round h2').textContent;
          const labels=[...document.querySelectorAll('.free-round .quiz-choices button')].map(el=>el.textContent);
          return uniqueCards.find(c=>wordCue(c).prompt===h && labels.includes(c.es)).es;
        }""")
        page.locator('.free-round .quiz-choices').get_by_text(answer,exact=True).click()
        page.click('.free-round .quiz-next')
    assert '15 / 15' in page.inner_text('.round-result')
    assert 'De mémoire' in page.inner_text('.round-summary .quiz-next')
    page.click('.round-summary .quiz-next')
    page.wait_for_selector('.free-round [data-task=recall] input')
    assert page.input_value('.free-round .flow-mode')=='recall'
    assert page.inner_text('.free-round .flow-progress b')=='0 / 15'
    page.click('.free-round header [aria-label=Fermer]')
    exit_subject(page)
    for loop in range(2):
        page.reload()
        more_activities(page)
        page.click('#my-words')
        # The 40 recalled bilingual entries include expressions. Lift the
        # default word-only filter so two disjoint 15-answer rounds fit.
        page.click('.words-toggle')
        page.click('.words-clear')
        page.click('.words-toggle')
        page.click('.words-practice')
        page.click('.words-sprint')
        assert page.inner_text('.sprint .quiz-next')=='Démarrer · 15 questions'
        assert page.locator('.sprint .quiz-body').evaluate('el=>el.scrollWidth<=el.clientWidth')
        page.click('.sprint .quiz-next')
        for n in range(15):
            answer=page.evaluate("""async()=>{
              const {uniqueCards}=await import('./js/catalog.js');
              const {keyFor}=await import('./js/stars.js');
              const latest=JSON.parse(localStorage['ruleta.v1']).sprintRecent.at(-1);
              return uniqueCards.find(c=>keyFor(c)===latest).es;
            }""")
            page.locator('.sprint .quiz-choices').get_by_text(answer,exact=True).click()
            page.click('.sprint .quiz-next')
        assert '15 / 15' in page.inner_text('.sprint h2')
        assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).sprintRecent.length")==15*(loop+1)
        page.click('.sprint header [aria-label="Fermer le sprint"]')


def cadencia(page,url):
    page.set_viewport_size({'width':360,'height':785})
    page.goto(url)
    page.evaluate("""async()=>{
        const {load,save}=await import('./js/store.js');
        const {recordWord}=await import('./js/review.js');
        const {uniqueCards}=await import('./js/catalog.js');
        const st=load();
        Object.assign(st.settings,{autoMic:false,autoplay:false,advanceSeconds:0,sound:true});
        for(const es of ['feliz','el agua','el pie','correr'])
            recordWord(st,uniqueCards.find(c=>c.es===es && !c.base),'recalled');
        save(st)
    }""")
    page.reload()
    page.wait_for_selector('#memory-play')
    page.evaluate("""async()=>{
        const {load,save}=await import('./js/store.js');
        const {uniqueCards}=await import('./js/catalog.js');
        const {openPlacement}=await import('./js/free.js');
        const st=load(),card=uniqueCards.find(c=>c.es==='te');
        openPlacement({items:[card],title:'Mes mots'},st,()=>save(st),{},()=>{});
    }""")
    assert page.inner_text('.placement h2')=='Je te retrouve à l’entrée.'
    assert page.inner_text('.placement .word-gap')=='___ encuentro en la entrada.'
    page.fill('.placement input','Te encuentro en la entrada')
    page.press('.placement input','Enter')
    assert 'Sans aide' in page.inner_text('.placement .quiz-panel')
    page.click('.placement header [aria-label=Fermer]')
    more_activities(page)
    page.click('#memory-open')
    assert page.locator('.memory-discover button').all_text_contents()==['+ 5 mots','+ 10 mots']
    page.click('.memory-discover button:first-child')
    page.wait_for_selector('.free-round .pass-preview')
    assert page.locator('.pass-preview b').count()==4
    page.click('.study-ready')
    page.wait_for_selector('.free-round .quiz-choices')
    page.click('.free-round header [aria-label=Fermer]')
    exit_subject(page)
    more_activities(page)
    page.click('#memory-open')
    page.locator('.memory-modes button').filter(has_text='Sprint').click()
    page.evaluate("""()=>{
      const interval=window.setInterval, clear=window.clearInterval;
      window.musicStarts=0;
      window.setInterval=(fn,delay,...args)=>{
        const id=interval(fn,delay,...args);
        if(fn.name==='schedule' && delay===40){window.musicStarts++;window.musicClock=id}
        return id
      };
      window.clearInterval=(id)=>{
        if(id===window.musicClock)window.musicClock=null;
        clear(id)
      }
    }""")
    page.click('.sprint-short:not(.sprint-continuous)')
    for _ in range(5):
        page.locator('.sprint .quiz-choices button').first.click()
        page.click('.sprint .quiz-next')
    assert page.evaluate('musicStarts===1 && !!musicClock')
    page.click('.sprint-more')
    for n in range(5):
        page.locator('.sprint .quiz-choices button').first.click()
        page.click('.sprint .quiz-next')
    assert page.evaluate('musicStarts===1 && !!musicClock')
    page.click('.sprint-study button:last-child')
    for _ in range(10):
        page.wait_for_selector('.sprint .new-cue')
        page.click('.sprint .quiz-next')
    assert page.locator('.recall progress').get_attribute('max')=='10'
    page.click('.recall header [aria-label=Fermer]')
    page.click('.sprint .quiz-next')
    page.wait_for_selector('.sprint .quiz-choices')
    assert page.evaluate('musicStarts===1 && !!musicClock')
    page.click('.sprint header [aria-label="Fermer le sprint"]')
    page.wait_for_selector('.sprint',state='detached')
    assert page.evaluate('musicClock===null')


def puentes(page,url):
    page.set_viewport_size({"width":320,"height":780})
    page.goto(url)
    page.evaluate('''localStorage.setItem('ruleta.v1',JSON.stringify({settings:{
        autoMic:false,autoplay:false,advanceSeconds:0}}))''')
    page.reload()
    def tap(selector,n=0):
        el=page.locator(selector).nth(n)
        el.scroll_into_view_if_needed()
        xy=el.evaluate("""el=>{
        const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
        const text=walker.nextNode()
        const i=Math.max(0,text.data.toLowerCase().indexOf('llev'))
        const r=new Range();r.setStart(text,i);r.setEnd(text,i+2)
        const b=r.getBoundingClientRect()
        return [b.x+b.width/2,b.y+b.height/2]}""")
        page.touchscreen.tap(*xy)
        page.wait_for_selector('.word-gloss')
        return page.inner_text('.word-gloss')

    more_activities(page)
    page.click('#rules-open')
    page.click('.rule-more summary')
    page.click('.rule-family[data-group=context]')
    assert page.locator('.rule-progress').get_attribute('max')=='8'
    page.click('.rule-room header [aria-label=Fermer]')
    more_activities(page)
    page.click('#rules-open')
    page.click('.rule-book')
    page.click('[data-lesson=llevar]')
    assert 'depuis' in tap('.rule-equation b')
    page.click('.word-gloss button[aria-label="Fermer la définition"]')
    assert 'étudier' in tap('.rule-equation b',2)
    page.click('.word-gloss .verb-button')
    page.click('.verb-close')
    # Replay a particular bus exercise after the model and a contrasting example.
    page.evaluate('''()=>{
        const random=Math.random;
        try { Math.random=()=>.25;document.querySelector('.rule-start').click(); }
        finally { Math.random=random }
    }''')
    for _ in range(2):
        page.click('.rule-pass')
        page.click('.rule-room .quiz-next')
    before=page.inner_text('.rule-question')
    assert 'el bus' in before
    assert 'depuis' in tap('.rule-question')
    page.click('.word-gloss button[aria-label="Fermer la définition"]')
    assert page.inner_text('.rule-question')==before
    page.fill('.rule-form input','buscando')
    page.click('.rule-check')
    assert 'attendre' in page.inner_text('.rule-work .rule-model')
    assert page.inner_text('.rule-question')==before
    page.fill('.rule-form input','esperando')
    page.click('.rule-check')
    assert 'attendre' in tap('.rule-solution')
    assert page.evaluate('''()=>{
      const row=JSON.parse(localStorage['ruleta.v1']).ruleProgress.llevar['llevar-esperar']
      return row.guided===1 && !row.misses && !row.solo
    }''')
    page.click('.word-gloss button[aria-label="Fermer la définition"]')
    page.click('.rule-room header [aria-label=Fermer]')
    page.click('#free-topics [data-free=run]')
    subject_mode(page,'mix')
    page.click('.flow-compose')
    page.check('.flow-options input[value=words]')
    page.check('.flow-options input[value=recall]')
    page.click('.apply-modes')
    page.click('.flow-pace')
    page.click('[data-pace="7"]')
    assert page.locator('.flow-pace').get_attribute('aria-label').startswith('Rythme · 7')
    assert page.locator('.free-round').evaluate('el=>el.scrollWidth<=el.clientWidth')
    page.click('.flow-compose')
    page.click('.reset-modes')
    assert page.locator('.flow-compose').get_attribute('aria-pressed')=='false'
    flow_mode(page,'gap')
    assert page.locator('.flow-pace').is_hidden()


def claves(page,url):
    page.goto(url)
    page.evaluate("""localStorage.setItem('ruleta.v1',JSON.stringify({settings:{
        autoMic:false,autoplay:false,advanceSeconds:0}}))""")
    page.reload()
    more_activities(page)
    page.click('#rules-open')
    modal=page.locator('.rule-room')
    # The continuation shares styling with the three grammar families.
    # Check their actual identities and open the extra route separately.
    rows=modal.locator('.rule-family')
    assert rows.count()==4
    assert sorted(rows.evaluate_all("els=>els.filter(e=>e.hasAttribute('data-group')).map(e=>e.dataset.group)"))==['context','tricks','usage']
    resume=modal.locator('.rule-family.transfer-start:not([data-group])')
    assert resume.count()==1 and resume.locator('b').inner_text()=='Continuer en contexte'
    resume.click()
    modal.locator('.rule-form input').wait_for()
    assert 'rápida' in modal.inner_text()
    modal.locator('[aria-label="Fermer"]').click()
    page.click('#rules-open')
    modal.locator('.rule-book').wait_for()
    for rule in ['mente','cion','estar']:
        modal.locator('.rule-book').click()
        assert modal.locator('[data-lesson]').count()>=5
        modal.locator('[data-lesson='+rule+']').click()
        modal.locator('.rule-start').click()
        if rule=='mente':
            modal.locator('.corner-help').click()
            page.click('#word-lookup [data-rating=up]')
            ref=page.text_content('.feedback-meta code')
            assert 'page=rule-room' in ref and 'rule=mente' in ref and 'turn=1' in ref,ref
            page.click('.feedback-dialog .feedback-main')
        for question in range(5):
            answer=page.evaluate("""async id=>{
              const lesson=(await import('./js/rule-data.js')).lessons.find(l=>l.id===id)
              return lesson.items.find(i=>(lesson.ending?i.fr:i.cue)===document.querySelector('.rule-cue').textContent).answer
            }""",rule)
            assert modal.evaluate('el=>el.scrollWidth<=el.clientWidth')
            assert modal.locator('.rule-form input').is_visible()
            assert modal.locator('.rule-guide:visible').count()==int(question==0)
            if rule=='estar' and question<2:
                modal.get_by_role('button',name='Voir les choix').click()
                modal.get_by_role('button',name=answer,exact=True).click()
            else:
                if rule=='mente' and question==0:
                    modal.get_by_role('button',name='Indice').click()
                    assert '•' in modal.locator('.rule-letters').inner_text()
                if rule=='mente' and question==2:
                    modal.locator('.lookup-open').click()
                    page.fill('#word-lookup input','rapide')
                    page.click('#word-lookup .lookup-head button')
                modal.locator('.rule-form input').fill(answer)
                modal.locator('.rule-check').click()
            assert modal.locator('.rule-result.retry').count()==0
            if rule=='mente' and question==2:
                assert 'Bien vu' in modal.locator('.rule-result').inner_text()
            modal.locator('.quiz-next').click()
        assert 'En autonomie' in modal.inner_text()
        modal.get_by_role('button',name='Toutes les règles',exact=True).click()
    modal.locator('.rule-more summary').click()
    modal.locator('.rule-mix').click()
    modal.locator('.rule-tools button').first.click()
    modal.locator('.rule-pass').click()
    assert modal.locator('.rule-result.retry').count()==1
    page.reload()
    more_activities(page)
    page.click('#rules-open')
    assert modal.locator('.rule-vocab').count()==1
    modal.locator('.rule-more summary').click()
    modal.locator('.rule-vocab').click()
    page.wait_for_selector('.free-round .flow-compose[aria-pressed=true]')
    page.click('.free-round header [aria-label=Fermer]')
    exit_subject(page)
    modal.locator('header [aria-label=Fermer]').click()
    page.click('#app-search')
    page.fill('#global-query','por para')
    page.locator('.find-result').first.click()
    assert 'Por ou para' in modal.inner_text()
    page.goto(url+'#regles/llevar')
    page.wait_for_selector('.rule-room .rule-heading:has-text("Llevar")')
    assert modal.evaluate('el=>el.scrollWidth<=el.clientWidth')


def session_search(page,url):
    page.set_viewport_size({'width':360,'height':780})
    page.goto(url)
    page.click('#app-search')
    page.fill('#global-query','tener au passé')
    page.locator('.find-result').first.click()
    page.wait_for_selector('dialog.verb-sheet[data-tense=pret]')
    assert page.inner_text('dialog.verb-sheet h2')=='tener'
    page.click('.verb-close')
    page.wait_for_function("history.state.layer==null")
    page.fill('#global-query','ma séance')
    assert page.locator('.find-result[data-kind=session]').count()==3
    page.locator('.find-result').get_by_text('Un café à deux',exact=True).click()
    page.click('.fast-forward')
    assert 'Trouver une table' in page.inner_text('.guided-session header')
    page.go_back()
    page.wait_for_selector('.guided-session',state='detached')
    assert page.input_value('#global-query')=='ma séance'
    page.click('#search-back')
    more_activities(page)
    page.wait_for_selector('#session-start progress')
    assert 'Trouver une table' in page.inner_text('#session-start')
    saved=page.evaluate("JSON.parse(localStorage['ruleta.v1']).settings.sessions")
    page.click('#session-pick')
    page.click('.session-custom')
    page.click('.format-card[data-mode=recall]')
    page.click('.run-formats')
    page.wait_for_selector('.free-round .free-say')
    page.click('.free-round .shell-back')
    assert page.is_visible('.session-custom')
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).settings.sessions")==saved


def rumba(page,url):
    page.set_viewport_size({'width':390,'height':844})
    page.goto(url)
    page.wait_for_selector('#next-step')
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const st=load();
      Object.assign(st.settings,{autoMic:false,advanceSeconds:0,autoplay:false,sound:false});
      save(st);
    }""")
    page.reload()
    more_activities(page)
    page.click('#session-pick')
    page.locator('.session-option').first.click()
    def current():
        return page.evaluate("""async ()=>{
          const st=(await import('./js/store.js')).load();
          const plan=(await import('./js/journey.js')).journeyFor(st,st.settings.sessionId);
          const {stage,cursor,results}=plan.state;
          const t=plan.stages[stage].tasks[cursor];
          return {stage,cursor,results,xp:st.xp,es:t?.row?.es || t?.card.es};
        }""")
    def close():
        page.click('.guided-session header [aria-label=Fermer]')
        page.wait_for_selector('.guided-session',state='detached')
    for stage in range(3):
        assert page.locator('.session-cards button').count()==4
        page.click('.session-begin')
        for cursor in range(10):
            state=current()
            assert (state['stage'],state['cursor'])==(stage,cursor)
            if (stage,cursor)==(0,4):
                page.click('.session-help summary')
                page.wait_for_function("JSON.parse(localStorage.getItem('ruleta.v1')).settings.sessions.run.aided")
                close()
                page.reload()
                more_activities(page)
                page.wait_for_selector('#session-start progress')
                more_activities(page)
                page.click('#session-start')
                assert current()==state
            if cursor>=8:
                assert page.locator('.session-partner b').is_visible()
            assert page.eval_on_selector('.guided-session','el=>el.scrollWidth<=el.clientWidth')
            page.fill('.guided-session input',state['es'])
            page.press('.guided-session input','Enter')
            page.click('.guided-session section > .quiz-next')
        assert current()['cursor']==10
        if stage<2:
            page.click('.session-next')
    assert '17 phrases' in page.inner_text('.session-score')
    assert '+147 XP' in page.inner_text('.session-score')
    assert current()['xp']==147
    page.click('.session-sprint')
    page.wait_for_selector('.sprint-lengths')
    page.click('.sprint header [aria-label="Fermer le sprint"]')
    finish=page.locator('.guided-session').get_by_text('Terminer',exact=True)
    # Sample after the click handler, before the delayed dialog close event.
    finish.evaluate('''el=>el.addEventListener("click",()=>{
        window.resumeAtFinish=document.querySelector("#session-start").getClientRects().length;
    },{once:true})''')
    finish.click()
    assert page.evaluate('window.resumeAtFinish')==0
    more_activities(page)
    assert not page.is_visible('#session-start')
    page.click('#session-pick')
    assert 'Nouvelle variante' in page.locator('.session-option').first.inner_text()
    page.locator('.session-option').nth(2).click()
    page.click('.fast-forward')
    assert current()['cursor']==4 and current()['xp']==147
    page.fill('.guided-session input','¡Qué alivio!')
    page.press('.guided-session input','Enter')
    page.wait_for_selector('.guided-session .free-line.correct')
    assert current()['results']==['ssssr']
    close()
    more_activities(page)
    page.click('#session-start')
    assert current()['cursor']==5
    close()
    more_activities(page)
    page.click('#music-sprint')
    page.wait_for_selector('.sprint-lengths')


def vuelta(page,url):
    page.set_viewport_size({'width':360,'height':780})
    page.goto(url)
    page.wait_for_selector('#next-step')
    page.evaluate("""localStorage.setItem('ruleta.v1',JSON.stringify({settings:{
        autoMic:false,autoplay:false,sound:false,advanceSeconds:0,goal:2}}))""")
    page.reload()
    def saved():
        return page.evaluate("JSON.parse(localStorage['ruleta.v1'])")
    def session():
        return saved()['settings']['sessions']['coffee']
    def close():
        page.click('.guided-session header [aria-label=Fermer]')
        page.wait_for_selector('.guided-session',state='detached')
    def answer(text):
        page.fill('.guided-session input',text)
        page.press('.guided-session input','Enter')
        page.click('.guided-session section > .quiz-next')
    page.click('#app-search')
    page.fill('#global-query','Prévoir la suite')
    page.locator('.find-result').first.click()
    page.click('.fast-forward')
    assert session()['stage']==2 and session()['results']==['','','ssss']
    page.click('.session-help summary')
    page.wait_for_function("JSON.parse(localStorage['ruleta.v1']).settings.sessions.coffee.aided")
    close()
    page.wait_for_function('history.state?.layer==null')
    page.click('#search-back')
    more_activities(page)
    page.click('#session-pick')
    assert page.locator('.session-scene').count()==9
    page.get_by_role('button',name='Trouver une table').click()
    page.click('.session-begin')
    close()
    more_activities(page)
    page.click('#session-pick')
    page.get_by_role('button',name='Prévoir la suite').click()
    assert session()['aided'] and session()['cursor']==4
    for _ in range(4):
        page.locator('.session-help button').last.click()
    for _ in range(2):
        model=page.evaluate("""async()=>{
          const st=(await import('./js/store.js')).load();
          const {journeyFor}=await import('./js/journey.js');
          return journeyFor(st,'coffee').stages[2].tasks[st.settings.sessions.coffee.cursor].row.es;
        }""")
        answer(model)
    assert saved()['dayCount']==2 and saved()['streak']==1
    assert 'Trouver une table' in page.inner_text('.session-next')
    assert '1 étape sur 3' in page.inner_text('.session-score')
    assert '0 mot' not in page.inner_text('.session-score')
    page.click('.session-variant')
    def current():
        return page.evaluate("""async()=>{
          const {load,today}=await import('./js/store.js'),st=load();
          const {returnTasks,journeyFor}=await import('./js/journey.js');
          const t=returnTasks(journeyFor(st,'coffee'),today(),true)[0];
          return [t.intent,t.row.fr,t.row.es];
        }""")
    intent,fr,es=current()
    assert page.inner_text('.guided-session h2')==intent
    assert page.eval_on_selector('.guided-session','el=>el.scrollWidth<=el.clientWidth')
    page.click('.session-help summary')
    assert fr in page.inner_text('.session-help details')
    answer(es)
    assert 'avec aide' in page.inner_text('.session-score')
    page.click('.guided-session .quiz-next')
    assert page.locator('#session-review').is_hidden()
    assert session()['cursor']==10 and saved()['xp']==12
    page.evaluate("""()=>{
      const st=JSON.parse(localStorage['ruleta.v1']);
      st.settings.sessions.coffee.returns[2].day='2020-01-01';
      localStorage.setItem('ruleta.v1',JSON.stringify(st));
    }""")
    page.reload()
    more_activities(page)
    page.click('#session-review')
    assert current()[2]!=es
    close()
    more_activities(page)
    page.click('#session-review')
    answer(current()[2])
    page.click('.guided-session .quiz-next')
    page.wait_for_selector('#session-review',state='hidden')
    assert saved()['dayCount']==4 and saved()['xp']==17 and session()['returns']['2']['done']
    more_activities(page)
    page.click('#session-start')
    page.wait_for_selector('.guided-session input')
    assert session()['stage']==0 and session()['cursor']==0
    assert session()['results']==['','','ssssssssrr']


def ritmo(page,url):
    import re
    page.set_viewport_size({'width':360,'height':760})
    page.add_init_script("""window.said=[]; speechSynthesis.speak=u=>said.push(u.text);
      if(!localStorage.getItem('ruleta.v1'))localStorage.setItem('ruleta.v1',JSON.stringify({
        settings:{autoMic:false,autoplay:true,advanceSeconds:0,sound:false}}))""")
    page.goto(url)
    page.click('[data-free=collection-course]')
    page.click('.lobby-type[data-type=words]')
    assert page.input_value('.tier-book [aria-label="Type de fiche"]')=='words'
    assert page.locator('.tier-book .form-inventory').count()==0
    page.click('.tier-book header [aria-label=Fermer]')
    page.click('.lobby-type[data-type=verbs]')
    assert page.input_value('.tier-book [aria-label="Type de fiche"]')=='verbs'
    page.click('.tier-book .form-inventory summary')
    page.wait_for_selector('.form-plan .form-nudge')
    assert 0<page.locator('.form-plan .form-nudge').count()<=3
    page.locator('.form-nudge').first.get_by_text('Unité ›').click()
    page.wait_for_selector('#drill[open]')
    assert page.locator('#drill .skill').count()==18
    page.locator('#drill .skill[aria-pressed=false]').first.click()
    assert page.locator('#drill .skill[aria-pressed=true]').count()==2
    page.click('#drill .go')
    page.wait_for_selector('#r-subj.land')
    page.click('#btn-quit')
    page.wait_for_selector('.subject-home')
    subject_mode(page,'mix')
    page.wait_for_selector('.free-round .flow-compose')
    assert page.locator('.free-round .form-inventory').count()==0
    page.click('.free-round header button[aria-label=Fermer]')
    exit_subject(page)
    page.click('#speaking')
    page.click('#meeting-start')
    page.check('.meeting input[value="3"]')
    page.click('.meeting .meeting-start')
    # The displayed conjugation is a cue. Mark just this person, then
    # verify independent credit on the second encounter without the cue.
    puedo=page.locator('.dialogue-prep [data-known-key="form:poder|pres|0"]')
    puedo.click()
    enter_dialogue(page)
    def prompt():
        text=page.inner_text('.exchange-current .exchange-prompt [lang=es]')
        page.wait_for_function('q=>said.some(s=>s.includes(q))',arg=text)
        return text
    def say(answer):
        page.fill('.exchange-input',answer)
        page.click('.exchange-submit')
    first=prompt()
    day=re.search('el (jueves|viernes|sábado|domingo)',first)[0]
    say('Sí, '+day+' puedo')
    assert page.evaluate("!JSON.parse(localStorage['ruleta.v1']).items['poder|pres|0']")
    time=re.search('a las (tres|cuatro|cinco|seis)',prompt())[0]
    say('Sí, '+time+' me sirve')
    assert day in prompt()
    say('Sí, nos vemos allí')
    page.click('.exchange-next')
    page.select_option('.meeting-level select',label='Libre')
    page.check('.meeting input[value="8"]')
    page.click('.meeting .meeting-start')
    assert not puedo.is_visible()
    enter_dialogue(page)
    second=prompt()
    assert first!=second
    say('Sí, '+re.search('el (jueves|viernes|sábado|domingo)',second)[0]+' puedo')
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).items['poder|pres|0'].g")==3
    assert page.locator('.meeting').evaluate('el=>el.scrollWidth<=el.clientWidth')
    page.click('.meeting header button[aria-label=Fermer]')
    page.reload()
    page.click('#speaking')
    page.click('#meeting-start')
    assert page.input_value('.meeting-level select')=='Libre'
    assert page.is_checked('.meeting input[value="8"]')


def verb_wall(page,url):
    page.add_init_script("""if(!localStorage.getItem('ruleta.v1'))localStorage.setItem('ruleta.v1',JSON.stringify({
      settings:{mode:'type',autoMic:false,autoplay:false,advanceSeconds:0,sound:false}}))""")
    page.goto(url)
    page.click('#choose')
    assert page.locator('.verb-next-step').count()==3
    assert page.locator('.verb-next-step:visible').count()==0
    assert 'Présent' in page.inner_text('#drill .verb-continue')
    # The fresh regular recommendation and the three-family choice are identical.
    assert page.locator('#drill .verb-continue, #drill .play-regular').count()==1
    assert '3 familles' in page.inner_text('#drill .verb-continue')
    assert page.is_hidden('#drill .verb-assessment')
    assert page.locator('.verb-tiles:not(.dormant) .verb-ring').count()==3
    assert not page.is_visible('.verb-tile[data-group=tener]')
    assert page.locator('#drill').evaluate('d=>d.scrollWidth<=d.clientWidth')
    page.click('.verb-tile[data-group=er]')
    assert page.locator('#drill .tense-row').count()>=5
    practice_filter(page,'regular-tense','impf','cond')
    assert 'Imparfait · Conditionnel' in page.inner_text('#drill .selected-family')
    page.click('#drill [data-for=regular-tense]')
    sheet=page.locator('.verb-choice[open]')
    sheet.locator('.clear').click()
    assert sheet.locator('.apply').is_disabled()
    sheet.locator('input[data-option=fut]').check()
    sheet.locator('.cancel').click()
    sheet.wait_for(state='detached')
    assert 'Imparfait · Conditionnel' in page.inner_text('#drill .selected-family')
    page.click('#drill .regular-options > summary')
    page.click('#drill .all-regular')
    assert page.locator('#drill .wall .study-title strong').all_text_contents()==['Imparfait','Conditionnel']
    page.click('#drill .wall-back')
    assert 'Imparfait · Conditionnel' in page.inner_text('#drill .selected-family')
    page.click('[data-open-skill="conocer|pres"]')
    assert page.inner_text('.verb-people')=='yo'
    assert 'conozco' in page.inner_text('.conjugation table')
    page.click('#drill .wall .go')
    page.wait_for_selector('#r-subj.land')
    assert page.inner_text('#r-verb b')=='conocer'
    assert page.inner_text('#r-subj b')=='yo'
    page.click('#btn-quit')
    page.click('#choose')
    assert page.evaluate("""()=>{
      const rect=s=>document.querySelector('#drill '+s).getBoundingClientRect();
      return rect('.shell-back').right<=rect('h2').left && rect('h2').right<=rect('.lookup-open').left &&
        rect('.lookup-open').right<=rect('.quick-gear').left && rect('.corner-help').top>rect('form').bottom;
    }""")
    page.click('.other-verbs summary')
    page.click('.verb-tile[data-group=tener]')
    page.click('[data-open-skill="tener|pres"]')
    assert page.locator('.verb-people span').count()==4
    page.click('.conjugation summary')
    assert page.is_hidden('.conjugation table')
    page.click('.wall-back')
    page.click('.wall-back')
    page.click('.verb-custom > summary')
    page.click('.compose')
    page.click('[data-tense=pret]')
    assert page.locator('.skill[aria-pressed=true]').count()==3
    assert page.locator('.primers .conjugation[open] table th.highlight,.primers .conjugation[open] table td.highlight').count()==10
    assert '-ER / -IR' in page.inner_text('.primers .conjugation[open] thead')
    page.click('#drill .composer .go')
    page.wait_for_selector('#r-subj.land')
    assert page.inner_text('#r-tense b')=='Pretérito'
    page.click('#btn-quit')
    page.wait_for_selector('#choose')
    assert page.evaluate("""async()=>{
      const {load,save,grade}=await import('./js/store.js');
      const {memorySnapshot}=await import('./js/memory.js');
      const st=load();
      const seen=memorySnapshot(st).verbs.includes('conocer') && !st.total;
      for (const f of [0,1,2,4])grade(st,'tener|pres|'+f,3);
      grade(st,'cantar|pret|1',0);
      const {verbSense,resolveVerb}=await import('./js/verb-roster.js');
      const {observe}=await import('./js/review.js');
      observe(st,verbSense(st,resolveVerb('tener')),'shown');
      save(st);
      return seen;
    }""")
    page.reload()
    page.click('#choose')
    page.click('.verb-custom > summary')
    page.click('.verb-ideas summary')
    page.click('.verb-next-step[data-open-skill="-ar|pret"]')
    assert page.inner_text('.verb-people .weak')=='tú'
    page.click('.wall .go')
    page.wait_for_selector('#r-subj.land')
    assert page.inner_text('#r-subj b')=='tú'
    page.click('#btn-quit')
    page.click('#choose')
    page.click('.verb-tile[data-group=tener]')
    page.click('.review-next')
    assert page.is_hidden('.conjugation table')
    page.click('#drill .wall .go')
    page.wait_for_selector('#r-subj.land')
    assert page.inner_text('#r-verb b')=='avoir'
    assert 'tener' not in page.inner_text('#v-play')
    page.click('#btn-quit')
    page.click('[data-free=collection-course]')
    subject_mode(page,'mix')
    page.click('.free-round .flow-book')
    page.locator('.book-links').get_by_role('button',name='Parties du corps',exact=True).click()
    assert page.locator('.book-related details').count()>=8
    page.click('.book-return')
    assert page.is_visible('.book-links')
    assert page.is_hidden('.book-related')


def task_dialogues(page,url):
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{mode:'type',autoMic:false,autoplay:false,sound:false,advanceSeconds:0}})""")
    page.goto(url)
    page.click('[data-free=theme-26]')
    page.click('.lobby-talk')
    for level in [1,2,3]:
        choices=page.locator(f'.scenario-list [data-tier="{level}"] .scenario-entry')
        ids=choices.evaluate_all('els=>els.map(el=>el.dataset.scenario)')
        assert len([key for key in ids if '-task-use-' not in key])==3,ids
        assert [key for key in ids if '-task-use-' in key]==(['theme-26-task-use-ride'] if level==1 else []),ids
        assert choices.evaluate_all('els=>els.every(el=>el.scrollWidth<=el.clientWidth+1)')
    choose_scenario(page,'theme-26-task-compromise')
    def turn():
        return page.inner_text('.exchange-current .exchange-prompt')
    def pick(index):
        page.click('.exchange-choices-toggle')
        page.locator('.exchange-options .exchange-option').nth(index).click()
    assert 'descansar' in turn()
    pick(0)
    assert 'Luis' in turn() and 'mañana' not in turn()
    pick(1)
    midway=turn()
    assert 'descansar' in midway
    page.reload()
    page.click('[data-free=theme-26]')
    assert 'Bronze' in page.inner_text('.lobby-start')
    page.click('.lobby-talk')
    saved=page.locator('.scenario-list [data-scenario=theme-26-task-compromise]')
    assert 'Reprendre' in saved.inner_text()
    saved.click()
    assert turn()==midway
    pick(0)
    assert 'Ana' in turn()
    pick(1)
    page.wait_for_selector('.exchange-reply')

def enlaces(page,url):
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{mode:'type',autoMic:false,autoplay:false,sound:false,advanceSeconds:0}})""")
    page.goto(url)
    page.click('[data-free=theme-26]')
    assert 'Choisir un itinéraire · 4 fiches' in page.inner_text('[data-relation=categories]')
    page.click('.lobby-all')
    page.click('.lobby-type[data-type=scenarios]')
    assert page.locator('.tier-book .scenario-entry:not([data-scenario*="-task-use-"])').count()==9
    assert page.locator('.tier-book [data-scenario^=theme-26-task-]:not([data-scenario*="-task-use-"])').count()==6
    added=page.locator('.tier-book [data-scenario*="-task-use-"]')
    assert added.count()==1 and added.get_attribute('data-scenario')=='theme-26-task-use-ride'
    assert 'Vocabulaire lié' in page.inner_text('.book-links')
    page.click('.tier-book header button[aria-label=Fermer]')
    page.click('.lobby-talk')
    page.click('[data-scenario=theme-26-duration-1]')
    prep=page.locator('.dialogue-prep')
    assert prep.locator('.prep-copy b').all_text_contents().count('no')==1
    assert prep.locator('.prep-copy b').first.inner_text()=='quiero'
    assert not page.is_visible('.exchange-input')
    prep.locator('.prep-copy').first.click()
    assert 'vouloir' in page.inner_text('.word-gloss')
    page.click('.word-gloss [aria-label="Fermer la définition"]')
    mark=prep.locator('[data-known-key="form:querer|pres|0"]')
    for level in ['known','mastered','retired','none','known']:
        mark.click()
        assert mark.get_attribute('data-level')==level
        assert prep.locator('.prep-practice').is_visible()==(level=='none')
    assert prep.evaluate('el=>el.scrollWidth<=el.clientWidth')
    enter_dialogue(page)
    page.wait_for_selector('.exchange-input')
    assert page.evaluate("!JSON.parse(localStorage['ruleta.v1']).items['querer|pres|0']")
    page.reload()
    page.click('[data-free=run]')
    assert page.locator('.lobby-progress tbody tr').count()==3
    page.click('.lobby-all')
    page.click('.lobby-book')
    practice_filter(page,'tier-kind','scenarios',root='.tier-book')
    practice_filter(page,'tier-level','2',root='.tier-book')
    assert page.is_visible('.tier-book [data-scenario=run-pain]')
    assert not page.is_visible('.tier-book [data-scenario=run-plan]')
    page.click('.tier-book header button[aria-label=Fermer]')
    page.click('.lobby-talk')
    page.click('[data-scenario=run-plan]')
    enter_dialogue(page)
    def current():
        return page.inner_text('.exchange-current .exchange-prompt')
    def answer():
        page.click('.exchange-choices-toggle')
        page.locator('.exchange-options .exchange-option').first.click()
    first=current()
    answer()
    midway=current()
    page.reload()
    page.click('[data-free=run]')
    page.click('.lobby-start')
    assert current()==midway
    assert not page.is_visible('.dialogue-prep')
    assert page.input_value('.free-round .flow-mode')=='talk'
    assert current()==midway
    answer()
    answer()
    page.click('.exchange-next')
    page.wait_for_selector(".talk-coverage summary")
    result_options(page)
    page.get_by_role('button',name='Rejouer',exact=True).click()
    enter_dialogue(page)
    assert current()!=first
    assert page.locator('.free-round').evaluate('el=>el.scrollWidth<=el.clientWidth')


def shared_pain(page,url):
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{autoMic:false,autoplay:false,sound:false,advanceSeconds:0}})""")
    page.goto(url)
    for context,terms in [('run',['la rodilla','la pierna','el pie','el tobillo']),
                          ('theme-18',['la pierna','la espalda','el hombro','el brazo'])]:
        page.click('[data-free=run]')
        if context!='run':
            page.click('.subject-home [data-link-id=theme-18]')
        page.click('.lobby-talk')
        page.click('[data-scenario="'+context+'-pain"]')
        enter_dialogue(page)
        page.wait_for_selector('.scene-test')
        earlier=None
        for round_number in range(2):
            for turn in range(3):
                page.click('.exchange-choices-toggle')
                options=page.locator('.exchange-options .exchange-option')
                if turn==0:
                    selection=options.all_inner_texts()
                    assert len(selection)==2 and all(any(word in text for word in terms) for text in selection)
                    if earlier:
                        assert not any(earlier in text for text in selection[:1])
                    earlier=next(word for word in terms if word in selection[0])
                options.first.click()
            page.click('.exchange-next')
            page.wait_for_selector('.talk-coverage')
            if round_number==0:
                result_options(page)
                page.get_by_role('button',name='Rejouer',exact=True).click()
                enter_dialogue(page)
        page.reload()


def paso_pilots(page,url):
    # Check the discoverable routes as well as the engine's branch audit.
    page.set_viewport_size({'width':360,'height':740})
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{autoMic:false,autoplay:false,sound:false,advanceSeconds:0}})""")
    page.goto(url)
    for topic,card in [('run','run-plan'),('coffee','coffee-plan'),('feel','feel-talk')]:
        page.click('[data-free="'+topic+'"]')
        page.click('.lobby-talk')
        page.click('[data-scenario="'+card+'"]')
        enter_dialogue(page)
        starts=[]
        for attempt in range(2):
            page.wait_for_selector('.exchange-current .exchange-prompt')
            starts.append(page.inner_text('.exchange-current .exchange-prompt'))
            for turn in range(3):
                page.click('.exchange-choices-toggle')
                replies=page.locator('.exchange-options .exchange-option')
                assert replies.count()==2
                assert page.locator('.free-round').evaluate('el=>el.scrollWidth<=el.clientWidth')
                replies.nth(attempt).click()
            page.click('.exchange-next')
            page.wait_for_selector('.talk-coverage')
            assert 'Avec aide' in page.inner_text('.round-result')
            assert not page.is_visible('.round-summary .advance-pause')
            if attempt==0:
                result_options(page)
                page.get_by_role('button',name='Rejouer',exact=True).click()
                enter_dialogue(page)
        assert starts[0]!=starts[1]
        status=page.evaluate("id=>JSON.parse(localStorage['ruleta.v1']).settings.scenarioProgress[id]",card)
        assert status['days']==[] and not status['fast'] and not status['pending']
        page.reload()


def paso_small(page,url):
    page.goto(url+'#reglages')
    page.click('.pref-toggle[aria-controls=prefs-learning]:visible')
    page.click('.pace-options > summary')
    page.select_option('[data-k=paceBand]','off')
    page.click('.pref-toggle[aria-controls=prefs-voice]:visible')
    page.select_option('[data-k=advanceSeconds]','0')
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const {colorGroup}=await import('./js/free-data.js');
      const {openFree}=await import('./js/free.js');
      const st=load();
      Object.assign(st.settings,{autoMic:false,autoplay:false,sound:false,spins:15,advanceSeconds:0});
      save(st);
      openFree('colors',st,()=>save(st),'words',{id:'colors',title:'Couleurs',items:colorGroup.items.slice(0,4),rows:[],social:[]});
    }""")
    batch=[]
    for _ in range(2):
        answer=finish_preview(page,required=True)
        batch.append((page.inner_text('.free-round h2'),answer))
        page.locator('.free-round .quiz-choices').get_by_text(answer,exact=True).click()
        page.click('.free-round .quiz-next')
    assert len(set(batch))==2
    assert '2 / 2' in page.inner_text('.round-result')
    assert page.inner_text('.round-summary .quiz-next')=='De mémoire'
    page.click('.round-summary .quiz-next')
    for cue,answer in batch:
        page.wait_for_selector(".free-round [data-task=recall] input")
        assert page.inner_text('.free-round h2')==cue
        page.fill('.free-say input',answer)
        page.click('.free-say [type=submit]')
        page.click('.free-round .quiz-next')
    assert 'Dialogue' not in page.inner_text('.round-summary')
    assert 'Autre thème' in page.inner_text('.round-summary')
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).settings.paceBand==='off'")


def next_level(page,url):
    # A manual revisit may return to the next vocabulary tier only when
    # the previous word award exists. Do not credit the guided replay.
    page.goto(url)
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const {packs}=await import('./js/free-data.js');
      const {progression}=await import('./js/levels.js');
      const {dialogueList}=await import('./js/topic-study.js');
      const {startScenario,finishScenario}=await import('./js/scenario-progress.js');
      const st=load(),pack=packs.find(p=>p.id==='run'),progress=progression(pack,st);
      Object.assign(st.settings,{autoMic:false,sound:false,autoplay:false,advanceSeconds:0});
      for(const c of progress.scope().cards)
        progress.record({type:'recall',targets:[c],outcome:'right',day:'2026-01-10'});
      progress.choose(1);
      for(const scene of dialogueList(pack,progress).filter(d=>d.level===1)){
        for(const day of ['10','11','12']){
          startScenario(st,scene,{});
          finishScenario(st,scene,'right','2026-01-'+day);
        }
      }
      save(st);
    }""")
    page.reload()
    page.click('[data-free=run]')
    page.click('.lobby-talk')
    page.click('[data-scenario=run-plan]')
    enter_dialogue(page)
    for _ in range(3):
        page.click('.exchange-choices-toggle')
        page.locator('.exchange-options .exchange-option').first.click()
    page.click('.exchange-next')
    page.wait_for_selector('.talk-coverage')
    assert page.inner_text('.round-summary .quiz-next')=='Continuer · Argent'
    result_options(page)
    assert page.get_by_role('button',name='Rejouer',exact=True).is_visible()
    assert not page.is_visible('.round-summary .advance-pause')
    page.click('.round-summary .quiz-next')
    page.wait_for_selector('.free-round .study-ready')
    while page.is_visible('.study-ready'):page.click('.study-ready')
    page.wait_for_selector('.free-round section[data-task=words]')
    assert page.evaluate("""()=>{
      const p=JSON.parse(localStorage['ruleta.v1']).topicProgress.run;
      return p.earned===1 && p.choice===null;
    }""")

    # A real lapse, unlike a guided revisit, prioritizes repair even on a
    # scenario with prior credit. The learner can choose another next step.
    page.reload()
    page.click('[data-free=run]')
    page.click('.lobby-talk')
    page.click('[data-scenario=run-plan]')
    enter_dialogue(page)
    for _ in range(3):
        page.click('.exchange-unknown')
        page.click('.exchange-continue')
    page.click('.exchange-next')
    page.wait_for_selector('.talk-coverage')
    assert page.inner_text('.round-summary .quiz-next') in ('Revoir le dialogue','Revoir les phrases')
    result_options(page)
    assert page.get_by_role('button',name='Rejouer',exact=True).is_visible()


def study_lesson(page,answers):
    rows=page.locator('.pass-preview>div:has(b)').evaluate_all(
        "rows=>rows.map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent,r.querySelector('.place-word').dataset.knownKey])")
    assert 1<=len(rows)<=4
    answers.update((fr,es) for fr,es,_ in rows)
    page.click('.study-ready')
    return rows


def lesson_answer(page,answers):
    title=page.inner_text('.free-round h2')
    if title in answers:return answers[title]
    return page.evaluate("""async ([title,seen])=>{
        const {wordContext}=await import('./js/word-lesson.js')
        const {uniqueCards}=await import('./js/catalog.js')
        const {packs}=await import('./js/free-data.js')
        return [...packs.find(p=>p.id==='run').items,...uniqueCards]
          .find(c=>seen.includes(c.es) && wordContext(c)?.translation===title)?.es
    }""",[title,list(answers.values())])


def answer_lesson(page,answers):
    es=lesson_answer(page,answers)
    assert es, page.inner_text('.free-round h2')
    if page.is_visible('.free-round .quiz-choices'):
        page.locator('.free-round .quiz-choices').get_by_text(es,exact=True).click()
    else:
        page.fill('.free-round form input',es)
        page.click('.free-round button[type=submit]')
    page.locator('.free-round .quiz-next').filter(has_text='Continuer').first.click()
    return es


def guided_pass(page,url):
    page.set_viewport_size({'width':360,'height':740})
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{autoMic:false,autoplay:false,sound:false,advanceSeconds:0}})""")
    page.goto(url)
    page.click('#free-topics [data-free=run]')
    page.click('.lobby-level[data-level="2"]')
    page.click('.lobby-type[data-type=words]')
    assert page.get_by_label('Niveau du carnet',exact=True).input_value()=='2'
    assert page.get_by_label('Type de fiche',exact=True).input_value()=='words'
    page.click('.tier-book .shell-back')
    page.click('.lobby-all')
    page.click('.lobby-level[data-level="1"]')
    page.click('.lobby-start')
    meanings={}
    seen={}
    resumed=False
    for i in range(15):
        if page.is_visible('.pass-preview'):
            assert i==0 or i>=5
            added=study_lesson(page,meanings)
            assert len(added)==4 if not i else len(added)>=2
        assert f'{i} / 15' in page.inner_text('.free-round .flow-progress')
        title=page.inner_text('.free-round h2')
        if i==3:
            page.click('.free-round .shell-back')
            page.reload()
            page.click('#other-step')
            assert title==page.inner_text('.free-round h2')
        mode=page.locator('.free-round section[data-task]').get_attribute('data-task')
        assert not page.is_visible('.new-cue')
        if mode=='recall' and not resumed:
            resumed=True
            answer=lesson_answer(page,meanings)
            page.fill('.free-round form input',answer)
            page.click('.free-round .corner-help')
            page.wait_for_selector('#word-lookup .lookup-hint')
            page.click('#word-lookup .lookup-head button')
            page.click('.free-round .quick-gear')
            page.click('.mode-drawer summary')
            page.wait_for_selector('.mode-drawer input[value=recall]:checked')
            page.click('#quick-settings header button')
            assert page.input_value('.free-round form input')==answer
        es=answer_lesson(page,meanings)
        seen.setdefault(es,[]).append(mode)
    assert resumed and len(seen)>4
    assert '15 / 15' in page.inner_text('.round-result')
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).topicProgress.run.pace")==10
    page.reload()
    page.click('#other-step')
    assert '15 / 15' in page.inner_text('.round-result')
    page.locator('.round-summary button').filter(has_text='Dialogue').first.click()
    page.wait_for_selector('.round-summary',state='detached')
    enter_dialogue(page)
    page.wait_for_selector('.exchange-input')
    assert 'Course à pied' in page.inner_text('.free-round header')
    term=page.locator('.study-terms button').first
    if term.is_visible():
        fr=term.inner_text()
        term.click()
        assert fr in page.inner_text('.word-gloss')
        assert page.locator('.word-gloss button[aria-label=Écouter]').count()==1
        assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).settings.sceneBookmarks.run.assisted")


def guided_retry(page,url):
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{autoMic:false,autoplay:false,sound:false,advanceSeconds:0,spins:5}})""")
    page.goto(url)
    page.click('#other-step')
    topic=page.evaluate("JSON.parse(localStorage['ruleta.v1']).settings.lastGoal.id")
    meanings=page.locator('.pass-preview>div:has(b)').evaluate_all(
        "rows=>Object.fromEntries(rows.map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent]))")
    assert len(meanings)==4
    page.click('.study-ready')
    missed=set()
    for i in range(5):
        if page.is_visible('.pass-preview'):study_lesson(page,meanings)
        title=page.inner_text('.free-round h2')
        if page.is_visible('.free-round .quiz-choices'):
            options=page.locator('.free-round .quiz-choices button')
            answers=options.all_inner_texts()
            right=answers.index(meanings[title])
            if not i:options.nth(right).click()
            else:
                missed.add(title)
                options.nth((right+1)%options.count()).click()
        else:page.get_by_role('button',name='Je ne sais pas',exact=True).click()
        page.locator('.free-round .quiz-next').filter(has_text='Continuer').first.click()
    assert len(missed)>=3
    assert '1 / 5' in page.inner_text('.round-result')
    page.reload()
    page.click('#other-step')
    page.click('.round-summary .score-toggle')
    assert all(meanings[fr] in page.inner_text('.score-details') for fr in missed)
    flag=page.locator('.score-details .word-difficult').first
    flag.click()
    assert flag.get_attribute('aria-pressed')=='true'
    assert '0/3' in flag.get_attribute('aria-label')
    flag.click()
    assert flag.get_attribute('aria-pressed')=='false'
    if page.is_visible('.round-summary .other-actions summary'):page.click('.round-summary .other-actions summary')
    page.get_by_role('button',name='Terminer',exact=True).click()
    page.wait_for_selector('.free-round',state='detached')
    assert page.evaluate("id=>!JSON.parse(localStorage['ruleta.v1']).settings.activePasses[id]",topic)
    exit_subject(page)
    page.click('#other-step')
    question=page.inner_text('.free-round .flow-progress')
    page.click('.free-round .quick-gear')
    page.click('#quick-settings [aria-controls=prefs-learning]')
    previous=page.input_value('#learning-mix')
    page.select_option('#learning-mix','focus' if previous!='focus' else 'explore')
    page.click('#learning-undo')
    assert page.input_value('#learning-mix')==previous
    page.click('#quick-settings .pace-options summary')
    page.select_option('#pace-low','55')
    page.select_option('#pace-high','85')
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).settings.paceBand")=='55-85'
    page.click('#learning-undo')
    assert page.input_value('#pace-low')=='55' and page.input_value('#pace-high')=='80'
    assert page.inner_text('.free-round .flow-progress')==question
    page.click('#quick-settings [aria-controls=prefs-learning]')
    page.click('#quick-settings [aria-controls=prefs-practice]')
    assert '5 questions' in page.inner_text('#pass-length')
    page.select_option('#quick-settings [data-k=spins]','15')
    assert '15 questions' in page.inner_text('#pass-length')
    page.click('.mode-drawer summary')
    page.check('.mode-drawer input[value=recall]')
    page.uncheck('.mode-drawer input[value=words]')
    page.click('.mode-drawer .apply-modes')
    page.click('.free-round .shell-back')
    page.reload()
    page.click('#other-step')
    # Exploring recall cannot displace the unfinished guided word pass.
    page.wait_for_selector('.free-round section[data-task=words], .free-round .pass-preview, .free-round section[data-task=recall]')
    assert page.evaluate("id=>JSON.parse(localStorage['ruleta.v1']).settings.activePasses[id].rolling",topic)


def feedback_log(page,url):
    page.set_viewport_size({'width':360,'height':740})
    page.goto(url)
    page.click('[data-free=run]')
    page.click('.lobby-talk')
    page.click('[data-scenario=run-plan]')
    enter_dialogue(page)
    prompt=page.inner_text('.exchange-current .exchange-prompt')
    page.fill('.exchange-input','private draft')
    page.click('.free-round .corner-help')
    page.click('#word-lookup [data-rating=down]')
    note='Mauvais indice <b>ici</b>'
    page.fill('.feedback-dialog textarea',note)
    page.click('.feedback-dialog .feedback-main')
    assert page.input_value('.exchange-input')=='private draft'
    assert page.inner_text('.exchange-current .exchange-prompt')==prompt
    page.fill('.exchange-input','')
    page.click('.exchange-choices-toggle')
    page.locator('.exchange-options .exchange-option').first.click()
    page.wait_for_selector('.exchange[data-turn="2"]')
    page.click('.free-round .quick-gear')
    page.click('#quick-settings [data-rating=up]')
    assert 'Enregistré' in page.inner_text('.feedback-body')
    page.fill('.feedback-dialog textarea','Très bien')
    page.reload()
    page.goto(url+'#reglages')
    page.click('#feedback-settings button:first-child')
    assert page.locator('.feedback-row').count()==2
    assert page.locator('.feedback-row b').count()==0
    assert note in page.inner_text('.feedback-body')
    with page.expect_download() as dl:
        page.click('.feedback-dialog .feedback-main')
    text=dl.value.path().read_text(encoding='utf-8')
    assert 'private draft' not in text and 'ruleta.v1' not in text
    assert 'Très bien' in text and note in text and 'Course à pied' in text and ' '.join(prompt.split()) in text, text
    assert page.inner_text('.release') in text
    for key in ['page=free-round','topic=run','mode=talk','level=1','scenario=run-plan','turn=1','turn=2']:
        assert key in text, text
    search='.feedback-dialog input[type=search]'
    page.fill(search,'run-plan turn=1')
    assert page.locator('.feedback-row:visible').count()==1
    assert note in page.inner_text('.feedback-row:visible')
    with page.expect_download() as selected:
        page.click('.feedback-dialog .feedback-main')
    subset=selected.value.path().read_text(encoding='utf-8')
    assert note in subset and 'turn=2' not in subset and 'Très bien' not in subset
    report_id=page.locator('.feedback-row:visible small:last-child').inner_text()
    page.fill(search,report_id)
    assert page.locator('.feedback-row:visible').count()==1
    page.fill(search,'tres bien')
    assert page.locator('.feedback-row:visible').count()==1
    page.fill(search,'')
    page.locator('.feedback-row').first.click()
    page.fill('.feedback-dialog textarea','Nouvelle note')
    page.click('.feedback-dialog:has(textarea) .feedback-main')
    page.wait_for_selector('.feedback-row:has-text("Nouvelle note")')
    page.locator('.feedback-row').first.click()
    page.get_by_role('button',name='Supprimer',exact=True).click()
    page.get_by_role('button',name='Confirmer',exact=True).click()
    page.wait_for_selector('.feedback-row:has-text("Nouvelle note")',state='detached')
    assert page.locator('.feedback-row').count()==1
    page.click('.feedback-dialog .feedback-bar button')
    page.evaluate('''() => {
        const set=Storage.prototype.setItem;
        Storage.prototype.setItem=function(key,value){
            if(key.startsWith('ruleta.feedback.'))throw new DOMException('Full','QuotaExceededError');
            return set.call(this,key,value);
        };
    }''')
    page.click('#feedback-settings [data-rating=down]')
    page.fill('.feedback-dialog textarea','Copie de secours')
    assert 'Non enregistré' in page.inner_text('.feedback-body')
    page.click('.feedback-body button:has-text("Copier")')
    assert 'Copie de secours' in page.input_value('.feedback-copy')


def return_review(page,url):
    # Reproduce a specific speech transcription. A missing accent must not
    # require a second tap, even when the plain spelling is another verb.
    mock_speech(page)
    page.set_viewport_size({'width':360,'height':740})
    page.goto(url)
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const {regularPlan}=await import('./js/drill.js');
      const st=load();
      const first={key:'hablar|pret|2',person:'él',skill:'-ar|pret'};
      const second={key:'comer|pret|0',person:'yo',skill:'-er|pret'};
      const third={key:'beber|pret|0',person:'yo',skill:'-er|pret'};
      Object.assign(st.settings,{autoMic:true,autoplay:false,sound:false,mode:'voice',advanceSeconds:2,
        lastGoal:{kind:'drill',...regularPlan('pret'),round:{
          attempts:[],current:first,pending:[second,third,first],len:4,xp:0
        }}});
      save(st);
    }""")
    page.reload()
    page.click('#other-step')
    page.wait_for_function('!!window.rec')
    page.evaluate("rec.onresult({results:[[{transcript:'hablo'}]]})")
    page.wait_for_selector('#verdict.acc')
    assert 'habló' in page.inner_text('#reveal').lower()
    page.wait_for_function("document.querySelector('#r-verb b').textContent==='comer' && !document.querySelector('#ask').hidden")
    row=page.evaluate("JSON.parse(localStorage['ruleta.v1']).items['hablar|pret|2']")
    assert row['g']==2
    page.click('#btn-quit')
    page.evaluate("""()=>{
      const st=JSON.parse(localStorage['ruleta.v1']);
      Object.assign(st.settings,{autoMic:false,mode:'type',advanceSeconds:0});
      localStorage['ruleta.v1']=JSON.stringify(st);
    }""")
    page.reload()
    page.click('#other-step')
    for answer in ['come','bebe']:
        page.wait_for_selector('#r-subj.land')
        page.fill('#answer',answer)
        page.click('#type-ask [type=submit]')
        if answer=='come':
            assert not page.is_visible('.verb-sheet')
            page.click('#v-play .corner-help')
            page.click('#word-lookup [data-rating=down]')
            ref=page.text_content('.feedback-meta code')
            assert 'page=v-play' in ref and 'phase=correction' in ref and 'form=comer|pret|0' in ref,ref
            page.click('.feedback-dialog .feedback-main')
            page.click('#continue')
    page.wait_for_selector('.verb-sheet .verb-reference')
    page.click('.verb-reference summary')
    assert '-ER / -IR' in page.inner_text('.verb-reference')
    assert '-imos' in page.inner_text('.verb-reference')
    assert page.locator('.verb-sheet').evaluate('s=>s.scrollWidth<=s.clientWidth+1')


def verb_resume(page,url):
    page.set_viewport_size({'width':360,'height':740})
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{autoMic:false,mode:'type',autoplay:false,sound:false,advanceSeconds:0}})""")
    page.goto(url)
    page.click('#choose')
    practice_filter(page,'regular-tense','pres','pret')
    page.click('.regular-options > summary')
    page.click('#drill .placement-options summary')
    assert page.locator('.verb-assessment:visible').count()==2
    page.click('#drill .placement-options summary')
    practice_filter(page,'regular-tense','pret')
    page.click('#drill .all-regular')
    assert '-ER / -IR' in page.inner_text('#drill .conjugation[open] thead')
    page.click('#drill .wall .go')
    page.wait_for_selector('#r-subj.land')
    assert not page.is_visible("#v-play .tour-lane")
    assert page.locator('#dots i').count()==10
    page.click('#v-play .quick-gear')
    assert page.locator('#quick-settings .pref-toggle').first.inner_text().strip()=='Pratique'
    assert not page.locator('#quick-settings .prefs:visible').count()
    page.click('#quick-settings header button')
    def turn():
        page.wait_for_selector('#r-subj.land')
        return tuple(page.inner_text(f'#r-{x} b') for x in ('verb','tense','subj'))
    def resume():
        page.click('#btn-quit')
        page.wait_for_selector('#next-step')
        page.reload()
        page.click('#other-step')
        page.wait_for_selector('#r-subj.land')
    first=turn()
    page.click('#ask-verb .verb-button')
    answer=page.inner_text('.verb-sheet tr[aria-current] td')
    page.click('.verb-close')
    resume()
    assert turn()==first and 'tableau' in page.inner_text('#help-note')
    page.fill('#answer',answer)
    page.click('#type-ask [type=submit]')
    page.wait_for_selector('#continue')
    assert 'tableau' in page.inner_text('#verdict')
    state=lambda:page.evaluate("JSON.parse(localStorage['ruleta.v1'])")
    saved=state()
    assert saved['total']==1 and saved['xp']==2 and list(saved['items'].values())[0]['supported']
    resume()
    assert page.locator('#dots i.ok').count()==1
    assert state()['total']==1 and state()['xp']==2
    second=turn()
    assert second!=first
    resume()
    assert turn()==second and page.is_hidden('#help-note')
    page.fill('#answer','oops')
    page.click('#type-ask [type=submit]')
    page.click('#continue')
    third=turn()
    resume()
    assert turn()==third and state()['total']==2
    page.click('#btn-quit')
    more_activities(page)
    page.click('#btn-play')
    page.wait_for_selector('#r-subj.land')
    page.click('#ask-verb .verb-button')
    answer=page.inner_text('.verb-sheet tr[aria-current] td')
    page.click('.verb-close')
    page.fill('#answer',answer)
    page.click('#type-ask [type=submit]')
    assert page.is_disabled('.grades [data-g="3"]')
    resume()
    page.wait_for_selector('.grades [data-g="2"]')
    assert page.is_disabled('.grades [data-g="3"]')
    page.click('.grades [data-g="2"]')
    assert state()['total']==3


def unit_routes(page,url):
    page.set_viewport_size({'width':320,'height':740})
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{autoMic:false,mode:'type',autoplay:false,sound:false,advanceSeconds:0}})""")
    page.goto(url+'#carte')
    page.wait_for_selector('.unit-head')
    assert page.locator('.city-fold[aria-expanded=true]').count()==6
    assert page.evaluate("""()=> {
      const stops=[...document.querySelectorAll('#stops-0 > .unit-road > .path-unit')];
      const xs=stops.map(b=>b.getBoundingClientRect().x);
      return Math.max(...xs)-Math.min(...xs)>innerWidth*.35 && stops.every(b=>{
        const r=b.querySelector('.path-label').getBoundingClientRect();
        return r.left>=0 && r.right<=innerWidth && r.bottom<=b.getBoundingClientRect().bottom+4
      })
    }""")
    page.click('[aria-controls=stops-0] img')
    page.click('[aria-controls=stops-1] strong')
    assert not page.is_visible('#stops-0') and not page.is_visible('#stops-1')
    page.click('[data-city="0"]')
    assert page.is_visible('#stops-0') and not page.is_visible('#stops-1')
    page.click('[aria-controls=stops-1]')
    # Exercise every stop against the actual shared lobby or selected skill.
    # The main and supplementary stops both need the correct destination.
    checked=page.evaluate("""async()=>{
      const {load}=await import('./js/store.js');
      const {unitPath}=await import('./js/unit-path.js');
      const rows=unitPath(load());
      for(const item of rows){
        const stop=document.querySelector('[data-path="'+item.id+'"]');
        if(!stop)throw Error('Missing stop '+item.id);
        stop.click();
        const dialog=document.querySelector('dialog[open]');
        if(!dialog)throw Error('No destination '+item.id);
        if(dialog.dataset.medal!==String(item.medal) || !dialog.querySelector('.path-token') ||
            dialog.getAttribute('closedby')!=='any')throw Error('Missing map frame '+item.id);
        if(item.kind==='skill'){
          if(dialog.id!=='drill'||dialog.querySelector('h2').textContent!==item.title||!dialog.querySelector('.wall .go'))
            throw Error('Incorrect lesson '+item.id);
        }else if(item.kind==='grammar'){
          if(!dialog.querySelector('.rule-start') || dialog.querySelector('.rule-heading h2')?.textContent!==item.title)
            throw Error('Incorrect rule '+item.id);
        }else if(!dialog.querySelector('.lobby-start')||!dialog.querySelector('header strong').textContent.includes(item.title)){
          throw Error('Incorrect topic '+item.id);
        }
        dialog.close();
      }
      return rows.length;
    }""")
    assert checked>100
    page.wait_for_function("!document.querySelector('dialog[open]')")
    page.click('[data-city="3"]')
    page.click('[data-path=run]')
    assert page.is_visible('.lobby-options .lobby-talk')
    page.click('.lobby-main .lobby-modes')
    assert 'Choisir un dialogue' not in page.inner_text('.subject-modes[open]')
    assert not page.locator('.subject-modes[open] .subject-advanced').count()
    page.click('.subject-modes [data-mode=mix]')
    page.wait_for_selector('dialog.free-round[open]')
    assert 'Course à pied' in page.inner_text('dialog.free-round[open] header')
    assert not page.evaluate('document.documentElement.scrollWidth>innerWidth')
    page.click('.free-round .shell-back')
    # Guided starts write a bookmark. An unattempted manual mix need not.
    page.click('.subject-home .lobby-start')
    page.wait_for_selector('dialog.free-round[open]')
    page.click('.free-round .shell-back')
    page.click('.subject-home .shell-back')
    page.wait_for_selector('[data-path=run]:focus')
    page.click('[data-path=run]')
    assert 'Reprendre' in page.inner_text('.subject-home[open] .lobby-start')
    assert not page.is_visible('dialog.free-round[open]')
    page.reload()
    page.click('[data-path="-er|pret"]')
    page.click('#drill .wall .go')
    page.wait_for_selector('#r-tense.t-pret')
    page.wait_for_selector('#r-subj.land')
    page.fill('#answer','oops')
    page.click('#type-ask [type=submit]')
    page.click('#continue')
    page.wait_for_selector('#r-subj.land')
    turn=lambda:tuple(page.inner_text(f'#r-{x} b') for x in ('verb','tense','subj'))
    before=turn()
    page.click('#btn-quit')
    stop='[data-path="-er|pret"]'
    page.wait_for_selector(stop+':focus')
    state=lambda:page.evaluate("JSON.parse(localStorage['ruleta.v1'])")
    saved=state()
    page.reload()
    page.click('[data-path="-ar|pres"]')
    assert 'Reprendre' not in page.inner_text('#drill .wall .go')
    page.click('#drill form button')
    page.wait_for_selector('[data-path="-ar|pres"]:focus')
    page.click(stop)
    assert 'Reprendre' in page.inner_text('#drill[open] .wall .go')
    page.click('#drill form button')
    page.wait_for_selector(stop+':focus')
    assert state()['settings']['lastGoal']==saved['settings']['lastGoal']
    page.click(stop)
    page.click('#drill .wall .go')
    page.wait_for_selector('#r-subj.land')
    assert turn()==before and page.locator('#dots i.bad').count()==1
    assert state()['xp']==saved['xp'] and state()['total']==saved['total']
    page.click('#btn-quit')
    page.wait_for_selector(stop+':focus')
    page.evaluate("""()=>{
      const s=JSON.parse(localStorage.getItem('ruleta.v1'));
      for(const inf of ['hablar','trabajar'])for(let i=0;i<5;i++)
        s.items[inf+'|pres|'+i]={g:3,recallDays:['2026-01-03','2026-01-05']};
      localStorage.setItem('ruleta.v1',JSON.stringify(s))
    }""")
    page.reload()
    page.wait_for_selector('[data-path="-ar|pres"][data-medal="3"]')
    page.click('[data-path="-ar|pres"]')
    assert page.inner_text('#drill.unit-frame .path-medal')=='III'
    page.touchscreen.tap(3,12)
    page.wait_for_selector('[data-path="-ar|pres"]:focus')
    practice_filter(page,'map-filter','unfinished')
    assert not page.locator('[data-path="-ar|pres"]').count()
    practice_filter(page,'map-filter')
    assert page.locator('[data-path="-ar|pres"]').count()==1
    page.click('.route-swap[href="#rondes"]')
    page.wait_for_selector('[data-step="0"]')
    page.click('.route-swap[href="#carte"]')
    page.wait_for_selector('[data-path="run"]')

    # Repainting the map on a filter or lesson close used to discard the
    # shared search control. Lexique then opened blank on the next tap.
    page.evaluate('navigator.serviceWorker.register("sw.js").then(()=>true)')
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    page.context.set_offline(True)
    page.reload()
    page.wait_for_selector('.path-city')
    assert page.evaluate(r'''async()=>{
      const cities=[...document.querySelectorAll('.path-city .unit-road:first-child')];
      const scenes=cities.map(el=>getComputedStyle(el,'::before').backgroundImage.match(/url\("([^"]+)"\)/)?.[1]);
      if(new Set(scenes).size!==6 || scenes.some(s=>!s))return false;
      await Promise.all(scenes.map(src=>{const img=new Image();img.src=src;return img.decode()}));
      return true;
    }''')
    practice_filter(page,'map-filter','unfinished')
    page.wait_for_selector('.atlas #app-search')
    page.click('[data-path=run]')
    page.wait_for_selector('.subject-home .lobby-start')
    page.keyboard.press('Escape')
    page.wait_for_selector('[data-path=run]:focus')
    page.wait_for_selector('.atlas #app-search')
    page.click('#tabs [data-v=lexicon]')
    page.click('.add-word')
    page.fill('[name=es]','mochila')
    assert page.input_value('[name=fr]').lower() == 'sac à dos'
    page.click('.notebook-save')
    page.wait_for_selector('.lex-target[open]')
    page.reload()
    assert page.evaluate("JSON.parse(localStorage.getItem('ruleta.v1')).notebook.cards.some(c=>c.es==='mochila')")


def notebook_handoff(page,url):
    import json
    page.goto(url+'#reglages')
    page.evaluate("""async()=>{
      const {createCard}=await import('./js/notebook.js');
      const {load,save}=await import('./js/store.js');
      const {saveReport}=await import('./js/feedback.js');
      const st=load();
      st.xp=321;
      st.notebook.cards.push(createCard({es:'el canasto',fr:'le panier',pos:'Nom',note:'hidden'},null,[]));
      save(st);
      for(const id of ['alpha','beta'])saveReport(localStorage,{id,note:id,date:new Date().toISOString(),
        prompt:'Demo',rating:'up',version:'test',screen:'Test'});
    }""")
    page.reload()
    page.click('#feedback-settings button:first-child')
    page.fill('.feedback-dialog input[type=search]','alpha')
    page.click('.feedback-carnet summary')
    with page.expect_download() as dl:
        page.click('.feedback-carnet .feedback-main')
    data=json.loads(dl.value.path().read_text())
    assert [r['id'] for r in data['feedback']]==['alpha']
    assert 'hidden' not in json.dumps(data) and 'xp' not in data
    data['words'][0]['fill']={'category':'Maison','gender':'m'}
    page.set_input_files('.feedback-carnet input',{'name':'result.json','mimeType':'application/json','buffer':json.dumps(data).encode()})
    page.wait_for_selector('.feedback-carnet button:text("Appliquer")')
    state=lambda:page.evaluate("JSON.parse(localStorage.getItem('ruleta.v1'))")
    assert state()['notebook']['cards'][0]['category']!='Maison'
    page.click('.feedback-carnet button:text("Appliquer")')
    page.reload()
    card=state()['notebook']['cards'][0]
    assert card['category']=='Maison' and card['note']=='hidden' and state()['xp']==321
    page.goto(url+'#carte')
    page.click('[data-path="mine:"]')
    assert 'Mes ajouts' in page.inner_text('.subject-home[open] header')


def personal_words(page, url):
    page.goto(url + '#lexique')
    state = lambda: page.evaluate("JSON.parse(localStorage['ruleta.v1'])")
    page.click('.add-word')
    page.fill('[name=es]', 'loro')
    assert not page.input_value('[name=fr]')
    page.locator('.notebook-choices button').filter(has_text='Perroquet').click()
    assert page.input_value('[name=category]') == 'Oiseaux'
    assert page.input_value('[name=en]') == 'parrot'
    page.click('.notebook-editor header button')

    page.click('.add-word')
    page.fill('[name=es]', 'trancón')
    page.click('.notebook-save')
    page.wait_for_selector('.personal-draft')
    draft = state()['notebook']['drafts'][0]
    assert not state()['notebook']['cards'] and not page.locator('.personal-start').count()
    page.reload()
    page.click('.personal-draft button:first-child')
    page.fill('[name=fr]', 'embouteillage')
    page.select_option('[name=pos]', 'Nom')
    page.select_option('[name=gender]', 'm')
    page.fill('[name=category]', 'Mes trajets')
    page.click('.notebook-save')
    page.wait_for_selector('.lex-target[open]')
    assert state()['notebook']['cards'][0]['id'] == draft['id']
    assert not state()['notebook'].get('drafts')
    page.click('.lex-back')
    page.click('#tabs [data-v=map]')
    page.click('[data-path="mine:"]')
    page.click('.lobby-start')
    if page.is_visible('.free-round .study-ready'):
        assert 'trancón' in page.inner_text('.free-round')
        page.click('.free-round .study-ready')
    assert 'embouteillage' in page.inner_text('.free-round')
    page.wait_for_selector('.free-round .free-say input')
    page.fill('.free-round .free-say input', 'trancón')
    page.click('.free-round .free-say button[type=submit]')
    assert state()['evidence'][draft['id']]['recalled']
    page.click('.free-round .shell-back')
    page.click('.subject-home header [aria-label=Fermer]')
    page.click('#tabs [data-v=lexicon]')

    page.click('.add-word')
    page.fill('[name=es]', 'mochila')
    assert page.input_value('[name=fr]').lower() == 'sac à dos'
    assert page.input_value('[name=gender]') == 'f'
    assert page.input_value('[name=example]') and page.input_value('[name=translation]')
    page.click('.notebook-save')
    page.wait_for_selector('.lex-target[open]')
    item = state()['notebook']['cards'][-1]
    assert item['catalogKey'] != item['id']
    page.click('.lex-target .save-word')
    assert state()['saved'] == [item['catalogKey']]
    page.on('dialog', lambda prompt: prompt.accept())
    page.click('.lex-target .note-remove')
    assert state()['saved'] == [item['catalogKey']]
    assert len(state()['notebook']['cards']) == 1


def map_music(page,url):
    # Count real decoded loops, ignoring sound effects and one-shot cues.
    page.add_init_script("""window.tunes=[];
      const launch=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(time,offset,...rest){
        if(this.loop)tunes.push({seconds:this.buffer.duration,offset});
        return launch.call(this,time,offset,...rest);
      };
    """)
    page.goto(url)
    page.evaluate('navigator.serviceWorker.register("sw.js").then(()=>true)')
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    page.context.set_offline(True)
    page.reload()
    button = page.locator('#plaza-music')
    button.wait_for()
    for theme in ('dark','light'):
        page.emulate_media(color_scheme=theme)
        for icon in ('#plaza-music svg','#app-search svg'):
            assert page.locator(icon).evaluate("e=>getComputedStyle(e).color")=='rgb(57, 32, 57)'
    assert button.get_attribute('aria-pressed')=='false'
    page.click('#tabs [data-v=map]')
    page.wait_for_selector('.unit-head')
    assert button.get_attribute('aria-pressed')=='false'
    page.click('#tabs [data-v=home]')
    button.click()
    def active(expected):
        value = 'true' if expected else 'false'
        page.wait_for_selector(f'#plaza-music[aria-pressed="{value}"]',state='attached')
    active(True)
    page.wait_for_function('tunes[0]?.seconds > 42 && tunes[0].seconds < 42.2')
    page.click('#tabs [data-v=lexicon]')
    page.click('.lex-learn')
    page.click('.word-heading .verb-select')
    page.click('dialog.verb-choice .cancel')
    page.click('.word-home .shell-back')
    active(True)
    assert page.evaluate('tunes.length===1')
    page.click('#tabs [data-v=settings]')
    page.click('[aria-controls=prefs-voice]')
    page.select_option('[data-k=worldTheme]','journey')
    page.click('[aria-controls=prefs-voice]')
    page.click('#tabs [data-v=home]')
    page.wait_for_function('tunes[1]?.seconds > 36 && tunes[1].seconds < 36.2 && tunes[1].offset>0')
    page.wait_for_timeout(220)
    page.click('#tabs [data-v=map]')
    page.wait_for_selector('.unit-head')
    active(True)
    page.wait_for_function('tunes[2]?.seconds > 42 && tunes[2].seconds < 42.2 && tunes[2].offset>0')
    page.click('[data-path=run]')
    page.wait_for_selector('.subject-home')
    active(True)
    page.keyboard.press('Escape')
    page.wait_for_selector('[data-path=run]:focus')
    active(True)
    page.wait_for_function('tunes[2]?.seconds > 42 && tunes[2].offset>0')
    page.click('.route-swap[href="#rondes"]')
    page.wait_for_selector('[data-step="0"]')
    active(True)
    page.click('#tabs [data-v=lexicon]')
    page.wait_for_selector('.add-word')
    active(True)
    assert page.evaluate('tunes.length===3')
    page.click('#tabs [data-v=map]')
    page.wait_for_selector('.unit-head')
    active(True)
    page.click('#tabs [data-v=home]')
    button.click()
    page.click('#tabs [data-v=map]')
    page.wait_for_selector('.unit-head')
    active(False)
    page.click('#tabs [data-v=settings]')
    for toggle in page.locator('#v-settings .pref-toggle').all():toggle.click()
    guitar=page.get_by_role('switch',name='Guitare · Sprint')
    assert not guitar.is_checked()
    guitar.click()
    page.goto(url+'#situations/cafe')
    page.wait_for_selector('[data-mode=sprint]')
    page.evaluate('''async()=> {
      const store=await import('./js/store.js');
      const {recordWord}=await import('./js/review.js');
      const st=store.load();
      for (const item of (await import('./js/cafe-data.js')).cafe.items) recordWord(st,item,'recalled');
      store.save(st);
    }''')
    page.reload()
    page.click('[data-mode=sprint]')
    page.click('.sprint .sprint-long')
    page.wait_for_function('tunes[0]?.seconds>30.9 && tunes[0].seconds<31.1')
    page.wait_for_timeout(220)
    page.click('.sprint-bar button:last-child')
    page.click('.sprint-resume')
    page.wait_for_function('tunes[1]?.offset>0')
    assert page.evaluate('tunes[0].seconds===tunes[1].seconds')


def batch_orders(page,url):
    page.set_viewport_size({'width':360,'height':740})
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{autoMic:false,autoplay:false,sound:false,advanceSeconds:0}})""")
    page.goto(url+'#carte')
    page.evaluate('navigator.serviceWorker.register("sw.js").then(()=>true)')
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    page.context.set_offline(True)
    for topic,level,count in [('theme-31','order',2),('theme-14','change',4),('theme-31','correct',6)]:
        page.reload()
        page.click('[data-path="'+topic+'"]')
        page.wait_for_selector('.subject-home')
        page.click('.lobby-talk')
        page.wait_for_selector('.scenario-list')
        # Keep all three specialist exchanges beside the six shared ones.
        entries=page.locator(f'.scenario-list [data-scenario^="{topic}-"]')
        additions=('missed','serving','bill') if topic=='theme-14' else ('shopping','market-pay','queue')
        all_ids={row.get_attribute('data-scenario') for row in entries.all()}
        assert len(all_ids)==entries.count()==9+len(additions)
        extra={key for key in all_ids if '-task-use-' in key}
        assert extra=={f'{topic}-task-use-{name}' for name in additions}
        ids=all_ids-extra
        assert {f'{topic}-{name}' for name in ('order','change','correct')} <= ids
        assert len([key for key in ids if key.startswith(topic+'-task-')])==6
        page.click('[data-scenario="'+topic+'-'+level+'"]')
        enter_dialogue(page)
        page.wait_for_selector('.free-round .exchange-choices-toggle')
        if level=='order':
            # Exercise only the feedback surface without crediting any answers.
            page.evaluate('''()=>{for(let i=0;i<5;i++)
              window.dispatchEvent(new CustomEvent('answer-feedback',{detail:{right:true}}))}''')
            page.wait_for_selector('.free-round .cheer.local-performer')
            assert page.evaluate('''()=>{const style=getComputedStyle(document.querySelector('.cheer.local-performer'),'::before');
                return style.backgroundImage.includes('market.webp') && style.animationName==='none'}''')
        for turn in range(count):
            page.click('.exchange-choices-toggle')
            options=page.locator('.exchange-options .exchange-option')
            if turn==0:
                assert options.count()==2
                assert all(('jugo de' in text)==(topic=='theme-14') for text in options.all_inner_texts())
            options.nth(turn%2).click()
        page.click('.exchange-next')
        page.wait_for_selector('.talk-coverage')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')


def meaning_map(page,url):
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{autoMic:false,autoplay:false,sound:false,advanceSeconds:0}})""")
    page.goto(url)
    page.evaluate('navigator.serviceWorker.register("sw.js").then(()=>true)')
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    page.context.set_offline(True)
    def seen(es):
        return page.evaluate("""es=>Object.entries(JSON.parse(localStorage['ruleta.v1']).evidence)
          .find(([key])=>key.startsWith('["'+es+'"'))?.[1] || {}""",es)
    for width,word in [(412,'el morral'),(320,'la billetera')]:
        page.set_viewport_size({'width':width,'height':915})
        page.goto(url)
        page.click('#app-search')
        page.fill('#global-query','Objets perdus')
        page.locator('.find-result').first.click()
        page.click('.lobby-all')
        page.click('.lobby-book')
        row=page.locator('.tier-book details').filter(has=page.locator('summary',has_text=word)).first
        row.locator('summary').click()
        assert row.evaluate('e=>e.open') and not seen(word).get('known'), (word,width)
        row.locator('.sense-more').click()
        assert row.locator('.sense-list .sense-row').count()>=1
        assert row.locator('.sense-panel').evaluate("""e=> e.scrollWidth<=e.clientWidth &&
            [...e.querySelectorAll('button')].every(b=>b.offsetHeight>=44 && b.offsetWidth>=44)""")
        alt='la mochila' if width==412 else 'la cartera'
        assert alt in row.inner_text() and not seen(alt)
        assert row.locator('.sense-synonyms .sense-title').inner_text()=='Synonyme'
        assert not row.locator('.sense-panel input').count()
        row.locator('.sense-note').wait_for()
        row.locator('.sense-list .save-word').first.click()
        assert row.locator('.sense-list .save-word').first.get_attribute('aria-pressed')=='true'
        assert not seen(alt).get('recalled')
        assert row.locator('.sense-panel').evaluate("e=>e.scrollWidth<=e.clientWidth")


def express_words(page,url):
    page.set_viewport_size({'width':360,'height':740})
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{autoMic:false,autoplay:false,sound:false,advanceSeconds:0,spins:5}})""")
    page.goto(url)
    page.click('#app-search')
    page.fill('#global-query','Animaux de Colombie')
    page.locator('.find-result').first.click()
    page.click('.lobby-book')
    page.click('.express-open')
    page.click('.express-words')
    answers={}
    for i in range(5):
        if i in (0,4):
            page.wait_for_selector('.express-round .pass-preview')
            rows=page.locator('.pass-preview>div:has(b)').evaluate_all(
                "rows=>rows.map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent])")
            assert len(rows)==(4 if i==0 else 1)
            answers.update(rows)
            page.click('.study-ready')
        title=page.inner_text('.free-round h2')
        page.locator('.quiz-choices').get_by_text(answers.pop(title),exact=True).click()
        next_button=page.locator('.free-round .quiz-next').filter(has_text='Continuer').first
        assert float(next_button.get_attribute('data-express-rate'))==1+(i+1)*.25
        next_button.click()
    assert not answers and '5 / 5' in page.inner_text('.round-result')
    page.click('.round-result .quiz-next')
    page.wait_for_selector('.express-round .pass-preview')
    page.goto(url)
    page.reload()
    page.click('#free-topics [data-free=run]')
    page.click('.lobby-book')
    page.click('.express-open')
    page.click('.express-recall')
    page.locator('.pass-preview .place-word').first.click()
    page.click('.study-ready')
    page.wait_for_selector('.free-round form input')
    assert not page.is_visible('.quiz-choices')
    assert not page.evaluate("JSON.parse(localStorage['ruleta.v1']).settings.activePasses")
    # One skipped in a five-word run. Only four answerable turns count.
    for i in range(4):
        if i==3:page.click('.express-round .study-ready')
        page.locator('.express-round .flow-help button').filter(has_text='Je ne sais pas').click()
        page.locator('.express-round .quiz-next').filter(has_text='Continuer').first.click()
    assert '0 / 4' in page.inner_text('.round-result')
    assert 'Revoir mes erreurs · 4' in page.inner_text('.round-result .quiz-next')
    page.click('.round-result .quiz-next')
    page.wait_for_selector('.free-round:not(.express-round) [data-task]')
    page.goto(url)
    page.reload()
    more_activities(page)
    page.click('#my-words')
    page.click('.words-view [data-view="unseen"]')
    page.click('.words-practice')
    page.click('.word-express .express-open')
    page.click('.word-express .express-words')
    page.wait_for_selector('.express-round .pass-preview')
    assert page.locator('.express-round').evaluate('n=>n.scrollWidth<=n.clientWidth')


def familiar_words(page,url):
    page.set_viewport_size({'width':320,'height':740})
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{autoMic:false,autoplay:false,sound:false,advanceSeconds:0}})""")
    page.goto(url)
    page.click('#free-topics [data-free=run]')
    page.click('.lobby-book')
    field=page.locator('.tier-book .place-word').first
    key=field.get_attribute('data-known-key')
    field.click()
    assert field.get_attribute('aria-pressed')=='true'
    page.reload()
    page.click('#free-topics [data-free=run]')
    page.click('.lobby-book')
    assert field.get_attribute('aria-pressed')=='true'
    cycle_mark(field,3)
    assert field.get_attribute('aria-pressed')=='false'
    page.click('.tier-book .shell-back')
    page.click('.lobby-modes')
    page.click('.lobby-learn')
    intro=page.locator('.pass-preview .place-word').first
    marked=intro.get_attribute('data-known-key')
    intro.click()
    assert intro.get_attribute('aria-pressed')=='true'
    assert page.locator('.pass-preview').evaluate('n=>n.scrollWidth<=n.clientWidth')
    # Random short words can conceal a flex overflow. Probe a long label on
    # the same rendered row, then restore the original before grading.
    assert intro.evaluate('''button=>{
        const row=button.parentElement,term=row.querySelector('b'),fr=row.querySelector('span');
        const old=[term.textContent,fr.textContent];
        try{
            term.textContent='en el grupo de corredores';
            fr.textContent='dans le groupe de course';
            return row.scrollWidth<=row.clientWidth && [...row.querySelectorAll('button')].every(b=>{
                const r=b.getBoundingClientRect();
                return r.width>=44 && r.height>=44 && r.right<=row.getBoundingClientRect().right;
            });
        }finally{[term.textContent,fr.textContent]=old}
    }''')
    while page.is_visible('.pass-preview .study-ready'):page.click('.pass-preview .study-ready')
    page.wait_for_selector('.quiz-choices button')
    data=page.evaluate("JSON.parse(localStorage['ruleta.v1'])")
    assert data['evidence'][marked]['known']
    if key!=marked:assert not data['evidence'][key].get('known')
    assert marked not in data['wordReview']
    current=next(iter(data['settings']['activePasses'].values()))
    assert current['rolling'] and len(current['cards'])==4 and marked in current['cards'] and current['cursor']==0
    # R180. The single-check word skips the quiz, then gets one retrieval.
    assert data['evidence'][marked]['verify']


def category_wave(page,url):
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{autoMic:false,autoplay:false,sound:false,advanceSeconds:0}})""")
    page.goto(url)
    page.evaluate('navigator.serviceWorker.register("sw.js").then(()=>true)')
    # Wait for the entire release to install before disconnecting, as in relief_map.
    page.wait_for_function('navigator.serviceWorker.controller !== null',timeout=90000)
    page.context.set_offline(True)
    for width,title,group,size in [(320,'Animaux de Colombie',21,30),(412,'Émotions',23,10),(320,'Sports et jeux',52,17)]:
        page.set_viewport_size({'width':width,'height':740})
        page.goto(url)
        page.reload()
        page.click('#app-search')
        page.fill('#global-query',title)
        page.locator('.find-result').first.click()
        page.wait_for_selector('.subject-home')
        page.click('.lobby-all')
        page.click('.lobby-book')
        button=page.locator('.tier-book .category-additions')
        assert button.inner_text().endswith('· '+str(size)),button.inner_text()
        assert button.bounding_box()['height']>=44
        button.click()
        page.wait_for_selector('.express-round .pass-preview')
        words=page.evaluate("""async i=>(await import('./js/catalog.js')).topics[i].items
            .filter(c=>c.wave===155).map(c=>c.es+' · '+c.fr)""",group)
        cues=page.locator('.pass-preview>div:has(b)').evaluate_all(
          "rows=>rows.map(r=>r.querySelector('b').textContent+' · '+r.querySelector('span').textContent)")
        assert len(cues)==min(size,4) and set(cues)<=set(words),cues
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.context.set_offline(False)


def foundation_rounds(page,url):
    # Actual offline lookup, book and complete exchanges at narrow phone widths.
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{autoMic:false,autoplay:false,sound:false,advanceSeconds:0}})""")
    page.goto(url)
    page.evaluate('navigator.serviceWorker.register("sw.js").then(()=>true)')
    # Wait for the entire release to install before disconnecting, as in relief_map.
    page.wait_for_function('navigator.serviceWorker.controller !== null',timeout=90000)
    page.context.set_offline(True)
    for width,title,lesson in [(320,'À la pharmacie','theme-32-directions'),
                               (412,'Un sentier fermé','theme-33-detour'),
                               (412,'Monter un projet','theme-56-project'),
                               (320,'Objets perdus','theme-60-report'),
                               (412,'Visite guidée','theme-61-booking'),
                               (320,'Dépannage Internet','theme-62-connection'),
                               (320,'Chez moi',''),(412,'La météo','')]:
        page.set_viewport_size({'width':width,'height':740})
        page.goto(url)
        page.reload()
        page.click('#app-search')
        page.fill('#global-query',title)
        page.locator('.find-result').first.click()
        page.wait_for_selector('.subject-home')
        assert title in page.locator('dialog[open] header strong').last.inner_text()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        if not lesson:
            page.click('.lobby-all')
            page.click('.lobby-book')
            page.wait_for_selector('.tier-book')
            assert ('el alquiler' if width==320 else 'hace frío') in page.locator('.tier-book').inner_text()
            continue
        page.click('.lobby-talk')
        page.wait_for_selector('.scenario-list')
        page.click('[data-scenario="'+lesson+'"]')
        enter_dialogue(page)
        for turn in range(4 if lesson in ('theme-60-report','theme-61-booking','theme-62-connection') else 3):
            if turn==0 and lesson in ('theme-61-booking','theme-62-connection'):
                museum=lesson=='theme-61-booking'
                page.fill('.exchange-input', 'Quiero comprar la boleta para el museo.' if museum
                          else 'Quiero cambiar la clave del wifi.')
                page.click('.exchange-submit')
                prompt=page.inner_text('.exchange-current .exchange-prompt').lower()
                assert any(w in prompt for w in (['entrada'] if museum else ['contraseña','clave'])),prompt
                continue
            if lesson=='theme-60-report' and turn==0:
                page.fill('.exchange-input', 'Quiero presentar una denuncia por robo.')
                page.click('.exchange-submit')
                prompt=page.inner_text('.exchange-current .exchange-prompt')
                assert 'robaron' in prompt or 'quitaron' in prompt,prompt
                continue
            page.click('.exchange-choices-toggle')
            options=page.locator('.exchange-options .exchange-option')
            assert options.count()>=2
            options.nth(turn%2).click()
        page.click('.exchange-next')
        page.wait_for_selector('.talk-coverage')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')


def independent(page,url):
    page.set_viewport_size({'width':360,'height':740})
    page.goto(url)
    page.evaluate('navigator.serviceWorker.register("sw.js").then(()=>true)')
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    page.context.set_offline(True)
    page.reload()
    page.click('#goal-open')
    page.click('.daily-editor .level-report')
    root=page.locator('#objectives')
    assert root.locator('.goal-tabs [aria-pressed=true]').evaluate('e=>getComputedStyle(e).backgroundColor!="rgba(0, 0, 0, 0)"')
    root.locator('.start').click()
    assert root.locator('.goals-body').get_attribute('data-task')=='a1-famille'
    assert 'mi hermana' not in root.inner_text()
    root.locator('input').fill('sa soeur')
    root.locator('.start').click()
    assert 'Correct' in root.inner_text()
    root.locator('.shell-back').click()
    assert '1 / 26' in root.inner_text()
    root.get_by_text('A2',exact=True).click()
    assert '0 / 25' in root.inner_text()
    root.get_by_text('B1',exact=True).click()
    assert '0 / 10' in root.inner_text()
    root.get_by_text('Écrire',exact=True).click()
    root.locator('[data-item]').first.click()
    root.get_by_text('Voir un exemple').click()
    assert 'Avec aide' in root.inner_text()
    assert root.evaluate('e=>e.scrollWidth<=e.clientWidth && e.lastChild.scrollWidth<=e.lastChild.clientWidth')
    page.reload()
    page.click('#goal-open')
    page.click('.daily-editor .level-report')
    assert '1 / 26' in root.inner_text()
    root.locator('.shell-back').click()
    page.click('.daily-head button')
    page.click('#choose')
    page.click('.verb-custom > summary')
    page.click('#drill .open-uses')
    root.locator('[data-use=ongoing]').click()
    assert 'envoyer un message' in root.inner_text()
    root.locator('.start').click()
    root.locator('input').fill('enviando')
    root.locator('.start').click()
    assert 'Correct' in root.inner_text()
    root.locator('.shell-back').click()
    root.locator('.shell-back').click()
    root.locator('[data-use=impf]').click()
    root.locator('.verb-button').click()
    page.wait_for_selector('dialog[open] .verb-rule')
    assert 'imparfait' in page.locator('dialog[open] .verb-rule').last.inner_text().lower() or 'habitude' in page.locator('dialog[open] .verb-rule').last.inner_text()
    assert page.evaluate('!localStorage["ruleta.v1"].includes("sa soeur")')
    page.context.set_offline(False)


def sense_edges(page,url):
    page.goto(url+'#lexique')
    state=lambda:page.evaluate("JSON.parse(localStorage['ruleta.v1'])")
    for meaning in ['Manche','Manguier','Mangue']:
        page.click('.add-word')
        page.fill('[name=es]', 'el mango')
        options=page.locator('.notebook-choices button')
        assert options.count()==3
        assert not page.input_value('[name=fr]') and not page.input_value('[name=example]')
        options.filter(has_text=meaning).click()
        assert page.input_value('[name=fr]').startswith(meaning)
        assert bool(page.input_value('[name=example]'))==(meaning=='Mangue')
        page.click('.notebook-save')
        page.wait_for_selector('.lex-target[open]')
        if meaning=='Manche':
            page.click('.lex-target .save-word')
        page.click('.lex-back')
    page.reload()
    page.wait_for_selector('.add-word')
    st=state()
    cards=st['notebook']['cards']
    assert len(cards)==len({c['id'] for c in cards})==3
    assert [c['id'] for c in cards if c['fr'].startswith('Manche')]==st['saved']
    assert [c['fr'] for c in cards if c.get('catalogKey')]==['Mangue']
    page.click('.add-word')
    page.fill('[name=es]', 'mango')
    page.locator('.notebook-choices button').filter(has_text='Manche').click()
    assert page.is_disabled('.notebook-save')
    page.click('.notebook-editor header button')
    page.click('.add-word')
    page.fill('[name=es]', 'la muñeca')
    assert page.locator('.notebook-choices button').count()==2
    assert not page.input_value('[name=fr]')
    page.locator('.notebook-choices button').filter(has_text='Poupée').click()
    assert not page.input_value('[name=example]')


def backup_edges(page,url):
    import json
    page.goto(url+'#reglages')
    page.evaluate("""async()=>{
      const {load,save,grade}=await import('./js/store.js');
      const st=load();
      grade(st,'dar|pret|3',0);
      st.xp=260;
      save(st);
    }""")
    page.reload()
    page.wait_for_selector('#imp',state='attached')
    page.evaluate("""()=>{
      window.originalWrite=Storage.prototype.setItem;
      Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.lastCopy=JSON.parse(text).data}});
    }""")
    def check(xp):
        page.eval_on_selector('#btn-copy','btn=>btn.click()')
        page.wait_for_function("document.querySelector('#save-msg').textContent.includes('Copié')")
        for data in page.evaluate("[window.lastCopy,JSON.parse(localStorage['ruleta.v1'])]"):
            assert data['xp']==xp
            assert ('dar|pret|3' in data['items'])==(xp==260)
            if xp==50:
                assert data['settings']['autoMic'] is False
    def attempt(items,message):
        body={'app':'ruleta','v':1,'data':{'xp':50,'items':items,'settings':{'autoMic':True}}}
        page.set_input_files('#imp',{'name':'essai.json','mimeType':'application/json','buffer':json.dumps(body).encode()})
        page.wait_for_function("msg=>document.querySelector('#save-msg').textContent.includes(msg)",arg=message)
    check(260)
    for items in [None,[]]:
        attempt(items,'Ce fichier')
        check(260)
    page.evaluate("""()=>{ Storage.prototype.setItem=function(key,value){
      if(key==='ruleta.v1')throw new DOMException('Full','QuotaExceededError');
      return originalWrite.call(this,key,value);
    }}""")
    attempt({},'Import impossible')
    check(260)
    page.evaluate('()=>{Storage.prototype.setItem=originalWrite}')
    attempt({},'Progression importée')
    check(50)


def meaning_answers(page,url):
    # Use an isolated real recall round. The alternative has a different
    # French heading and regional note, and must survive an offline reload.
    page.goto(url)
    page.evaluate('navigator.serviceWorker.register("sw.js").then(()=>true)')
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    page.context.set_offline(True)
    page.reload()
    page.wait_for_selector('#topic-link')
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const {uniqueCards}=await import('./js/catalog.js');
      const {openRecall}=await import('./js/recall.js');
      const st=load();
      Object.assign(st.settings,{autoMic:false,autoplay:false,sound:false,advanceSeconds:0});
      openRecall(st,()=>save(st),[uniqueCards.find(c=>c.es==='el carro')]);
    }""")
    answer=page.locator('.lex-quiz.recall input')
    answer.fill('el coche')
    answer.press('Enter')
    panel=page.locator('.lex-quiz.recall .quiz-panel[role=status]')
    assert panel.locator('.target').inner_text()=='el coche'
    assert 'Aussi possible · el carro' in panel.inner_text()
    assert not page.is_visible('.lex-quiz.recall .recall-date')
    page.locator('.lex-quiz.recall .quiz-next').wait_for()
    assert panel.evaluate('e=>e.scrollWidth<=e.clientWidth')
    page.reload()
    page.wait_for_selector('#topic-link')
    assert page.evaluate("""async()=>{
      const {load}=await import('./js/store.js');
      const {uniqueCards}=await import('./js/catalog.js');
      const {evidenceFor}=await import('./js/review.js');
      const st=load(), row=es=>evidenceFor(st,uniqueCards.find(c=>c.es===es));
      return row('el coche').recalled && !row('el carro').recalled && !row('el carro').missed;
    }""")


def targeted_progress(page,url):
    page.set_viewport_size({'width':320,'height':740})
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{sound:false,autoplay:false,advanceSeconds:0,autoMic:false,spins:5}})""")
    page.goto(url)
    page.click('#free-topics [data-free=run]')
    page.click('.lobby-book')
    item=page.locator('.tier-book .place-word').first
    key=item.get_attribute('data-known-key')
    cycle_mark(item,2)
    assert item.get_attribute('aria-pressed')=='true'
    assert item.get_attribute('data-level')=='mastered'
    assert page.locator('.tier-book').evaluate('n=>n.scrollWidth<=n.clientWidth')
    page.goto(url+'#carte')
    page.reload()
    page.wait_for_selector('[data-path=run] .path-progress',state='attached')
    assert '1 /' in page.text_content('[data-path=run] .path-progress')
    data=page.evaluate("JSON.parse(localStorage['ruleta.v1'])")
    assert data['evidence'][key]['mastered'] and key not in data['wordReview']
    def cali():
        page.goto(url)
        page.reload()
        page.wait_for_selector('#topic-link')
        page.evaluate("""async()=>{
          const {load,save}=await import('./js/store.js');
          const {uniqueCards}=await import('./js/catalog.js');
          const {observe}=await import('./js/review.js');
          const {openFree}=await import('./js/free.js');
          const {exampleLines}=await import('./js/group-practice.js');
          const st=load(),c=uniqueCards.find(c=>c.es==='cuándo' && c.example.includes('vuelves'));
          observe(st,c,'shown');
          const pack={title:'Questions',id:'theme-0',senseKeys:true,items:[c],rows:exampleLines([c]).filter(r=>r.es===c.example),social:[]};
          openFree(pack.id,st,()=>save(st),'full',pack,{manual:true});
        }""")
        answer=page.locator('.free-say input')
        return answer
    answer=cali()
    answer.fill('Cuándo vienes a Cali')
    page.locator('h2 [data-prompt-search]').filter(has_text='Cali').tap()
    assert page.input_value('#word-lookup input[type=search]')=='Cali'
    page.click('#word-lookup .lookup-head button')
    page.locator('h2 [data-prompt-term]').filter(has_text='reviens').tap()
    page.wait_for_selector('.word-gloss')
    assert 'volv' in page.inner_text('.word-gloss') and 'vuelves' in page.inner_text('.word-gloss')
    page.keyboard.press('Escape')
    assert answer.input_value()=='Cuándo vienes a Cali'
    answer.press('Enter')
    # R177. A localized hint gets one follow-up, no extra lexical miss
    # and no conjugation penalty for a correctly inflected different verb.
    assert 'Conjugaison inchangée' in page.inner_text('.support-error')
    assert not page.locator('.flow-decide').count()
    data=page.evaluate("JSON.parse(localStorage['ruleta.v1'])")
    assert 'volver|pres|1' not in data['items']
    review=data['wordReview']['["volver","revenir"]']
    assert review['missed'] and review['errors']==0
    assert data['topicProgress']['theme-0']['records']['["cuándo","quand"]']=='active'
    assert data['wordReview']['["cuándo","quand"]']['level']==1
    # A wholly different reply defaults to one editable review.
    answer=cali()
    answer.fill('No tengo idea')
    answer.press('Enter')
    assert page.input_value('.answer-parts select')=='error'
    assert page.locator('.free-round .quiz-next').count()==1
    page.click('.free-round .quiz-next')
    data=page.evaluate("JSON.parse(localStorage['ruleta.v1'])")
    assert data['wordReview']['["cuándo","quand"]']['missed']
    assert 'volver|pres|1' not in data['items']

def focused_repair(page,url):
    page.add_init_script("""localStorage['ruleta.v1']=JSON.stringify({
        settings:{autoMic:false,sound:false,autoplay:false,advanceSeconds:2}})""")
    page.goto(url)
    page.wait_for_selector('#topic-link')
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const {packs}=await import('./js/free-data.js');
      const {openRecall}=await import('./js/recall.js');
      const st=load();
      Object.assign(st.settings,{autoMic:false,sound:false,autoplay:false,advanceSeconds:2});
      const c=packs.find(p=>p.id==='run').items.find(c=>c.es==='en el grupo de corredores');
      openRecall(st,()=>save(st),[c,c]);
    }""")
    for i in range(2):
        field=page.locator('.recall form:not(.part-practice) input')
        field.fill('en el grupo de runners')
        field.press('Enter')
        if not i:page.click('.recall .quiz-next')
    isolated=page.locator('.part-practice input')
    isolated.wait_for()
    # The unanswered repair must outlast the configured delay. An
    # unsuccessful retry must also wait. Only a completed repair resumes.
    for reply in ('','runners'):
        if reply:
            isolated.fill(reply)
            isolated.press('Enter')
        assert not page.locator('.recall .advance-pause').count()
        page.wait_for_timeout(2300)
        assert isolated.is_enabled() and isolated.input_value()==reply
    isolated.fill('corredores')
    isolated.press('Enter')
    page.wait_for_selector('.part-practice input:disabled')
    page.wait_for_selector('.recall .advance-pause')
    page.wait_for_selector('.recall .part-practice',state='detached',timeout=7000)
    assert '0 / 2' in page.inner_text('.recall h2')
    # Both misses concern the same meaning. Offer that correction once
    # without turning two failed attempts into two whole-expression debts.
    progress=page.evaluate('JSON.parse(localStorage["ruleta.v1"])')
    missed={key:r['errors'] for key,r in progress['wordReview'].items() if r['missed']}
    assert missed=={'s0128':2},missed
    assert [r['target'] for r in progress['repairs']]==['corredores']
    assert 'Réessayer en contexte' in page.inner_text('.recall .quiz-next')
    page.click('.recall .quiz-next')
    retry=page.locator('.recall[aria-label="Phrases à compléter"]')
    field=retry.locator('form input')
    field.wait_for()
    assert '1 / 1' in retry.locator('.quiz-label').inner_text()
    assert 'en el grupo de ___' in retry.inner_text()
    field.fill('corredores')
    field.press('Enter')
    assert 'Très bien' in retry.inner_text()
    assert not page.evaluate('JSON.parse(localStorage["ruleta.v1"]).repairs')
    assert '0 / 2' in page.inner_text('.recall[aria-label="Rappel de vocabulaire"] h2')

def frequency_browse(page,url):
    page.goto(url)
    page.click('a[data-v=lexicon]')
    page.click('.lex-section[data-section="6"]')
    page.click('.lex-topic[data-group="7"]')
    target=page.locator('.lex-results summary b').first
    for opened in [True,False]:
        target.tap(position={'x':8,'y':10})
        assert target.evaluate('n=>n.closest("details").open')==opened
        assert not page.locator('.word-gloss,.verb-sheet').count()
    page.click('.library-filter')
    practice_filter(page,'frequency','high',root='#v-lexicon')
    ranks=page.locator('.lex-results .frequency-rank').evaluate_all(r"els=>els.map(el=>Number(el.textContent.replace(/\D/g,'')))")
    assert ranks and ranks==sorted(ranks) and 0<min(ranks)<=max(ranks)<=1000
    page.locator('.lex-results .verb-button').first.click()
    page.wait_for_selector('.verb-sheet')
    page.click('.verb-close')
    page.click('a[data-v=home]')
    more_activities(page)
    page.click('#my-words')
    page.click('.my-words .lookup-open')
    practice_filter(page,'frequency','rank',root='#word-lookup')
    page.wait_for_selector('.lookup-hits [aria-label^=Importer]')
    assert page.locator('.lookup-hits .frequency-rank').count()==40


def shared_mastery(page,url):
    page.set_viewport_size({'width':340,'height':735})
    page.goto(url+'#accueil')
    page.click('#memory-play')
    assert page.locator('.word-home').evaluate('n=>n.scrollWidth<=n.clientWidth')
    page.click('.word-more>summary')
    page.click('.word-library')
    page.click('.words-view [data-view="unseen"]')
    page.fill('.words-tools input','correr')
    page.click('.words-options')
    page.click('.words-select')
    target=page.locator('.words-choice').filter(has=page.get_by_text('correr',exact=True)).first
    target.locator('input').check()
    page.select_option('.words-edit select','mastered')
    page.click('.words-apply')
    page.click('.words-undo')
    assert page.get_by_text('correr',exact=True).first.is_visible()
    page.click('.words-options')
    page.click('.words-select')
    page.click('.words-select-all')
    page.select_option('.words-edit select','mastered')
    page.click('.words-apply')
    page.reload()
    page.click('#memory-play')
    practice_filter(page,'word-unit','run',root='.word-home')
    page.click('.word-more>summary')
    page.click('.word-guided')
    page.wait_for_selector('.free-round .pass-preview')
    assert 'correr' not in page.locator('.pass-preview b').all_text_contents()
    page.click('.free-round header [aria-label=Fermer]')
    page.wait_for_selector('.word-home[open]')
    assert not page.locator('.subject-home[open]').count()
    page.click('.word-current')
    page.click('.lobby-book')
    practice_filter(page,'tier-mastery','secure',root='.tier-book')
    assert page.locator('.tier-book summary').filter(has_text='correr').first.is_visible()
    assert '100 %' in page.inner_text('.tier-book .word-score')
    running=page.locator('.tier-book summary').filter(has=page.get_by_text('correr',exact=True)).first
    key=running.locator('.place-word').get_attribute('data-known-key')
    practice_filter(page,'tier-mastery','pending',root='.tier-book')
    assert 'correr' not in page.locator('.tier-book summary b').all_text_contents()
    assert page.locator('.tier-book').evaluate('n=>n.scrollWidth<=n.clientWidth')

    # The unit mark must follow its bilingual sense into both other libraries.
    page.reload()
    page.click('#tabs [data-v=lexicon]')
    page.click('.lex-toggle')
    page.fill('#lex-query','correr')
    matches=page.locator('.lex-results summary .place-word')
    index=matches.evaluate_all('(els,key)=>els.findIndex(e=>e.dataset.knownKey===key)',key)
    assert index>=0
    mark=matches.nth(index)
    assert mark.get_attribute('data-level')=='mastered'
    mark.click()
    assert 'Sans rappel' in mark.locator('..').inner_text()
    mark.click()
    assert mark.get_attribute('data-level')=='none'
    page.fill('#lex-query','la entrada')
    page.click('.lex-results details[data-lemma="entrada"] > summary')
    meanings=page.locator('.lex-results details[data-lemma="entrada"] > details > summary .place-word')
    meanings.first.wait_for()
    assert len(set(meanings.evaluate_all('els=>els.map(e=>e.dataset.knownKey)')))>=3
    meanings.first.click()
    assert meanings.first.get_attribute('data-level')=='known'
    assert meanings.last.get_attribute('data-level')=='none'
    cycle_mark(meanings.first,3)
    assert meanings.first.get_attribute('data-level')=='none'
    page.click('.lex-toggle')
    page.click('.lex-owned')
    page.click('.words-view [data-view=all]')
    page.fill('.words-find input','correr')
    same=page.locator('.words-list summary .place-word')
    index=same.evaluate_all('(els,key)=>els.findIndex(e=>e.dataset.knownKey===key)',key)
    assert index>=0 and same.nth(index).get_attribute('data-level')=='none'


def signed_filters(page,url):
    page.set_viewport_size({'width':360,'height':740})
    page.goto(url)
    more_activities(page)
    page.click('#my-words')
    page.click('.words-view [data-view="all"]')
    tools=page.locator('.words-tools')
    before=tools.bounding_box()['y']
    page.locator('.words-list summary').nth(14).scroll_into_view_if_needed()
    assert abs(tools.bounding_box()['y']-before)<3
    page.click('.words-toggle')
    button=page.locator('.words-filters button[data-for="words-pos"]')
    button.click()
    row=page.locator('dialog.verb-choice[open] [data-option="Verbe"]')
    for state in ['include','exclude','neutral','include','exclude']:
        row.click()
        assert row.get_attribute('data-state')==state
    page.click('dialog.verb-choice[open] .apply')
    assert button.get_attribute('data-excluding')=='true'
    page.fill('.words-tools input','comprender')
    assert not page.get_by_text('comprender',exact=True).count()
    practice_filter(page,'words-pos','Verbe')
    page.click('.words-toggle')
    entry=page.locator('.words-list summary').filter(has_text='comprender').first
    entry.click()
    assert 'entender' in page.inner_text('.words-list details[open] .sense-synonyms')
    assert not page.locator('.words-list .sense-input').count()


def practice_routes(page,url):
    page.set_viewport_size({'width':320,'height':680})
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{mode:'type',autoMic:false,autoplay:false,sound:false,advanceSeconds:3}})""")
    page.goto(url)
    page.wait_for_selector('#topic-link img[src]')
    assert 'pronoms' in page.inner_text('#topic-link')
    assert not page.is_visible('#places a')
    assert not page.locator('#more-paths').evaluate('e=>e.open')
    assert page.locator('#tabs a').evaluate_all("""els=>els.every(e=>
      e.innerText.trim() && e.offsetWidth>=44 && e.offsetHeight>=44)""")
    page.click('#other-step')
    page.wait_for_selector('.free-round')
    assert 'pronoms' in page.inner_text('.free-round header')
    page.reload()
    page.click('#memory-play')
    assert page.locator('.word-chapters button').count()>1
    practice_filter(page,'word-unit','theme-25',root='.word-home')
    page.click('.word-fast')
    page.wait_for_selector('.express-round .pass-preview .advance-pause')
    assert 'couleurs' in page.inner_text('.express-round header')
    page.click('.express-round .advance-pause')
    assert page.get_attribute('.express-round .advance-pause','aria-pressed')=='true'
    page.click('.express-round header .shell-back')
    assert page.input_value('#word-unit')=='theme-25'
    page.reload()
    page.click('#memory-play')
    assert page.input_value('#word-unit')=='theme-25'
    page.click('.word-more>summary')
    page.click('.word-infinitives')
    page.wait_for_selector('.free-round')
    assert 'Sens des verbes' in page.inner_text('.free-round header')
    page.click('.free-round header .shell-back')
    exit_subject(page)
    more_activities(page)
    page.click('#rules-open')
    assert page.inner_text('.rule-pick p')
    page.click('.rule-preview')
    page.wait_for_selector('.rule-start')
    page.click('.rule-room header [aria-label=Fermer]')
    page.click('#speaking')
    page.click('#speech-shelf a[href="#plaza"]')
    page.wait_for_selector('.all-talk [data-say="feel"]')
    assert page.locator('.all-talk [data-say]').count()>4
    page.click('.all-talk [data-say="feel"]')
    page.wait_for_selector('.scenario-list .scenario-entry')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')


def learning_goals(page,url):
    page.set_viewport_size({'width':320,'height':640})
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{autoMic:false,autoplay:false,sound:false,advanceSeconds:0,spins:5}})""")
    page.goto(url+'#objectif')
    sheet=page.locator('.daily-editor')
    field=sheet.locator('#daily-number')
    submit=sheet.locator('[type=submit]')
    assert field.input_value()=='20'
    field.fill('0')
    assert submit.is_disabled()
    field.fill('8')
    sheet.locator('[aria-label=Fermer]').first.click()
    assert '20 réponses' in page.inner_text('#goal-txt')
    page.click('#goal-open')
    sheet.locator('[value=words]').click()
    sheet.locator('.theme-goal summary').click()
    search=sheet.locator('input[type=search]')
    search.fill('couleurs')
    sheet.locator('[value=theme-25]').check()
    assert 'quota ajusté' in sheet.locator('.goal-preview').inner_text()
    search.fill('emotions')
    sheet.locator('[value=feel]').check()
    assert sheet.locator('.theme-items [type=checkbox]:checked').count()==2
    sheet.locator('[value=feel]').uncheck()
    sheet.locator('.theme-goal summary').click()
    field.fill('1')
    submit.click()
    assert page.inner_text('#goal-txt')=='0 / 1 mot'
    page.reload()
    page.click('#goal-open')
    assert sheet.locator('[value=theme-25]').is_checked()
    assert sheet.locator('[value=words]').get_attribute('aria-pressed')=='true'
    submit.click()
    page.wait_for_selector('.express-round .pass-preview')
    assert 'couleurs' in page.inner_text('.express-round header')
    pairs=page.locator('.pass-preview>div:has(b)').evaluate_all(
        "rows=>rows.map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent])")
    assert len(pairs)>0
    page.click('.study-ready')
    cue=page.inner_text('.free-round h2')
    page.locator('.quiz-choices').get_by_text(dict(pairs)[cue],exact=True).click()
    page.wait_for_function("JSON.parse(localStorage['ruleta.v1']).streak===1")
    page.click('.free-round header .shell-back')
    page.locator('.daily-editor [aria-label=Fermer]').first.click()
    page.wait_for_selector('.goal.met')
    assert page.inner_text('#goal-label')=='Les couleurs'
    page.reload()
    page.wait_for_selector('.goal.met')
    assert page.inner_text('#goal-txt')=='1 / 1 mot' and page.inner_text('#goal-fire')=='1'
    assert page.locator('#goal-bar').evaluate("e=>e.style.width==='100%'")
    page.click('#goal-open')
    sheet.locator('[value=level]').click()
    date=sheet.locator('#daily-date')
    date.fill('2020-02-01')
    assert submit.is_disabled()
    date.fill(page.evaluate("""async()=>{const {today}=await import('./js/store.js');return today()}"""))
    assert '0 / 51 défis' in sheet.locator('.goal-preview').inner_text()
    assert sheet.evaluate("e=>e.scrollWidth<=e.clientWidth")
    submit.click()
    assert page.inner_text('#goal-label')=='Cap A2'
    page.click('#goal-open')
    submit.click()
    root=page.locator('#objectives')
    assert root.locator('.goals-body').get_attribute('data-task')=='a1-famille'
    root.locator('input').fill('sa soeur')
    root.locator('.start').click()
    assert '1 / 51' in root.inner_text()
    page.reload()
    page.wait_for_function("document.querySelector('#goal-txt').textContent.includes('1 / 51')")
    assert page.inner_text('#goal-fire')=='1'
    page.goto(url+'#reglages')
    page.click('.pref-toggle[aria-controls=prefs-practice]')
    page.click('#goal-setting')
    sheet.locator('[value=answers]').click()
    field.fill('17')
    submit.click()
    page.goto(url+'#accueil')
    page.wait_for_selector('#goal-open')
    assert page.inner_text('#goal-txt')=='1 / 17 réponses'
    assert not page.evaluate("JSON.parse(localStorage['ruleta.v1']).settings.learningGoal")
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')


def lookalikes(page,url):
    page.set_viewport_size({'width':320,'height':640})
    page.goto(url+'#accueil')
    page.wait_for_selector('#memory-play')
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const st=load();
      st.settings.autoMic=false; st.settings.advanceSeconds=0; st.settings.sound=false;
      save(st);
    }""")
    page.reload()
    page.click('#tabs [data-v=lexicon]')
    page.click('.lex-learn')
    page.click('.word-more>summary')
    page.click('.word-similar')
    assert sorted(page.locator('.pass-preview b').all_text_contents())==['llegar','llevar']
    page.click('.study-ready')
    def answer(wrong):
        root=page.locator('.contrast-round[open]')
        target='llegar' if 'arriver' in root.locator('h2').inner_text() else 'llevar'
        assert sorted(root.locator('.quiz-choices button').all_text_contents())==['llegar','llevar']
        pick=('llevar' if target=='llegar' else 'llegar') if wrong else target
        root.get_by_role('button',name=pick,exact=True).first.click()
        if wrong:
            note=root.locator('.word-contrast').inner_text()
            assert 'arriver' in note and 'emporter' in note
            assert root.evaluate('e=>e.clientWidth>=e.scrollWidth')
        root.locator('.quiz-next').click()
        return target
    first=answer(True)
    assert first!=answer(False)
    assert '1 / 2' in page.inner_text('.round-summary') or '1 sur 2' in page.inner_text('.round-summary')
    page.locator('.round-result button').filter(has_text='De mémoire').first.click()
    page.wait_for_selector('.free-round .free-say input')
    page.click('.free-round .shell-back')
    page.click('.word-heading .verb-select')
    panel=page.locator('.verb-choice[open]')
    assert panel.evaluate('e=>e.offsetHeight<innerHeight && e.offsetWidth<innerWidth')
    search=panel.locator('[type=search]')
    search.fill('couleur')
    panel.locator('[data-option=theme-25]').click()
    search.fill('course a pied')
    panel.locator('[data-option=run]').click()
    panel.locator('[data-option=run]').click()
    panel.locator('.apply').click()
    assert 'couleurs' in page.inner_text('.word-current')
    page.click('.word-heading .verb-select')
    panel.locator('.clear').click()
    panel.locator('.cancel').click()
    assert 'couleurs' in page.inner_text('.word-current')
    page.click('.word-home .shell-back')
    assert page.is_visible('#v-lexicon .lex-learn')
    page.reload()
    page.click('.lex-learn')
    page.click('.word-heading .verb-select')
    assert panel.locator('[data-option=run]').get_attribute('data-state')=='exclude'
    assert panel.locator('[data-option=theme-25]').is_checked()
    panel.locator('.cancel').click()
    page.click('.word-more>summary')
    page.click('.word-library')
    page.click('.words-view [data-view="all"]')
    page.click('.words-toggle')
    page.click('button.verb-select[data-for=words-theme]')
    search.fill('gym')
    panel.locator('input[data-option="Gym"]').click()
    search.fill('emo')
    panel.locator('input[data-option="Émotions"]').click()
    panel.locator('input[data-option="Émotions"]').click()
    panel.locator('.apply').click()
    assert 'Sans Émotions' in page.inner_text('.words-active') and 'Gym' in page.inner_text('.words-active')


def mixed_recall(page,url):
    page.goto(url+'#accueil')
    page.wait_for_selector('#memory-play')
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const {uniqueCards}=await import('./js/catalog.js');
      const {recordWord,observe}=await import('./js/review.js');
      const {replyEvidence}=await import('./js/exchange-ui.js');
      const st=load();
      st.settings.autoMic=false; st.settings.advanceSeconds=0;
      const card=es=>uniqueCards.find(c=>c.es===es);
      for(let i=0;i<2;i++)recordWord(st,card('rojo'),'recalled');
      replyEvidence(st,{},'Me gusta el rojo.',false);
      observe(st,card('gustar'),'mastered');
      recordWord(st,card('verde'),'miss');
      save(st);
    }""")
    page.reload()
    page.click('#memory-play')
    assert page.inner_text('.word-review')=='Réviser · 1'
    page.click('.word-review')
    assert 'vert' in page.inner_text('.free-round h2')
    assert page.inner_text('.free-round .flow-progress b')=='0 / 1'
    page.locator('.free-round .quiz-choices').get_by_text('verde',exact=True).click()
    assert 'de mémoire' in page.inner_text('.free-round .quiz-next')
    page.click('.free-round .quiz-next')
    assert page.inner_text('.free-round .flow-progress b')=='1 / 2'
    assert 'MÊME MOT · DE MÉMOIRE' == page.inner_text('.free-round .quiz-label')
    assert 'vert' in page.inner_text('.free-round h2')


def village(page,url):
    page.set_viewport_size({'width':320,'height':640})
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{autoMic:false,autoplay:false,sound:false,advanceSeconds:0,spins:5}})""")
    page.goto(url)
    def scene(name):
        page.wait_for_selector('#home-world[data-scene="'+name+'"]')
        assert page.evaluate("""async()=>{const src=getComputedStyle(document.getElementById('world')).backgroundImage;
          const im=new Image();im.src=src.split('"')[1];await im.decode();return im.naturalWidth}""")==1100
    def stored():
        return page.evaluate("JSON.parse(localStorage['ruleta.v1'])")
    def card(key):
        page.wait_for_selector('.voyage[data-place="'+key+'"]')
        assert page.locator('.postcard-frame img').evaluate("async im=>{await im.decode();return im.naturalWidth}") == 1100
        assert page.locator('.voyage-body').evaluate('e=>e.scrollWidth<=e.clientWidth')
    def touch(x,y):
        box=page.locator('.postcard-frame').bounding_box()
        page.touchscreen.tap(box['x']+box['width']*x,box['y']+box['height']*y)
    scene('pueblo')
    page.click('#voyage-open')
    card('pueblo')
    touch(.33,.09)
    assert 'multicolore' in page.inner_text('.clue-help')
    page.click('.voyage-help')
    assert page.is_visible('.voyage-hit.revealed') and not page.is_visible('.postmark')
    touch(.57,.77)
    assert page.inner_text('.voyage-total')=='1 / 5' and page.is_visible('.postmark')
    assert stored()['xp']==0 and not stored()['evidence']
    page.click('.voyage-help')
    touch(.16,.86)
    assert page.inner_text('.voyage-total')=='1 / 5'
    assert len(stored()['album']['marks']['pueblo'])==2
    page.click('.voyage-play')
    card('salento')
    assert page.is_visible('.postcard-lock') and not page.is_visible('.voyage-hit')
    page.click('.voyage-play')
    page.wait_for_selector('.express-round .pass-preview')
    answers=dict(page.locator('.pass-preview>div:has(b)').evaluate_all(
        "rows=>rows.map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent])"))
    assert 'un tinto' in answers.values() and len(answers)==4
    page.click('.study-ready')
    for i in range(4):
        cue=page.inner_text('.free-round h2')
        page.locator('.quiz-choices').get_by_text(answers.pop(cue),exact=True).click()
        next_button=page.locator('.free-round .quiz-next').filter(has_text='Continuer').first
        next_button.wait_for()
        assert ('salento' in stored()['album']['earned'])==(i>=2)
        next_button.click()
    # The challenge now continues into production even after the unlock.
    page.wait_for_selector('.free-round .free-say input')
    page.click('.express-round .shell-back')
    card('salento')
    touch(.31,.45)
    page.click('.voyage-pin')
    page.click('.voyage-close')
    scene('salento')
    assert page.locator('.mariposa').count()==2
    assert page.locator('.mariposa').first.evaluate('e=>getComputedStyle(e).animationName')=='none'
    page.reload()
    scene('salento')
    assert stored()['album']['pin']=='salento'
    page.click('#voyage-open')
    card('medellin')
    page.click('.voyage-play')
    page.wait_for_selector('.express-round .pass-preview')
    page.click('.express-round .shell-back')
    card('medellin')
    page.click('.voyage-close')
    page.set_viewport_size({'width':412,'height':915})
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const {remaining}=await import('./js/postcards.js');
      const {recordWord}=await import('./js/review.js');
      const st=load();st.xp=200;
      for(const c of remaining(st,'sport').slice(0,5))recordWord(st,c,'recalled');
      save(st);
    }""")
    page.reload()
    scene('salento')
    page.click('#voyage-open')
    card('medellin')
    touch(.55,.69)
    page.click('.voyage-play')
    card('cartagena')
    touch(.60,.72)
    assert 'velitas' in stored()['album']['earned']
    page.click('.voyage-play')
    card('velitas')
    touch(.70,.18)
    assert page.inner_text('.voyage-total')=='5 / 5' and stored()['xp']==200
    page.click('.voyage-close')
    scene('salento')
    page.click('#voyage-open')
    page.click('.voyage-stop[data-id=salento]')
    page.click('.voyage-pin')
    page.click('.voyage-close')
    scene('velitas')
    page.reload()
    scene('velitas')
    page.click('#voyage-open')
    # Check all remaining landmarks using coordinates from the artwork,
    # independent of where the DOM hit areas were placed.
    for place,points in [
        ('pueblo',[(.42,.31)]), ('salento',[(.56,.77),(.43,.83)]),
        ('medellin',[(.32,.46),(.79,.32)]), ('cartagena',[(.39,.51),(.75,.61)]),
        ('velitas',[(.50,.85),(.21,.74)])]:
        page.click('.voyage-stop[data-id='+place+']')
        for x,y in points:
            page.get_by_text('Chercher encore',exact=False).click()
            touch(x,y)
            assert page.is_visible('.voyage .postmark'),place
    page.click('.voyage-close')
    page.reload()
    page.wait_for_selector('#voyage-art .luz')
    assert stored()['xp']==200 and len(stored()['album']['marks'])==5
    page.click('#next-step')
    page.wait_for_selector('dialog[open]:visible')



def personal_practice(page,url):
    # An installed learner profile with a stale favourite and a real verb round.
    page.goto(url)
    page.wait_for_selector('#next-step')
    page.evaluate("""async()=>{
        const {load,save}=await import('./js/store.js');
        const {regularPlan}=await import('./js/drill.js');
        const {recordWord,observe}=await import('./js/review.js');
        const {wordParts}=await import('./js/word-parts.js');
        const {studyCards}=await import('./js/study-cards.js');
        const {keyFor}=await import('./js/stars.js');
        const st=load();
        const distance=[...studyCards(st).values()].find(c=>c.es==='dos kilómetros');
        st.saved.push(keyFor(distance));
        recordWord(st,distance,'miss');
        for(const c of wordParts(distance))observe(st,c,'mastered');
        const first={key:'llegar|pres|0',person:'yo',skill:'-ar|pres'};
        const second={key:'hablar|pres|1',person:'tú',skill:'-ar|pres'};
        Object.assign(st.settings,{autoMic:false,autoplay:false,sound:false,mode:'type',advanceSeconds:0,
          lastGoal:{kind:'drill',...regularPlan('pres'),round:{
            attempts:[],current:first,pending:[second,second,first],len:4,xp:0
          }}});
        save(st);
    }""")
    page.reload()
    page.click('#other-step')
    page.wait_for_selector('#r-subj.land')
    assert page.inner_text('#r-verb b')=='llegar'
    page.fill('#answer','llevo')
    page.click('#type-ask [type=submit]')
    page.wait_for_selector('#verdict.acc')
    assert 'Conjugaison inchangée' in page.inner_text('#verdict')
    assert page.evaluate("""async()=>{
        const {load}=await import('./js/store.js');
        const {dueWords}=await import('./js/review.js');
        const {studyCards}=await import('./js/study-cards.js');
        const st=load();
        return !st.items['llegar|pres|0'] && !dueWords(st,studyCards(st).values()).length &&
          st.confusions.length===1
    }""")
    page.click('#btn-quit')
    page.reload()
    page.set_viewport_size({'width':320,'height':640})
    page.click('#tabs [data-v=lexicon]')
    page.click('.lex-learn')
    page.click('.word-more>summary')
    assert 'À revoir' in page.inner_text('.word-similar')
    assert page.locator('.word-similar').evaluate('b=>b.clientWidth>=b.scrollWidth && b.offsetHeight>=44')
    page.click('.word-similar')
    assert sorted(page.locator('.pass-preview b').all_text_contents())==['llegar','llevar']
    page.click('.study-ready')
    root=page.locator('.contrast-round[open]')
    assert sorted(root.locator('.quiz-choices button').all_text_contents())==['llegar','llevar']
    assert root.evaluate('e=>e.clientWidth>=e.scrollWidth')
    assert page.evaluate("!Object.keys(JSON.parse(localStorage['ruleta.v1']).items).length")


def word_learning(page,url):
    page.set_viewport_size({'width':320,'height':716})
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{autoMic:false,sound:false,autoplay:false,advanceSeconds:0,wordTheme:'theme-25',wordThemes:['theme-25']}})""")
    page.goto(url)
    page.click('#memory-play')
    assert page.inner_text('.word-fast').startswith('Découvrir · ') and not page.is_visible('.word-fresh')
    assert not page.is_visible('.word-custom') and not page.is_visible('.word-similar')
    assert page.locator('.word-home').evaluate('n=>n.scrollWidth<=n.clientWidth')
    page.click('.word-fast')
    def preview():
        page.wait_for_selector('.pass-preview')
        return page.locator('.pass-preview>div:has(b)').evaluate_all(
           "rows=>rows.map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent,r.querySelector('.place-word').dataset.knownKey])")
    shown=preview()
    assert len(shown)==4
    (known,_,one),(master,_,two),*learning=shown
    page.locator('.pass-preview .place-word').first.click()
    cycle_mark(page.locator('.pass-preview .place-word').nth(1),2)
    page.click('.study-ready')
    words={fr:es for fr,es,_ in shown}
    def data():
        return page.evaluate("JSON.parse(localStorage['ruleta.v1'])")
    refill=study_lesson(page,words)
    assert len(refill)>=2 and not set(k for _,_,k in refill)&{k for _,_,k in shown}
    for i in range(2):
        assert page.is_visible('.free-round .quiz-choices')
        assert not page.is_visible(".free-round .tour-lane")
        assert answer_lesson(page,words) in [es for _,es,_ in learning]
    # Recognition survives leaving and the next round still requires production.
    assert all(data()['evidence'][k].get('recognized') for _,_,k in learning)
    page.reload()
    page.click('#memory-play')
    assert page.inner_text('.word-fast')=='Continuer · mixte'
    page.click('.word-fast')
    for i in range(15):
        if page.is_visible('.pass-preview'):
            assert all(k not in (one,two) for _,_,k in study_lesson(page,words))
        if page.is_visible('.free-round .word-gap'):
            assert page.inner_text('.free-round .quiz-label').lower()=='en contexte'
            page.click('.lesson-skip')
            continue
        assert page.inner_text('.free-round h2')!=master
        answer_lesson(page,words)
        if all(data()['evidence'][k].get('wordRun')==2 for _,_,k in learning):break
    history=data()['evidence']
    assert history[one]['wordRun']==1 and not history[one].get('verify')
    assert history[two]['mastered'] and not history[two].get('wordRun')
    assert all(history[k]['wordRun']==2 for _,_,k in learning),[history[k] for _,_,k in learning]
    if page.is_visible('.free-round .word-gap'):
        assert page.inner_text('.free-round .quiz-label').lower()=='en contexte'
        page.click('.lesson-skip')
    page.reload()
    page.click('#memory-play')
    page.click('.word-more>summary')
    assert page.is_visible('.word-custom') and page.is_visible('.word-guided')
    page.click('.word-infinitives')
    verbs=preview()
    assert len(verbs)==4
    assert not any(' ' in es for _,es,_ in verbs)
    page.click('.study-ready')
    page.wait_for_selector('.quiz-choices')
    assert not data()['items']
    page.click('.free-round .shell-back')
    page.click('.word-more>summary')
    page.click('.word-custom')
    page.click('.format-card[data-mode=words]')
    page.click('.run-formats')
    if page.is_visible('.pass-preview'):
        assert len(preview())>0
    else:
        # A fast lesson can exhaust all fresh colours. Quiz seul can
        # then practise a previously taught, still pending colour.
        assert page.inner_text('.free-round h2') in words
        assert page.is_visible('.free-round .quiz-choices')


def simple_routes(page,url):
    # A tired learner can resume without setting up a second session.
    page.set_viewport_size({'width':320,'height':660})
    page.emulate_media(color_scheme='dark')
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{mode:'type',autoMic:false,autoplay:false,sound:false,advanceSeconds:0}})""")
    page.goto(url)
    page.wait_for_selector('#next-step')
    assert page.locator('#doors button:visible').all_text_contents()==['Mots','Verbes','Parler']
    assert page.is_visible('#rules-open') and page.is_visible('#session-pick')
    assert not page.is_visible('#music-sprint')
    more_activities(page)
    assert all(page.is_visible('#'+x) for x in ('rules-open','my-words','memory-open','music-sprint','btn-play'))
    page.click('#more-paths>summary')
    page.click('#free-topics .topic-heading button')
    page.fill('#free-topics .tile-search','zzzz')
    assert not page.locator('.topic-strip :visible').count()
    page.fill('#free-topics .tile-search','EMOTIONS')
    assert page.is_visible('#free-topics [data-free=feel]')
    page.click('#free-topics .topic-heading button')
    assert page.is_visible('[data-free=run]')
    page.click('[data-free=run]')
    page.click('.lobby-start')
    page.wait_for_selector('.free-round .pass-preview')
    page.click('.free-round .shell-back')
    read="""()=>JSON.parse(localStorage['ruleta.v1']).settings"""
    saved=page.evaluate(read)
    page.click('.lobby-modes')
    page.click('.format-card[data-mode=words]')
    page.click('.subject-modes .shell-back')
    page.click('.lobby-modes')
    assert not page.locator('.format-card[aria-pressed=true]').count()
    for mode in ['words','gap','gap','recall']:
        page.click('.format-card[data-mode='+mode+']')
    assert page.inner_text('.run-formats')=='Pratiquer · 2'
    assert page.locator('.subject-modes').evaluate('e=>e.scrollWidth<=e.clientWidth')
    page.click('.run-formats')
    page.wait_for_selector('.free-round .flow-compose')
    assert page.inner_text('.flow-compose')=='Mix · 2'
    page.click('.flow-compose')
    assert sorted(page.locator('.flow-options input:checked').evaluate_all('els=>els.map(e=>e.value)'))==['recall','words']
    page.click('.flow-compose')
    assert not page.is_visible('.flow-level')
    page.click('.flow-detail summary')
    assert page.is_visible('.flow-level') and page.is_visible('.level-sheet')
    page.click('.free-round .shell-back')
    assert page.is_visible('.lobby-start')
    current=page.evaluate(read)
    assert saved.get('activePasses')==current.get('activePasses')
    if saved.get('topicBookmarks',{}).get('run',{}).get('guided'):
        assert current['topicBookmarks']['run']==saved['topicBookmarks']['run']
    exit_subject(page)
    page.click('#speaking')
    assert page.locator('.talk-links [data-say]:visible').count()==3
    page.locator('.talk-links [data-say]').first.click()
    page.wait_for_selector('.scenario-list[open]')
    page.keyboard.press('Escape')
    page.wait_for_selector('.scenario-list',state='detached')
    assert page.is_visible('#speech-shelf') and not page.is_visible('.subject-home')
    page.click('.talk-links [data-rule=questions]')
    assert 'Qué, cuál' in page.inner_text('.rule-heading')
    page.click('.rule-room header [aria-label=Fermer]')
    page.click('#speech-shelf a[href="#plaza"]')
    page.fill('#talk-search','questions')
    assert page.is_visible('.all-talk [data-rule=questions]')
    page.fill('#talk-search','me gusta')
    assert page.is_visible('.all-talk [data-rule=gustar]')
    page.fill('#talk-search','emotions')
    assert page.is_visible('.all-talk [data-say=feel]')
    page.click('.all-talk [data-say=feel]')
    page.click('.scenario-list .shell-back')
    page.wait_for_selector('.scenario-list',state='detached')
    assert page.input_value('#talk-search')=='emotions'
    assert not page.is_visible('.subject-home') and page.is_visible('.all-talk [data-say=feel]')
    page.fill('#talk-search','inconnuuu')
    assert page.is_visible('#talk-empty')
    page.fill('#talk-search','')
    assert page.locator('.all-talk button:visible').count()>4
    page.click('#tabs [data-v=lexicon]')
    page.click('.lex-owned')
    page.click('.words-toggle')
    assert not page.is_visible('.more-filters .verb-select')
    page.click('.more-filters summary')
    assert page.is_visible('.more-filters .verb-select')
    assert page.locator('.my-words').evaluate('e=>e.scrollWidth<=e.clientWidth')
    page.click('.my-words .shell-back')
    page.locator('.lex-results button').first.click()
    page.locator('.lex-results button').first.click()
    page.wait_for_selector('.free-launch')
    assert not page.is_visible('.lex-practice .recall-launch')
    assert not page.is_visible('.lex-quiz-start')
    page.click('.lex-drills > summary')
    assert page.is_visible('.lex-drills .recall-launch')
    assert page.is_visible('#lex-direction')
    assert page.locator('#lex-direction').evaluate('el=>el.clientWidth>0.9*el.closest("details").clientWidth')
    page.click('.lex-quiz-start')
    page.wait_for_selector('.lex-quiz[open]')


def recall_settings(page,url):
    page.set_viewport_size({'width':320,'height':720})
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{spins:20,autoMic:false,sound:false,autoplay:false,advanceSeconds:0,wordThemes:['theme-25']}})""")
    page.goto(url)
    def controls():
        page.click('[aria-controls=prefs-learning]')
        page.click('.recall-options summary')
        assert page.locator('.recall-options').evaluate('e=>e.scrollWidth<=e.clientWidth')
        return page.locator('.recall-options select').evaluate_all('els=>els.map(e=>e.value)')
    page.click('#tabs [data-v=settings]')
    assert controls()==['2','1','0']
    page.select_option('[data-k=recallNew]','3')
    page.select_option('[data-k=recallKnown]','0')
    page.reload()
    page.click('#tabs [data-v=home]')
    page.click('#memory-play')
    page.click('.word-fast')
    rows=page.locator('.pass-preview>div:has(b)')
    assert rows.count()==4
    shown=rows.evaluate_all("rs=>rs.map(r=>[r.querySelector('span').textContent,r.querySelector('b').textContent,r.querySelector('.place-word').dataset.knownKey])")
    answers={fr:es for fr,es,_ in shown}
    rows.nth(0).locator('.place-word').click()
    cycle_mark(rows.nth(1).locator('.place-word'),2)
    page.click('.free-round .quick-gear')
    assert controls()==['3','0','0']
    page.select_option('[data-k=recallMastered]','2')
    page.click('#quick-settings header button')
    label=page.locator('.pass-preview .quiz-label')
    assert '✓ 0 · ✓✓ 2' in label.text_content()
    assert label.evaluate('e=>e.scrollWidth<=e.clientWidth')
    page.click('.study-ready')
    for i in range(20):
        if page.is_visible('.pass-preview'):study_lesson(page,answers)
        fr=page.inner_text('.free-round h2')
        assert fr!=shown[0][0]
        if page.is_visible('.quiz-choices'):assert fr!=shown[1][0]
        answer_lesson(page,answers)
    page.wait_for_selector('.round-result')
    state=page.evaluate("JSON.parse(localStorage['ruleta.v1'])")
    records=[state['evidence'][k] for _,_,k in shown]
    assert [e.get('wordRun',0) for e in records]==[0,2,3,3],records
    assert records[1]['mastered'] and all(not e.get('verify') for e in records)
    assert state['settings']['recallMastered']==2


def guided_checks(page,url):
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{autoMic:false,autoplay:false,sound:false,advanceSeconds:0,recallKnown:0,recallMastered:3}})""")
    page.goto(url)
    page.click('#free-topics [data-free=run]')
    page.click('.lobby-start')
    answers={}
    for i in range(2):
        page.wait_for_selector('.pass-preview .study-ready')
        rows=page.locator('.pass-preview>div:has(b)')
        assert rows.count()==4
        answers[rows.first.locator('span').first.text_content()]=rows.first.locator('b').text_content()
        cycle_mark(rows.first.locator('.place-word'),2)
        for j in range(1,4):rows.nth(j).locator('.place-word').click()
        page.click('.study-ready')
    assert len(answers)==2
    marked_keys=set(answers)
    for turn in range(15):
        if page.is_visible('.pass-preview'):study_lesson(page,answers)
        if page.inner_text('.free-round h2') in marked_keys:
            assert page.is_visible('.free-round form input')
        answer_lesson(page,answers)
    page.wait_for_selector('.round-result')
    state=page.evaluate("JSON.parse(localStorage['ruleta.v1'])")
    marked=[e for e in state['evidence'].values() if e.get('known')]
    assert len(marked)==8
    assert all(e.get('wordRun',0)+e.get('sentenceRun',0)==(3 if e.get('mastered') else 0) and not e.get('verify') for e in marked)


def verb_start(page,url):
    page.set_viewport_size({'width':320,'height':680})
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{autoMic:false,mode:'type',autoplay:false,sound:false,advanceSeconds:0}})""")
    page.goto(url)
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const {regularPlan}=await import('./js/drill.js');
      const st=load();
      st.settings.lastGoal={kind:'drill',...regularPlan('pres')};
      save(st);
    }""")
    page.reload()
    def state():
        return page.evaluate("JSON.parse(localStorage['ruleta.v1'])")
    def edit():
        page.click('.verb-custom > summary')
        page.click('.verb-start')
    def fits():
        assert page.locator('#drill').evaluate("""e=>e.scrollWidth<=e.clientWidth &&
          [...e.querySelectorAll('.catchup button')].every(b=>b.scrollWidth<=b.clientWidth+1 && b.offsetHeight>=44)""")
    before=state()
    page.click('#choose')
    edit()
    assert page.is_disabled('.catch-primary')
    page.locator('.catch-group button').first.click()
    page.click('[data-mark="-ar|pret"]')
    page.locator('.catch-tabs button').last.click()
    fits()
    page.add_style_tag(content='html,body {font-size:24px!important}')
    fits()
    page.click('.catch-list > .catch-choice')
    page.click('.catch-list > .catch-choice')
    page.fill('.catchup input','zzzz')
    assert 'Aucun verbe' in page.inner_text('.catch-list')
    page.fill('.catchup input','TENER')
    page.click('[data-mark="tener|pres"]')
    page.click('.catch-primary')
    fits()
    assert '-ER / -IR · Passé terminé' in page.inner_text('.catch-next')
    assert not state()['settings'].get('familiarSkills')
    page.click('#drill .wall-back')
    assert page.get_attribute('[data-mark="tener|pres"]','aria-pressed')=='true'
    page.click('.catch-primary')
    page.evaluate("()=>{window.oldSet=Storage.prototype.setItem; Storage.prototype.setItem=()=>{throw Error('quota')}}")
    page.click('.catch-primary')
    assert page.is_visible('.catchup [role=alert]')
    page.evaluate("()=>{Storage.prototype.setItem=window.oldSet}")
    assert not state()['settings'].get('familiarSkills')
    page.click('.catch-primary')
    assert '-ER / -IR · Passé terminé' in page.inner_text('.verb-continue')
    assert len(state()['settings']['familiarSkills'])==5
    page.click('.catch-notice button')
    assert 'Présent' in page.inner_text('.verb-continue')
    assert not state()['settings']['familiarSkills']
    edit()
    page.locator('.catch-group button').first.click()
    page.click('.catch-primary')
    page.click('.catch-primary')
    after=state()
    for field in ('items','evidence','wordReview','dayCount','xp','total','streak','badges'):
        assert before.get(field)==after.get(field),field
    assert before['settings']['lastGoal']==after['settings']['lastGoal']
    page.reload()
    assert 'Passé terminé' in page.inner_text('#other-step')
    page.click('#choose')
    assert 'Passé terminé' in page.inner_text('.verb-continue')
    page.click('.verb-continue')
    page.wait_for_selector('#r-subj.land')
    assert 'Passé terminé' in page.inner_text('#mission-name')
    # A real attempt creates the resumable bookmark. Browsing alone must not.
    page.fill('#answer','oops')
    page.click('#type-ask [type=submit]')
    page.click('#continue')
    page.wait_for_selector('#r-subj.land')
    page.click('#btn-quit')
    page.wait_for_selector('#choose')
    current=state()['settings']['lastGoal']['round']['current']
    page.set_viewport_size({'width':412,'height':915})
    page.click('#choose')
    edit()
    page.locator('.catch-group button').nth(1).click()
    page.click('.catch-primary')
    assert 'À reprendre' in page.inner_text('.catch-next')
    page.click('.catch-primary')
    assert state()['settings']['lastGoal']['round']['current']==current
    page.reload()
    page.click('#other-step')
    page.wait_for_selector('#r-subj.land')
    assert state()['settings']['lastGoal']['round']['current']==current


def verb_start_repair(page,url):
    page.goto(url)
    page.evaluate("""async()=>{
      const {load,grade,save}=await import('./js/store.js');
      const st=load();
      Object.assign(st.settings,{mode:'type',autoMic:false,autoplay:false,sound:false,advanceSeconds:0});
      grade(st,'tener|pres|3',0);
      st.items['tener|pres|3'].s-=500;
      grade(st,'comer|pres|3',3);
      save(st);
    }""")
    page.reload()
    page.click('#choose')
    page.click('.verb-custom > summary')
    page.click('.verb-start')
    page.locator('.catch-group button').first.click()
    page.click('.catch-primary')
    assert 'À revoir malgré la coche · 1' in page.inner_text('.catchup')
    assert '-ER · Présent' in page.inner_text('.catch-next')
    page.click('.catch-primary')
    page.click('.verb-continue')
    page.wait_for_selector('#r-subj.land')
    assert page.inner_text('#r-verb b')=='tener'
    assert page.inner_text('#r-subj b')=='nosotros'


def word_placement(page,url):
    page.set_viewport_size({'width':320,'height':660})
    page.goto(url)
    page.click('#memory-play')
    page.click('.word-home .word-placement')
    page.click('.word-start .place-foot button')
    page.wait_for_selector('.word-home[open]')
    page.click('.word-home .shell-back')
    page.click('#tabs [data-v=settings]')
    page.click('[aria-controls=prefs-practice]')
    page.click('[aria-controls=prefs-learning]')
    page.click('.spacing-options summary')
    page.check('[data-k=pauseMastered]')
    page.click('#word-placement')
    page.click('[data-group="quick|Les pronoms sujets"]')
    cycle_mark(page.locator('.place-bulk .cycle-group'),2)
    page.click('.place-foot button:first-child')
    page.click('[data-group="quick|Les couleurs"]')
    cycle_mark(page.locator('.place-bulk .cycle-group'),2)
    cycle_mark(page.locator('.place-line').filter(has_text='morado').locator('.place-word'),2)
    page.click('.place-foot button:first-child')
    page.click('.place-tabs button:last-child')
    page.click('[data-group="type|Adjectif"]')
    cycle_mark(page.locator('.place-bulk .cycle-group'),1)
    page.fill('.place-top input','morado')
    assert not page.locator('.place-line [aria-pressed=true]').count()
    assert page.locator('.word-start .quiz-body').evaluate('n=>n.scrollWidth<=n.clientWidth')
    page.click('.place-foot .primary')
    page.click('.place-foot button:first-child')
    assert page.input_value('.place-top input')=='morado'
    page.click('.place-foot .primary')
    def fail():
        page.evaluate("()=>{window.oldSet=Storage.prototype.setItem; Storage.prototype.setItem=()=>{throw Error('quota')}}")
    def restore():
        page.evaluate("()=>{Storage.prototype.setItem=window.oldSet}")
    def count():
        return page.evaluate("Object.values(JSON.parse(localStorage['ruleta.v1']).evidence||{}).filter(e=>e.known).length")
    fail()
    page.click('.place-foot .primary')
    assert 'impossible' in page.inner_text('.place-error') and count()==0
    restore()
    page.click('.place-foot .primary')
    before=count()
    assert before>100
    fail()
    page.get_by_text('Annuler les changements',exact=True).click()
    assert count()==before
    restore()
    page.get_by_text('Réessayer l’annulation',exact=True).click()
    assert count()==0
    page.click('.place-tabs button:first-child')
    page.click('[data-group="quick|Les pronoms sujets"]')
    cycle_mark(page.locator('.place-bulk .cycle-group'),2)
    page.click('.place-foot .primary')
    page.click('.place-foot .primary')
    page.click('.place-foot .primary')
    assert count()==10
    page.reload()
    page.click('#tabs [data-v=home]')
    assert 'Les pronoms sujets' not in page.inner_text('#topic-link')
    page.click('#other-step')
    page.wait_for_selector('.pass-preview b')
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).settings.pauseMastered")


def word_scroll(page,url):
    page.set_viewport_size({'width':360,'height':740})
    page.goto(url)
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const {memorySnapshot}=await import('./js/memory.js');
      const {observe}=await import('./js/review.js');
      const s=load();
      for(const r of memorySnapshot(s).inventory.filter(r=>r.kind==='word'&&!r.card.base).slice(0,142))observe(s,r.card,'shown');
      save(s);
    }""")
    page.reload()
    page.click('#tabs [data-v=lexicon]')
    page.click('.lex-owned')
    assert page.locator('.words-list details').first.bounding_box()['y']<=.38*page.viewport_size['height']
    page.click('.words-toggle')
    practice_filter(page,'words-score','0','25')
    page.click('.words-toggle')
    page.click('.words-more')
    body=page.locator('.my-words .quiz-body')
    rows=page.locator('.words-list details')
    assert rows.count()==80
    first=rows.first
    first.locator('summary .word-copy').click()
    flag=first.locator('.word-difficult')
    flag.hover()
    page.mouse.down()
    page.wait_for_selector('.flag-tip')
    page.mouse.up()
    assert flag.get_attribute('aria-pressed')=='false'
    assert 'difficile' in page.inner_text('.flag-tip')
    assert flag.bounding_box()['width']==44
    flag.click()
    assert flag.get_attribute('aria-pressed')=='true'
    first.locator('summary .word-copy').click()
    first.locator('summary .word-copy').click()
    assert flag.count()==1 and flag.get_attribute('aria-pressed')=='true'
    flag.click()
    first.locator('summary .word-copy').click()
    rows.nth(56).evaluate('n=>n.scrollIntoView({block:"center"})')
    for taps in [2,1,3]:
        line=rows.nth(56)
        old=line.locator('.word-copy>b').inner_text()
        y=line.bounding_box()['y']
        cycle_mark(line.locator('.place-word'),taps)
        assert line.locator('.word-copy>b').inner_text()==old
        assert line.locator('.place-word').get_attribute('data-level')==['none','known','mastered','retired'][taps]
        page.wait_for_function("old=>document.querySelectorAll('.words-list details .word-copy>b')[56].textContent!==old",arg=old)
        assert rows.count()==80 and body.evaluate('n=>n.scrollTop')>2000
        assert line.locator('.word-copy>b').inner_text()!=old
        assert abs(line.bounding_box()['y']-y)<4
    page.click('.words-more')
    assert rows.count()==120


def lexicon_tiles(page,url):
    page.set_viewport_size({'width':320,'height':645})
    page.emulate_media(color_scheme='dark')
    page.goto(url+'#lexique')
    tiles=page.locator('.lex-section, .lex-explore button')
    page.wait_for_selector('.lex-section')
    assert tiles.count()==14
    assert tiles.evaluate_all("""bs=>bs.every(b=>!b.disabled && getComputedStyle(b).backgroundColor!=='rgba(0, 0, 0, 0)' &&
      b.scrollWidth<=b.clientWidth && b.getBoundingClientRect().right<=innerWidth)""")
    for i in range(6,14):
        name=tiles.nth(i).inner_text()
        tiles.nth(i).click()
        page.wait_for_selector('.lex-back')
        assert name.strip()==page.inner_text('#v-lexicon header h1').strip()
        page.click('.lex-back')
        page.wait_for_selector('.lex-section')
    page.click('.lex-owned')
    if not page.is_visible('.my-words .word-placement'):page.click('.words-options')
    page.click('.my-words .word-placement')
    page.click('[data-group="quick|De 0 à 10"]')
    cycle_mark(page.locator('.place-bulk .cycle-group'),1)
    for _ in range(3):page.click('.place-foot .primary')
    # HTMLDialogElement closes before its queued close handler refreshes Mes mots.
    rows=page.locator('.my-words .words-list details')
    rows.nth(10).wait_for(state='attached')
    assert rows.count()==11
    assert set(rows.locator('.word-copy>b').all_inner_texts())==set('cero uno dos tres cuatro cinco seis siete ocho nueve diez'.split())
    assert rows.locator('.word-status').filter(has_text='60 %').count()==11
    page.click('.my-words .shell-back')
    page.click('#tabs [data-v=home]')
    page.click('#memory-play')
    page.click('.word-current')
    page.click('.lobby-book')
    page.click('.tier-book .word-placement')
    page.wait_for_selector('.place-line')
    assert page.inner_text('.place-top h3')==page.inner_text('.tier-book header strong')


def meaning_or_form(page,url):
    page.set_viewport_size({'width':320,'height':720})
    page.add_init_script("""localStorage['ruleta.v1']=JSON.stringify({
        settings:{autoMic:false,autoplay:false,sound:false,advanceSeconds:0}})""")
    for word,answer,choice in [('cuándo','Cuándo a Cali','meaning'),
                               ('cuándo','Cuando llegas a Cali',''),
                               ('abrir','Abres la puerta','error')]:
        page.goto(url)
        page.wait_for_selector('#topic-link')
        page.evaluate("""async word=>{
            const {load,save}=await import('./js/store.js');
            const {uniqueCards}=await import('./js/catalog.js');
            const {observe}=await import('./js/review.js');
            const {openFree}=await import('./js/free.js');
            const {exampleLines}=await import('./js/group-practice.js');
            const st=load(),card=uniqueCards.find(c=>c.es===word);
            observe(st,card,'shown');
            const pack={title:'Pratique',id:'theme-0',senseKeys:true,items:[card],
                rows:exampleLines([card]).filter(r=>r.es===card.example),social:[]};
            openFree(pack.id,st,()=>save(st),'full',pack,{manual:true});
        }""",word)
        page.locator('.free-say input').fill(answer)
        page.locator('.free-say input').press('Enter')
        if choice:
            page.select_option('.answer-parts select',choice)
            assert page.locator('.answer-parts').evaluate('el=>el.scrollWidth<=el.clientWidth')
            page.locator('.free-round .quiz-next').last.click()
        else:
            page.wait_for_function("JSON.parse(localStorage['ruleta.v1']).confusions?.length===1")
        data=page.evaluate("JSON.parse(localStorage['ruleta.v1'])")
        if word=='cuándo':
            assert not data['items']
            assert data['wordReview']['["volver","revenir"]']['errors']==1
            assert not data['wordReview'].get('["cuándo","quand"]',{}).get('missed')
            if not choice:
                assert page.inner_text('.correction-attempt mark')=='llegas'
                assert page.inner_text('.correction .target mark')=='vuelves'
                assert not data['repairs']
                assert data['confusions'][0]==['["volver","revenir"]','["llegar","arriver"]']
        else:
            assert data['items']['abrir|pres|0']['g']==0
            assert '["abrir","ouvrir"]' not in data['wordReview']


def rotate_words(page,url):
    page.goto(url)
    page.wait_for_selector('#topic-link')
    page.evaluate("""async()=>{
        const {load,save}=await import('./js/store.js');
        const {wordShelves}=await import('./js/word-home.js');
        const {recordWord}=await import('./js/review.js');
        const {placeWords}=await import('./js/memory.js');
        const st=load(),first=wordShelves(st)[0];
        Object.assign(st.settings,{advanceSeconds:0,sound:false,autoMic:false,autoplay:false});
        const yo=first.start.find(c=>c.es==='yo');
        placeWords(st,first.start.filter(c=>c!==yo),'mastered');
        recordWord(st,yo,'miss');
        recordWord(st,yo,'miss');
        save(st);
    }""")
    page.reload()
    page.click('#memory-play')
    assert page.inner_text('.word-current span')=='Poser des questions'
    page.click('.word-fast')
    page.wait_for_selector('.pass-preview')
    prompts=page.locator('.pass-preview>div:has(b) b').all_inner_texts()
    assert len(prompts)==4 and 'yo' not in prompts
    assert page.evaluate("""JSON.parse(localStorage['ruleta.v1']).wordReview['["yo","je"]'].missed""")


def learning_controls(page,url):
    page.set_viewport_size({'width':320,'height':685})
    page.emulate_media(color_scheme='dark')
    page.goto(url)
    page.click('#tabs [data-v=settings]')
    page.click('[aria-controls=prefs-learning]')
    assert page.input_value('#learning-mix')=='balanced'
    page.select_option('#learning-mix','explore')
    assert '10 %' in page.inner_text('#mix-description')
    page.click('.error-options summary')
    page.select_option('[data-k=parkAfter]','4')
    assert page.input_value('#learning-mix')=='custom'
    page.click('.spacing-options summary')
    page.select_option('[data-k=knownDays]','7')
    page.select_option('[data-k=masteredDays]','60')
    assert page.input_value('[data-k=difficultWins]')=='3'
    page.select_option('[data-k=difficultWins]','0')
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).settings.difficultWins===0")
    page.select_option('[data-k=spacing]','double')
    page.select_option('[data-k=autoRest]','3')
    assert '128 → 256' in page.inner_text('#spacing-preview')
    page.click('#learning-reset')
    assert page.input_value('#learning-mix')=='balanced'
    assert page.input_value('[data-k=autoRest]')=='0'
    assert page.input_value('[data-k=difficultWins]')=='3'
    page.click('#learning-undo')
    page.reload()
    page.click('#tabs [data-v=lexicon]')
    page.click('.word-placement:visible')
    page.click('[data-group="quick|Les pronoms sujets"]')
    assert '60 j' in page.inner_text('.placement-note')
    cycle_mark(page.locator('.place-bulk .cycle-group'),3)
    cycle_mark(page.locator('.place-line').first.locator('.place-word'),3)
    page.click('.word-start .quick-gear')
    page.click('#quick-settings [aria-controls=prefs-learning]')
    assert page.input_value('#learning-mix')=='custom'
    assert page.input_value('[data-k=parkAfter]')=='4'
    page.select_option('#learning-mix','focus')
    assert page.input_value('[data-k=autoRest]')=='3'
    for item in page.locator('.learning-options summary').all():
        item.click()
        assert page.locator('.learning-options').evaluate("p=>p.scrollWidth<=p.clientWidth+1")
    page.select_option('[data-k=masteredDays]','90')
    page.click('#quick-settings header button')
    assert '90 j' in page.inner_text('.placement-note')
    assert page.locator('.place-line [data-level=retired][aria-pressed=true]').count()==9
    page.click('.place-foot .primary')
    assert 'Sans rappel · 9' in page.inner_text('.place-list')
    page.click('.place-foot .primary')
    page.reload()
    page.click('#tabs [data-v=lexicon]')
    page.click('.lex-owned')
    page.wait_for_selector('.words-list .word-status')
    def pauses():
        return page.locator('.words-list .word-status').filter(has_text='∞').count()
    assert pauses()==9
    page.click('.my-words .quick-gear')
    page.click('#quick-settings [aria-controls=prefs-learning]')
    page.click('.spacing-options summary')
    page.check('[data-k=pauseMastered]')
    page.click('#quick-settings header button')
    page.wait_for_function("document.querySelectorAll('.words-list .word-status').length===10 && [...document.querySelectorAll('.words-list .word-status')].every(n=>n.textContent.includes('∞'))")
    assert pauses()==10
    state=page.evaluate("JSON.parse(localStorage['ruleta.v1'])")
    assert not state['wordReview'] and not state['items'] and not state['xp']
    assert state['settings']['spacing']=='double' and state['settings']['repairSlots']==2


def grammar_practice(page,url):
    page.set_viewport_size({'width':320,'height':665})
    page.emulate_media(color_scheme='dark')
    page.goto(url)
    page.evaluate("""localStorage['ruleta.v1']=JSON.stringify({settings:{
                   autoMic:false,autoplay:false,advanceSeconds:0}})""")
    page.reload()
    def grammar():
        more_activities(page)
        page.click('#rules-open')
        page.click('.rule-family[data-group=usage]')
        assert page.locator('.rule-row:not([hidden])').count()==18
    grammar()
    room=page.locator('.rule-room')
    search=room.locator('.rule-filter')
    for query,lesson in [('por','para'),('ser estar','estar')]:
        search.fill(query)
        assert not room.locator('.decision-detail[open]').count()
        assert room.locator('.grammar-mix').is_hidden()
        assert room.locator('.rule-row:visible').first.get_attribute('data-lesson')==lesson
        room.locator(f'[data-lesson={lesson}]').click()
        room.locator('.rule-return').click()
        assert search.input_value()==query
    search.fill('')
    assert room.locator('.grammar-mix').is_visible()
    assert room.locator('[data-lesson=estar]').is_hidden()
    room.locator('[data-lesson=lieux]').click()
    assert 'Cali' in room.inner_text()
    room.locator('.rule-start').click()
    def key():
        return page.evaluate("""async()=>{
          const lesson=(await import('./js/rule-data.js')).lessons.find(l=>l.id==='lieux')
          const cue=document.querySelector('.rule-cue').textContent
          return lesson.items.find(i=>i.cue===cue).answer
        }""")
    def stage(name):
        room.locator('[data-stage='+name+']').wait_for()
        assert room.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
    stage('choice')
    assert room.locator('.quiz-choices button').count()==3
    room.get_by_role('button',name=key(),exact=True).click()
    assert 'avec aide' in room.inner_text()
    room.locator('button.quiz-next').click()
    stage('recall')
    room.locator('.rule-form input').fill(key())
    room.locator('.rule-check').click()
    room.locator('button.quiz-next').click()
    for _ in range(2):
        stage('recall')
        room.locator('.rule-pass').click()
        room.locator('button.quiz-next').click()
    stage('choice')
    room.get_by_role('button',name=key(),exact=True).click()
    room.locator('button.quiz-next').click()
    room.locator('.rule-retry').click()
    stage('recall')
    page.reload()
    state=page.evaluate("JSON.parse(localStorage['ruleta.v1'])")
    rows=list(state['ruleProgress']['lieux'].values())
    assert sum(r['solo'] for r in rows)==1 and sum(r['guided'] for r in rows)==2
    assert sum(r['misses'] for r in rows)==2
    assert not state['items'] and not state['wordReview']
    more_activities(page)
    page.click('#rules-open')
    page.click('.rule-family[data-group=usage]')
    assert room.locator('.rule-filter').is_visible()
    assert room.locator('.rule-row:not([hidden])').count()==18
    room.locator('.grammar-mix').click()
    assert room.locator('.rule-progress').get_attribute('max')=='8'
    assert room.locator('.rule-work').is_visible()


def shared_marks(page,url):
    page.set_viewport_size({'width':360,'height':780})
    page.goto(url)
    page.click('#tabs [data-v=lexicon]')
    page.click('.lex-section[data-section="19"]')
    page.click('.lex-topic[data-group="19"]')

    def row(root,word):
        return page.locator(root+' summary').filter(has=page.get_by_text(word,exact=True)).first

    hand=row('#v-lexicon .lex-results','la mano').locator('.place-word')
    hand.tap()
    key=hand.get_attribute('data-known-key')
    assert hand.get_attribute('data-level')=='known'
    page.click('#tabs [data-v=home]')
    page.click('#free-topics [data-free="theme-32"]')
    page.click('.lobby-modes')
    page.click('.subject-advanced')
    total=page.locator('.topic-progress summary')
    assert total.inner_text()=='1 / 20 fiches acquises'
    assert row('.topic-hub','la mano').locator('.place-word').get_attribute('data-known-key')==key
    knee=row('.topic-hub','la rodilla').locator('.place-word')
    knee.tap()
    assert total.inner_text()=='2 / 20 fiches acquises'
    assert '0 / 4 sans aide' in page.inner_text('.topic-panel')
    for word in ['la mano','la rodilla']:
        item=row('.topic-hub',word)
        assert item.locator('.place-word').get_attribute('data-level')=='known'
        assert item.locator('.word-score').inner_text()=='60 %'
    knee.tap()
    assert row('.topic-hub','la rodilla').locator('.word-score').inner_text()=='100 %'
    assert total.inner_text()=='2 / 20 fiches acquises'
    page.reload()
    page.click('#free-topics [data-free="theme-19"]')
    page.click('.lobby-book')
    for word,mark,score in [('la mano','known','60 %'),('la rodilla','mastered','100 %')]:
        item=row('.tier-book',word)
        assert item.locator('.place-word').get_attribute('data-level')==mark
        assert item.locator('.word-score').inner_text()==score
    # An independently recalled word carries its score without inventing a manual mark.
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const {recordWord}=await import('./js/review.js');
      const {topicEntry}=await import('./js/topics.js');
      const st=load();
      recordWord(st,topicEntry('theme-19',st).topic.items.find(c=>c.es==='el tobillo'),'recalled');
      save(st);
    }""")
    page.reload()
    page.click('#free-topics [data-free="theme-32"]')
    page.click('.lobby-modes')
    page.click('.subject-advanced')
    ankle=row('.topic-hub','el tobillo')
    assert ankle.locator('.word-score').inner_text()=='75 %'
    assert ankle.locator('.place-word').get_attribute('data-level')=='none'
    assert total.inner_text()=='3 / 20 fiches acquises'


def mark_cycle(page,url):
    page.set_viewport_size({'width':335,'height':699})
    page.goto(url)
    page.click('#free-topics [data-free=run]')
    page.click('.lobby-book')
    row=page.locator('.tier-book .place-word').first
    count=page.locator('.express-open:visible').first
    previous=int(count.inner_text().split('·')[-1])
    key=row.get_attribute('data-known-key')
    for level in ['known','mastered','retired','none']:
        row.tap()
        assert row.get_attribute('data-known-key')==key
        assert row.get_attribute('data-level')==level
        assert int(count.inner_text().split('·')[-1])==previous-int(level!='none')
        assert row.bounding_box()['width']>=44 and row.bounding_box()['height']>=44
    cycle_mark(row,3)
    page.reload()
    page.click('#free-topics [data-free=run]')
    page.click('.lobby-book')
    marked=page.locator('.tier-book .place-word[data-level=retired]')
    assert marked.count()==1 and marked.get_attribute('data-known-key')==key
    marked.press('Enter')
    assert not marked.count()
    page.reload()
    page.click('#tabs [data-v=lexicon]')
    page.click('.word-placement:visible')
    page.click('[data-group="quick|Les couleurs"]')
    tile=page.locator('.place-line .place-word').first
    tile.tap()
    bulk=page.locator('.cycle-group')
    for level in ['known','mastered','retired','none']:
        bulk.tap()
        assert tile.get_attribute('data-level')=='known'
        assert page.locator('.place-line .place-word').nth(1).get_attribute('data-level')==level
    assert page.locator('.place-line [aria-pressed=true]').count()==1
    assert page.locator('.word-start .quiz-body').evaluate('b=>b.scrollWidth<=b.clientWidth')


def grammar_exchange(page,url):
    page.set_viewport_size({'width':320,'height':665})
    page.goto(url)
    page.evaluate("""localStorage['ruleta.v1']=JSON.stringify({settings:{
                   autoMic:false,autoplay:false,advanceSeconds:0}})""")
    page.reload()
    more_activities(page)
    page.click('#rules-open')
    page.click('.rule-family[data-group=usage]')
    page.click('[data-lesson=lieux]')
    page.evaluate("""()=>{const r=Math.random;try{Math.random=()=>.1;
       document.querySelector('.rule-start').click()}finally{Math.random=r}}""")
    room=page.locator('.rule-room')
    def submit(text):
        room.locator('.rule-form input').fill(text)
        room.locator('.rule-check').click()
    def advance():
        room.locator('button.quiz-next').click()
    room.get_by_role('button',name='en',exact=True).click()
    advance()
    for answer in ['de','a','al','vivo en']:
        if ' ' in answer:assert room.locator('[data-stage=phrase]').count()
        submit(answer)
        assert not room.locator('.retry').count()
        advance()
    assert '¿De dónde vienes?' in room.inner_text()
    assert room.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
    assert 'Vengo' not in room.inner_text()
    submit('Vengo a Cali')
    assert 'destination' in room.inner_text() and 'Vengo de Cali' in room.inner_text()
    advance()
    assert '5 / 5' in room.inner_text() and 'À reprendre' in room.inner_text()
    room.locator('.rule-retry').click()
    room.get_by_role('button',name='Voir les choix').click()
    room.get_by_role('button',name='de',exact=True).click()
    advance()
    room.locator('.rule-retry').click()
    submit('Yo vengo de Cali')
    advance()
    assert not room.locator('.rule-retry').count()
    room.get_by_role('button',name='Toutes les règles').click()
    room.locator('.rule-family[data-group=usage]').click()
    room.locator('[data-lesson=lieux]').click()
    room.locator('.rule-more summary').click()
    room.locator('.rule-exchange').click()
    assert '¿De dónde vienes?' in room.inner_text()
    page.reload()
    record=page.evaluate("JSON.parse(localStorage['ruleta.v1']).ruleProgress.lieux['lieux-dialogo']")
    assert record['solo']==record['guided']==record['misses']==1 and not record['weak']


def grammar_path(page,url):
    page.set_viewport_size({'width':330,'height':705})
    page.goto(url+'#carte')
    page.evaluate("""localStorage['ruleta.v1']=JSON.stringify({settings:{
                   autoMic:false,autoplay:false,advanceSeconds:0}})""")
    page.reload()
    practice_filter(page,'map-filter','grammar')
    assert page.locator('.path-unit').count()==23
    stop='[data-path=rule-questions]'
    page.click(stop)
    page.touchscreen.tap(3,12)
    page.wait_for_selector(stop+':focus')
    page.click(stop)
    page.click('.rule-start')
    assert not page.locator('.rule-room').get_attribute('closedby')
    page.touchscreen.tap(3,12)
    assert page.is_visible('.rule-question')
    page.click('.rule-pass')
    page.click('.rule-room .quiz-next')
    before=page.inner_text('.rule-question')
    page.click('.rule-room header [aria-label=Fermer]')
    page.wait_for_selector(stop+':focus .path-progress')
    page.click(stop)
    assert 'Reprendre' in page.inner_text('.rule-start')
    assert not page.is_visible('.rule-question')
    page.click('.rule-start')
    assert before==page.inner_text('.rule-question')
    page.click('.rule-room header [aria-label=Fermer]')
    page.wait_for_selector(stop+':focus .path-progress')

    page.click('#tabs [data-v=home]')
    page.click('#tabs [data-v=map]')
    page.wait_for_selector(stop+'[aria-current=step]:focus')
    page.click('#tabs [data-v=home]')
    page.reload()
    page.click('#other-step')
    assert '2 / 5' in page.inner_text('.rule-room header')
    assert before==page.inner_text('.rule-question')
    for i in range(4):
        page.click('.rule-pass')
        page.click('.rule-room .quiz-next')
    assert '5' in page.inner_text('.rule-retry')
    page.click('.rule-retry')
    page.click('.rule-pass')
    page.reload()
    page.click('#other-step')
    assert '2 / 5' in page.inner_text('.rule-room header')
    assert page.inner_text('.rule-question')==before
    rows=page.evaluate("Object.values(JSON.parse(localStorage['ruleta.v1']).ruleProgress.questions)")
    assert sum(r['tries'] for r in rows)==6
    page.click('.rule-room header [aria-label=Fermer]')
    page.click('#app-search')
    page.fill('#global-query','por vs para')
    page.locator('#search-content button').first.click()
    assert 'Por ou para' in page.inner_text('.rule-heading')
    page.click('.rule-more summary')
    page.click('.rule-more [data-mode=guided]')
    for _ in range(2):
        page.locator('.rule-room .quiz-choices button').first.click()
        page.click('.rule-room .quiz-next')
    assert page.locator('.rule-room [data-stage=choice]').count()==1
    page.click('.rule-room header [aria-label=Fermer]')
    page.wait_for_function('history.state?.layer==null')
    page.wait_for_selector('#global-query')
    page.fill('#global-query','de mémoire me gusta')
    page.locator('#search-content button').first.click()
    page.wait_for_selector('.rule-room [data-stage=recall]')
    page.click('.rule-room header [aria-label=Fermer]')
    page.wait_for_function('history.state?.layer==null')
    page.wait_for_selector('#global-query')
    page.fill('#global-query','dialogue se lo')
    page.locator('#search-content button').first.click()
    page.wait_for_selector('.rule-room [data-stage=exchange]')
    assert page.locator('.rule-room').evaluate('d=>d.scrollWidth<=d.clientWidth+1')
    page.click('.rule-room header [aria-label=Fermer]')
    page.wait_for_function('history.state?.layer==null')
    page.wait_for_selector('#global-query')
    page.fill('#global-query','quiz ser vs estar')
    page.locator('#search-content button').first.click()
    page.wait_for_selector('.rule-guide')
    assert 'están' in page.inner_text('.rule-guide')
    assert page.locator('.rule-room .quiz-choices button').count()==3


def grammar_settings(page,url):
    page.set_viewport_size({'width':320,'height':685})
    page.goto(url+'#reglages')
    page.click('[aria-controls=prefs-learning]:visible')
    page.click('.pace-options > summary')
    page.locator('.pace-options').evaluate('p=>p.scrollIntoView({block:"center"})')
    def pref(k):
     return page.evaluate("key=>JSON.parse(localStorage['ruleta.v1']).settings[key]",k)
    page.select_option('#pace-low','65')
    assert page.input_value('[data-k=paceBand]')=='65-80'
    assert pref('paceBand')=='65-80'
    page.select_option('#pace-high','85')
    assert page.input_value('[data-k=paceBand]')=='65-85'
    assert page.locator('#pace-high option[value="65"]').evaluate('option=>option.disabled')
    assert page.locator('#pace-low option[value="90"]').evaluate('option=>option.disabled')
    assert page.is_checked('[data-k=grammarBonus]')
    page.uncheck('[data-k=grammarBonus]')
    assert not pref('grammarBonus')
    page.select_option('[data-k=grammarSupport]','guided')
    assert not page.is_visible('[data-k=grammarBonus]')
    page.locator('.pace-options').evaluate('p=>p.scrollIntoView({block:"center"})')
    page.select_option('[data-k=paceBand]','off')
    assert not page.is_visible('#pace-low')
    page.click('#learning-undo')
    assert page.input_value('[data-k=paceBand]')=='65-85'
    page.click('#learning-reset')
    assert pref('paceBand')=='60-80' and pref('grammarBonus') and pref('grammarSupport')=='auto'
    page.click('#learning-undo')
    page.reload()
    page.click('#tabs [data-v=lexicon]')
    page.click('.word-placement:visible')
    page.click('.word-start .quick-gear')
    page.click('#quick-settings [aria-controls=prefs-learning]')
    page.click('.pace-options > summary')
    assert page.input_value('#pace-low')=='65' and page.input_value('#pace-high')=='85'
    assert not page.is_checked('[data-k=grammarBonus]')
    assert page.input_value('[data-k=grammarSupport]')=='guided'
    page.select_option('[data-k=grammarSupport]','recall')
    page.check('[data-k=grammarBonus]')
    page.select_option('[data-k=paceBand]','60-90')
    assert pref('paceBand')=='60-90' and pref('grammarSupport')=='recall' and pref('grammarBonus')
    assert page.locator('.learning-options').evaluate('p=>p.scrollWidth<=p.clientWidth+1')
    assert page.locator('.learning-options select').evaluate_all('xs=>xs.filter(x=>x.clientWidth>0).every(x=>x.scrollWidth<=x.clientWidth+1)')


def chiva(page,url):
    page.set_viewport_size({'width':320,'height':640})
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      xp:200,settings:{autoMic:false,autoplay:false,sound:false,advanceSeconds:0,grammarBonus:false}})""")
    def stored():
        return page.evaluate("JSON.parse(localStorage['ruleta.v1'])")
    def fits():
        assert page.locator('.tour-scroll').evaluate('e=>e.scrollWidth<=e.clientWidth')
        assert page.locator('.tour-garage button').evaluate_all('buttons=>buttons.every(b=>b.offsetWidth>=44&&b.offsetHeight>=44)')
        assert page.locator('.tour-destination').evaluate("""sign=>{
            const a=sign.getBoundingClientRect();
            return a.left>=document.querySelector('.tour-vehicle').getBoundingClientRect().right
        }""")
    page.goto(url)
    page.wait_for_selector('#voyage-open')
    assert not page.is_visible('.tour-home')
    page.click('#tabs [data-v=settings]')
    page.click('[aria-controls=prefs-practice]')
    page.check('#tour-show')
    page.click('#tabs [data-v=home]')
    page.click('.tour-home')
    fits()
    assert '15 XP' in page.inner_text('.tour-destination')
    page.click('.tour-swatch:last-child')
    assert stored()['xp']==200 and stored()['tour']['paint']=='pitaya'
    page.click('.tour-close')
    more_activities(page)
    page.click('#rules-open')
    room=page.locator('.rule-room')
    room.locator('.rule-family[data-group=usage]').click()
    room.locator('[data-lesson=lieux]').click()
    room.locator('.rule-start').click()
    assert '15 XP' in room.inner_text() and room.locator('.tour-lane').count()==1
    for n in range(5):
        answer=page.evaluate("""async()=>{
          const lesson=(await import('./js/rule-data.js')).lessons.find(l=>l.id==='lieux')
          return lesson.items.find(i=>i.cue===document.querySelector('.rule-cue').textContent).answer
        }""")
        if room.locator('.quiz-choices button').count():
            room.get_by_role('button',name=answer,exact=True).click()
        else:
            room.locator('.rule-form input').fill(answer)
            room.locator('.rule-check').click()
        if n==0:assert '13 XP' in room.locator('.tour-lane').inner_text()
        room.locator('button.quiz-next').click()
    assert stored()['xp']>=215 and stored()['tour']['read']==0
    room.locator('.tour-ticket[data-fresh=true]').click()
    fits()
    assert 'tambor' in page.inner_text('.tour-story')
    page.click('.tour-equip')
    snapshot=stored()
    assert snapshot['tour']['pin']=='cartagena' and snapshot['tour']['read']==1
    page.click('.tour-close')
    assert room.locator('.tour-ticket[data-fresh=false]').count()==1
    page.reload()
    page.click('.tour-home')
    assert stored()['xp']==snapshot['xp'] and stored()['ruleProgress']==snapshot['ruleProgress']
    assert page.locator('#voyage-open').evaluate("""sign=>{
        const label=sign.querySelector('span'),previous=label.textContent;
        label.textContent='Nouvelle escale';
        const fits=sign.getBoundingClientRect().right+3<=document.querySelector('.tour-home').getBoundingClientRect().left;
        label.textContent=previous;
        return fits;
    }""")
    assert page.locator('.tour-vehicle .tour-paint').get_attribute('src').endswith('pitaya.webp')
    page.click('.tour-close')
    page.click('#tabs [data-v=map]')
    page.click('#v-map .tour-ticket')
    assert page.locator('.tour-equip[aria-pressed=true]').count()==1
    page.click('.tour-close')
    page.click('#tabs [data-v=settings]')
    page.click('[aria-controls=prefs-practice]')
    page.click('#tour-show')
    assert stored()['tour']['quiet']
    page.click('#tabs [data-v=home]')
    page.reload()
    page.click('#voyage-open')
    assert not page.is_visible('.tour-home')
    page.click('.voyage .tour-ticket')
    page.click('.tour-equip')
    assert not stored()['tour']['pin']
    page.evaluate("""()=>{const s=JSON.parse(localStorage['ruleta.v1']);s.xp=s.tour.origin+455;
       s.tour.optIn=true;s.tour.quiet=false;localStorage['ruleta.v1']=JSON.stringify(s)}""")
    page.reload()
    page.click('.tour-home')
    for tab in page.locator('.tour-stop').all():
        tab.click()
        assert page.is_visible('.tour-line')
    assert 'guacamaya' in page.inner_text('.tour-story')
    assert stored()['tour']['read']==12


def unit_finish(page,url):
    # Same 20 Bronze numbers, 19 familiar in other contexts. Mark the last
    # one in the book to earn Bronze without fabricating a production.
    page.goto(url)
    page.wait_for_selector('#next-step')
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const {topicEntry}=await import('./js/topics.js');
      const {progression}=await import('./js/levels.js');
      const {observe}=await import('./js/review.js');
      const st=load(),pack=topicEntry('theme-27',st).topic;
      Object.assign(st.settings,{autoMic:false,sound:false,autoplay:false,advanceSeconds:0});
      const p=progression(pack,st);
      p.setPace(4);
      for(const c of p.scope().cards.slice(1))observe(st,c,'known');
      save(st);
    }""")
    page.set_viewport_size({'width':320,'height':640})
    page.reload()
    page.click('#tabs [data-v=map]')
    unit=page.locator('[data-path=theme-27]')
    assert '19 / 20' in unit.inner_text()
    assert '19 / 20' in unit.get_attribute('aria-label')
    assert unit.locator('.metered').evaluate("e=>e.style.getPropertyValue('--filled')")=='95%'
    unit.click()
    lobby=page.locator('.subject-home .topic-lobby')
    assert not lobby.locator('.tier-tally,.tier-help,.tier-next').count()
    assert lobby.evaluate("e=>[...e.children].slice(0,3).map(c=>c.className)")==['lobby-main','lobby-options','lobby-levels']
    assert lobby.locator('.lobby-main .lobby-modes[aria-label="Séance sur mesure"]').count()==1
    page.click('.subject-home .library-help')
    assert '19 / 20' in page.inner_text('#word-lookup .lookup-hint')
    page.click('#word-lookup .lookup-head button')
    page.click('.lobby-progress tbody tr:first-child td:last-child')
    page.wait_for_selector('.tier-book[open]')
    page.click('.tier-book .shell-back')
    assert page.is_visible('.lobby-level[data-level="1"][aria-pressed=true]')
    page.click('.lobby-level[data-level="3"]')
    assert 'Or'==page.inner_text('.lobby-start small')
    page.click('.lobby-start')
    page.wait_for_selector('.free-round .flow-level[data-flow-level="3"]',state='attached')
    page.click('.free-round .shell-back')
    page.click('.lobby-level[data-level="1"]')
    page.click('.lobby-book')
    row=page.locator('.tier-book .place-word[aria-pressed=false]').first
    row.click()
    page.click('.tier-book .shell-back')
    page.wait_for_selector('.subject-home .medal-moment[data-medal="1"]')
    assert page.is_visible('.lobby-level[data-level="2"][aria-pressed=true]')
    assert 'Argent'==page.inner_text('.lobby-start small')
    assert page.locator('.subject-home').evaluate('e=>e.scrollWidth<=e.clientWidth')
    page.click('.lobby-all')
    page.click('.subject-home .shell-back')
    page.wait_for_selector('[data-path=theme-27]:focus')
    page.wait_for_selector('[data-path=theme-27][data-medal="1"] .path-medal')
    unit.scroll_into_view_if_needed()
    page.wait_for_selector('[data-path=theme-27].just-earned')
    assert not unit.evaluate('b=>b.getAnimations({subtree:true}).length')
    # The map owns the next destination. Opening it must not replay Bronze.
    page.click('[data-path=theme-26]')
    page.wait_for_selector('.subject-home[aria-label="Heure et durée"]')
    previous=unit.element_handle()
    page.click('.subject-home .shell-back')
    page.wait_for_function('b=>!b.isConnected',arg=previous)
    page.wait_for_selector('[data-path=theme-26]:focus')
    unit.scroll_into_view_if_needed()
    for _ in range(2):page.click('[aria-controls=stops-0]')
    assert not page.locator('.just-earned').count()
    unit.locator('.path-token img').click()
    # Earned Bronze remains visible when previewing Gold. A tap outside
    # restores the original stop and must not spend or replay the promotion.
    sheet=page.locator('.subject-home[open]')
    assert sheet.get_attribute('data-medal')=='1'
    assert sheet.locator('.path-medal').inner_text()=='I'
    assert not sheet.locator('.medal-moment').count()
    page.click('.lobby-level[data-level="3"]')
    assert sheet.locator('.path-medal').inner_text()=='I'
    assert sheet.evaluate('d=>d.clientWidth<innerWidth && d.getBoundingClientRect().top>0')
    page.touchscreen.tap(4,12)
    page.wait_for_selector('[data-path=theme-27]:focus')
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).topicProgress['theme-27'].earned")==1
    unit.click()
    page.click('.subject-home .shell-back')
    page.wait_for_selector('[data-path=theme-27]:focus')
    assert not page.locator('.just-earned').count()
    unit.click()
    page.click('.lobby-start')
    page.wait_for_selector('.pass-preview')
    assert page.locator('.pass-preview .place-word').count()>=3
    assert not page.is_visible('.tour-lane')
    assert page.locator('.free-round').evaluate('e=>e.scrollWidth<=e.clientWidth')
    page.click('.free-round .shell-back')
    assert not page.is_visible('.subject-modes')
    assert page.is_visible('.subject-home')
    page.click('.subject-home .shell-back')
    page.reload()
    assert page.is_visible('#v-map')
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).topicProgress['theme-27'].earned===1")



def offline_kit(page,url):
    page.add_init_script('window.SpeechRecognition=class {}')
    # Installed on a phone, then launched at a deep link with no network.
    page.set_viewport_size({'width':320,'height':690})
    page.goto(url)
    page.click('#app-search')
    page.fill('#global-query','hors ligne')
    page.locator('#search-content button').first.click()
    page.wait_for_selector('#offline-kit[open]')
    page.click('#offline-action')
    ready='#offline-kit[data-state=ready]'
    page.wait_for_selector(ready,timeout=35000)
    assert 'Prêt hors ligne' in page.inner_text('#offline-status')
    page.click('#course-update')
    page.wait_for_function("document.querySelector('#course-update-note').textContent.includes('Aucune mise à jour')")
    page.wait_for_selector(ready)
    assert page.locator('#course-update').bounding_box()['height']>=44
    assert page.locator('#offline-action').bounding_box()['height']>=44
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert page.evaluate("""async()=>{
        const cache=await caches.open((await caches.keys()).find(k=>k.endsWith('@'+location.origin+'/')));
        return cache.delete('vendor/three.module.min.js');
    }""")
    # Reopening the panel verifies without downloading. Repair needs a tap.
    page.click('#offline-kit summary')
    page.wait_for_function("!document.querySelector('#offline-kit').open")
    page.wait_for_timeout(100)
    page.click('#offline-kit summary')
    page.wait_for_selector('#offline-kit[data-state=missing]')
    assert 'Réparer' in page.inner_text('#offline-action')
    page.click('#offline-action')
    page.wait_for_selector(ready)
    # The online recovery link works while the installed course controls the page.
    version=page.text_content('.release').split()[-1]
    page.goto(url+'update.html')
    page.wait_for_selector('#open',timeout=60000)
    assert version in page.inner_text('#status')
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    page.click('#open')
    page.wait_for_selector('#course-update')
    page.context.set_offline(True)
    page.goto(url+'?source=avion#reglages',wait_until='domcontentloaded')
    page.wait_for_selector(ready)
    assert await_local_files(page)
    page.click('[aria-controls=prefs-practice]')
    page.select_option('[data-k=spins]','20')
    page.reload(wait_until='domcontentloaded')
    page.wait_for_selector(ready)
    assert page.input_value('#prefs-practice [data-k=spins]')=='20'
    page.goto(url+'index.html#carte')
    page.locator('[data-path=theme-26]').click()
    page.click('.lobby-talk')
    choose_scenario(page,'theme-26-task-compromise')
    page.click('.exchange-choices-toggle')
    page.locator('.exchange-options .exchange-option').first.click()
    assert 'Luis' in page.inner_text('.exchange-current .exchange-prompt')


def await_local_files(page):
    return page.evaluate("""async()=>{
      const files=['vendor/three.module.min.js','js/dictionary-data.js',
        'assets/sounds/calma.mp3','assets/icon-192.png','manifest.webmanifest'];
      return (await Promise.all(files.map(async f=>{
        const r=await fetch(f);
        return r.ok && (await r.arrayBuffer()).byteLength>200;
      }))).every(Boolean);
    }""")


def offline_progress(page,url):
    page.add_init_script('window.SpeechRecognition=class {}')
    import json
    page.goto(url+'#reglages')
    page.click('#offline-kit summary')
    page.click('#offline-action')
    ready='#offline-kit[data-state=ready]'
    page.wait_for_selector(ready,timeout=45000)
    # A stale dependency can have the right URL and HTTP status.
    page.evaluate("""async()=>{
        const cache=await caches.open((await caches.keys()).find(k=>k.endsWith('@'+location.origin+'/')));
        await cache.put('js/app.js',new Response('old build',{headers:{'Content-Type':'text/javascript'}}));
    }""")
    # Reopening the panel verifies without downloading. Repair needs a tap.
    page.click('#offline-kit summary')
    page.wait_for_function("!document.querySelector('#offline-kit').open")
    page.wait_for_timeout(100)
    page.click('#offline-kit summary')
    page.wait_for_selector('#offline-kit[data-state=missing]')
    page.click('#offline-action')
    page.wait_for_selector(ready,timeout=30000)
    page.context.set_offline(True)
    page.reload()
    page.wait_for_selector(ready)
    page.click('[aria-controls=prefs-practice]')
    field='#prefs-practice [data-k=spins]'
    page.select_option(field,'20')
    before=page.evaluate("localStorage['ruleta.v1']")
    page.evaluate("""()=>{
        window.write=Storage.prototype.setItem;
        Storage.prototype.setItem=function(key,value){
            if(key==='ruleta.v1')throw new DOMException('Full','QuotaExceededError');
            return write.call(this,key,value);
        }
    }""")
    page.select_option(field,'5')
    page.wait_for_selector('#save-warning[open]')
    assert page.evaluate("localStorage['ruleta.v1']")==before
    with page.expect_download() as exported:
        page.click('#save-download')
    assert json.loads(exported.value.path().read_text())['data']['settings']['spins']==5
    page.evaluate('()=>{Storage.prototype.setItem=window.write}')
    page.click('#save-retry')
    assert page.is_hidden('#save-alert')
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).settings.spins")==5
    with page.expect_popup() as popup:
        page.evaluate("()=>{window.open('./#reglages','_blank')}")
    other=popup.value
    try:
        other.wait_for_selector(ready)
        payload={'app':'ruleta','v':1,'data':{'xp':171,'items':{'ser|pres|0':{'g':3}}}}
        other.set_input_files('#imp',{'name':'sample.json','mimeType':'application/json','buffer':json.dumps(payload).encode()})
        other.wait_for_function("document.querySelector('#save-msg').textContent.includes('171 XP')")
        page.wait_for_selector('#save-warning[open]')
        page.click('#save-back')
        page.select_option(field,'10')
        page.click('#save-alert')
        page.wait_for_selector('#save-warning[open]')
        assert 'autre fenêtre' in page.inner_text('#save-reason')
        assert page.is_hidden('#save-retry')
        page.click('#save-back')
        assert page.is_visible('#save-alert')
        page.reload()
        assert page.is_hidden('#save-alert')
        data=page.evaluate("JSON.parse(localStorage['ruleta.v1'])")
        assert data['xp']==171 and data['items']==payload['data']['items']
    finally:
        other.close()
    assert page.evaluate("""async()=>{
      const cache=await caches.open((await caches.keys()).find(k=>k.endsWith('@'+location.origin+'/')));
      return cache.delete('js/app.js');
    }""")
    page.reload()
    page.wait_for_selector('#startup-error[open]')
    page.context.set_offline(False)
    page.click('#startup-retry')
    page.wait_for_selector(ready,timeout=45000)
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).xp")==171


def offline_speech(page,url):
    # A phone with a remote Colombian voice, then a local Mexican voice.
    # Never download a real model, open a real mic or send an utterance.
    page.set_viewport_size({'width':320,'height':700})
    page.add_init_script("""(()=>{
      window.installs=0; window.captures=0; window.packState='downloadable';
      window.voiceList=[{lang:'es-CO',name:'Bogotá',localService:false}];
      speechSynthesis.getVoices=()=>voiceList;
      speechSynthesis.speak=u=>{window.lastVoice=u.voice.name;window.lastSample=u};
      window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
      window.SpeechRecognition=class {
        processLocally=false;
        static async available({langs,processLocally}){
          if(!processLocally)throw Error('Expected local query');
          if(langs[0]==='fr-CA')return 'available';
          if(langs[0].startsWith('en'))throw Error('blocked');
          return langs[0]==='es-MX'?window.packState:'unavailable';
        }
        static async install({langs,processLocally}){
          if(!processLocally || langs[0]!=='es-MX')return false;
          if(++window.installs===1)throw Error('cancelled');
          window.packState='available';
          return true;
        }
        start(){window.captures++;window.rec=this}
        abort(){window.rec=null}
      };
    })()""")
    page.goto(url)
    page.click('#app-search')
    page.fill('#global-query','micro hors ligne')
    page.locator('#search-content button').first.click()
    page.wait_for_selector('#offline-action:enabled')
    assert 'Aucune voix' in page.inner_text('#device-voice')
    assert page.is_hidden('#device-play')
    assert page.evaluate('installs===0 && captures===0')
    page.evaluate("""()=>{
      voiceList.push({lang:'es-MX',name:'México',localService:true});
      speechSynthesis.dispatchEvent(new Event('voiceschanged'));
    }""")
    page.click('#device-play')
    assert page.evaluate('lastVoice')=='México'
    page.evaluate("()=>{lastSample.onerror({error:'voice-unavailable'});window.dispatchEvent(new Event('focus'))}")
    assert 'impossible' in page.inner_text('#device-voice')
    page.click('#device-play')
    assert 'México' in page.inner_text('#device-voice')
    page.click('#offline-action',timeout=45000)
    page.wait_for_selector('#keyboard-test')
    assert 'interrompue' in page.inner_text('#pack-result')
    page.wait_for_selector('#offline-kit[data-state=ready]',timeout=45000)
    assert 'réessayer' in page.inner_text('#offline-plan')
    # Hold only the second course check. The speech pack can finish first.
    page.evaluate('''()=>{
      const send=ServiceWorker.prototype.postMessage;
      ServiceWorker.prototype.postMessage=function(data,...args){
        if(data.type!=='ruleta-offline')return send.call(this,data,...args);
        ServiceWorker.prototype.postMessage=send;
        window.finishCourseCheck=()=>send.call(this,data,...args);
      }
    }''')
    page.click('#offline-action',timeout=45000)
    page.wait_for_selector('#pack-test')
    assert page.evaluate('installs===2 && captures===0')
    assert 'es-MX' in page.inner_text('#pack-status')
    before=page.evaluate("localStorage.getItem('ruleta.v1')")
    page.click('#pack-test')
    assert page.evaluate("rec.processLocally && rec.lang==='es-MX'")
    page.evaluate("()=>{rec.onerror({error:'service-not-allowed'});window.dispatchEvent(new Event('focus'))}")
    page.wait_for_selector('#keyboard-test')
    assert 'ne fonctionne pas' in page.inner_text('#pack-result')
    page.click('#pack-test')
    page.evaluate("rec.onresult({results:[[{transcript:'hola'}]]})")
    assert 'hola' in page.inner_text('#pack-result')
    assert page.is_hidden('#keyboard-test')
    assert page.evaluate('!rec')
    page.evaluate("()=>{window.packState='downloading';window.dispatchEvent(new Event('focus'))}")
    page.wait_for_selector('#pack-recheck')
    page.evaluate("window.packState='available'")
    page.click('#pack-recheck')
    page.wait_for_selector('#pack-test')
    page.select_option('#pack-language','fr-CA')
    page.click('#pack-test')
    assert page.evaluate("rec.processLocally && rec.lang==='fr-CA'")
    # Closing either disclosure must end the microphone test immediately.
    page.click('#device-speech > summary')
    page.wait_for_function('!window.rec')
    assert page.is_visible('#offline-action')
    assert page.is_disabled('#offline-action')
    page.evaluate('window.finishCourseCheck()')
    page.wait_for_selector('#offline-kit[data-state=ready]',timeout=45000)
    assert page.is_enabled('#offline-action')
    page.click('#device-speech > summary')
    page.click('#pack-test')
    page.wait_for_function('!!window.rec')
    page.click('#offline-kit > summary')
    page.wait_for_function('!window.rec')
    page.click('#offline-kit > summary')
    page.select_option('#pack-language','en-US')
    page.wait_for_selector('#dictation-trial')
    page.fill('#dictation-trial','private example')
    assert 'ne confirme pas' in page.inner_text('#pack-status')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.click('#offline-kit > summary')
    page.wait_for_function("document.getElementById('dictation-trial').value===''")
    assert page.evaluate("localStorage.getItem('ruleta.v1')")==before
    # Offline dictation must also be used in real lessons after a fresh launch.
    page.click('#offline-kit > summary')
    page.click('#offline-action')
    page.wait_for_selector('#offline-kit[data-state=ready]',timeout=45000)
    page.context.set_offline(True)
    page.goto(url+'#situations/gym')
    page.evaluate("window.packState='available'")
    page.click('[data-mode=talk]')
    if not page.evaluate("!!window.rec"):
        page.click('.dialogue .voice-input button')
    page.wait_for_function('!!window.rec')
    assert page.evaluate("rec.processLocally && rec.lang==='es-MX'")
    page.evaluate("rec.onresult({results:[[{transcript:'Hoy voy a correr.'}]]})")
    page.click('.dialogue .next')
    assert '2/4' in page.inner_text('.dialogue h2')


def offline_download(page,url):
    # One gesture on a clean install. The browser reports an in-progress
    # pack, then finishes without another tap. No microphone permission.
    page.add_init_script("""(()=>{
      window.attempts=[];
      window.state='downloadable';
      window.SpeechRecognition=class {
        static async available({langs}){
          return langs[0]==='es-ES'?state:'unavailable';
        }
        static async install({langs,processLocally}){
          attempts.push([langs,processLocally,navigator.userActivation.isActive]);
          state='downloading';
          return true;
        }
        start(){throw Error('Unexpected microphone request')}
      };
    })()""")
    page.goto(url+'#reglages')
    page.click('#offline-kit > summary')
    page.wait_for_selector('#offline-action:enabled')
    assert page.evaluate('attempts.length===0')
    assert 'dictée en espagnol' in page.inner_text('#offline-plan')
    assert 'Télécharger pour le mode hors ligne' in page.inner_text('#offline-action')
    page.click('#offline-action')
    page.wait_for_selector('#pack-recheck')
    page.evaluate("window.state='available'")
    page.wait_for_selector('#pack-test')
    ready='#offline-kit[data-state=ready]'
    page.wait_for_selector(ready,timeout=45000)
    assert page.evaluate("attempts")==[[['es-ES'],True,True]]
    # A recheck should repair a new gap in the same tap, with no pack prompt.
    assert page.evaluate("""async()=>{
      const cache=await caches.open((await caches.keys()).find(k=>k.endsWith('@'+location.origin+'/')));
      return cache.delete('assets/icon-192.png');
    }""")
    page.click('#offline-action')
    page.wait_for_selector(ready,timeout=45000)
    assert page.evaluate("attempts.length===1")
    assert page.evaluate("caches.match('assets/icon-192.png').then(Boolean)")
    # Reopening online with an installed pack must not suggest a second download.
    page.reload()
    page.wait_for_selector(ready)
    page.evaluate("window.state='available'")
    page.click('#offline-kit > summary')
    assert page.is_visible('#device-speech > summary')
    assert page.is_hidden('#pack-test')
    page.click('#device-speech > summary')
    page.wait_for_selector('#pack-test')
    page.wait_for_selector('#offline-action:enabled')
    assert 'Vérifier' in page.inner_text('#offline-action')
    assert page.evaluate('attempts.length===0')
    # Simulate a device that cannot inspect or install browser speech data.
    page.context.set_offline(True)
    page.add_init_script("Object.defineProperty(window,'SpeechRecognition',{get:()=>null,configurable:true});Object.defineProperty(window,'webkitSpeechRecognition',{get:()=>null,configurable:true})")
    page.reload()
    page.wait_for_selector(ready)
    page.click('#offline-kit > summary')
    assert page.is_visible('#device-speech > summary')
    assert page.is_hidden('#keyboard-test')
    page.click('#device-speech > summary')
    page.wait_for_selector('#keyboard-test')
    assert 'clavier' in page.inner_text('#keyboard-guide')
    assert page.is_hidden('#pack-test')
    page.wait_for_selector('#offline-action:enabled')
    assert 'Vérifier' in page.inner_text('#offline-action')
    assert await_local_files(page)


def trip_planner(page,url):
    page.set_viewport_size({'width':320,'height':670})
    page.goto(url+'#objectif')
    page.click('.goal-method [value=trip]')
    dates=page.evaluate("""async()=>{
      const {today}=await import('./js/goal-calendar.js')
      const {addDays}=await import('./js/trip-plan.js')
      return [-1,60,22].map(d=>addDays(today(),d))
    }""")
    sheet=page.locator('.daily-editor')
    deadline=sheet.locator('.trip-date input')
    deadline.fill(dates[0])
    assert 'date' in sheet.locator('.trip-today strong').inner_text()
    deadline.fill(dates[1])
    assert '1 séance ≈ 5 min' in sheet.locator('.trip-today').inner_text()
    sheet.locator('.trip-dates summary').click()
    agenda=sheet.locator('.trip-agenda p')
    end=agenda.last.inner_text()
    deadline.fill(dates[2])
    assert agenda.last.inner_text()!=end
    assert '3 séances ≈ 15 min' in sheet.locator('.trip-today').inner_text()
    assert '+ 15 min de conversation' in sheet.locator('.trip-today').inner_text()
    sheet.locator('.trip-method summary').click()
    extra=sheet.locator('.trip-extra')
    extra.fill('0')
    assert 'conversation' not in sheet.locator('.trip-today').inner_text()
    extra.fill('12')
    sheet.locator('.trip-method summary').click()
    deadline.fill(dates[1])
    sheet.locator('.trip-dates summary').click()
    sheet.locator('.trip-custom summary').click()
    note=sheet.locator('.trip-notes input[type=text]').first
    note.fill('Essai <b>privé</b>')
    sheet.locator('.trip-notes input[type=checkbox]').first.check()
    submit=sheet.locator('[type=submit]')
    submit.click()
    page.wait_for_selector('#goal-trip')
    assert '0 / 53' in page.inner_text('#goal-txt')
    assert 'Oral A2 · 61 j' in page.inner_text('#goal-label')
    assert '+12 min de conversation' in page.inner_text('#goal-trip')
    assert page.locator('#next-step').get_attribute('data-trip')=='a1-origine'
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert page.evaluate("document.querySelector('#goal-label').clientWidth >= document.querySelector('#goal-label').scrollWidth")
    page.reload()
    page.click('#goal-open')
    assert not sheet.locator('.goal-method').is_visible()
    sheet.locator('.plan-edit').click()
    assert not sheet.locator('.plan-item').count()
    assert submit.inner_text()=='Retour au programme'
    submit.click()
    sheet.locator('button.plan-unit').first.wait_for()
    assert not sheet.locator('.goal-method').is_visible()
    sheet.locator('.plan-edit').click()
    sheet.locator('[value=answers]').click()
    submit.click()
    assert not page.locator('#next-step').get_attribute('data-trip')
    page.reload()
    page.click('#goal-open')
    sheet.locator('[value=trip]').click()
    assert note.input_value()=='Essai <b>privé</b>'
    submit.click()
    page.click('#goal-open')
    assert sheet.locator('.trip-notes input[type=checkbox]').first.is_checked()
    assert not sheet.locator('.plan-challenge,.trip-test').count()
    check_unit_link(page,sheet.locator('.plan-unit').first,'Se présenter',sheet)
    page.reload()
    page.click('#next-step')
    assert page.locator('.subject-home[open]').get_attribute('aria-label')=='Se présenter'
    assert 'Journée réussie' in complete_unit_round(page).inner_text()
    page.reload()
    assert page.inner_text('#goal-fire')=='1'
    assert '1 / 53' in page.inner_text('#goal-txt')
    assert not page.locator('#next-step').get_attribute('data-trip')
    assert not page.evaluate("JSON.parse(localStorage['ruleta.v1']).settings.objectives?.['a1-origine']")
    # Switching sections keeps progress, and visiting a listening unit does not mark it done.
    page.evaluate('''async()=>{
      const {load,save}=await import('./js/store.js')
      const {draftTrip}=await import('./js/trip-plan.js')
      const st=load()
      st.settings.learningGoal=draftTrip(st,{...st.settings.learningGoal,groups:['listen']})
      save(st)
    }''')
    page.reload()
    assert page.locator('#next-step').get_attribute('data-trip')=='a1-famille'
    page.click('#next-step')
    page.click('.subject-home .shell-back')
    page.wait_for_selector('#next-step:focus')
    page.reload()
    assert '0 / 17' in page.inner_text('#goal-txt')
    assert page.locator('#next-step').get_attribute('data-trip')=='a1-famille'


def welcome(page,url):
    page.set_viewport_size({'width':320,'height':659})
    page.add_init_script("""window.micStarts=0
        window.SpeechRecognition=window.webkitSpeechRecognition=class {
          start(){window.micStarts++} abort(){} stop(){}
        }""")
    page.goto(url)
    page.wait_for_selector('#first-visit')
    assert page.is_visible('#next-step')
    progress=lambda:page.evaluate("localStorage.getItem('ruleta.v1')")
    initial=progress()
    page.click('.welcome-open')
    pane=page.locator('#welcome')
    tabs=pane.locator('nav button')
    choices=pane.locator('.welcome-choice')
    choices.last.click()
    assert 'addition' in pane.inner_text() and not pane.locator('.welcome-go').is_visible()
    retry=choices.last.evaluate('e=>getComputedStyle(e).backgroundColor')
    choices.first.click()
    assert retry!=choices.first.evaluate('e=>getComputedStyle(e).backgroundColor')
    tabs.nth(1).click()
    pane.locator('.welcome-link').last.click()
    go=pane.locator('.welcome-go')
    assert 'Se revoir' in go.inner_text()
    assert go.evaluate('e=>e.getBoundingClientRect().bottom<=innerHeight')
    pane.locator('fieldset').nth(2).locator('button').last.click()
    assert 'Inviter' in go.inner_text()
    assert pane.evaluate('e=>e.scrollWidth<=e.clientWidth')
    tabs.first.click()
    assert progress()==initial
    go.click()
    page.wait_for_selector('.cali-tray')
    for part in ['¿Te pido','un café con leche','y','una galleta?']:
        page.locator('.cali-tray').get_by_text(part,exact=True).click()
    page.click('.cali-work .quiz-next')
    assert 'Avec aide' in page.inner_text('.cali .quiz-panel')
    assert not page.evaluate('window.micStarts')
    page.go_back()
    page.wait_for_selector('.cali[open]',state='detached')
    assert pane.is_visible()
    page.keyboard.press('Escape')
    page.wait_for_function("!history.state?.welcome")
    saved=progress()
    page.reload()
    page.wait_for_selector('[data-started]',state='attached')
    assert not page.is_visible('#first-visit')
    assert page.inner_text('#next-step b')=='Commander au café'
    page.click('#next-step')
    page.wait_for_selector('.cali[open]')
    assert page.inner_text('.cali header strong')=='Commander au café · 2/3'
    page.mouse.click(2,2)
    assert page.is_visible('.cali[open]')
    page.click('.cali .lookup-open')
    page.wait_for_selector('#word-lookup[open]')
    page.mouse.click(2,2)
    page.wait_for_selector('#word-lookup[open]',state='detached')
    assert page.is_visible('.cali[open]')
    page.click('.cali .quick-gear')
    page.wait_for_selector('#quick-settings[open]')
    assert not page.is_visible('#voice-diagnostics')
    page.mouse.click(2,2)
    page.wait_for_selector('#quick-settings',state='detached')
    assert page.is_visible('.cali[open]')
    page.go_back()
    page.wait_for_selector('.cali[open]',state='detached')
    assert progress()==saved
    page.click('#tabs [data-v=settings]')
    page.click('#welcome-settings')
    assert tabs.last.get_attribute('aria-pressed')=='true'
    page.go_back()
    page.wait_for_selector('#welcome',state='detached')
    assert page.url.endswith('#reglages') and progress()==saved
    page.click('#tabs .lookup-open')
    page.click('.welcome-help')
    pane.locator('summary').click()
    assert 'Sans rappel' in pane.inner_text()
    tabs.nth(1).click()
    pane.locator('.welcome-acquired button').last.click()
    page.wait_for_selector('#drill .catchup')
    assert progress()==saved
    page.keyboard.press('Escape')
    page.click('#welcome-settings')
    tabs.nth(1).click()
    pane.locator('.welcome-acquired button').first.click()
    page.wait_for_selector('.word-start[open]')
    assert progress()==saved
    page.evaluate("localStorage.removeItem('ruleta.guide.v1')")
    page.goto(url)
    page.reload()
    page.wait_for_selector('[data-started]',state='attached')
    assert not page.is_visible('#first-visit')
    page.evaluate("localStorage.clear()")
    page.reload()
    page.click('.welcome-level')
    page.wait_for_selector('#welcome .welcome-acquired')
    page.keyboard.press('Escape')
    page.wait_for_selector('#welcome',state='detached')
    page.evaluate("localStorage.clear()")
    page.reload()
    page.click('.welcome-skip')
    page.reload()
    page.wait_for_selector('[data-started]',state='attached')
    assert not page.is_visible('#first-visit') and page.is_visible('#next-step')


def guide_routes(page,url):
    page.set_viewport_size({'width':375,'height':770})
    page.goto(url+'#recherche')
    page.wait_for_selector('[data-started]',state='attached')
    assert not page.is_visible('#first-visit')
    for query,title,selector in [
        ('aide','Découvrir Ruleta','#welcome[open]'),
        ('acquis','conjugaison','#drill .catchup'),
        ('acquis','vocabulaire','.word-start[open]'),
        ('objectif','Mon objectif','.daily-editor')]:
        page.fill('#global-query',query)
        page.locator('.find-result').filter(has_text=title).first.click()
        page.wait_for_selector(selector)
        page.keyboard.press('Escape')
        page.wait_for_selector(selector,state='hidden')
        page.wait_for_function('!history.state?.welcome')
        assert page.input_value('#global-query')==query
    page.goto(url+'#accueil')
    page.click('#speaking')
    assert 'Dialogues' in page.locator('#speech-shelf h3').first.inner_text()
    page.click('.cali-start')
    page.locator('.cali-steps').get_by_text('Blocs').click()
    page.click('.cali header [aria-label="Fermer"]')
    page.reload()
    page.click('#speaking')
    assert 'Reprendre' in page.locator('#speech-shelf h3').first.inner_text()
    assert '1 / 3' in page.inner_text('.cali-start')
    assert page.is_visible('#speech-shelf a[href="#plaza"]')
    page.keyboard.press('Escape')
    page.click('#other-step')
    hint=page.locator('.pass-preview .study-hint')
    assert 'Touche le cercle' in hint.inner_text()
    assert hint.evaluate('e=>e.scrollWidth<=e.clientWidth')


def answer_keyboard(page,url):
    # Mobile Chromium usually shrinks only the visual viewport. Keep the layout
    # viewport untouched, then pan it as a keyboard or suggestion row can do.
    page.set_viewport_size({'width':360,'height':800})
    page.goto(url+'#erreurs')
    page.wait_for_selector('#review-empty')
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const {uniqueCards}=await import('./js/catalog.js');
      const {openRecall}=await import('./js/recall.js');
      const st=load();
      Object.assign(st.settings,{autoMic:false,autoplay:false,sound:false,advanceSeconds:0});
      openRecall(st,()=>save(st),['son las tres y cuarto','nosotras'].map(es=>uniqueCards.find(c=>c.es===es)));
    }""")
    field=page.locator('.recall form:not(.part-practice) input')
    def viewport(height,offset):
        page.evaluate("""([h,y])=>{
          for(const [name,value] of Object.entries({height:h,offsetTop:y})){
            if(h)Object.defineProperty(visualViewport,name,{value,configurable:true});
            else delete visualViewport[name];
          }
          visualViewport.dispatchEvent(new Event('resize'));
        }""",[height,offset])
        if not height:
            page.wait_for_selector('dialog.keyboard-open',state='detached')
            return
        page.wait_for_function("""([height,y])=>{
          const sheet=document.querySelector('dialog.keyboard-open');
          if(!sheet)return false;
          const rect=el=>el.getBoundingClientRect();
          const top=rect(sheet.querySelector('header')).bottom;
          const controls=sheet.querySelectorAll('form input, form button[type=submit],form button:not([type]), .goals-body > :is(input,textarea), .goal-actions .start');
          return controls.length>=2 && rect(sheet).top>=y && rect(sheet).bottom<=y+height &&
            [...controls].every(el=>{
              const r=rect(el);
              return r.top>=top && r.bottom<=y+height && document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===el;
            });
        }""",arg=[height,offset])
    field.fill('Son los tres y cuarto')
    viewport(380,0)
    viewport(290,45)
    assert field.input_value()=='Son los tres y cuarto'
    page.click('.recall form button[type=submit]')
    viewport(0,0)
    assert page.inner_text('.correction .target mark')=='las'
    assert 'féminin pluriel' in page.inner_text('.recall-tip')
    page.click('.recall .quiz-next')
    field.fill('nosotros')
    viewport(330,0)
    field.press('Enter')
    viewport(0,0)
    assert page.input_value('.flow-decide select')=='error'
    page.click('.flow-decide .quiz-next')
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).repairs.map(r=>r.target)")==['las']
    # The café introduction has its own dialog and a default submit button.
    page.evaluate("""async()=>{
      document.querySelector('dialog.recall[open]')?.close();
      const {load}=await import('./js/store.js');
      (await import('./js/cafe.js')).openCafe(load(),()=>{});
    }""")
    page.fill('#cafe-answer','tomo')
    viewport(380,0)
    viewport(290,74)
    assert page.locator('.cafe-line').first.evaluate('el=>el.getBoundingClientRect().top>=74')
    page.tap('.cafe-lesson form .go')
    viewport(0,0)
    assert 'Tomo un tinto.' in page.inner_text('.cafe-lesson')
    # The plan, mini-exam and reading tasks scroll a nested pane, without a form.
    page.evaluate("""async()=>{
      document.querySelector('dialog.cafe-lesson').close();
      const {load}=await import('./js/store.js');
      const {competencies}=await import('./js/competencies.js');
      const {openObjectives}=await import('./js/independent-ui.js');
      window.openKeyboardTask=id=>openObjectives(load(),false,null,{tasks:[competencies.find(t=>t.id===id)],exam:true});
    }""")
    for code,tag,answer in [('a1-origine','textarea[lang=es]','Hola, soy Ana.'),('a1-catalogue','input[lang=fr]','le t-shirt')]:
        page.evaluate("id=>{window.openKeyboardTask(id)}",code)
        page.fill('#objectives '+tag,answer)
        viewport(380,0)
        viewport(290,74)
        assert page.input_value('#objectives '+tag)==answer
        if code=='a1-origine':
            # Secondary actions remain reachable with the keyboard up.
            last=page.locator('#objectives .goal-actions button').last
            last.evaluate("e=>e.scrollIntoView({block:'end'})")
            assert last.evaluate("e=>e.getBoundingClientRect().bottom<=364 && document.activeElement.tagName==='TEXTAREA'")
            page.locator('#objectives .goal-actions .start').evaluate("e=>e.scrollIntoView({block:'center'})")
            page.tap('#objectives .goal-actions .start')
        else:
            page.press('#objectives '+tag,'Enter')
        viewport(0,0)
        page.wait_for_selector('#objectives .comparison')
        page.click('#objectives .shell-back')
        page.wait_for_selector('#objectives',state='detached')


def overnight_plan(page,url):
    # Real local calendar labels, independent of the host time zone.
    def at(day,hour):
        page.clock.set_fixed_time(page.evaluate('([d,h])=>new Date(2026,6,d,h,1).toISOString()',[day,hour]))
    def advance(day,event):
        at(day,0)
        page.evaluate("event=>(event==='visibilitychange'?document:window).dispatchEvent(new Event(event))",event)
    at(31,23)
    page.goto(url)
    page.wait_for_selector('[data-started]',state='attached')
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const {today}=await import('./js/goal-calendar.js');
      const {defaultSections}=await import('./js/trip-sections.js');
      const {addDays,draftTrip}=await import('./js/trip-plan.js');
      const st=load();
      Object.assign(st.settings,{autoMic:false,sound:false,autoplay:false,advanceSeconds:0});
      st.settings.learningGoal=draftTrip(st,{by:addDays(today(),60),groups:defaultSections});
      save(st);
    }""")
    page.reload()
    page.click('#goal-open')
    page.click('.calendar-open')
    cal=page.locator('.plan-calendar')
    def current():
        return cal.locator('[aria-current=date]').get_attribute('data-day')
    assert current()=='2026-07-31'
    advance(32,'visibilitychange')
    assert current()=='2026-08-01'
    assert 'Parler des autres' in cal.locator('.calendar-detail').inner_text()
    assert not cal.locator('.practised,.won').count()
    cal.locator('[data-day="2026-08-06"]').click()
    advance(33,'pageshow')
    assert current()=='2026-08-02'
    assert cal.locator('[aria-pressed=true]').get_attribute('data-day')=='2026-08-06'
    cal.locator('.calendar-head button').first.click()
    assert cal.locator('[aria-pressed=true]').get_attribute('data-day')==current()
    page.keyboard.press('Escape')
    page.wait_for_selector('.daily-editor[open]')
    assert page.locator('.plan-late .plan-row').count()==2
    advance(34,'focus')
    assert page.locator('.plan-late .plan-row').count()==3
    assert page.inner_text('#next-step b') in page.inner_text('.plan-day')
    if not page.is_visible('.plan-late .plan-unit'): page.click('.plan-late summary')
    check_unit_link(page,page.locator('.plan-late .plan-title').first,'Se présenter',page.locator('.daily-editor[open]'))
    assert not page.evaluate("JSON.parse(localStorage['ruleta.v1']).settings.practiceDays")
    page.click('.plan-edit')
    page.fill('.trip-date input','2026-12-05')
    advance(35,'visibilitychange')
    assert page.input_value('.trip-date input')=='2026-12-05'
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).settings.learningGoal.by")!='2026-12-05'


def check_unit_link(page, target, expected, source):
    # Click the visible affordance itself. A working sibling must not mask a wrong route.
    def evidence():
        return page.evaluate("""()=>{
          const s=JSON.parse(localStorage['ruleta.v1']).settings;
          return [s.learningGoal?.slots,s.practiceDays,s.objectives];
        }""")
    before=evidence()
    target.tap()
    unit=page.locator('.subject-home[open]')
    unit.wait_for()
    assert unit.get_attribute('aria-label')==expected
    assert not page.locator('#objectives[open]').count()
    unit.locator('.shell-back').tap()
    unit.wait_for(state='hidden')
    source.wait_for(state='visible')
    assert target.is_visible()
    assert before==evidence(), 'An unattempted visit changed the plan or practice record'


def complete_unit_round(page):
    unit=page.locator('.subject-home[open]')
    unit.locator('.lobby-start').click()
    # A real practice series with both choices and imperfect typed answers.
    # No synthetic success or direct calls to the plan's credit function.
    panel=page.locator('.free-round[open]')
    result=page.locator('.round-summary[open] .plan-earned')
    for _ in range(80):
        action=panel.locator('.study-ready:visible,.quiz-choices button:visible,.free-say input:visible:enabled,.quiz-next:visible').first
        action.or_(result).first.wait_for()
        if result.is_visible():
            # The result card stays plum in light mode. The page's dark teal
            # text was illegible there even though the success message existed.
            assert result.evaluate("el=>getComputedStyle(el).color===getComputedStyle(el.closest('.round-result')).color")
            return result
        if action.evaluate("e=>e.tagName==='INPUT'"):
            action.fill('hola')
            action.press('Enter')
        else:
            action.click()
    raise AssertionError('Unit round did not reach a plan receipt')


def do_tomorrow(page):
    page.click('#goal-open')
    page.click('.calendar-open')
    grid=page.locator('.calendar-grid')
    day=grid.locator('[aria-current=date]').get_attribute('data-day')
    from datetime import date,timedelta
    tomorrow=(date.fromisoformat(day)+timedelta(days=1)).isoformat()
    if day[:7]!=tomorrow[:7]:
        page.locator('.calendar-month button').last.click()
    grid.locator(f'[data-day="{tomorrow}"]').click()
    page.click('.calendar-detail .plan-unit')
    assert 'Journée réussie' not in complete_unit_round(page).inner_text()


def unit_connections(p,url):
    p.goto(url)
    p.wait_for_selector('#choose')
    p.evaluate("""async()=>{
    const {load,save}=await import('./js/store.js'),{newJourney,sessionPlan,queueReturn}=await import('./js/journey.js')
    const st=load(),run=newJourney(st,'run'),size=sessionPlan(st,run).stages[0].tasks.length;
    Object.assign(run,{stage:1,results:['r'.repeat(size),'r'],cursor:1})
    queueReturn(sessionPlan(st,run),0,'2025-01-01')
    const {progression}=await import('./js/levels.js'),{packs}=await import('./js/free-data.js')
    const {recordWord}=await import('./js/review.js'),{today}=await import('./js/store.js')
    const coffee=progression(packs.find(p=>p.id==='coffee'),st)
    for(const c of coffee.scope().cards.slice(0,4)){
      recordWord(st,c,'recalled')
      coffee.record({type:'recall',targets:[c],outcome:'right',day:today()})
    }
    Object.assign(st.settings,{autoMic:false,autoplay:false,sound:false,sessionId:'run',sessions:{run}})
    save(st)
    }""")
    p.reload()
    more_activities(p)
    p.click('#session-pick')
    assert p.locator('.session-picker .session-scene .done').count()==1
    p.keyboard.press('Escape')
    p.click('#tabs a[data-v=lexicon]')
    p.click('.lex-section[data-section="22"]')
    p.wait_for_selector('.lex-topic[data-group="22"] .topic-ring')
    # Compare every painted arc, including a partially filled level.
    home='#free-topics [data-free=coffee] .topic-ring svg'
    book='.lex-topic[data-group="24"] .topic-ring svg'
    assert p.locator(home+' circle[opacity="1"]').count()>0
    assert p.inner_html(book)==p.inner_html(home)
    p.click('.lex-topic[data-group="22"]')
    p.wait_for_selector('.guided-link summary')
    p.click('.guided-link summary')
    before=p.evaluate("JSON.parse(localStorage['ruleta.v1']).settings.sessions.run")
    p.click('.guided-link .session-scene:first-child')
    p.wait_for_selector('.guided-session .session-begin')
    assert not p.is_visible('.session-score')
    p.keyboard.press('Escape')
    p.wait_for_selector('.guided-session',state='detached')
    assert p.evaluate("JSON.parse(localStorage['ruleta.v1']).settings.sessions.run")==before
    p.click('.free-launch')
    p.wait_for_selector('.subject-home .guided-link')
    p.click('.subject-home .guided-link summary')
    p.click('.subject-home .session-scene:nth-child(2)')
    p.wait_for_selector('.guided-session')
    assert p.evaluate("JSON.parse(localStorage['ruleta.v1']).settings.sessions.run.cursor")==1


def plan_calendar(page,url):
    page.set_viewport_size({'width':320,'height':670})
    page.goto(url)
    page.wait_for_selector('[data-started]',state='attached')
    dates=page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js')
      const {today}=await import('./js/goal-calendar.js')
      const {defaultSections}=await import('./js/trip-sections.js')
      const {addDays,draftTrip}=await import('./js/trip-plan.js')
      const st=load()
      Object.assign(st.settings,{autoMic:false,autoplay:false,sound:false,advanceSeconds:0,mode:'type'})
      st.settings.learningGoal=draftTrip(st,{by:addDays(today(),60),groups:defaultSections})
      save(st)
      return [today(),addDays(today(),1)]
    }""")
    page.reload()
    assert 'Se présenter' in page.inner_text('#next-step')
    box=page.locator('#next-step').bounding_box()
    assert min(box['width'],box['height'])>=44
    check_unit_link(page,page.locator('#next-step'),'Se présenter',page.locator('#next-step'))
    page.click('#goal-open')
    page.wait_for_selector('.plan-day button.plan-unit')
    assert not page.locator('.plan-challenge,.trip-test').count()
    check_unit_link(page,page.locator('.plan-day .plan-title').first,'Se présenter',page.locator('.daily-editor[open]'))
    page.click('.calendar-open')
    dialog=page.locator('.plan-calendar')
    date=lambda i:dialog.locator(f'[data-day="{dates[i]}"]')
    assert date(0).inner_text().endswith('0/1')
    assert dialog.evaluate('e=>e.scrollWidth<=e.clientWidth')
    assert page.locator('dialog[open]').count()==1
    assert 'Aujourd’hui' in dialog.locator('.calendar-detail h3').inner_text()
    assert dialog.locator('.plan-unit img').get_attribute('src')==page.locator('#next-step img').get_attribute('src')
    for target in [dialog.locator('.plan-unit img'),dialog.locator('.plan-unit .plan-state'),dialog.get_by_text('Se présenter',exact=True)]:
        check_unit_link(page,target,'Se présenter',dialog)
        assert date(0).get_attribute('aria-pressed')=='true'
    if dates[0][:7]!=dates[1][:7]:
        dialog.locator('.calendar-month button').last.click()
    date(1).click()
    check_unit_link(page,dialog.locator('.plan-unit .plan-title'),'Parler des autres',dialog)
    assert date(1).get_attribute('aria-pressed')=='true'
    assert date(1).inner_text().endswith('0/1') and not dialog.locator('.practised').count()
    page.keyboard.press('Escape')
    page.wait_for_selector('.daily-editor[open]')
    page.click('.calendar-open')
    dialog.locator('.calendar-month button').last.click()
    dialog.locator('.calendar-head button').first.click()
    dialog.locator('.calendar-detail .plan-unit').click()
    assert 'Journée réussie' in complete_unit_round(page).inner_text()
    assert 'won' in date(0).get_attribute('class')
    assert 'Demain · 1 séance à faire' in page.inner_text('#goal-trip')
    page.reload()
    do_tomorrow(page)
    page.reload()
    page.wait_for_selector('#goal-open.day-won')
    assert 'Demain · déjà fait' in page.inner_text('#goal-trip')
    assert '1'==page.inner_text('#goal-fire')
    assert not page.locator('#next-step').get_attribute('data-trip')
    page.click('#goal-open')
    page.click('.calendar-open')
    assert 'won' in date(0).get_attribute('class') and 'practised' in date(0).get_attribute('class')
    assert 'Se présenter' in dialog.locator('.calendar-detail').inner_text()
    if dates[0][:7]!=dates[1][:7]:
        dialog.locator('.calendar-month button').last.click()
    date(1).click()
    assert 'won' in date(1).get_attribute('class') and 'practised' not in date(1).get_attribute('class')
    assert 'En avance' in dialog.locator('.calendar-detail').inner_text()
    assert not dialog.locator('.calendar-detail button.plan-challenge').count()
    assert dialog.locator('.plan-row[data-state=done] .plan-unit').is_visible()
    check_unit_link(page,dialog.locator('.plan-row[data-state=done] .plan-unit img'),'Parler des autres',dialog)
    # A task done ahead must still be complete when its assigned day arrives.
    # Reading the app on that day is not a second practice session.
    page.clock.set_fixed_time(page.evaluate("d=>new Date(d+'T00:03:00').toISOString()",dates[1]))
    page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
    assert date(1).get_attribute('aria-current')=='date'
    assert 'won' in date(1).get_attribute('class') and 'practised' not in date(1).get_attribute('class')
    assert 'Aujourd’hui' in dialog.locator('.calendar-detail h3').inner_text()
    assert 'Journée réussie' in page.inner_text('#goal-trip')
    assert 'Demain · 1 séance à faire' in page.inner_text('#goal-trip')
    assert page.inner_text('#goal-fire')=='1'
    assert page.locator('#next-step[data-optional]').count()==1


def manual_return(page,url):
    page.set_viewport_size({'width':320,'height':670})
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{autoMic:false,sound:false,autoplay:false,mode:'type',advanceSeconds:3,wordTheme:'theme-25',wordThemes:['theme-25']}})""")
    page.goto(url)
    page.click('#memory-play')
    page.click('.word-fast')
    page.wait_for_selector('.pass-preview .advance-pause')
    page.click('.express-round header .shell-back')
    page.wait_for_selector('.word-home[open]')
    assert page.inner_text('.word-fast')=='Continuer · mixte'
    page.wait_for_timeout(3550)
    assert page.is_visible('.word-home[open] .word-fast') and not page.is_visible('.word-home .advance-pause')
    page.click('.word-fast')
    page.wait_for_selector('.express-round .quiz-choices')
    page.keyboard.press('Escape')
    page.wait_for_selector('.word-home[open]')
    page.keyboard.press('Escape')
    page.click('#choose')
    page.click('.verb-continue')
    page.wait_for_selector('#r-subj.land')
    page.fill('#answer','dibujáis')
    page.click('#type-ask [type=submit]')
    pause=page.locator('#v-play .advance-pause')
    pause.wait_for()
    pause.click()
    assert pause.get_attribute('aria-pressed')=='true'
    for width in (320,390,412):
        page.set_viewport_size({'width':width,'height':670})
        pause.scroll_into_view_if_needed()
        assert page.locator('#v-play .playbar').evaluate('e=>e.scrollWidth<=e.clientWidth')
        assert page.locator('#v-play .playbar button, #v-play .advance-pause').evaluate_all("""buttons=>buttons.every(b=>{
          const r=b.getBoundingClientRect();
          return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        })""")
    page.click('#v-play .corner-help')
    page.wait_for_selector('#word-lookup[open]')



def decision_dialogues(page,url):
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{mode:'type',autoMic:false,autoplay:false,sound:false,advanceSeconds:0}})""")
    page.set_viewport_size({'width':320,'height':650})
    page.goto(url)
    def conversation(group,query,task):
        page.click('#speaking')
        page.click('#speech-shelf a[href="#plaza"]')
        page.fill('#talk-search',query)
        page.click(f'.all-talk [data-say=theme-{group}]')
        for level in (1,2,3):
            choices=page.locator(f'.scenario-list [data-tier="{level}"] .scenario-entry')
            assert choices.count()==2
            assert choices.evaluate_all('els=>els.every(el=>el.scrollWidth<=el.clientWidth+1)')
        choose_scenario(page,f'theme-{group}-task-{task}')
    def turn():
        return page.inner_text('.exchange-current .exchange-prompt')
    def answer(text):
        page.fill('.exchange-input',text)
        page.click('.exchange-submit')
    def note():
        page.click('.exchange-current .exchange-local summary')
        assert page.locator('.free-round').evaluate('d=>d.scrollWidth<=d.clientWidth+1')
        line=page.inner_text('.exchange-current .exchange-local')
        page.click('.exchange-current .exchange-local summary')
        return line
    conversation(58,'parler des autres','witness')
    answer('No veo a nadie')
    assert 'en otro lado' in turn()
    assert 'Nadie pasó' in note()
    answer('Era rojo')
    page.wait_for_selector('.exchange-reply')
    page.goto(url)
    page.reload()
    conversation(53,'quand','meeting')
    answer('Acabo de terminar')
    assert 'a las seis' in turn()
    answer('El parque')
    answer('Vamos despacio')
    assert 'a las ocho' in turn()
    page.reload()
    page.goto(url)
    page.click('#speaking')
    page.click('#speech-shelf .talk-continue')
    assert page.inner_text('.exchange-current .exchange-prompt')
    page.click('.exchange-earlier summary')
    assert 'a las seis' in page.inner_text('.exchange-earlier')
    page.wait_for_function("JSON.parse(localStorage.getItem('ruleta.v1')).settings.manualScenes['theme-53'].helped")
    page.click('.exchange-earlier summary')
    assert 'a las ocho' in turn()
    answer('No, a las ocho')
    assert page.is_visible('.exchange-compare')
    assert 'a las ocho' in turn()
    answer('No, quedamos a las seis')
    assert 'a las seis' in turn()
    answer('Yo les aviso')
    page.wait_for_selector('.exchange-reply')
    page.goto(url)
    page.reload()
    conversation(58,'parler des autres','return')
    answer('Es de Laura')
    answer('Un libro')
    answer('Está en casa')
    assert 'la mochila' in turn()
    answer('Se lo llevo mañana')
    assert page.is_visible('.exchange-compare')
    answer('Se la llevo mañana')
    assert 'El morral' in note()
    answer('Le escribo')
    page.wait_for_selector('.exchange-reply')
    page.click('.exchange-next')
    page.wait_for_selector('.round-summary .talk-coverage')
    assert '0 %' not in page.inner_text('.scene-progress')
    assert 'Progression du niveau' in page.inner_text('.talk-coverage')
    page.click('.talk-coverage summary')
    assert 'Mots utilisés' in page.inner_text('.talk-coverage')


def city_dialogues(page,url):
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
        settings:{mode:'type',autoMic:false,autoplay:false,sound:false,advanceSeconds:0}})""")
    page.set_viewport_size({'width':320,'height':670})
    page.goto(url)
    page.click('#speaking')
    page.click('#speech-shelf a[href="#plaza"]')
    page.wait_for_selector('.all-talk [data-say="theme-8"]')
    assert page.locator('.all-talk [data-say]').count()==63
    assert page.locator('#talk-matches button').count()==0
    def search(query,task):
        page.fill('#talk-search',query)
        result=page.locator('#talk-matches [data-dialogue="'+task+'"]')
        assert result.is_visible() and not page.is_visible('#talk-empty'),query
        assert result.evaluate('el=>el.scrollWidth<=el.clientWidth+1')
        result.click()
        enter_dialogue(page)
        page.wait_for_selector('.exchange-input')
        assert page.locator('.free-round').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
    def answer(text):
        page.fill('.exchange-input',text)
        page.click('.exchange-submit')
    def back(query):
        page.click('.free-round .shell-back')
        page.wait_for_selector('#talk-search')
        assert page.input_value('#talk-search')==query
        assert not page.locator('dialog[open]').count()
    search('estacionamiento','theme-8-task-hotel')
    assert 'À partir de' not in page.inner_text('.exchange-heading')
    assert 'À partir de' not in page.inner_text('.free-round')
    answer('Un parqueadero')
    assert 'carro' in page.inner_text('.exchange-current .exchange-prompt')
    back('estacionamiento')
    search('hebergement','theme-8-task-hotel')
    assert 'carro' in page.inner_text('.exchange-current .exchange-prompt')
    answer('Dos noches')
    assert 'dos noches' in page.inner_text('.exchange-reply')
    back('hebergement')
    search('garder une place','theme-1-task-seat')
    answer('Me gustaría sentarme adelante')
    assert 'adelante' in page.inner_text('.exchange-current .exchange-prompt')
    back('garder une place')
    search('miedo','feel-task-stage')
    back('miedo')
    search('manzana','theme-31-task-use-shopping')
    assert 'pomme' in page.inner_text('.free-round').lower()
    answer('Busco una manzana')
    assert 'roja y una verde' in page.inner_text('.exchange-current .exchange-prompt')
    back('manzana')
    search('naranja','theme-31-task-use-shopping')
    assert 'roja y una verde' in page.inner_text('.exchange-current .exchange-prompt')
    answer('Sí, por favor')
    assert 'una' in page.inner_text('.exchange-reply')
    back('naranja')
    search('lapiz','theme-39-task-use-materials')
    assert 'crayon' in page.inner_text('.free-round').lower()
    answer('El lápiz, por favor')
    assert 'sacar punta' in page.inner_text('.exchange-current .exchange-prompt')
    back('lapiz')
    search('bicicleta','theme-28-task-use-keys')
    answer('Prefiero ir en bicicleta')
    assert 'casco' in page.inner_text('.exchange-current .exchange-prompt')
    back('bicicleta')

    page.fill('#talk-search','zzzzz')
    assert page.is_visible('#talk-empty')
    page.fill('#talk-search','')
    assert not page.is_visible('#talk-empty')
    assert page.locator('#talk-matches button').count()==0


def precise_repairs(page,url):
    page.set_viewport_size({'width':360,'height':724})
    page.add_init_script("""if(!localStorage['ruleta.v1'])localStorage['ruleta.v1']=JSON.stringify({
      settings:{autoMic:false,autoplay:false,sound:false,advanceSeconds:0}})""")
    page.goto(url+'#erreurs')
    page.wait_for_selector('#review-empty')
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const {uniqueCards}=await import('./js/catalog.js');
      const {openRecall}=await import('./js/recall.js');
      const st=load();
      openRecall(st,()=>save(st),[uniqueCards.find(c=>c.es==='son las tres y cuarto')]);
    }""")
    def answer(value):
        field=page.locator('.recall form:not(.part-practice) input')
        field.fill(value)
        field.press('Enter')
    def close():
        page.click('.recall header [aria-label=Fermer]')
        page.wait_for_selector('.recall',state='detached')
    def state():
        return page.evaluate("JSON.parse(localStorage['ruleta.v1'])")
    answer('Son los tres y cuarto')
    assert page.inner_text('.recall .correction .target mark')=='las'
    assert page.inner_text('.recall .correction-attempt mark')=='los'
    assert [r['target'] for r in state()['repairs']]==['las']
    assert all('el cuarto' not in key for key,row in state()['evidence'].items() if row.get('context'))
    assert 'remplacer les' not in page.inner_text('.recall .quiz-panel')
    assert page.evaluate("""async()=>{
        const {renderCorrection}=await import('./js/correction.js');
        for(const [input,target] of [['Son las tres y cuatro','Son las tres y cuarto'],['cuatro','cuarto']]){
            const node=document.createElement('section');
            renderCorrection(node,input,target,false,undefined,'Son las tres y cuarto');
            if(node.textContent.includes('chambre'))return false;
        }
        return true;
    }""")
    # capture precision
    close()
    page.reload()
    page.click('#weak-phrases .review-play')
    assert 'Son ___ cinco' in page.inner_text('.recall h2')
    assert 'cinq heures' in page.inner_text('.repair-meaning')
    assert page.locator('.recall').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
    # capture plural
    first=page.inner_text('.recall h2')
    page.click('.recall .recall-actions button:first-child')
    answer('las')
    assert len(state()['repairs'])==1
    close()
    page.reload()
    page.click('#weak-phrases .review-play')
    assert page.inner_text('.recall h2')!=first
    before=state()['wordReview']
    answer('las')
    assert not state()['repairs']
    page.click('.recall .quiz-next')
    assert 'Es ___ una' in page.inner_text('.recall h2')
    # capture singular
    answer('la')
    assert state()['wordReview']==before
    close()
    page.wait_for_selector('#weak-phrases',state='hidden')


def account_link(page,url):
    # Loading the public link alone is not consent to sign up or load Google.
    requests=[]
    def intercept(route):
        requests.append(route.request.url)
        route.abort()
    page.context.route('https://accounts.google.com/**',intercept)
    page.context.route('https://*.workers.dev/**',intercept)
    page.goto(url+'#compte')
    page.wait_for_selector('#cloud-google')
    assert page.is_visible('#join-intro h2') and not page.is_visible('#welcome-settings')
    page.context.set_offline(True)
    page.wait_for_selector('.cloud-offline')
    assert page.is_disabled('#cloud-google') and page.is_visible('#cloud-practice')
    page.context.set_offline(False)
    page.wait_for_selector('#cloud-google:enabled')
    assert not page.is_visible('.cloud-offline')
    assert '100 places' in page.inner_text('#cloud-terms')
    assert page.is_visible('#join-install #install-guide')
    assert page.is_visible('#cloud-practice') and not page.is_visible('#cloud-apple')
    assert page.evaluate("document.querySelector('#cloud-panel').open")
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    # capture signup
    page.click('#cloud-practice')
    page.wait_for_selector('#v-home')
    assert page.locator('#offline-kit #install-guide').count()==1
    page.go_back()
    page.wait_for_selector('#cloud-google')
    assert not requests
    # Restricted storage and a missing provider must each preserve the local exit.
    page.add_init_script("indexedDB.open=()=>{throw new Error('Storage blocked')}")
    for missing in (False,True):
        if missing:page.route('**/js/cloudflare-provider.js*',lambda route:route.abort())
        page.reload()
        page.wait_for_selector('#cloud-status:text("Connexion indisponible")')
        assert page.is_hidden('#cloud-google') and page.is_visible('#cloud-practice')
        assert 'Continuer sur cet appareil' in page.inner_text('#cloud-practice')
        page.click('#cloud-practice')
        page.wait_for_selector('#v-home')
        assert not requests
        page.go_back()
        page.wait_for_selector('#cloud-practice')


def grammar_families(page,url):
    page.set_viewport_size({'width':412,'height':915})
    page.goto(url)
    page.evaluate("""localStorage['ruleta.v1']=JSON.stringify({settings:{
        autoMic:false,autoplay:false,sound:false,advanceSeconds:0}})""")
    page.reload()
    more_activities(page)
    page.click('#rules-open')
    page.click('.rule-family[data-group=usage]')
    room=page.locator('.rule-room')
    assert room.locator('.decision-card').count()==2
    assert room.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
    room.locator('.rule-filter').fill('aller au')
    room.locator('[data-drill=destination-al]').click()
    assert '___' in room.locator('.rule-question').inner_text()
    room.get_by_role('button',name='al',exact=True).click()
    room.locator('.quiz-next').click()
    before=room.locator('.rule-question').inner_text()
    page.reload()
    more_activities(page)
    page.click('#rules-open')
    room.locator('.rule-practice').click()
    assert before==room.locator('.rule-question').inner_text()
    def answer():
        es=page.evaluate("""async()=>{
          const {pendingRules}=await import('./js/rule-session.js')
          const s=pendingRules(JSON.parse(localStorage['ruleta.v1']).settings)
          return s.round[s.position].item.es
        }""")
        room.locator('.rule-form input').fill(es)
        room.locator('.rule-check').click()
        assert 'À retenir' not in room.inner_text()
        room.locator('.quiz-next').click()
    for _ in range(4):
        answer()
    assert room.locator('[data-stage=exchange]').is_visible()
    answer()
    assert '5 / 5' in room.inner_text()
    room.get_by_text('Choisir une famille').click()
    room.locator('[data-drill=duo]').click()
    assert room.locator('.rule-progress').get_attribute('max')=='8'
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).ruleProgress.uses['destination-al'].solo")>=2


def grammar_in_lesson(page,url):
    page.goto(url)
    page.evaluate("""async()=>{
      const {load}=await import('./js/store.js')
      const {noteUse}=await import('./js/grammar-memory.js')
      const {skillKeys}=await import('./js/grammar-drills.js')
      const st=load()
      Object.assign(st.settings,{autoMic:false,autoplay:false,sound:false,advanceSeconds:0})
      for(const k of skillKeys)noteUse(st,k,'Autre exemple.',false)
      localStorage['ruleta.v1']=JSON.stringify(st)
    }""")
    page.reload()
    page.click('#free-topics [data-free=run]')
    page.click('.lobby-start')
    meanings={}
    for _ in range(9):
        if page.is_visible('.rule-room'):break
        if page.is_visible('.pass-preview'):study_lesson(page,meanings)
        if page.is_visible('.rule-room'):break
        answer_lesson(page,meanings)
    room=page.locator('.rule-room')
    assert 'Défi bonus' in room.inner_text(),page.inner_text('body')[-300:]
    state="JSON.parse(localStorage['ruleta.v1'])"
    before=page.evaluate(state)
    assert len(before['settings']['activePasses']['run']['decisions'])==1
    room.locator('.rule-pass').click()
    room.get_by_text('Reprendre les mots').click()
    page.wait_for_selector('.free-round h2')
    after=page.evaluate(state)
    for key in ['items','wordReview','xp']:
        assert after[key]==before[key],key
    assert after['settings']['lastGoal']==before['settings']['lastGoal']
    assert after['settings']['activePasses']['run']['cursor']==before['settings']['activePasses']['run']['cursor']
    assert not page.is_visible('.rule-room')


def appearance(page, url):
    """Device preference, live system changes, and an in-progress edit."""
    def check(mode, color, surface='body'):
        page.wait_for_function("""([mode,color,surface])=>{
            const bar = document.querySelector('meta[name="theme-color"]');
            return document.querySelector('#appearance :checked')?.value===mode
              && bar.content===color
              && getComputedStyle(document.querySelector(surface)).backgroundColor===
                  (color==='#281724'?'rgb(40, 23, 36)':'rgb(255, 248, 233)');
        }""", arg=[mode,color,surface])

    dark,light='#281724','#fff8e9'
    page.emulate_media(color_scheme='dark')
    page.goto(url+'#reglages')
    page.wait_for_selector('#appearance')
    check('system',dark)
    page.locator('#appearance label',has_text='Clair').click()
    check('light',light)
    page.reload()
    check('light',light)
    page.emulate_media(color_scheme='light')
    page.locator('#appearance label',has_text='Sombre').click()
    check('dark',dark)
    page.reload()
    check('dark',dark)
    page.emulate_media(color_scheme='dark')
    page.emulate_media(color_scheme='light')
    check('dark',dark)
    page.locator('#appearance label',has_text='Système').click()
    check('system',light)
    assert page.evaluate("localStorage.getItem('ruleta.appearance')") is None
    page.click('a[data-v=lexicon]')
    page.click('.add-word')
    page.fill('[name=es]', 'el paraguas')
    check('system',light,'.notebook-editor')
    page.emulate_media(color_scheme='dark')
    check('system',dark,'.notebook-editor')
    assert page.input_value('[name=es]')=='el paraguas'
    assert page.locator('.notebook-editor header').evaluate(
        "el=>getComputedStyle(el).backgroundColor==='rgb(57, 32, 57)'")
    assert page.locator('.notebook-save').evaluate(
        "el=>getComputedStyle(el).color==='rgb(57, 32, 57)'")
    page.keyboard.press('Escape')
    page.goto(url+'#accueil')
    page.click('#choose')
    check('system',dark,'#drill')
    page.emulate_media(color_scheme='light')
    check('system',light,'#drill')
    page.evaluate("localStorage.setItem('ruleta.appearance','invalid')")
    page.reload()
    check('system',light)


def integrated_review(page,url):
    page.goto(url)
    page.evaluate("""async()=>{
        const {load,save}=await import('./js/store.js');
        const {uniqueCards}=await import('./js/catalog.js');
        const {recordWord,setDifficult}=await import('./js/review.js');
        const st=load(), past=Date.now()-30*86400000;
        st.settings.autoMic=false; st.settings.autoplay=false; st.settings.advanceSeconds=0;
        const card=es=>uniqueCards.find(c=>c.es===es);
        recordWord(st,card('la máquina'),'miss',past);
        for(const es of ['feliz','el agua','el pie','correr'])recordWord(st,card(es),'recalled',past);
        setDifficult(st,card('el agua'),true,past);
        save(st);
    }""")
    page.reload()
    page.click('#tabs [data-v=errors]')
    page.wait_for_selector('#due-review')
    assert '5 mots' in page.inner_text('#due-review'),page.inner_text('#review-desk')
    page.click('#due-review')
    assert page.inner_text('.free-round .deck-size')=='5 fiches'
    page.click('.free-round .shell-back')
    page.click('#flag-review')
    assert 'el agua' in page.inner_text('.words-list')
    assert page.inner_text('.words-count strong')=='1 mot'
    page.click('.my-words .shell-back')
    page.click('#tabs [data-v=lexicon]')
    page.click('.lex-owned')
    page.click('.word-bilan summary')
    page.click('.memory-groups button[data-band="0"]')
    page.fill('.words-find input','maquina')
    assert 'la máquina' in page.inner_text('.words-list')
    page.click('.words-practice')
    page.click('.words-custom')
    page.click('.format-card[data-mode=recall]')
    page.click('.run-formats')
    assert page.inner_text('.deck-size')=='1 fiche'
    assert 'machine' in page.inner_text('.free-round').lower()
    page.click('.free-round .shell-back')
    assert page.input_value('.words-find input')=='maquina'
    assert page.is_visible('.memory-groups [aria-pressed=true][data-band="0"]')
    page.click('.my-words .shell-back')
    page.click('#v-lexicon .word-placement')
    page.click('[data-group="quick|Les couleurs"]')
    page.click('.place-bulk .cycle-group')
    row=page.locator('.place-line').filter(has_text='rojo')
    row.locator('.place-exclude').click()
    assert page.inner_text('.place-foot .primary')=='Aperçu · 12',page.inner_text('.place-foot')
    page.click('.place-foot .primary')
    assert 'rojo' not in page.inner_text('.place-list')

def integrated_routes(page,url):
    page.goto(url)
    page.click('#choose')
    assert page.locator('.regular-options, .verb-custom').count()==1
    page.click('.verb-custom > summary')
    for action in ['.all-regular','.placement-options summary','.verb-start','.compose','.open-uses']:
        assert page.is_visible('#drill '+action),action
    page.click('.verb-custom > summary')
    page.click('.verb-rounds')
    assert page.inner_text('#v-map .route-swap')=='‹ Verbes'
    page.wait_for_selector('#map-resume')
    page.click('.route-swap')
    page.wait_for_selector('#drill .verb-meaning-play')
    page.click('.verb-rounds')
    page.click('#v-map [data-step="0"]')
    page.wait_for_selector('#r-subj.land')
    page.click('#btn-quit')
    page.click('#v-map .route-swap')
    page.wait_for_selector('#drill .verb-meaning-play')
    assert page.is_hidden('#v-play')
    page.keyboard.press('Escape')
    page.click('#goal-open')
    page.click('.goal-method [value=answers]')
    page.fill('#daily-number','27')
    page.click('.level-report')
    page.wait_for_selector('#objectives .goals-body')
    page.click('#objectives header button')
    assert page.input_value('#daily-number')=='27'
    page.keyboard.press('Escape')
    page.click('#speaking')
    page.click('#speech-shelf a[href="#plaza"]')
    page.wait_for_selector('#town-path .cali-start')
    page.fill('#talk-search','dire son nom')
    page.click('#town-path .cali-list button:visible')
    assert 'Cómo te llamas' in page.inner_text('.cali .partner')
    page.click('.cali .shell-back')
    assert page.input_value('#talk-search')=='dire son nom'
    page.goto(url+'#accueil')
    more_activities(page)
    page.click('#rules-open')
    page.fill('.rule-filter','pronoms')
    page.click('.rule-row:visible')
    page.click('.rule-return')
    assert page.input_value('.rule-filter')=='pronoms'
    page.fill('.rule-filter','')
    page.click('.rule-return')
    page.fill('.rule-filter','pronoms')
    if not page.is_visible('.decision-detail .decision-line'):
        page.click('.decision-detail summary')
    page.click('.decision-line:visible')
    page.wait_for_selector('.rule-room .rule-form, .rule-room .rule-pass, .rule-room .quiz-choices')
    page.keyboard.press("Escape")
    page.goto(url+'#reglages')
    page.wait_for_selector('#btn-export')
    page.click('[aria-controls=prefs-voice]')
    assert page.is_visible('#voice-diagnostics') and page.is_visible('[data-k=worldMusic]')
    page.click('#voice-diagnostics')
    assert page.is_visible('#device-speech[open] #pack-language')


def visual_gallery(page, url):
    # Own loopback server with a restrictive CSP, isolated contexts and test data.
    from visual_gallery import run
    run(page.context.browser)


CHECKS = [word_meanings, quiet_search, unit_connections, visual_gallery, appearance, integrated_review, integrated_routes, answer_keyboard, overnight_plan, grammar_families, grammar_in_lesson, account_link, precise_repairs, city_dialogues, decision_dialogues, manual_return, plan_calendar, guide_routes, welcome, trip_planner, offline_download, offline_speech, offline_kit, offline_progress, task_dialogues, unit_finish, chiva, grammar_path, grammar_settings, shared_marks, mark_cycle, grammar_exchange, grammar_practice, learning_controls, rotate_words, meaning_or_form, word_placement, word_scroll, lexicon_tiles, verb_start, verb_start_repair, recall_settings, guided_checks, simple_routes, word_learning, personal_practice, village, lookalikes, mixed_recall, learning_goals, practice_routes, signed_filters, shared_mastery, meaning_answers, targeted_progress, focused_repair, frequency_browse, express_words, familiar_words, category_wave, meaning_map, foundation_rounds, sense_edges, backup_edges, independent, batch_orders, map_music, personal_words, unit_routes, notebook_handoff, feedback_log, return_review, verb_resume, guided_pass, guided_retry, claves, vuelta, rumba, session_search, puentes, cadencia, rumbo, seguir, pista, advice_round, hilo, path_bridge, foco, supporting_words, rituales, seleccion, pistas, exercise_dialogue, shared_talk, venue_forms, palabras, memoria, rotacion, familias, sonidos, agil, subject_connections, brujula, encuentro, mosaico, impulso, progression, voice_phrases, free_practice, continuous_modes, relief_map, course_jumps, minimal_settings, compact_navigation, notebook, category_search, dialogue_lookup, search_navigation, practice, adventure, sprint, recall, ritmo, verb_wall, round_chain, enlaces, shared_pain, paso_pilots, paso_small, next_level]


def main():
    import argparse
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--only', nargs='+', choices=[f.__name__ for f in CHECKS])
    only=parser.parse_args().only
    with ThreadingHTTPServer(('127.0.0.1',0), QuietHandler) as server, sync_playwright() as p:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = p.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
        failed=[]
        for check in CHECKS:
            if only and check.__name__ not in only:
                continue
            page = browser.new_page(viewport={'width':412,'height':915}, is_mobile=True,
                                    has_touch=True, reduced_motion='reduce')
            page.set_default_navigation_timeout(30000)
            page.set_default_timeout(11000)
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            try:
                check(page, f'http://127.0.0.1:{server.server_port}/')
                assert not errors, errors
                print(check.__name__, 'OK')
            except Exception as error:
                import traceback
                traceback.print_exc(limit=3)
                print(check.__name__, 'FAILED', error, errors)
                failed.append(error)
            finally:
                page.close()
        browser.close()
        server.shutdown()
        if failed:raise AssertionError(f"{len(failed)} mobile checks failed") from failed[0]


if __name__ == '__main__':
    main()
