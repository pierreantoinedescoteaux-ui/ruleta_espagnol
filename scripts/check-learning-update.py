"""Install a prior local build, then upgrade on the same origin in an isolated Chromium profile."""
from argparse import ArgumentParser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]


class Build(SimpleHTTPRequestHandler):
    def __init__(self, request, address, server):
        super().__init__(request, address, server, directory=str(server.build))

    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


def release(path):
    return re.search(r"VERSION = '([^']+)'", (path / 'sw.js').read_text())[1]


INSPECT = """async seed=>{
  const {topics,uniqueCards}=await import('./js/catalog.js');
  const {load,save}=await import('./js/store.js');
  const {progression}=await import('./js/levels.js');
  const {keyFor}=await import('./js/stars.js');
  const {observe}=await import('./js/review.js');
  const st=load(), p=progression({...topics[21],id:'theme-21'},st);
  const cards=p.scope().cards, first=cards[0];
  if(seed){
    p.record({type:'words',outcome:'right',targets:[first]});
    observe(st,first,'recalled');
    st.settings.autoplay=false;
    save(st);
  }
  const result={cards:cards.map(keyFor), evidence:st.evidence[keyFor(first)], count:uniqueCards.length,
                total:topics[21].items.length, autoplay:st.settings.autoplay};
  p.choose(0);
  result.libre=p.scope().cards.length;
  return result;
}"""


def await_complete(page,cache_name):
    return page.evaluate("""async name=>{
        const worker=navigator.serviceWorker.controller;
        const cache=await caches.open(name);
        const files=await cache.keys();
        const status=await new Promise(resolve=>{
            const channel=new MessageChannel();
            channel.port1.onmessage=e=>resolve(e.data);
            worker.postMessage({type:'ruleta-offline'},[channel.port2]);
            setTimeout(()=>resolve(null),5000);
        });
        return status?.missing===0 && status.total===files.length;
    }""",cache_name)


def upgrade(browser, prior):
    previous, target = release(prior), release(ROOT)
    if previous == target:
        raise ValueError('Use a previous build with a distinct worker version.')
    with ThreadingHTTPServer(('127.0.0.1', 0), Build) as host:
        host.build = prior
        Thread(target=host.serve_forever, daemon=True).start()
        page = browser.new_page(viewport={'width': 360, 'height': 780},
                                is_mobile=True, has_touch=True, reduced_motion='reduce')
        page.set_default_timeout(45000)
        errors = []
        page.on('pageerror', lambda exc: errors.append(str(exc)))
        try:
            page.goto(f'http://127.0.0.1:{host.server_port}/')
            # HTTP loopback permits service workers. Production registers on HTTPS.
            page.evaluate('navigator.serviceWorker.register("sw.js").then(()=>true)')
            page.wait_for_function("navigator.serviceWorker.controller?.state==='activated'")
            suffix='@'+page.url
            assert any(k in (previous,previous+suffix) for k in page.evaluate('caches.keys()'))
            old = page.evaluate(INSPECT, True)
            page.evaluate("""()=>{window.changed=false;
              navigator.serviceWorker.addEventListener('controllerchange',()=>window.changed=true)}""")
            host.build = ROOT
            page.evaluate('navigator.serviceWorker.getRegistration().then(r=>r.update()).then(()=>true)')
            # Cache creation precedes activation. Wait for actual control before disconnecting.
            page.wait_for_function("window.changed && navigator.serviceWorker.controller?.state==='activated'")
            caches = page.evaluate('caches.keys()')
            assert target+suffix in caches and previous+suffix not in caches, caches
            # An old fetch can recreate an empty legacy cache. Only the
            # scoped current package should be used on the next launch.
            assert await_complete(page,target+suffix)
            page.context.set_offline(True)
            page.reload()
            page.wait_for_selector('#app-search')
            assert target.removeprefix('ruleta-v') in page.locator('.release').inner_text()
            new = page.evaluate(INSPECT, False)
            assert old['cards'] == new['cards']
            assert old['evidence'] and old['evidence'] == new['evidence']
            assert not new['autoplay']
            assert new['libre'] == new['total'] >= 24 and new['count'] >= 1432
            page.click('#app-search')
            page.fill('#global-query', 'À la pharmacie')
            page.locator('.find-result').first.click()
            page.wait_for_selector('.subject-home')
            assert 'À la pharmacie' in page.locator('dialog[open] header strong').last.inner_text()
            assert not errors, errors
            print(previous, '→', target, 'meanings', old['count'], '→', new['count'],
                  'Bronze retained', len(new['cards']), 'Libre', new['libre'], 'offline pharmacy OK')
        finally:
            page.close()
            host.shutdown()


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('prior', nargs='+', type=Path, help='Local folders with prior builds')
    args = parser.parse_args()
    with sync_playwright() as driver:
        browser = driver.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
        for folder in args.prior:
            upgrade(browser, folder.resolve())
        browser.close()
