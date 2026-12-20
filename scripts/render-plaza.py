"""Export the static fallback for the interactive plaza. Venue covers use render-cities.py."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import shutil
import threading
from playwright.sync_api import sync_playwright

def main():
    server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
        page=browser.new_page(viewport={'width':540,'height':1100},reduced_motion='reduce')
        page.goto(f'http://127.0.0.1:{server.server_port}/#plaza')
        page.wait_for_selector('#town-world canvas.ready')
        page.add_style_tag(content='#places,.sky-bar,.ticket{visibility:hidden}')
        canvas=page.locator('#plaza')
        canvas.screenshot(path='assets/plaza.png')
        browser.close()
    server.shutdown()

if __name__=='__main__':
    main()
