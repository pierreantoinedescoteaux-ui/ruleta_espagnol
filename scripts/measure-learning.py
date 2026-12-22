"""Measure local navigation and deferred modules in clean mobile-sized Chromium profiles."""
from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse
from shutil import which
from statistics import median
from threading import Thread
from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def sample(browser,folder):
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(folder))) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        tab = browser.new_page(viewport={'width':360,'height':740},is_mobile=True,has_touch=True,
                               service_workers='block',reduced_motion='reduce')
        tab.set_default_timeout(9000)
        requested=set()
        def collect(request):
            path=urlparse(request.url).path
            if path.endswith('.js'):
                requested.add(path.lstrip('/'))
        tab.on('request', collect)
        tab.goto(f'http://127.0.0.1:{server.server_port}/')
        tab.wait_for_function("document.querySelector('#st-xp').textContent.length>0")
        tab.evaluate("document.fonts.ready")
        now=lambda:tab.evaluate("performance.now()")
        home=now()
        cold=requested.copy()
        assert 'js/competencies.js' not in cold and 'js/dictionary-data.js' not in cold
        start=now()
        tab.click('#choose')
        tab.wait_for_selector('#drill .verb-tiles')
        wall=now()-start
        extra=0
        if tab.locator('.open-uses').count():
            start=now()
            tab.click('.open-uses')
            tab.wait_for_selector('[data-use=ongoing]')
            extra=now()-start
            assert 'js/competencies.js' in requested
        assert 'js/dictionary-data.js' not in requested
        tab.close()
        server.shutdown()
        return home, wall, extra, sum((folder/f).stat().st_size for f in cold), len(cold)


if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('directories',type=Path,nargs='+')
    parser.add_argument('--runs',type=int,default=5)
    args=parser.parse_args()
    samples={path:[] for path in args.directories}
    with sync_playwright() as driver:
        browser=driver.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
        for i in range(args.runs):
            for path in (args.directories if i%2==0 else reversed(args.directories)):
                samples[path].append(sample(browser,path))
        browser.close()
    print('Medians in ms: home with fonts, open verb wall, first usage screen (0 if absent). Then raw initial JS bytes and module count.')
    for path, rows in samples.items():
        print(path,*[round(median(col)) for col in zip(*rows)])
