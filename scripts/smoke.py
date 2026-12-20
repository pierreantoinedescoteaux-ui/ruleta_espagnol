"""Optional mobile QA. Run from the repo root with Playwright and Chromium."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def adventure(page, url):
    page.add_init_script("""window.calls=0;
        window.SpeechRecognition=class {
            start(){calls++;setTimeout(()=>this.onerror({error:'not-allowed'}),5)}
            abort(){}
        }""")
    page.goto(url)
    page.wait_for_selector('#btn-course')
    page.evaluate("""localStorage.setItem("ruleta.v1",JSON.stringify({
        xp:237,course:3,saved:["hola"],cafeBest:4,
        settings:{autoplay:false,sessionMusic:true,autoMic:true}}))""")
    page.reload()
    page.click('#course-book')
    page.click('#course-gate .verb-next')
    assert page.get_attribute('#course-gate', 'data-tense') == 'pret'
    page.click('#course-gate header button')
    page.click('#btn-course')
    page.wait_for_function('document.querySelector("#mic").innerText.includes("refusé")')
    page.click('#input-swap')
    for turn in range(5):
        page.wait_for_selector('#r-subj.land')
        # The Node suites check linguistic accuracy independently of this UI check.
        answer = page.evaluate("""async()=>{
            const {conjugate}=await import('./js/conjugate.js');
            const {VERBS,SUBJECTS}=await import('./js/verbs.js');
            const name=sel=>document.querySelector(sel+' b').textContent;
            const v=VERBS.find(v=>v.inf===name('#r-verb'));
            return conjugate(v,'pres')[SUBJECTS.find(x=>x.s===name('#r-subj')).f]
        }""")
        page.fill('#answer', answer if turn else 'oops')
        page.click('#type-ask [type=submit]')
        page.wait_for_selector('#continue')
        assert ('ok' in page.locator('#verdict').get_attribute('class')) == (turn > 0)
        page.click('#continue')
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
    page.click('a[href="#plaza"]')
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
    page.click('[data-step="1"]')
    assert not page.locator('#course-gate footer button').count()
    page.click('#course-gate header button')
    page.click('[data-book="0"]')
    page.click('#course-gate header button')
    page.click('[data-step="0"]')
    page.wait_for_selector('#r-subj.land')


def sprint(page, url):
    page.add_init_script("""window.SpeechRecognition=class {
        start(){window.rec=this} abort(){window.rec=null}
    }""")
    page.goto(url+'#situations/cafe')
    page.click('[data-mode=sprint]')
    page.click('.sprint .quiz-next')
    page.click('.sprint-bar button:last-child')
    page.click('.sprint-resume')
    for turn in range(5):
        answer = page.evaluate("""async()=> (await import('./js/cafe-data.js'))
            .cafe.items.find(c=>c.fr===document.querySelector('.sprint h2').textContent).es""")
        if turn == 0:
            page.click('.sprint .voice-input button')
            page.evaluate("a=>rec.onresult({results:[[{transcript:a}]]})",answer)
        else:
            page.locator('.sprint .quiz-choices').get_by_text(answer, exact=True).click()
        page.wait_for_selector('.sprint .quiz-panel')
        assert page.locator('.sprint-band .on').count() == min(turn+1,4)
        page.click('.sprint .quiz-next')
    assert '5 / 5' in page.inner_text('.sprint h2')
    rows = page.evaluate('Object.values(JSON.parse(localStorage.getItem("ruleta.v1")).wordReview)')
    assert len(rows) == 5 and all(row['level'] == 0 and not row['missed'] for row in rows)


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
    page.click('.recall .voice-input button')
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
    page.click('.recall .voice-input button')
    page.evaluate("rec.onresult({results:[[{transcript:'El gimnasio.'}]]})")
    page.click('.recall .quiz-next')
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


def relief_map(page, url):
    page.goto(url + '#carte')
    page.wait_for_selector('.city-label')
    page.evaluate('Promise.all([...document.querySelectorAll("#v-map img")].map(img=>img.decode()))')
    assert page.locator('[data-city]').count() == 6
    assert page.locator('[data-step]').count() == 24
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
    assert switches.count() == 5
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
    assert page.get_by_role('switch', name='Micro automatique').is_checked()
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
    page.wait_for_selector('#quick-place')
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
    assert page.locator('.lex-results details').count()==3
    page.click('.recall-launch')
    assert page.get_attribute('.recall progress','max')=='3'
    page.click('.recall header button')
    page.click('.lex-filter')
    assert page.locator('.lex-results details').count()==8
    page.click('.lex-toggle')
    page.fill('#lex-query','verbes')
    assert page.locator('.lex-results details').count()==3
    page.click('.recall-launch')
    assert page.get_attribute('.recall progress','max')=='3'
    page.click('.recall header button')
    page.fill('#lex-query','')
    assert page.locator('.lex-results details').count()==8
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
    assert page.locator('.lex-topic').count()==6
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
    assert page.input_value('.set-pick')=='3'
    page.click('a[data-v=lexicon]')
    page.wait_for_selector('.lex-categories')
    assert page.locator('.lex-section').count()==6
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


def main():
    with ThreadingHTTPServer(('127.0.0.1',0), QuietHandler) as server, sync_playwright() as p:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = p.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
        for check in [relief_map, minimal_settings, compact_navigation, notebook, category_search, dialogue_lookup, search_navigation, practice, adventure, sprint, recall]:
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
