"""Offline proof of the selections and optional checks of the full split outputs."""
import argparse,base64,json
from pathlib import Path
from shutil import which
from PIL import Image
from playwright.sync_api import sync_playwright
from extract import KIT, HERE, WORK, select, sources
from review_parts import verify, similar, silhouette
from inventory import records


def check():
    from scout import expand
    assert expand(['box:2-4','arch:1'])==['box:2','box:3','box:4','arch:1']
    for bad in [['sky:1'],['rod:0'],['house:5-2'],['box:1-4','box:3'],['../red:1']]:
        try:expand(bad)
        except ValueError:continue
        raise AssertionError(bad)
    verify(KIT)
    entries={v['id']:v for v in records(KIT)['entries']}
    cabin=entries['scene/cabin']
    x,y=cabin['anchor']
    assert .4<x<.6 and 0<y<.15 and entries['scene/grove']['anchor']==[.5,1]
    with Image.open(KIT/cabin['src']) as im:
        assert im.getpixel((round(x*im.width),round(y*im.height)))[3]>220
    for item in entries.values():
        if item['scene'].startswith('tile/'):
            assert not any(k.startswith(('block:','base:')) for k in item['picks']),item['id']
    assert records(KIT)==json.loads((KIT/'catalog.json').read_text())
    for picks in ([],['sky:1'],['missing'],['tree:1','tree:1']):
        try:select(picks,['sky:1','tree:1'])
        except ValueError:continue
        else:raise AssertionError(picks)
    placement=json.loads((KIT/'placement.json').read_text())
    rows=json.loads((KIT/'parts.json').read_text())['parts']
    assert set(rows)==set(placement)
    for key,r in rows.items():
        pos=placement[key]
        assert pos['scene']==r['scene'] and pos['calls']==r['picks']
        x,y,w,h=pos['xywh']
        assert w>0 and h>0
        with Image.open(KIT/(key+'.webp')) as im:
            assert abs((5/3 if r['scene'].startswith('plaza/') else 1)*w/h-im.width/im.height)<.001
    a=silhouette(KIT/'home-3.webp')
    assert similar(a,a) and not similar(a,silhouette(KIT/'home-12.webp'))


def full():
    count=groups=0
    for scene in [s for s in sources() if s.startswith('plaza/')]+['venue/terrace','tile/salento']:
        folder=WORK/scene.replace('/','-')
        assert (folder/(folder.name+'.blend')).stat().st_size>0
        layers=json.loads((folder/'layers.json').read_text())
        check=json.loads((folder/'triage.json').read_text())
        assert set(check)=={k for k in layers if not k.startswith('sky:')}
        for key,rec in check.items():
            r=layers[key]
            with Image.open(folder/r['src']) as im:
                assert im.mode=='RGBA' and im.size==(r['width'],r['height'])
                assert im.getbbox()==(2,2,im.width-2,im.height-2)
            assert set(rec['checkWith'])<=set(check)
        if scene=='venue/terrace':
            assert 'table:1' in check['drink:1']['checkWith']
            assert 'house:1' in check['awning:1']['checkWith']
            assert check['chair:2']['similarTo']=='chair:1'
        if scene=='plaza/medellin':
            assert len(layers)==51
            assert sum(bool(v['similarTo']) for k,v in check.items() if k.startswith('house:'))>=13
        count+=len(check)
        groups+=len(layers)
    print(groups,'source groups and',count,'non-sky raw layers checked')


def proof():
    def image(src):
        return '<img alt="" src="data:image/webp;base64,'+base64.b64encode(src.read_bytes()).decode()+'">'
    rows=[
      ('Medellín','plaza-medellin',['mountain-5','mountain-7','mountain-9'],['andes']),
      ('Metrocable','plaza-medellin',['cable-1'],['gondolas']),
      ('Salento','tile-salento',['cottage-1','flowers-1','flowers-2'],['cottage']),
      ('La terrasse','venue-terrace',['house-1','awning-1'],['storefront']),
      ('Le déjeuner','venue-terrace',['table-1','bowl-1','drink-1'],['lunch']),
      ('Leticia','plaza-leticia',['ball-1','ball-2','rod-5'],['canoe'])]
    board="""<!doctype html><meta charset=utf-8><style>
    body{background:#fff8ea;color:#392039;margin:26px;font:700 17px system-ui}
    h1{font-size:28px;margin:0}p{margin:4px 0 18px;font-weight:400}
    section{display:grid;grid-template-columns:160px 1fr 280px;gap:12px;margin:9px 0;align-items:center}
    div{display:flex;align-items:center;justify-content:space-evenly;height:122px;background:white;border-radius:20px}
    div:last-child{background:#f0ead8}img{min-width:0;max-width:91%;height:96px;object-fit:contain;padding:3px}
    span{color:#066860;text-align:center}</style>
    <h1>Village 7 · Du décor à la bibliothèque</h1>
    <p>Extraction des modèles Blender · Étude de réemploi</p>
    <section><b>Scène</b><span>Éléments isolés</span><span>Assemblage retenu</span></section>"""
    for label,scene,raw,final in rows:
        board+='<section><b>'+label+'</b><div>'+''.join(image(WORK/scene/(x+'.webp')) for x in raw)+'</div><div>'+''.join(image(KIT/(x+'.webp')) for x in final)+'</div></section>'
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        p=b.new_page(offline=True,viewport=dict(width=940,height=800))
        p.set_content(board)
        p.evaluate('Promise.all([...document.images].map(i=>i.decode()))')
        p.screenshot(path=WORK/'selection.png',full_page=True)
        b.close()
    Image.open(WORK/'selection.png').save(HERE.parent/'review/scene-parts.webp',quality=92)


if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('--splits',action='store_true')
    opts=args.parse_args()
    check()
    if opts.splits:
        proof()
        full()
    print('Extraction checks passed')
