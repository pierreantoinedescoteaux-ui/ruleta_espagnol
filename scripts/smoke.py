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
    page.click('#btn-course')
    page.click('#course-gate footer button')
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
    page.click('#places a:last-child')
    page.click('.context-level button:last-child')
    page.click('.context-drill')
    page.fill('#variant','test')
    page.click('.context-form button')
    page.wait_for_selector('.context-result')


def sprint(page, url):
    page.add_init_script("""window.SpeechRecognition=class {
        start(){window.rec=this} abort(){window.rec=null}
    }""")
    page.goto(url+'#situations/cafe')
    page.click('.context-modes button:last-child')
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
    page.click('.context-time button:nth-child(4)')
    assert 'Je m’entraînerai' in page.inner_text('.context-fr')
    page.click('.find-words')
    page.locator('.context-words summary').first.click()
    page.locator('.context-words .save-word').first.click()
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


def main():
    with ThreadingHTTPServer(('127.0.0.1',0), QuietHandler) as server, sync_playwright() as p:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = p.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
        for check in [adventure, sprint, recall]:
            page = browser.new_page(viewport={'width':412,'height':915}, is_mobile=True,
                                    has_touch=True, reduced_motion='reduce')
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
