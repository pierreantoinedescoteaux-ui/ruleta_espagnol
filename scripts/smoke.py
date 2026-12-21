"""Optional mobile QA. Run from the repo root with Playwright and Chromium."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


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


def adventure(page, url):
    page.add_init_script("""window.calls=0;
        window.SpeechRecognition=class {
            start(){calls++;setTimeout(()=>this.onerror({error:'not-allowed'}),5)}
            abort(){}
        }""")
    page.goto(url)
    page.wait_for_selector('#session-start')
    page.evaluate("""localStorage.setItem("ruleta.v1",JSON.stringify({
        xp:237,course:3,saved:["hola"],cafeBest:4,
        settings:{autoplay:false,sessionMusic:true,autoMic:true}}))""")
    page.reload()
    page.click('#more-paths summary')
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
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    page.context.set_offline(True)
    page.reload()
    page.click('#more-paths summary')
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
    page.wait_for_selector('.lex-results details')
    assert page.locator('.lex-results details').count()==8


def practice(page, url):
    page.goto(url)
    page.click('#more-paths summary')
    page.click('#quick-place')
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
    page.locator('.lex-results .verb-button[aria-label="Conjugaison de tomar"]').first.click()
    page.click('.verb-close')
    page.click('a[data-v=map]')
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
        const title = document.querySelector('.sprint h2').textContent;
        const contextual = document.querySelector('.sprint .word-gap');
        return items.find(c=>(contextual ? c.translation : c.fr) === title).es;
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
    page.select_option('.tense-pick','fut')
    assert page.inner_text('.context-fr').startswith(('Je m’entraînerai ', 'Tu t’entraîneras ', 'Nous nous entraînerons '))
    page.click('.find-words')
    gym = page.locator('.book-word').filter(has_text='el gimnasio').filter(has=page.get_by_text('el gimnasio',exact=True))
    gym.locator('summary').click()
    gym.locator('.save-word').click()
    page.reload()
    page.click('a[data-v=lexicon]')
    page.click('#lex-saved')
    assert page.locator('.lex-results details').count() == 1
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
    page.click('a[data-v=home]')
    assert page.is_hidden('#word-review')
    page.evaluate("""const st=JSON.parse(localStorage.getItem("ruleta.v1"));
        Object.values(st.wordReview)[0].due=1;
        localStorage.setItem("ruleta.v1",JSON.stringify(st))""")
    page.reload()
    page.click('#word-review')
    page.wait_for_function('!!window.rec')
    page.evaluate("rec.onresult({results:[[{transcript:'El gimnasio.'}]]})")
    page.wait_for_function("document.querySelector('.recall h2').innerText.includes('1 / 1')",timeout=2600)
    assert '1 / 1' in page.inner_text('.recall h2')
    page.click('.recall .quiz-next')
    page.wait_for_selector('#word-review',state='hidden')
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
    page.goto(url + '#carte')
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
    assert 'Famille -ER au passé' in page.inner_text('#next-step')
    page.click('#next-step')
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
    page.click('#more-paths summary')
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
    page.goto(url + '#carte')
    page.wait_for_selector('.city-label')
    page.evaluate('Promise.all([...document.querySelectorAll("#v-map img")].map(img=>img.decode()))')
    assert page.locator('[data-city]').count() == 6
    assert page.locator('[data-step]').count() == 24
    assert page.locator('[data-book]').count() == 24
    page.evaluate('navigator.serviceWorker.register("sw.js").then(()=>true)')
    page.wait_for_function('navigator.serviceWorker.controller !== null')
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
    page.click('#more-paths summary')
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
            assert not tab.inner_text().strip()
            tab.click()
            page.wait_for_selector(f'#tabs [aria-label="{name}"][aria-current=page]')
            assert page.locator('#tabs [aria-current]').count() == 1
            assert tab.locator('svg use').evaluate("el => el.getBBox().width > 0")
        assert page.evaluate('document.body.scrollWidth <= innerWidth')
    for key,value in [('spins','15'), ('goal','50'), ('mode','type'), ('pool','40'), ('musicVolume','25'), ('rate','lent')]:
        page.select_option(f'.prefs [data-k="{key}"]',value)
    switches = page.get_by_role('switch')
    assert switches.count() == 6
    for switch in switches.all():
        state = switch.is_checked()
        switch.click()
        assert switch.is_checked() != state
    for key in ['pres','pret','irA','fut']:
        page.click(f'.prefs [data-tense="{key}"]')
    assert page.locator('.prefs [aria-pressed=true]').count() == 1
    page.reload()
    page.wait_for_selector('.prefs')
    assert page.get_attribute('.prefs [data-tense=fut]', 'aria-pressed') == 'true'
    assert not page.get_by_role('switch', name='Micro automatique').is_checked()
    assert not page.get_by_role('switch',name='Effets sonores').is_checked()
    settings = page.evaluate("JSON.parse(localStorage.getItem('ruleta.v1')).settings")
    assert settings['spins']==15 and settings['goal']==50 and settings['mode']=='type'
    assert settings['pool']==40 and settings['musicVolume']==25 and settings['rate']=='lent'
    page.click('#tabs [data-v=home]')
    page.wait_for_selector('#btn-play')
    assert '15' in page.inner_text('#btn-play') and '50' in page.inner_text('#goal-txt')


def compact_navigation(page, url):
    page.set_viewport_size({'width':320, 'height':640})
    page.goto(url)
    page.wait_for_selector('#session-start')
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
            page.click('#more-paths summary')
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
    assert page.locator('.personal-tile').count()==2
    page.click('.lex-toggle')
    page.fill('#lex-query','Cali')
    assert '¡De una!' in page.inner_text('.lex-results')
    page.fill('#lex-query','')
    page.locator('.personal-tile').last.click()
    page.click('.lex-results summary')
    page.once('dialog',lambda dialog: dialog.accept())
    page.click('.note-remove')
    assert page.locator('.personal-tile').count()==1
    assert page.evaluate('document.body.scrollWidth <= innerWidth')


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
    page.click('.recall-launch')
    assert page.get_attribute('.recall progress','max')==str(min(count,5))
    page.click('.recall header button')
    page.click('.lex-filter')
    assert page.locator('.lex-results details').count()>=28
    page.click('.lex-toggle')
    page.fill('#lex-query','verbes')
    assert page.locator('.lex-results details').count()>=3
    count=page.locator('.lex-results details').count()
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
    assert page.locator('.lex-results details').count()==8
    page.click('.lex-back')
    page.wait_for_selector('#global-query')
    first('el jaguar')
    assert 'jaguar' in page.inner_text('.lex-results details[open]')
    page.click('.lex-back')
    page.wait_for_selector('#global-query')
    first('birds')
    assert page.locator('.lex-results details').count()==4
    page.click('.lex-back')
    page.wait_for_selector('#global-query')
    first('running')
    page.wait_for_selector('.free-launch')
    assert page.locator('.lex-results details').count() >= 59
    page.click('a[data-v=lexicon]')
    page.wait_for_selector('.lex-categories')
    assert page.locator('.lex-section').count()==7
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
    page.click('.lex-launch')
    page.wait_for_selector('.lex-quiz[open]')


def flow_mode(page, mode):
    page.select_option('.free-round select[data-flow-mode]', mode)
    page.wait_for_selector(f'.free-round section[data-task="{mode}"]')


def flow_phrase(page, pack='run'):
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
    page.goto(url)
    page.evaluate('navigator.serviceWorker.register("sw.js").then(()=>true)')
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    page.context.set_offline(True)
    page.reload()
    for pack, verb in [('run','buscar'), ('feel','sentir'), ('coffee','pedir')]:
        page.click(f'#free-topics [data-free="{pack}"]')
        flow_mode(page, 'gap')
        initial = flow_phrase(page, pack)
        page.click('.free-round .flow-book')
        assert page.locator('.free-book details').count() >= (59 if pack=='run' else 30)
        page.click('.free-book header button:not(.quick-gear)')
        assert flow_phrase(page, pack)['es'] == initial['es']

        # The filter should affect the next question, never the in-progress one.
        page.click('.free-round .quick-gear')
        page.select_option('#quick-settings [name=flowTense]', 'pret')
        page.select_option('#quick-settings [name=flowInf]', verb)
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
            page.wait_for_selector('.free-round .quiz-choices button')
            assert page.is_hidden('.round-summary')
        assert not page.evaluate('document.documentElement.scrollWidth>innerWidth')
        page.click('.free-round header button:not(.quick-gear)')

    # Only the five unaided recalls should make these exact cards Sprint-ready.
    page.click('#free-topics [data-free=run]')
    flow_mode(page, 'words')
    answers = page.evaluate("""async()=>Object.fromEntries(
        (await import('./js/free-data.js')).packs.find(p=>p.id==='run').items.map(x=>[x.fr,x.es]))""")
    studied = set()
    # Assisted choices can be repeated before the fifth distinct card.
    for _ in range(10):
        fr = page.inner_text('.free-round h2')
        studied.add(fr)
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
    page.goto(url+'#situations/gym')
    for turn in range(5):
        answer=page.evaluate("""async()=> (await import('./js/catalog.js')).places[3]
            .rounds[document.querySelector('.set-pick').value].items
            .find(i=>i.fr===document.querySelector('.ctx-prompt h2').textContent).es""")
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
    page.goto(url)
    page.click('#free-topics [data-free=run]')
    assert page.input_value('.free-round select[data-flow-mode]') == 'mix'
    page.wait_for_selector('.free-round section[data-task=words] .new-cue')
    for control in ['select[data-flow-mode]', '.flow-book', '.flow-sprint']:
        box = page.locator('.free-round ' + control).bounding_box()
        assert min(box['width'], box['height']) >= 44, (control, box)
    # Recognize a group, retrieve it, then use it in different sentences.
    words = {}
    for _ in range(4):
        fr = page.inner_text('.free-round h2')
        word = page.inner_text('.free-round .new-cue strong')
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
    page.click('#quick-settings .flow-profile summary')
    page.fill('#quick-settings [name=flowName]', 'Léa')
    page.fill('#quick-settings [name=flowCity]', 'Cali')
    page.click('#quick-settings header button')
    page.wait_for_selector('#quick-settings',state='detached')
    page.reload()
    page.click('#free-topics [data-free=run]')
    page.click('.free-round .quick-gear')
    assert page.input_value('#quick-settings [name=flowName]') == 'Léa'
    assert page.input_value('#quick-settings [name=flowCity]') == 'Cali'
    page.click('#quick-settings header button')
    page.wait_for_selector('#quick-settings',state='detached')
    flow_mode(page, 'talk')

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
    page.click('.exchange-self')
    assert any(text in page.inner_text(prompt) for text in ('cansada', 'seis minutos'))
    pace = page.inner_text('.exchange-intents button span').split('vamos ')[-1].rstrip('.')
    page.click('.exchange-intents button')
    choose_line('¿Nos vemos')
    assert 'el domingo' in page.inner_text(prompt)
    place = choose_line('Mejor nos vemos').removeprefix('Mejor nos vemos ').rstrip('.')
    reply = page.inner_text('.exchange-current .exchange-reply')
    assert 'el domingo' in reply and place in reply and pace.replace('tu ritmo','mi ritmo') in reply
    assert page.is_hidden('.round-summary')
    page.click('.exchange-next')
    page.wait_for_selector('.exchange[data-turn="1"] .exchange-input')
    assert page.is_visible(prompt)
    assert page.is_hidden('.exchange-earlier')
    assert page.evaluate("JSON.parse(localStorage.getItem('ruleta.v1')).flowSkills['talk|run'].self") == 1
    choose_line('Ese día no puedo')
    assert 'Qué día' in page.inner_text(prompt)
    page.click('.free-round header button:not(.quick-gear)')


def voice_phrases(page, url):
    mock_speech(page)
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
    page.wait_for_selector('#quick-settings .settings-highlight[data-group=voice]')
    page.click('#quick-settings header button')
    page.wait_for_selector('#quick-settings',state='detached')
    assert not page.evaluate('!!window.rec')
    assert page.inner_text('.free-round h2')==row['fr']
    page.click('.free-say .voice-input button')
    # A doubled letter is highlighted and saved only after confirmation.
    attempt=row['before']+row['answer'][0]+row['answer']+row['after']
    page.evaluate("a=>rec.onresult({results:[[{transcript:a}]]})",attempt)
    assert page.input_value('.free-say input')==attempt
    assert page.is_hidden('#repair-review')
    page.click('.free-say [type=submit]')
    page.wait_for_selector('.free-round .correction[data-status=close]')
    assert page.inner_text('.free-round .correction .target')==row['es']
    page.click('.free-round header button:not(.quick-gear)')
    page.click('#search-back')
    page.wait_for_selector('#repair-review')
    page.reload()
    page.click('#repair-review')
    page.wait_for_function('!!window.rec')
    assert '___' in page.inner_text('.recall h2')
    assert page.inner_text('.recall .repair-meaning')==row['fr']
    target=page.evaluate("JSON.parse(localStorage.getItem('ruleta.v1')).repairs[0].target")
    assert target==row['answer'].split()[0]
    page.evaluate("a=>rec.onresult({results:[[{transcript:a}]]})",target)
    page.wait_for_selector('.recall .quiz-panel')
    page.click('.recall header button:not(.quick-gear)')
    page.wait_for_selector('#repair-review',state='hidden')
    page.click('#more-paths summary')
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
    assert page.input_value('.flow-level')=='1'
    flow_mode(page,'recall')
    assert page.inner_text('.free-round h2')==answer['fr']
    page.fill('.free-say input',answer['es'])
    page.click('.free-say [type=submit]')
    page.wait_for_selector('.level-won')
    assert page.input_value('.flow-level')=='2'
    page.click('.free-round header button:not(.quick-gear)')
    page.wait_for_selector('.free-round',state='detached')
    assert 'Niveau 2' in page.get_attribute(home,'aria-description')
    assert not page.locator('.topic-level').count()
    page.reload()
    page.click(home)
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
    page.select_option('.flow-level','3')
    flow_mode(page,'talk')
    page.fill('.exchange-input','¿Quieres salir a correr el sábado?')
    page.click('.exchange-submit')
    page.click('.exchange-local summary')
    assert 'Neutre' in page.inner_text('.exchange-local')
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
    assert page.input_value('.flow-level')=='0'
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).topicProgress.run.earned")==1


def impulso(page, url):
    mock_speech(page)
    page.set_viewport_size({'width':360,'height':740})
    page.goto(url)
    page.wait_for_selector('#free-topics [data-free=run]')
    assert page.locator('#free-topics [data-free]').count()>=30
    page.click('#free-topics [data-free=theme-21]')
    page.click('.topic-mix')
    page.wait_for_selector('.free-round .new-cue')
    assert page.locator('.flow-mode option').count()==7
    page.click('.free-round .quick-gear')
    assert page.input_value('#quick-settings [data-k=advanceSeconds]')=='3'
    page.select_option('#quick-settings [name=flowPace]','2')
    page.click('#quick-settings header button')
    page.wait_for_selector('#quick-settings',state='detached')
    target=page.inner_text('.free-round .new-cue strong')
    options=page.locator('.free-round .quiz-choices button')
    wrong=next(c for c in options.all_inner_texts() if c!=target)
    page.locator('.free-round .quiz-choices').get_by_text(wrong, exact=True).click()
    assert page.inner_text('.choice-miss s')==wrong
    page.click('.advance-pause')
    page.wait_for_timeout(3100)
    assert page.is_visible('.choice-miss')
    page.click('.advance-pause')
    page.wait_for_selector('.free-round .quiz-choices button')
    page.click('.free-round header button:not(.quick-gear)')
    page.wait_for_selector('#btn-review')
    assert page.inner_text('#weak-n')=='1'
    page.click('#btn-review')
    page.click('#weak-words summary')
    assert page.inner_text('#weak-words li b')==target
    page.click('#weak-words button')
    page.fill('.recall input',target)
    page.click('.recall button[type=submit]')
    page.click('.recall header button:not(.quick-gear)')
    page.wait_for_selector('#weak-words', state='hidden')
    assert page.is_hidden('#btn-review2')
    page.goto(url+'#accueil')
    page.reload()
    page.wait_for_selector('#free-topics [data-free=theme-21]')
    assert page.locator('#free-topics [data-free]').first.get_attribute('data-free')=='theme-21'
    page.click('#free-topics [data-free=theme-21]')
    page.click('.topic-mix')
    page.click('.free-round .quick-gear')
    assert page.input_value('#quick-settings [name=flowPace]')=='2'
    page.select_option('#quick-settings [data-k=advanceSeconds]','0')
    page.click('#quick-settings header button')
    page.click('.free-round .flow-book')
    assert page.locator('.free-book summary').count()>=8
    page.click('.free-book header button:not(.quick-gear)')
    flow_mode(page,'words')
    page.locator('.free-round .quiz-choices button').first.click()
    assert page.is_hidden('.advance-pause')
    page.click('.free-round header button:not(.quick-gear)')
    page.goto(url+'#situations/gym')
    page.click('[data-mode=phrases]')
    page.select_option('.tense-pick','irA')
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
    assert page.locator('#free-topics .topic-strip h3').count()==8
    page.click('#free-topics [data-free=theme-7]')
    page.select_option('.topic-hub [data-verb-filter=ending]','-IR')
    page.select_option('.topic-hub [data-verb-filter=pattern]','irregular')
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
    assert page.input_value('.topic-hub [data-verb-filter=ending]')=='-IR'
    assert page.locator('.topic-word summary b').all_text_contents()==subset
    page.reload()
    page.click('a[data-v=lexicon]')
    page.click('.lex-section[data-section="6"]')
    page.click('.lex-topic[data-group="7"]')
    assert page.locator('.lex-results .word-known[aria-pressed=true]').count()==1
    page.select_option('#v-lexicon [data-verb-filter=ending]','-ER')
    page.select_option('#v-lexicon [data-verb-filter=pattern]','irregular')
    page.select_option('#v-lexicon [data-verb-filter=tense]','fut')
    verbs=page.locator('.lex-results summary b').all_text_contents()
    assert 'tener' in verbs and 'comer' not in verbs and all(v.endswith('er') for v in verbs)
    page.locator('.lex-results summary .verb-button').first.click()
    page.wait_for_selector('dialog[data-tense=fut]')
    for index in [16,18]:
        page.goto(url)
        page.click(f'#free-topics [data-free=theme-{index}]')
        page.click('.topic-phrases')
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
    page.wait_for_selector('.exchange-input')
    before=page.evaluate("JSON.parse(localStorage['ruleta.v1']).xp")
    page.fill('.exchange-input','Me tengo que ir, gracias.')
    page.click('.exchange-submit')
    page.wait_for_selector('.exchange-goodbye')
    page.click('.exchange-leave-next')
    page.wait_for_selector('.exchange-input')
    assert before==page.evaluate("JSON.parse(localStorage['ruleta.v1']).xp")
    assert page.evaluate("!JSON.parse(localStorage['ruleta.v1']).flowSkills?.['talk|theme-18']")
    for turn in range(5):
        if page.is_visible('.exchange-next'): break
        page.click('.exchange-choices-toggle')
        page.locator('.exchange-options button').first.click()
    page.click('.exchange-next')
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).flowSkills['talk|theme-18'].help===1")
    page.click('.exchange-leave')
    page.locator('.exchange-farewells button').first.click()
    page.click('.exchange-leave-end')
    page.wait_for_selector('.free-round',state='detached')
    page.goto(url+'#accueil')
    page.click('#free-topics [data-free=theme-17]')
    page.click('.topic-talk')
    page.select_option('.flow-level','3')
    page.wait_for_selector('.exchange-input')
    page.click('.exchange-choices-toggle')
    assert page.locator('.exchange-options button').count()>=2
    assert page.locator('.free-round').evaluate('el=>el.scrollWidth<=el.clientWidth')


def brujula(page,url):
    page.goto(url)
    page.click('#app-search')
    page.fill('#global-query','birds')
    page.locator('.find-result').first.click()
    page.wait_for_selector('.free-launch')
    assert page.locator('.lex-results summary').count()==4
    assert page.locator('.lex-results .word-gender[data-gender=m]').count()==4
    page.click('.free-launch')
    page.wait_for_selector('.topic-talk')
    assert page.locator('.topic-hub').evaluate('el=>el.scrollWidth<=el.clientWidth')
    page.click('.topic-talk')
    page.fill('.exchange-input','Mi respuesta')
    page.click('.free-round .lookup-open')
    page.fill('#word-lookup input','treadmill')
    page.wait_for_selector('#word-lookup .word-origin')
    assert 'caminar' in page.inner_text('#word-lookup')
    page.click('#word-lookup .lookup-head button')
    assert page.input_value('.exchange-input')=='Mi respuesta'
    page.select_option('.free-round .flow-mode','words')
    assert page.locator('.free-round .quiz-choices button').count()==2
    page.click('.free-round .flow-book')
    page.click('.free-book .book-parent')
    page.wait_for_selector('.topic-hub')
    assert page.locator('.topic-hub .topic-word').count()==6
    page.click('.topic-hub header [aria-label=Fermer]')
    page.wait_for_selector('.topic-hub',state='detached')
    page.locator('.topic-children button').get_by_text('Insectes').click()
    page.click('.free-launch')
    page.click('.topic-phrases')
    page.wait_for_selector('.free-say input')
    assert 'papillon' in page.inner_text('.free-round')
    page.click('.free-round header [aria-label^=Fermer]')
    page.goto(url+'#accueil')
    page.click('#app-search')
    page.fill('#global-query','conversation durée')
    page.locator('.find-result').first.click()
    page.wait_for_selector('.exchange-input')
    page.click('.exchange-choices-toggle')
    assert page.locator('.exchange-options button').count()==2


def agil(page,url):
    mock_speech(page)
    page.goto(url+'#situations/gym')
    page.wait_for_selector('.set-pick')
    # Use a stable reviewed set. The order of its five cards is random.
    page.select_option('.set-pick',label='Repérer le matériel')
    page.wait_for_function('!!window.rec')
    target=page.inner_text('.ctx-prompt .new-cue strong')
    page.evaluate("""target=>{
      const part=(text,isFinal)=>Object.assign([{transcript:text}],{isFinal});
      const [first,...rest]=target.split(' ');
      window.gymRec=rec;
      window.firstPart=part(first,true);
      rec.onresult({results:[firstPart,part(rest.join(' '),false)]});
    }""",target)
    page.wait_for_timeout(850)
    assert page.is_visible('.ctx-prompt .new-cue')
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
    assert target!=page.inner_text('.ctx-prompt .new-cue strong')
    page.wait_for_function('!!window.rec')
    assert page.evaluate('rec!==gymRec')
    # A tap still gets the usual time to read the example.
    page.locator('.ctx-choices').get_by_text(page.inner_text('.ctx-prompt .new-cue strong'),exact=True).click()
    page.wait_for_selector('.ctx-go.advance-next')
    assert not page.get_attribute('.ctx-go','data-advance')
    page.goto(url+'#accueil')
    page.click('#free-topics [data-free=theme-21]')
    page.click('.topic-mix')
    page.wait_for_function('!!window.rec')
    word=page.inner_text('.free-round .new-cue strong')
    page.evaluate("w=>rec.onresult({results:[Object.assign([{transcript:w}],{isFinal:true})]})",word)
    page.wait_for_function("w=>document.querySelector('.free-round .new-cue strong')?.innerText!==w && !!document.querySelector('.free-round .new-cue')",arg=word,timeout=2600)
    page.click('.free-round .quick-gear')
    page.select_option('#quick-settings [data-k=advanceSeconds]','0')
    page.click('#quick-settings header button')
    page.wait_for_selector('#quick-settings',state='detached')
    if not page.evaluate('!!window.rec'):
        page.click('.free-round .voice-input button')
    page.wait_for_function('!!window.rec')
    word=page.inner_text('.free-round .new-cue strong')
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
    page.click('.topic-mix')
    page.wait_for_function('!!window.rec')
    for turn in range(2):
        word=page.inner_text('.free-round .new-cue strong')
        page.evaluate("""w=>{
          voicesPlayed.length=0;
          rec.onresult({results:[Object.assign([{transcript:w}],{isFinal:true})]});
        }""",word)
        if turn==0:
            page.wait_for_function('voicesPlayed.some(v=>v.seconds>.8 && !v.active)')
            assert page.is_visible('.free-round .cheer')
            assert page.is_visible('.free-round .quiz-panel')
        page.wait_for_function("w=>document.querySelector('.free-round .new-cue strong')?.innerText!==w && !!window.rec",
                               arg=word,timeout=2600 if turn==0 else 1000)


def seleccion(page,url):
    page.goto(url+'#accueil')
    page.click('#my-words')
    page.click('.my-words .lookup-open')
    page.fill('#word-lookup input','correr')
    page.click('#word-lookup button[aria-label="Je connais · correr"]')
    page.click('#word-lookup .lookup-head button')
    page.wait_for_function("document.querySelector('.words-total strong').textContent==='1 mot'")
    assert 'correr' in page.inner_text('.words-list')
    page.click('.words-list .word-known')
    page.click('.words-toggle')
    page.select_option('.words-tools [aria-label=Type]',value='Nom')
    page.select_option('.words-tools [aria-label=Thème]',value='Musculation')
    page.click('.words-toggle')
    assert '5' in page.inner_text('.words-quick')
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
    page.click('#my-words')
    page.click('.words-toggle')
    page.select_option('.words-tools [aria-label=Progression]',value='known')
    assert first in page.inner_text('.words-list')
    assert page.inner_text('.words-total strong')=='1 mot'
    page.click('.words-active button')
    page.select_option('.words-tools [aria-label=Type]',value='Verbe')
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
    page.click('#app-search')
    page.fill('#global-query','¿Cómo la pasaste?')
    page.locator('.find-result').first.click()
    page.wait_for_selector('.verb-exchange')
    assert '¿Cómo la pasaste?' in page.inner_text('.verb-sample')
    page.click('.verb-exchange button')
    assert 'La pasé muy bien.' in page.inner_text('.verb-sample')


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
    assert page.inner_text('.recall h2')=='Quiero un ___, por favor.'
    # capture cue
    page.fill('.recall input','Quiero un tinto, por favor')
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
    assert page.inner_text('.recall h2')=='la machine'
    page.fill('.recall input','la maquina')
    page.press('.recall input','Enter')
    page.click('.recall header [aria-label=Fermer]')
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
    page.click('.topic-talk')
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
    page.click('#memory-open')
    page.get_by_role('button',name='Dialogue',exact=True).click()
    page.wait_for_selector('.free-round .exchange-input')
    assert page.evaluate("JSON.parse(localStorage['ruleta.v1']).settings.memorySequence") == 1
    page.click('.free-round header [aria-label=Fermer]')
    page.click('#app-search')
    for term in ['conversation famille','conversation quartier']:
        page.fill('#global-query',term)
        page.locator('.find-result').first.click()
        page.wait_for_selector('.free-round .exchange-input')
        assert 'présent' in page.inner_text('.free-round').lower()
        page.click('.free-round header [aria-label=Fermer]')


def venue_forms(page,url):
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
    page.wait_for_selector('#my-words')
    assert page.inner_text('#memory-size')=='5 mots'
    page.click('#my-words')
    assert page.inner_text('.words-total strong')=='7 mots'
    assert page.locator('.words-list [data-band="4"]').count()==2
    assert page.evaluate("document.querySelector('.my-words').scrollWidth<=document.querySelector('.my-words').clientWidth")
    page.click('.words-toggle')
    page.select_option('.words-tools [aria-label=Progression]',value='0')
    assert 'la máquina' in page.inner_text('.words-list')
    assert not page.is_visible('.words-sprint')
    page.click('[aria-label="Pratiquer ces mots"]')
    assert page.inner_text('.free-round h2')=='la machine'
    page.click('.free-round header [aria-label=Fermer]')
    page.click('#my-words')
    page.click('.words-toggle')
    page.select_option('.words-tools [aria-label=Collection]',value='personal')
    page.click('.words-list summary b')
    page.wait_for_selector('.words-list [data-band="1"]')
    page.click('.my-words header [aria-label=Fermer]')
    page.wait_for_function("document.querySelector('#memory-size').textContent==='6 mots'")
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
    page.click('.words-sprint')
    page.wait_for_selector('.sprint-continuous')


def memoria(page,url):
    page.goto(url+'#accueil')
    page.click('#memory-play')
    page.wait_for_selector('.free-round .new-cue')
    page.click('.free-round header [aria-label=Fermer]')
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
    page.wait_for_selector('#memory-open')
    assert page.inner_text('#memory-size')=='4 mots'
    page.click('#memory-play')
    assert page.inner_text('.free-round h2')=='la machine'
    assert page.inner_text('.free-round .quiz-label').lower()=='mots'
    page.locator('.free-round .quiz-choices').get_by_text('la máquina',exact=True).click()
    flow_mode(page,'full')
    page.wait_for_selector('.free-say')
    page.click('.free-round header [aria-label=Fermer]')
    page.click('#app-search')
    page.fill('#global-query','mémoire')
    page.locator('.find-result').first.click()
    assert page.locator('.memory-sheet details').count()==4
    page.click('.memory-groups [data-band="0"]')
    assert page.locator('.free-round .quiz-choices button').count()==4
    flow_mode(page,'recall')
    page.fill('.free-say input','la máquina')
    page.press('.free-say input','Enter')
    page.wait_for_selector('.free-round .quiz-panel')
    page.click('.free-round header [aria-label=Fermer]')
    page.goto(url+'#accueil')
    page.click('#memory-open')
    page.get_by_role('button',name='Mots + rappel',exact=True).click()
    page.wait_for_selector('.free-round .flow-compose[aria-pressed=true]')
    assert page.locator('.flow-pace').is_hidden()
    page.click('.free-round header [aria-label=Fermer]')
    page.click('#memory-open')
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
    page.select_option('.topic-hub .flow-level','0')
    page.click('.topic-mix')
    assert 'Alors, ça roule ?' in page.text_content('.free-round section h2'), page.inner_text('.free-round')[:600]
    page.click('.free-round header button:not(.quick-gear)')
    page.click('#tabs [data-v=settings]')
    page.select_option('[data-k=pool]','mine')
    page.reload()
    assert page.input_value('[data-k=pool]')=='mine'
    page.click('#tabs [data-v=home]')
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
    page.select_option('.topic-hub .flow-level','0')
    assert 'jirafa' in page.inner_text('.topic-hub')
    page.click('.topic-hub header [aria-label=Fermer]')
    page.click('.lex-back')
    page.wait_for_selector('#global-query')
    page.fill('#global-query','verbes')
    page.locator('.find-result').filter(has_text='Les verbes de A à Z').first.click()
    words=page.locator('.lex-results summary b').all_text_contents()
    assert 'hervir' in words and 'beber' in words and words.index('beber')<words.index('hervir')
    page.select_option('#v-lexicon [data-verb-filter=ending]','-IR')
    assert 'hervir' in page.inner_text('.lex-results') and 'beber' not in page.inner_text('.lex-results')


def foco(page,url):
    page.goto(url)
    page.wait_for_selector('#memory-open')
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
    page.wait_for_selector('#memory-open')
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
    assert page.inner_text('.review-phrases')=='Phrases à revoir · 1'
    page.click('.review-phrases')
    assert page.inner_text('.repair-meaning')==row['fr']
    page.fill('.recall input',row['target'])
    page.press('.recall input','Enter')
    page.click('.recall header button')
    page.wait_for_selector('.review-phrases',state='detached')
    assert state()['repairs']==before['repairs']


def supporting_words(page,url):
    for mode in ['recall','placement','free']:
        page.goto(url)
        page.evaluate('localStorage.clear()')
        page.wait_for_selector('#memory-open')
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
          return JSON.stringify(st.wordReview)===window.before && st.repairs.length===1 && st.repairs[0].target==='entrada' && !!st.repairs[0].fr
        }""")
        if mode!='free':
            page.click('dialog[open] .quiz-next')
            assert 'Phrases à revoir' in page.inner_text('dialog[open]')
            page.click('.review-phrases')
            assert 'entrada' not in page.inner_text('dialog.recall[open] h2')
            assert page.inner_text('.repair-meaning')


def path_bridge(page,url):
    page.goto(url)
    page.wait_for_selector('#session-start')
    page.evaluate('''async()=>{
      const {load,save}=await import('./js/store.js');
      const st=load();
      Object.assign(st.settings,{spins:5,autoMic:false,autoplay:false,advanceSeconds:0});
      save(st);
    }''')
    page.reload()
    page.click('[data-free=run]')
    flow_mode(page,'gap')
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
    assert 'Course à pied' in page.inner_text('#next-step')


def pista(page,url):
    page.set_viewport_size({'width':360,'height':780})
    page.goto(url)
    page.wait_for_selector('#session-start')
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
    flow_mode(page,'full')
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
    page.wait_for_selector('#session-start')
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const st=load();
      Object.assign(st.settings,{autoMic:false,autoplay:false,advanceSeconds:0,sound:false,spins:5});
      save(st);
    }""")
    page.reload()
    page.click('[data-free=run]')
    flow_mode(page,'words')
    for _ in range(5):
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
    page.wait_for_selector('.recall input')


def hilo(page,url):
    page.set_viewport_size({'width':360,'height':780})
    page.goto(url)
    page.wait_for_selector('#session-start')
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
    page.wait_for_selector('#session-start')
    page.click('#speaking')
    assert 'Se présenter' in page.inner_text('.cali-start')
    page.click('.cali-start')
    page.wait_for_selector('.cali input')
    page.click('.cali header [aria-label=Fermer]')
    page.wait_for_selector('.cali',state='detached')
    page.click('#speech-shelf header [aria-label=Fermer]')
    page.click('[data-free=run]')
    flow_mode(page,'words')
    page.locator('.free-round .quiz-choices button').first.click()
    page.wait_for_selector('.free-round .quiz-panel')
    page.click('.free-round header [aria-label=Fermer]')
    page.wait_for_selector('.free-round',state='detached')
    assert 'Course à pied' in page.inner_text('#next-step')
    page.click('[data-free=feel]')
    page.click('.free-round header [aria-label=Fermer]')
    page.wait_for_selector('.free-round',state='detached')
    assert 'Course à pied' in page.inner_text('#next-step')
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
    page.wait_for_selector('#next-step img[src]')
    assert 'Course à pied' in page.inner_text('#next-step')
    for width in [320,360,412]:
        page.set_viewport_size({'width':width,'height':780})
        assert page.evaluate("document.body.scrollWidth<=innerWidth")
    page.click('#next-step')
    assert page.inner_text('.free-round h2')==target
    assert 'rappel' in page.inner_text('.free-round .quiz-label').lower()
    assert page.input_value('.free-round select[data-flow-mode]')=='words'
    page.click('.free-round header [aria-label=Fermer]')
    page.click('#rules-open')
    page.click('[data-group="context"]')
    page.get_by_role('button',name='Voir les choix',exact=True).click()
    page.locator('.rule-room .quiz-choices button').first.click()
    page.wait_for_selector('.rule-room .rule-result')
    page.click('.rule-room header [aria-label=Fermer]')
    page.wait_for_selector('.rule-room',state='detached')
    assert 'Choisir en contexte' in page.inner_text('#next-step')
    page.click('#next-step')
    page.wait_for_selector('.rule-room .rule-form input')


def rumbo(page,url):
    page.set_viewport_size({'width':360,'height':780})
    page.goto(url+'#reglages')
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
    assert page.inner_text('.free-round .flow-progress b')=='0 / 15'
    assert page.locator('.flow-compose').get_attribute('aria-pressed')=='true'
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
    page.wait_for_selector('.recall input')
    page.click('.recall header [aria-label=Fermer]')
    page.wait_for_selector('.free-round .quiz-choices')
    page.click('.free-round header [aria-label=Fermer]')
    for loop in range(2):
        page.reload()
        page.click('#my-words')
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
    page.wait_for_selector('#memory-open')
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
    page.click('#memory-open')
    assert page.locator('.memory-discover button').all_text_contents()==['+ 5 mots','+ 10 mots']
    page.click('.memory-discover button:first-child')
    page.wait_for_selector('.free-round .new-cue')
    assert page.locator('.free-round .flow-compose').get_attribute('aria-pressed')=='true'
    page.click('.free-round header [aria-label=Fermer]')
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

    page.click('#rules-open')
    page.click('.rule-family[data-group=context]')
    assert page.locator('.rule-progress').get_attribute('max')=='8'
    page.click('.rule-room header [aria-label=Fermer]')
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
    page.select_option('.flow-mode','gap')
    assert page.locator('.flow-pace').is_hidden()


def claves(page,url):
    page.goto(url)
    page.evaluate("""localStorage.setItem('ruleta.v1',JSON.stringify({settings:{
        autoMic:false,autoplay:false,advanceSeconds:0}}))""")
    page.reload()
    page.click('#rules-open')
    modal=page.locator('.rule-room')
    assert modal.locator('.rule-family').count()==2
    for rule in ['mente','cion','estar']:
        modal.locator('.rule-book').click()
        assert modal.locator('[data-lesson]').count()>=5
        modal.locator('[data-lesson='+rule+']').click()
        modal.locator('.rule-start').click()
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
    modal.locator('.rule-mix').click()
    modal.locator('.rule-tools button').first.click()
    modal.locator('.rule-pass').click()
    assert modal.locator('.rule-result.retry').count()==1
    page.reload()
    page.click('#rules-open')
    assert modal.locator('.rule-vocab').count()==1
    modal.locator('.rule-vocab').click()
    page.wait_for_selector('.free-round .flow-compose[aria-pressed=true]')
    page.click('.free-round header [aria-label=Fermer]')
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
    page.wait_for_selector('#session-start progress')
    assert 'Trouver une table' in page.inner_text('#session-start')


def rumba(page,url):
    page.set_viewport_size({'width':390,'height':844})
    page.goto(url)
    page.wait_for_selector('#session-start')
    page.evaluate("""async()=>{
      const {load,save}=await import('./js/store.js');
      const st=load();
      Object.assign(st.settings,{autoMic:false,advanceSeconds:0,autoplay:false,sound:false});
      save(st);
    }""")
    page.reload()
    page.click('#session-start')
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
                page.wait_for_selector('#session-start progress')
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
    page.locator('.guided-session').get_by_text('Terminer',exact=True).click()
    page.wait_for_selector('#session-start:has-text("Un café à deux")')
    page.click('#session-pick')
    page.locator('.session-option').nth(2).click()
    page.click('.fast-forward')
    assert current()['cursor']==4 and current()['xp']==147
    page.fill('.guided-session input','¡Qué alivio!')
    page.press('.guided-session input','Enter')
    page.wait_for_selector('.guided-session .free-line.correct')
    assert current()['results']==['ssssr']
    close()
    page.click('#session-start')
    assert current()['cursor']==5
    close()
    page.click('#music-sprint')
    page.wait_for_selector('.sprint-lengths')


def vuelta(page,url):
    page.set_viewport_size({'width':360,'height':780})
    page.goto(url)
    page.wait_for_selector('#session-start')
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
    page.click('#session-pick')
    assert page.locator('.session-scene').count()==9
    page.get_by_role('button',name='Trouver une table').click()
    page.click('.session-begin')
    close()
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
    page.click('#session-review')
    assert current()[2]!=es
    close()
    page.click('#session-review')
    answer(current()[2])
    page.click('.guided-session .quiz-next')
    page.wait_for_selector('#session-review',state='hidden')
    assert saved()['dayCount']==4 and saved()['xp']==17 and session()['returns']['2']['done']
    page.click('#session-start')
    page.wait_for_selector('.guided-session input')
    assert session()['stage']==0 and session()['cursor']==0
    assert session()['results']==['','','ssssssssrr']


def main():
    with ThreadingHTTPServer(('127.0.0.1',0), QuietHandler) as server, sync_playwright() as p:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = p.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
        for check in [claves, vuelta, rumba, session_search, puentes, cadencia, rumbo, seguir, pista, advice_round, hilo, path_bridge, foco, supporting_words, rituales, seleccion, pistas, exercise_dialogue, shared_talk, venue_forms, palabras, memoria, rotacion, familias, sonidos, agil, brujula, encuentro, mosaico, impulso, progression, voice_phrases, free_practice, continuous_modes, relief_map, course_jumps, minimal_settings, compact_navigation, notebook, category_search, dialogue_lookup, search_navigation, practice, adventure, sprint, recall]:
            page = browser.new_page(viewport={'width':412,'height':915}, is_mobile=True,
                                    has_touch=True, reduced_motion='reduce')
            page.set_default_timeout(11000)
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            check(page, f'http://127.0.0.1:{server.server_port}/')
            assert not errors, errors
            print(check.__name__, 'OK')
            page.close()
        browser.close()
        server.shutdown()


if __name__ == '__main__':
    main()
