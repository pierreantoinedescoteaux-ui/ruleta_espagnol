"""Optional offline phone check with Python Playwright and installed Chromium."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    for width in [412, 320]:
        page = browser.new_page(viewport={'width':width, 'height':915}, offline=True)
        errors, external = [], []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('request', lambda r: external.append(r.url) if not r.url.startswith('file:') else None)
        page.set_default_timeout(3000)
        page.set_content(Path(__file__).with_name('demo.html').read_text(encoding='utf8'))

        def check():
            assert not errors and not external, (errors, external)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            assert page.locator('button:visible').evaluate_all('(bs)=>bs.every(b=>b.offsetHeight>=44)')

        def click(selector):
            check()
            page.locator(selector).click()

        def choose(text):
            check()
            page.get_by_role('button',name=text,exact=True).click()
            click('#next')

        click('#next')
        choose('te')
        choose('nos')
        page.fill('textarea','Si llueve,')
        click('#switch')
        cues = set()
        for n in range(6):
            if n and n % 2 == 0:
                click('#next')
            cues.add(page.locator('article p').first.inner_text())
            click('#help')
            page.fill('textarea',page.locator('.box b').inner_text())
            click('#submit')
            assert 'modèle' in page.locator('.feedback').inner_text()
            click('#next')
        assert len(cues)==6 and 'Fin de la série' in page.locator('article').inner_text()
        click('#next')
        assert page.input_value('textarea')=='Si llueve,'
        page.fill('textarea','Si llueve, voy a ponerme el vestido blanco.')
        click('#submit')
        assert 'correspondent' in page.locator('.feedback').inner_text()
        click('#next')
        assert page.locator('.partner').inner_text()=='¿Qué vas a ponerte?'
        page.fill('textarea','Las botas.')
        click('#submit')
        assert 'trancher' in page.locator('.feedback').inner_text()
        click('#next')
        click('#next')
        for word in ('gustan','gustó','gusta','gustaron'):
            choose(word)
        assert 'jour 4' in page.locator('.tag').inner_text().lower()
        for i in range(5):
            if i==2:
                click('#next')
            click('#help')
            page.fill('textarea',page.locator('.box b').inner_text())
            click('#submit')
            click('#next')
        assert 'Parcours terminé' in page.locator('article').inner_text()
        click('#reset')
        assert 'Poser ou' in page.locator('article').inner_text()
        check()
        print(width, 'px · guided, manual, empty, draft, help, delayed and reset OK')
        page.close()
    browser.close()
