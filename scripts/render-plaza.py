"""Optional art export. Run from the repo root with Python Playwright, Chromium and FFmpeg."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import shutil
import subprocess
import threading
from playwright.sync_api import sync_playwright

# Each venue gets a portrait still of the same 3D model at a different angle.
shots = {
    'cafe': (0,3.07,0,2.26,0.18),
    'salsa': (-1.47,2.45,1.1,2.48,-.41),
    'gym': (2.26,2.57,0,2.28,.4),
    'bus': (-.92,1.6,2.37,2.66,.64),
}

def main():
    server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
        page=browser.new_page(viewport={'width':540,'height':1100},reduced_motion='reduce')
        # The art director camera exists only during local export.
        source=Path('js/plaza.js').read_text()
        capture="""
  window.shoot=([x,y,z,w,a])=>{
    const h=w*canvas.clientHeight/canvas.clientWidth;
    Object.assign(camera,{left:-w,right:w,top:h,bottom:-h});
    camera.position.set(x+15*Math.sin(a),y+6,z+15*Math.cos(a));
    camera.lookAt(x,y,z);
    camera.updateProjectionMatrix();
    boat.visible=false;
    renderer.render(scene,camera);
  };
"""
        source=source.replace('  function loop(t){',capture+'  function loop(t){')
        page.route('**/js/plaza.js',lambda route: route.fulfill(body=source,content_type='text/javascript'))
        page.goto(f'http://127.0.0.1:{server.server_port}/#plaza')
        page.wait_for_selector('#town-world canvas.ready')
        page.add_style_tag(content='#places,.sky-bar,.ticket{visibility:hidden}')
        canvas=page.locator('#plaza')
        canvas.screenshot(path='assets/plaza.png')
        page.add_style_tag(content='#v-town #world{height:960px}')
        page.wait_for_function('plaza.height===960')
        for name,params in shots.items():
            page.evaluate('args=>shoot(args)',params)
            subprocess.run(['ffmpeg','-loglevel','error','-y','-i','pipe:0','-quality','85',
                            'assets/'+name+'.webp'],input=canvas.screenshot(),check=True)
        browser.close()
    server.shutdown()

if __name__=='__main__':
    main()
