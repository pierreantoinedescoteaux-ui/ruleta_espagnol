"""Test the optional local demo with synthetic answers and an intercepted origin."""
import json
import shutil
import subprocess
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
with tempfile.TemporaryDirectory() as d, sync_playwright() as pw:
    demo = Path(d) / 'flag.html'
    subprocess.run(['node',str(root/'flag-demo.mjs'),str(demo)],check=True)
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    for width in [320,412]:
        page=browser.new_page(viewport={'width':width,'height':866},accept_downloads=True)
        errors, remote = [], []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.set_default_timeout(5000)
        url='https://demo.invalid/lesson'
        def handle(r):
            if r.request.url == url:
                r.fulfill(body=demo.read_text(),content_type='text/html')
            else:
                remote.append(r.request.url)
                r.abort()
        page.route('**/*',handle)
        page.goto(url)
        def check():
            assert not errors and not remote, (errors,remote)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert page.locator('button.report').evaluate_all('(xs)=>xs.length>0 && xs.every(x=>x.offsetWidth>=44 && x.offsetHeight>=44)')
        check()
        flags=page.locator('.report')
        flags.nth(2).click()
        assert page.locator('#report-count').inner_text()=='1'
        page.reload()
        assert flags.nth(2).get_attribute('aria-pressed')=='true'
        flags.nth(2).click()
        assert page.locator('#report-count').inner_text()=='0'
        page.locator('#switch').click()
        check()
        page.fill('textarea','PRIVATE_TEST_REPLY')
        page.locator('#help').click()
        es=page.locator('.box b').inner_text()
        fr=page.locator('#card p').first.inner_text()
        before=page.evaluate('JSON.stringify(state)')
        flags.first.click()
        assert page.evaluate('JSON.stringify(state)')==before
        assert page.input_value('textarea')=='PRIVATE_TEST_REPLY'
        page.locator('#submit').click()
        check()
        page.locator('#next').click()
        assert flags.first.get_attribute('aria-pressed')=='false'
        page.locator('#retours summary').click()
        with page.expect_download() as dl:
            page.locator('#export-reports').click()
        raw=dl.value.path().read_text()
        assert 'PRIVATE_TEST_REPLY' not in raw
        [item]=json.loads(raw)
        assert es in item['source'] and fr in item['source'] and item['model']==es, item
        page.locator('#reports button').first.click()
        page.reload()
        assert page.locator('#report-count').inner_text()=='0'
        check()
        page.close()
        print(width, 'tap, undo, reload, export, remove, draft privacy and isolated state passed')
    page=browser.new_page(offline=True)
    page.set_content(demo.read_text())
    page.locator('.report').nth(1).click()
    assert page.locator('#report-count').inner_text()=='1'
    assert page.locator('#save-warning').inner_text()
    browser.close()
    print('Blocked storage keeps an in-memory report with an export warning')
