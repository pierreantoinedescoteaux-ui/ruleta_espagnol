"""Offline palette comparison. Reuse the actual map wash, mask and repeat."""
from check import HERE, ROOT, WORK, embed, sync_playwright, which, Image
import json
import re


def compare():
    css=(ROOT/'css/map.css').read_text()
    original=ROOT/'assets/cities/trail-bogota.webp'
    alt=HERE/'trail-bogota.webp'
    assert Image.open(alt).size==Image.open(original).size==(560,1120)
    light,dark=json.loads((HERE/'palette.json').read_text())['bogotaTrail']['base']
    style=re.search(r'\.unit-road::before \{[^}]+\}',css)[0]
    land=re.search(r'--land:([^;]+);--scene:url\("[^"]*trail-bogota.webp',css)[1]
    assert 'repeat-y' in style and 'mask-image' in style
    html="""<!doctype html><html lang=fr><meta charset=utf-8><style>
    body{margin:0;background:#fff9ee;font:700 16px sans-serif;color:#392039}
    main{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:10px}
    .unit-road{position:relative;isolation:isolate;border-radius:16px;overflow:hidden;
    aspect-ratio:1/2;background:var(--land)}
    section{text-align:center} h2{font-size:17px}
    .dark{color-scheme:dark;background:#21182a;color:#fff9ef}
    """+style+"</style>"
    for theme in ('light','dark'):
        html+='<main class="'+theme+'">'
        for title,path,color in [('Actuel',original,land),('Image seule',alt,land),
                                 ('Image et fond',alt,f'light-dark(#{light},#{dark})')]:
            html+=f'<section><h2>{title}</h2><div class="unit-road" style="--scene:url({embed(path,"image/webp")});--land:{color}"></div></section>'
        html+='</main>'
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        for w in [320,412]:
            page=browser.new_page(viewport={'width':3*round(w*.94)+36,'height':800},offline=True)
            page.set_content(html)
            page.evaluate("Promise.all([...document.querySelectorAll('.unit-road')].map(el=>{const i=new Image;i.src=el.style.getPropertyValue('--scene').trim().slice(4,-1);return i.decode()}))")
            page.screenshot(path=WORK/f'trail-{w}.png',full_page=True)
            page.close()
        browser.close()
    Image.open(WORK/'trail-320.png').save(HERE/'trail-comparison.webp',quality=89)
    print('Trail bytes, baseline and candidate',original.stat().st_size,alt.stat().st_size)


if __name__=='__main__':
    compare()
