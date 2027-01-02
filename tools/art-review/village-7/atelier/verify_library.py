"""Offline proof, reuse regression tests and an explorable inventory."""
import html
import json
from check import embed, sync_playwright, which, Image
from library import (build, index, inspect, output, HERE, WORK, ROOT, RECIPES,
                     fingerprint, JOBS, CAST, SHELL, CITIES)


def verify():
    records=index()
    assert len(records)==len({r['id'] for r in records})
    assert set(r['path'] for r in records if r.get('units'))==set(coverage_paths())
    for key in SHELL+CITIES+CAST:
        assert inspect(key,False),key
    for invalid in ['../three','https://bad.invalid','chair.py','missing']:
        try:
            build([invalid],plan=True)
        except ValueError:
            continue
        raise AssertionError(invalid)
    # Exercise 500 synthetic usage requests and a corrupted cached output.
    keys=list(RECIPES)
    demand=[keys[i%len(keys)] for i in range(500)]
    build(keys)
    assert not build(demand)
    key='bloom'
    old=inspect(key,False)
    path=output(key)
    data=path.read_bytes()
    try:
        path.write_bytes(b'broken thumbnail')
        assert build(demand)==[key]
        assert old==inspect(key,False)
        path.unlink()
        assert build(keys,plan=True)==[key]
    finally:
        path.write_bytes(data)
    before={k:fingerprint(k,False,'test') for k in JOBS}
    paint=RECIPES['coralchair']['paint']
    saved=paint['02']
    try:
        paint['02']='343434'
        assert [k for k in JOBS if fingerprint(k,False,'test')!=before[k]]==['coralchair']
    finally:
        paint['02']=saved
    assert all(fingerprint(k,True,'test')!=before[k] for k in JOBS)
    assert build(['bloom','rosette'],force=True)==['bloom','rosette']
    assert inspect(key,False)==old
    assert not build(keys)
    return records


def coverage_paths():
    from library import coverage
    return coverage()


def gallery(rows):
    base="""<!doctype html><html lang=fr><meta charset=utf-8>
    <meta name=viewport content="width=device-width,initial-scale=1">
    <title>Village 7 · Matières et modèles</title><style>
    *{box-sizing:border-box}body{margin:auto;background:#fff8e9;color:#392039;
    font:700 16px/1.45 system-ui;max-width:1100px;padding:24px}
    h1{font-size:clamp(24px,5vw,36px);margin:0}
    h2{font-size:20px;margin:26px 0 8px}p{font-weight:500;margin:6px 0 16px}
    #board{padding:10px}#proof{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:12px}
    figure{margin:0;padding:12px;background:white;border-radius:18px;min-width:0}
    figcaption{font-size:14px;overflow-wrap:anywhere}
    img{max-width:100%;object-fit:contain;display:block;margin:auto}
    .tiles{display:flex;flex-wrap:wrap;justify-content:center}
    .tiles span{padding:4px;background:#fff8e9}
    .tiles span+span{background:#241b33}small{display:block;color:#00695c;font-size:13px}
    input{font:inherit;width:100%;padding:10px 14px;border:1px solid #008479;border-radius:14px}
    #grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(182px,100%),1fr))}
    #grid figure{overflow-wrap:anywhere}#grid img{height:124px}
    @media(max-width:750px){#proof{grid-template-columns:repeat(2,minmax(0,1fr))}body{padding:12px}figure{padding:6px}}
    </style><div id=board><h1>Village 7 · Matières et modèles</h1>
    <p>Étude de réemploi · Vue de détail et essais à 56 px, sur fond clair et sombre</p><div id=proof>"""
    def image(path,side):
        mime='image/png' if path.suffix=='.png' else 'image/webp'
        return f'<img alt="" width="{side}" height="{side}" src="{embed(path,mime)}">'
    items=[
        ('chairstock','KayKit · fauteuil'),('chair','Coussin brodé'),('coralchair','Variante corail'),
        ('bloom','Fleur réutilisable'),('lampstock','KayKit · lampe'),('lamp','Abat-jour ajusté'),
        ('cactusstock','KayKit · cactus'),('cactus','Pot et floraison'),
        ('coffee','Référence · café'),('verbs','Référence · verbes'),
        ('group-run','Référence · médaille'),('rosette','Étude · rosette'),
        ('restaurant','Référence · restaurant'),('terrace','Déjeuner en terrasse'),('dinner','Une table pour deux'),
        ('hike','Référence · randonnée'),('run','Référence · course'),('meet','Référence · rencontre'),('daily','Référence · quotidien'),('time','Référence · heure'),
        ('market','Référence · marché'),('pharmacy','À la pharmacie'),
        ('visit','Chez le médecin'),('body','Référence · corps')]
    for key,label in items:
        path=output(key) if key in RECIPES else ROOT/'assets/topics'/(key+'.webp')
        tiny=image(path,56)
        base+=f'<figure><figcaption>{label}</figcaption>{image(path,168)}<div class="tiles"><span>{tiny}</span><span>{tiny}</span></div></figure>'
    base+='</div></div><h2>Catalogue</h2><input type=search placeholder="Rechercher un modèle, un rôle ou un fichier" aria-label="Rechercher"><p id=count></p><div id=grid>'
    for row in rows:
        key=row['id']
        path=ROOT/row['path'] if 'path' in row else output(key) if key in RECIPES else HERE/'art/hold.webp'
        text=' · '.join([row['role'],row['status'],row['source'],str(path.stat().st_size)+' o'])
        if key.startswith('outfit/'):
            text+=' · ensemble'
        base+=f'<figure data-query="{html.escape(json.dumps(row).lower())}">{image(path,158)}{html.escape(key)}<small>{html.escape(text)}</small></figure>'
    base+='''</div><script>
    const input=document.querySelector('input')
    input.oninput=()=>{
      let n=0
      for(const item of document.querySelectorAll('#grid figure')){
        item.hidden=!input.value.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').trim().split(/\\s+/).every(t=>item.dataset.query.includes(t))
        if(!item.hidden)n++
      }
      document.querySelector('#count').textContent=n+' résultats'
    }
    input.oninput()
    </script></html>'''
    (WORK/'Library.html').write_text(base)
    (WORK/'catalog.json').write_text(json.dumps(rows,indent=2))
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        page=browser.new_page(viewport={'width':1080,'height':1100},offline=True)
        page.set_content(base)
        page.evaluate('Promise.all([...document.images].map(i=>i.decode()))')
        page.locator('#board').screenshot(path=WORK/'Library.png')
        for w in [320,412]:
            page.set_viewport_size({'width':w,'height':800})
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.fill('input','cutout')
            assert page.locator('#grid figure:visible').count()>=12
            page.fill('input','cutout sailboat')
            assert 'cartagena/sail' in page.locator('#grid figure:visible').first.inner_text()
            for subject,identifier in [('soup','scene/soup'),('gondolas','scene/gondolas')]:
                page.fill('input','cutout '+subject)
                assert identifier in page.locator('#grid').inner_text()
            for city in CITIES:
                page.fill('input','cutout '+city)
                found=page.locator('#grid').inner_text()
                expected=[row['id'] for row in rows if city in row.get('cities',[])]
                assert expected and all(key in found for key in expected),city
            for query,key in [('Medellín cabin','scene/cabin'),('Bogotá monserrate','scene/monserrate'),('Leticia water','cartagena/water')]:
                page.fill('input',query)
                assert key in page.locator('#grid').inner_text(),query
            page.fill('input','chair')
            assert page.locator('#grid figure:visible').count()>=3
            page.fill('input','bogota')
            assert page.locator('#grid figure:visible').count()>=4
        browser.close()
    Image.open(WORK/'Library.png').save(HERE/'library.webp',quality=93)
    print('Passed source, batch, recovery, reproducibility and catalog checks')


if __name__=='__main__':
    gallery(verify())
